import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@backend/db";
import { UserModel } from "@backend/db/models";
import { hashPassword, verifyPassword } from "@backend/auth/password";
import { handleRouteError, parseJson, requireAdmin } from "@backend/api/http";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const parsed = await parseJson(req, changePasswordSchema);
    if ("error" in parsed) return parsed.error;

    const { currentPassword, newPassword } = parsed.data;
    if (currentPassword === newPassword) {
      return NextResponse.json(
        { error: "New password must be different from current password" },
        { status: 400 },
      );
    }

    await connectDb();
    const adminUser = (await UserModel.findById(auth.user.id).lean()) as Record<
      string,
      unknown
    > | null;
    if (!adminUser) {
      return NextResponse.json({ error: "Admin account not found" }, { status: 404 });
    }

    const valid = await verifyPassword(currentPassword, String(adminUser.passwordHash ?? ""));
    if (!valid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }

    const nextHash = await hashPassword(newPassword);
    await UserModel.findByIdAndUpdate(auth.user.id, { $set: { passwordHash: nextHash } });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
