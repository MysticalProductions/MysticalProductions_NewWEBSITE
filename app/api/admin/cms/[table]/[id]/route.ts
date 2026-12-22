// Dynamic CMS record route (PATCH update, DELETE remove)
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { CMS_MODELS } from "@backend/db/models";
import { CMS_VALIDATORS, type ValidatedCmsTable } from "@backend/validators";
import { mutateWithWorkflow } from "@backend/workflow/change-requests";
import { handleRouteError, parseJson, requireAuth } from "@backend/api/http";

function resolveTable(raw: string): ValidatedCmsTable | null {
  return raw in CMS_MODELS && raw in CMS_VALIDATORS ? (raw as ValidatedCmsTable) : null;
}

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ table: string; id: string }> },
) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    const { table: raw, id } = await ctx.params;
    const table = resolveTable(raw);
    if (!table) return NextResponse.json({ error: `Unknown table: ${raw}` }, { status: 404 });

    const partialSchema = CMS_VALIDATORS[table].partial() as unknown as ZodType<
      Record<string, unknown>
    >;
    const parsed = await parseJson(req, partialSchema);
    if ("error" in parsed) return parsed.error;

    const result = await mutateWithWorkflow({
      user: auth.user,
      table,
      action: "update",
      targetId: id,
      payload: parsed.data as Record<string, unknown>,
    });

    return NextResponse.json(result, { status: result.mode === "queued" ? 202 : 200 });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ table: string; id: string }> },
) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    const { table: raw, id } = await ctx.params;
    const table = resolveTable(raw);
    if (!table) return NextResponse.json({ error: `Unknown table: ${raw}` }, { status: 404 });

    const result = await mutateWithWorkflow({
      user: auth.user,
      table,
      action: "delete",
      targetId: id,
      payload: {},
    });

    return NextResponse.json(result, { status: result.mode === "queued" ? 202 : 200 });
  } catch (err) {
    return handleRouteError(err);
  }
}
