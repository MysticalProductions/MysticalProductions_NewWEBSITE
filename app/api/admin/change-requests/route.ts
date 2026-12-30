import { NextResponse } from "next/server";
import { connectDb, serializeDoc } from "@backend/db";
import { DEFAULT_ABOUT_PAGE_DATA } from "@backend/db/about-defaults";
import { DEFAULT_XR_PAGE_DATA } from "@backend/db/xr-defaults";
import {
  CMS_MODELS,
  ChangeRequestModel,
  MediaAssetModel,
  UserModel,
  type CmsTableName,
} from "@backend/db/models";
import { handleRouteError, requireAuth } from "@backend/api/http";

const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

function isMediaIdKey(key: string): boolean {
  const lower = key.toLowerCase();
  return lower === "imageid" || lower.endsWith("imageid") || lower.endsWith("videoid");
}

function collectMediaIds(
  record: Record<string, unknown> | null | undefined,
  out: Set<string>,
): void {
  if (!record || typeof record !== "object") return;
  for (const [key, val] of Object.entries(record)) {
    if (!isMediaIdKey(key)) continue;
    if (typeof val === "string" && OBJECT_ID_RE.test(val)) {
      out.add(val);
    }
  }
}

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

    // Look up existing live record for pending/rejected update/delete items so Admin/Editor sees Old → New diff
    const prevByRequestId = new Map<string, Record<string, unknown> | null>();
    await Promise.all(
      rows
        .filter((r) => {
          if (r.status === "approved_pushed") return false;
          const table = String(r.targetTable);
          if (!(table in CMS_MODELS)) return false;
          if (table === "about_page" || table === "xr_page") return true;
          return (
            (r.action === "update" || r.action === "delete") &&
            Boolean(r.targetRecordId) &&
            OBJECT_ID_RE.test(String(r.targetRecordId))
          );
        })
        .slice(0, 40)
        .map(async (r) => {
          try {
            const table = String(r.targetTable) as CmsTableName;
            const Model = CMS_MODELS[table];
            if (table === "about_page" || table === "xr_page") {
              const found = (await Model.findOne({ slug: "main" }).lean()) as Record<
                string,
                unknown
              > | null;
              if (found) {
                prevByRequestId.set(String(r._id), serializeDoc(found) as Record<string, unknown>);
              } else {
                prevByRequestId.set(String(r._id), {
                  slug: "main",
                  dataJson: table === "about_page" ? DEFAULT_ABOUT_PAGE_DATA : DEFAULT_XR_PAGE_DATA,
                });
              }
              return;
            }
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

    // Resolve all referenced media_assets so Approvals & My Drafts can show actual image previews
    const mediaIds = new Set<string>();
    for (const r of rows) {
      collectMediaIds(r.draftSaved as Record<string, unknown> | undefined, mediaIds);
      collectMediaIds(prevByRequestId.get(String(r._id)), mediaIds);
    }

    const mediaDocs = mediaIds.size
      ? ((await MediaAssetModel.find(
          { _id: { $in: Array.from(mediaIds) } },
          { title: 1, imageUrl: 1, videoUrl: 1 },
        ).lean()) as Record<string, unknown>[])
      : [];
    const mediaById = new Map<
      string,
      { title: string; imageUrl: string | null; videoUrl: string | null }
    >();
    for (const m of mediaDocs) {
      mediaById.set(String(m._id), {
        title: String(m.title ?? "Media"),
        imageUrl: (m.imageUrl as string | null) ?? null,
        videoUrl: (m.videoUrl as string | null) ?? null,
      });
    }

    const changeRequests = rows.map((r) => {
      const base = serializeDoc(r) as Record<string, unknown>;
      const id = String(base.id);
      const submitterId = String(base.submittedBy ?? "");
      const prev = prevByRequestId.get(id) ?? null;

      const reqMediaIds = new Set<string>();
      collectMediaIds(base.draftSaved as Record<string, unknown> | undefined, reqMediaIds);
      collectMediaIds(prev, reqMediaIds);
      const resolvedMedia: Record<
        string,
        { title: string; imageUrl: string | null; videoUrl: string | null }
      > = {};
      for (const mId of reqMediaIds) {
        const info = mediaById.get(mId);
        if (info) resolvedMedia[mId] = info;
      }

      return {
        ...base,
        submittedByName: userNameMap.get(submitterId) || "Editor",
        previousRecord: prev,
        resolvedMedia,
      };
    });

    return NextResponse.json({ changeRequests });
  } catch (err) {
    return handleRouteError(err);
  }
}
