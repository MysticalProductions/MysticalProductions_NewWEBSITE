import type { NextRequest } from "next/server";
import { requireAuth } from "@backend/auth/session";
import { handleRouteError, ok } from "@backend/api/http";
import { createPresignedUploadUrl } from "@backend/s3/client";
import { presignMediaSchema } from "@backend/validators";

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = presignMediaSchema.parse(await request.json());
    const signed = await createPresignedUploadUrl(body);
    return ok(signed);
  } catch (err) {
    return handleRouteError(err);
  }
}
