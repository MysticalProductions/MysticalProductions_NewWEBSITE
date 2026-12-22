import { NextResponse } from "next/server";
import { connectDb, serializeDoc } from "@backend/db";
import { UserModel } from "@backend/db/models";
import { hashPassword } from "@backend/auth/password";
import { updateUserSchema } from "@backend/validators";
import { handleRouteError, parseJson, requireAdmin } from "@backend/api/http";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const { id } = await ctx.params;
    const parsed = await parseJson(req, updateUserSchema);
    if ("error" in parsed) return parsed.error;

    if (parsed.data.role === "admin") {
      return NextResponse.json(
        { error: "Cannot promote a user to admin" },
        { status: 403 },
      );
    }

    await connectDb();
    const existing = (await UserModel.findById(id, { role: 1 }).lean()) as Record<
      string,
      unknown
    > | null;
    if (!existing) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (existing.role === "admin" && parsed.data.isActive === false) {
      return NextResponse.json({ error: "Admin accounts cannot be disabled" }, { status: 403 });
    }

    const updates: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) updates.name = parsed.data.name;
    if (parsed.data.role !== undefined) updates.role = parsed.data.role;
    if (parsed.data.isActive !== undefined) updates.isActive = parsed.data.isActive;
    if (parsed.data.password) updates.passwordHash = await hashPassword(parsed.data.password);

    const updated = await UserModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, projection: { passwordHash: 0 } },
    ).lean();

    if (!updated) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ user: serializeDoc(updated as Record<string, unknown>) });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const { id } = await ctx.params;
    if (id === auth.user.id) {
      return NextResponse.json({ error: "Cannot delete your own admin account" }, { status: 400 });
    }

    await connectDb();
    const target = (await UserModel.findById(id, { role: 1 }).lean()) as Record<
      string,
      unknown
    > | null;
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (target.role === "admin") {
      return NextResponse.json({ error: "Admin accounts cannot be deleted" }, { status: 403 });
    }
    await UserModel.findByIdAndDelete(id).lean();
    return NextResponse.json({ deletedId: id });
  } catch (err) {
    return handleRouteError(err);
  }
}
