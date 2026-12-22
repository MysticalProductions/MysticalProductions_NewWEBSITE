import { clearSessionCookie } from "@backend/auth/session";
import { handleRouteError, ok } from "@backend/api/http";

export async function POST() {
  try {
    await clearSessionCookie();
    return ok({ loggedOut: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
