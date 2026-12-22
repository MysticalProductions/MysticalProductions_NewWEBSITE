import { NextResponse } from "next/server";
import { connectDb, serializeDoc } from "@backend/db";
import { UserModel } from "@backend/db/models";
import { hashPassword } from "@backend/auth/password";
import { createUserSchema } from "@backend/validators";
import { handleRouteError, parseJson, requireAdmin } from "@backend/api/http";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    await connectDb();
    const rows = await UserModel.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      users: rows.map((r) => serializeDoc(r as Record<string, unknown>)),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const parsed = await parseJson(req, createUserSchema);
    if ("error" in parsed) return parsed.error;

    if (parsed.data.role === "admin") {
      return NextResponse.json(
        { error: "Admin accounts cannot be created from the dashboard" },
        { status: 403 },
      );
    }

    await connectDb();
    const passwordHash = await hashPassword(parsed.data.password);
    const created = await UserModel.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      role: "editor",
      isActive: parsed.data.isActive,
    });

    const user = serializeDoc(created as unknown as Record<string, unknown>);
    if (user) delete (user as Record<string, unknown>).passwordHash;

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
