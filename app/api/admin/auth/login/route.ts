import { NextResponse } from "next/server";
import { connectDb } from "@backend/db";
import { UserModel } from "@backend/db/models";
import { verifyPassword } from "@backend/auth/password";
import { setSessionCookie } from "@backend/auth/session";
import { loginSchema } from "@backend/validators";
import { handleRouteError, parseJson } from "@backend/api/http";
import { checkRateLimit, getClientIp } from "@backend/security/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `admin-login:${ip}`,
      limit: 8,
      windowMs: 15 * 60 * 1000, // 8 attempts per 15 minutes
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        },
      );
    }

    const parsed = await parseJson(req, loginSchema);
    if ("error" in parsed) return parsed.error;

    await connectDb();
    const user = (await UserModel.findOne({
      email: parsed.data.email.toLowerCase(),
    }).lean()) as Record<string, unknown> | null;

    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, String(user.passwordHash ?? ""));
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const sessionUser = {
      id: String(user._id),
      email: String(user.email),
      name: String(user.name),
      role: user.role as "editor" | "admin",
    };

    await setSessionCookie(sessionUser);

    return NextResponse.json({ user: sessionUser });
  } catch (err) {
    return handleRouteError(err);
  }
}
