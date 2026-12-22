import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@backend/db";
import { DemoRequestModel } from "@backend/db/models";
import { ok, handleRouteError, requireAuth } from "@backend/api/http";

const patchDemoSchema = z.object({
  status: z.enum(["new", "contacted", "scheduled", "archived"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    await connectDb();
    const { id } = await context.params;
    const body = patchDemoSchema.parse(await req.json());

    const updated = await DemoRequestModel.findByIdAndUpdate(
      id,
      { status: body.status },
      { new: true },
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Demo request not found" }, { status: 404 });
    }

    return ok({
      id: String(updated._id),
      status: updated.status,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    await connectDb();
    const { id } = await context.params;

    const deleted = await DemoRequestModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Demo request not found" }, { status: 404 });
    }

    return ok({ deleted: true, id });
  } catch (err) {
    return handleRouteError(err);
  }
}
