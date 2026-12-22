import { requireAuth } from "@backend/auth/session";
import { handleRouteError, ok } from "@backend/api/http";

export async function GET() {
  try {
    const user = await requireAuth();
    return ok(user);
  } catch (err) {
    return handleRouteError(err);
  }
}
