import { NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { connectDb } from "@backend/db";
import { XrPageModel } from "@backend/db/models";
import { DEFAULT_XR_PAGE_DATA, type XrPageData } from "@backend/db/xr-defaults";
import { ok, handleRouteError, requireAuth } from "@backend/api/http";

export async function GET() {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    await connectDb();
    const doc = await XrPageModel.findOne({ slug: "main" }).lean<{
      dataJson?: Partial<XrPageData>;
    }>();

    const merged: XrPageData = {
      hero: { ...DEFAULT_XR_PAGE_DATA.hero, ...(doc?.dataJson?.hero ?? {}) },
      capabilitiesHeader: {
        ...DEFAULT_XR_PAGE_DATA.capabilitiesHeader,
        ...(doc?.dataJson?.capabilitiesHeader ?? {}),
      },
      capabilities: doc?.dataJson?.capabilities?.length
        ? doc.dataJson.capabilities
        : DEFAULT_XR_PAGE_DATA.capabilities,
      ecosystemHeader: {
        ...DEFAULT_XR_PAGE_DATA.ecosystemHeader,
        ...(doc?.dataJson?.ecosystemHeader ?? {}),
      },
      pillars: doc?.dataJson?.pillars?.length
        ? doc.dataJson.pillars
        : DEFAULT_XR_PAGE_DATA.pillars,
    };

    return ok({ data: merged });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    await connectDb();
    const body = (await req.json()) as { data?: XrPageData };
    const payload = body?.data ?? DEFAULT_XR_PAGE_DATA;

    await XrPageModel.findOneAndUpdate(
      { slug: "main" },
      {
        slug: "main",
        dataJson: payload,
        updatedBy: auth.user.email,
      },
      { upsert: true, new: true },
    );

    revalidateTag("xr", { expire: 0 });
    revalidatePath("/xr-technology");

    return ok({ saved: true, data: payload });
  } catch (err) {
    return handleRouteError(err);
  }
}
