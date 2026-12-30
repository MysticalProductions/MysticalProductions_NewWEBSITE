import { revalidatePath, revalidateTag } from "next/cache";
import { connectDb, serializeDoc } from "@backend/db";
import { CMS_MODELS, ChangeRequestModel, type CmsTableName } from "@backend/db/models";
import type { SessionUser } from "@backend/auth/session";

const TABLE_CACHE_TAGS: Record<CmsTableName, string[]> = {
  industry_leaders: ["industry_leaders", "home", "hse", "industries", "case_studies"],
  our_solutions: ["home"],
  homepage_featured_case_studies: ["home", "case_studies"],
  home_testimonials: ["home"],
  home_faqs: ["home"],
  blogs: ["home", "blogs"],
  homepage_blog_settings: ["home", "blogs"],
  hse_high_consequence_drills: ["hse"],
  hse_featured_case_studies: ["hse", "case_studies"],
  hse_modules: ["hse", "industries"],
  main_industry_page: ["industries", "home"],
  industries: ["industries", "home"],
  industry_training_portfolio: ["industries"],
  industry_featured_case_studies: ["industries", "case_studies"],
  industry_compliance_steps: ["industries"],
  industry_compliance_demo_card: ["industries"],
  case_studies: ["case_studies", "home", "hse", "industries"],
  case_study_highlights: ["case_studies"],
  page_kpis: ["hse", "case_studies"],
  about_page: ["about"],
  xr_page: ["xr"],
};

export function revalidateForTable(table: CmsTableName) {
  for (const tag of TABLE_CACHE_TAGS[table] ?? []) {
    revalidateTag(tag, { expire: 0 });
  }
  if (table === "about_page") {
    revalidatePath("/about");
    revalidatePath("/contact-us");
  } else if (table === "xr_page") {
    revalidatePath("/xr-technology");
  }
  // Ensure root layout (Navbar industries dropdown) and public routes reflect updates immediately
  revalidatePath("/", "layout");
}

export async function applyMutation(
  table: CmsTableName,
  action: "create" | "update" | "delete",
  targetId: string | null,
  payload: Record<string, unknown>,
) {
  await connectDb();
  const Model = CMS_MODELS[table];

  if (table === "about_page" || table === "xr_page") {
    const updated = await Model.findOneAndUpdate(
      { slug: "main" },
      { $set: { ...payload, slug: "main", updatedAt: new Date() } },
      { upsert: true, new: true },
    ).lean();
    revalidateForTable(table);
    return serializeDoc(updated as Record<string, unknown> | null);
  }

  if (action === "create") {
    const created = await Model.create(payload);
    revalidateForTable(table);
    return serializeDoc(created as unknown as Record<string, unknown>);
  }

  if (action === "update") {
    if (!targetId) throw new Error("targetId required for update");
    const updated = await Model.findByIdAndUpdate(
      targetId,
      { $set: { ...payload, updatedAt: new Date() } },
      { new: true },
    ).lean();
    revalidateForTable(table);
    return serializeDoc(updated as Record<string, unknown> | null);
  }

  if (!targetId) throw new Error("targetId required for delete");
  const deleted = await Model.findByIdAndDelete(targetId).lean();
  revalidateForTable(table);
  return serializeDoc(deleted as Record<string, unknown> | null);
}

/**
 * RBAC-aware mutation entrypoint:
 * - Editors save a snapshot into `change_requests` (`pending_review`).
 * - Admins apply directly to the target collection and revalidate public cache tags.
 */
export async function mutateWithWorkflow(params: {
  user: SessionUser;
  table: CmsTableName;
  action: "create" | "update" | "delete";
  targetId?: string | null;
  payload: Record<string, unknown>;
}) {
  const { user, table, action, targetId = null, payload } = params;

  if (user.role === "editor") {
    await connectDb();
    const request = await ChangeRequestModel.create({
      targetTable: table,
      targetRecordId: targetId,
      action,
      draftSaved: payload,
      status: "pending_review",
      submittedBy: user.id,
    });
    return {
      mode: "queued" as const,
      changeRequest: serializeDoc(request as unknown as Record<string, unknown>),
    };
  }

  const record = await applyMutation(table, action, targetId, payload);
  return { mode: "applied" as const, record };
}

export async function approveChangeRequest(params: {
  requestId: string;
  admin: SessionUser;
  reviewComment?: string;
}) {
  await connectDb();
  const req = (await ChangeRequestModel.findById(params.requestId).lean()) as Record<
    string,
    unknown
  > | null;
  if (!req) return { error: "Change request not found", status: 404 as const };
  if (req.status !== "pending_review") {
    return { error: "Change request already reviewed", status: 409 as const };
  }

  const table = req.targetTable as CmsTableName;
  if (!(table in CMS_MODELS)) {
    return { error: `Unknown target table: ${String(req.targetTable)}`, status: 400 as const };
  }

  const applied = await applyMutation(
    table,
    req.action as "create" | "update" | "delete",
    (req.targetRecordId as string | null) ?? null,
    (req.draftSaved as Record<string, unknown>) ?? {},
  );

  const updated = await ChangeRequestModel.findByIdAndUpdate(
    params.requestId,
    {
      $set: {
        status: "approved_pushed",
        reviewedBy: params.admin.id,
        reviewComment: params.reviewComment ?? null,
        reviewedAt: new Date(),
      },
    },
    { new: true },
  ).lean();

  return {
    status: 200 as const,
    changeRequest: serializeDoc(updated as Record<string, unknown> | null),
    record: applied,
  };
}

export async function rejectChangeRequest(params: {
  requestId: string;
  admin: SessionUser;
  reviewComment?: string;
}) {
  await connectDb();
  const req = (await ChangeRequestModel.findById(params.requestId).lean()) as Record<
    string,
    unknown
  > | null;
  if (!req) return { error: "Change request not found", status: 404 as const };
  if (req.status !== "pending_review") {
    return { error: "Change request already reviewed", status: 409 as const };
  }

  const updated = await ChangeRequestModel.findByIdAndUpdate(
    params.requestId,
    {
      $set: {
        status: "rejected",
        reviewedBy: params.admin.id,
        reviewComment: params.reviewComment ?? null,
        reviewedAt: new Date(),
      },
    },
    { new: true },
  ).lean();

  return {
    status: 200 as const,
    changeRequest: serializeDoc(updated as Record<string, unknown> | null),
  };
}
