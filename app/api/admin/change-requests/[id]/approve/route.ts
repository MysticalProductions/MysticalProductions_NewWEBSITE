import { NextResponse, type NextRequest } from "next/server";
import { handleRouteError, requireAdmin } from "@backend/api/http";
import { reviewDecisionSchema } from "@backend/validators";
import { approveChangeRequest } from "@backend/workflow/change-requests";

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const { id } = await ctx.params;
    const raw = await request.json().catch(() => ({}));
    const { reviewComment } = reviewDecisionSchema.parse(raw);
    const result = await approveChangeRequest({
      admin: auth.user,
      requestId: id,
      reviewComment,
    });
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
