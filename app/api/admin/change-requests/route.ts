import { NextResponse } from "next/server";
import { connectDb, serializeDoc } from "@backend/db";
import {
  CMS_MODELS,
  ChangeRequestModel,
  UserModel,
  type CmsTableName,
} from "@backend/db/models";
import { handleRouteError, requireAuth } from "@backend/api/http";

const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

export async function GET(req: Request) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    const status = new URL(req.url).searchParams.get("status");
    const filter: Record<string, unknown> = {};
    if (auth.user.role === "editor") {
      filter.submittedBy = auth.user.id;
    }
    if (status) {
      filter.status = status;
    }

    await connectDb();
    const rows = (await ChangeRequestModel.find(filter)
      .sort({ submittedAt: -1 })
      .lean()) as Record<string, unknown>[];

    // Resolve submitter names
    const userIds = Array.from(
      new Set(rows.map((r) => String(r.submittedBy ?? "")).filter((id) => OBJECT_ID_RE.test(id))),
    );
    const users = userIds.length
      ? ((await UserModel.find({ _id: { $in: userIds } }, { name: 1, email: 1 }).lean()) as Record<
          string,
          unknown
        >[])
      : [];
    const userNameMap = new Map<string, string>();
    for (const u of users) {
      userNameMap.set(String(u._id), String(u.name || u.email || "Editor"));
    }

    // Look up existing live record for pending update/delete items so Admin sees Old → New diff
    const prevByRequestId = new Map<string, Record<string, unknown> | null>();
    await Promise.all(
      rows
        .filter(
          (r) =>
            (r.action === "update" || r.action === "delete") &&
            r.targetRecordId &&
            OBJECT_ID_RE.test(String(r.targetRecordId)) &&
            String(r.targetTable) in CMS_MODELS,
        )
        .slice(0, 40)
        .map(async (r) => {
          try {
            const Model = CMS_MODELS[String(r.targetTable) as CmsTableName];
            const found = (await Model.findById(String(r.targetRecordId)).lean()) as Record<
              string,
              unknown
            > | null;
            prevByRequestId.set(
              String(r._id),
              found ? (serializeDoc(found) as Record<string, unknown>) : null,
            );
          } catch {
            prevByRequestId.set(String(r._id), null);
          }
        }),
    );

    const changeRequests = rows.map((r) => {
      const base = serializeDoc(r) as Record<string, unknown>;
      const id = String(base.id);
      const submitterId = String(base.submittedBy ?? "");
      return {
        ...base,
        submittedByName: userNameMap.get(submitterId) || "Editor",
        previousRecord: prevByRequestId.get(id) ?? null,
      };
    });

    return NextResponse.json({ changeRequests });
  } catch (err) {
    return handleRouteError(err);
  }
}
