// Dynamic CMS collection CRUD route (GET list, POST create)
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { connectDb, serializeDoc } from "@backend/db";
import { CMS_MODELS, type CmsTableName } from "@backend/db/models";
import { CMS_VALIDATORS, type ValidatedCmsTable } from "@backend/validators";
import { mutateWithWorkflow } from "@backend/workflow/change-requests";
import { handleRouteError, parseJson, requireAuth } from "@backend/api/http";

function resolveTable(raw: string): ValidatedCmsTable | null {
  return raw in CMS_MODELS && raw in CMS_VALIDATORS ? (raw as ValidatedCmsTable) : null;
}

export async function GET(_req: Request, ctx: { params: Promise<{ table: string }> }) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    const { table: raw } = await ctx.params;
    const table = resolveTable(raw);
    if (!table) return NextResponse.json({ error: `Unknown table: ${raw}` }, { status: 404 });

    await connectDb();
    const Model = CMS_MODELS[table as CmsTableName];
    const rows = await Model.find().lean();
    return NextResponse.json({
      table,
      items: rows.map((r) => serializeDoc(r as Record<string, unknown>)),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ table: string }> }) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    const { table: raw } = await ctx.params;
    const table = resolveTable(raw);
    if (!table) return NextResponse.json({ error: `Unknown table: ${raw}` }, { status: 404 });

    const parsed = await parseJson(
      req,
      CMS_VALIDATORS[table] as unknown as ZodType<Record<string, unknown>>,
    );
    if ("error" in parsed) return parsed.error;

    const result = await mutateWithWorkflow({
      user: auth.user,
      table,
      action: "create",
      payload: parsed.data as Record<string, unknown>,
    });

    return NextResponse.json(result, { status: result.mode === "queued" ? 202 : 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
