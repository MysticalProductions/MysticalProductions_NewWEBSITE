import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError, type ZodType } from "zod";
import {
  AuthError,
  requireAdmin as assertAdmin,
  requireAuth as assertAuth,
  type SessionUser,
} from "@backend/auth/session";
import { EnvConfigError } from "@backend/env";

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data, error: null }, { status });
}

export async function requireAuth(): Promise<{ user: SessionUser } | { error: NextResponse }> {
  try {
    const user = await assertAuth();
    return { user };
  } catch (err) {
    return { error: handleRouteError(err) };
  }
}

export async function requireAdmin(): Promise<{ user: SessionUser } | { error: NextResponse }> {
  try {
    const user = await assertAdmin();
    return { user };
  } catch (err) {
    return { error: handleRouteError(err) };
  }
}

export async function parseJson<T>(
  req: Request,
  schema: ZodType<T>,
): Promise<{ data: T } | { error: NextResponse }> {
  try {
    const body = await req.json();
    const data = schema.parse(body);
    return { data };
  } catch (err) {
    if (err instanceof SyntaxError) {
      return { error: NextResponse.json({ data: null, error: "Invalid JSON body" }, { status: 400 }) };
    }
    return { error: handleRouteError(err) };
  }
}

export function handleRouteError(err: unknown) {
  unstable_rethrow(err);
  if (err instanceof AuthError || err instanceof EnvConfigError || err instanceof HttpError) {
    return NextResponse.json({ data: null, error: err.message }, { status: err.status });
  }
  if (err instanceof ZodError) {
    const fieldErrors = err.issues
      .map((i) => `${i.path.join(".") || "body"}: ${i.message}`)
      .join("; ");
    console.error("[API ZodError]", fieldErrors);
    return NextResponse.json(
      { data: null, error: `Validation failed: ${fieldErrors}`, details: err.flatten() },
      { status: 400 },
    );
  }
  const mongoErr = err as { code?: number; name?: string; keyValue?: Record<string, unknown> };
  if (mongoErr?.code === 11000) {
    const fields = mongoErr.keyValue ? Object.keys(mongoErr.keyValue).join(", ") : "record";
    return NextResponse.json({ data: null, error: `Duplicate ${fields}` }, { status: 409 });
  }
  if (mongoErr?.name === "CastError") {
    return NextResponse.json({ data: null, error: "Invalid record ID" }, { status: 400 });
  }
  if (mongoErr?.name === "ValidationError") {
    const msg = err instanceof Error ? err.message : "Database validation failed";
    console.error("[API Mongoose ValidationError]", msg);
    return NextResponse.json({ data: null, error: msg }, { status: 400 });
  }
  if (mongoErr?.name === "MongooseServerSelectionError" || mongoErr?.name === "MongoNetworkError") {
    return NextResponse.json(
      {
        data: null,
        error: "Cannot reach MongoDB Atlas — whitelist your current IP (or 0.0.0.0/0) in Atlas Network Access.",
      },
      { status: 503 },
    );
  }
  console.error("[API Error]", err);
  return NextResponse.json({ data: null, error: "Internal server error" }, { status: 500 });
}
