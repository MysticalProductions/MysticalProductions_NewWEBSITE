import { connectDb } from "@backend/db";
import { DemoRequestModel } from "@backend/db/models";
import { ok, handleRouteError, requireAuth } from "@backend/api/http";

export async function GET() {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    await connectDb();

    const rows = await DemoRequestModel.find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    const items = rows.map((r) => ({
      id: String(r._id),
      fullName: String(r.fullName ?? ""),
      email: String(r.email ?? ""),
      company: String(r.company ?? ""),
      industry: String(r.industry ?? "Not specified"),
      interest: String(r.interest ?? "VR Safety Training"),
      preferredDate: String(r.preferredDate ?? ""),
      timeWindow: String(r.timeWindow ?? ""),
      details: String(r.details ?? ""),
      status: (r.status as "new" | "contacted" | "scheduled" | "archived") ?? "new",
      notifiedEmail: String(r.notifiedEmail ?? ""),
      emailSent: Boolean(r.emailSent),
      emailError: String(r.emailError ?? ""),
      createdAt: r.createdAt ? new Date(r.createdAt as Date).toISOString() : new Date().toISOString(),
    }));

    return ok({ items });
  } catch (err) {
    return handleRouteError(err);
  }
}
