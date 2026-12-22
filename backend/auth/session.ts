import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { connectDb } from "@backend/db";
import { UserModel } from "@backend/db/models";
import { getAuthSecret } from "@backend/env";

export const SESSION_COOKIE = "mystical_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "editor" | "admin";
}

export class AuthError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 403,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({ sub: user.id, role: user.role, email: user.email, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (!payload.sub || (payload.role !== "admin" && payload.role !== "editor")) return null;
    return {
      id: payload.sub,
      role: payload.role,
      email: String(payload.email ?? ""),
      name: String(payload.name ?? ""),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser) {
  const token = await signSessionToken(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const claims = await verifySessionToken(token);
  if (!claims) return null;

  await connectDb();
  const dbUser = (await UserModel.findById(claims.id, {
    name: 1,
    email: 1,
    role: 1,
    isActive: 1,
  }).lean()) as Record<string, unknown> | null;

  if (!dbUser || !dbUser.isActive) return null;
  return {
    id: String(dbUser._id),
    name: String(dbUser.name),
    email: String(dbUser.email),
    role: dbUser.role as "editor" | "admin",
  };
}

export async function requireAuth(): Promise<SessionUser> {
  const user = await getSession();
  if (!user) throw new AuthError("Authentication required", 401);
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth();
  if (user.role !== "admin") throw new AuthError("Admin role required", 403);
  return user;
}
