import { NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { connectDb } from "@backend/db";
import { AboutPageModel } from "@backend/db/models";
import { DEFAULT_ABOUT_PAGE_DATA, type AboutPageData } from "@backend/db/about-defaults";
import { ok, handleRouteError, requireAuth } from "@backend/api/http";

export async function GET() {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    await connectDb();
    const doc = await AboutPageModel.findOne({ slug: "main" }).lean<{
      dataJson?: Partial<AboutPageData>;
    }>();

    const merged: AboutPageData = {
      story: { ...DEFAULT_ABOUT_PAGE_DATA.story, ...(doc?.dataJson?.story ?? {}) },
      stats: doc?.dataJson?.stats?.length ? doc.dataJson.stats : DEFAULT_ABOUT_PAGE_DATA.stats,
      journey: { ...DEFAULT_ABOUT_PAGE_DATA.journey, ...(doc?.dataJson?.journey ?? {}) },
      whyUs: {
        ...DEFAULT_ABOUT_PAGE_DATA.whyUs,
        ...(doc?.dataJson?.whyUs ?? {}),
        cards: doc?.dataJson?.whyUs?.cards?.length
          ? doc.dataJson.whyUs.cards
          : DEFAULT_ABOUT_PAGE_DATA.whyUs.cards,
      },
      leadership: {
        ...DEFAULT_ABOUT_PAGE_DATA.leadership,
        ...(doc?.dataJson?.leadership ?? {}),
        founders: doc?.dataJson?.leadership?.founders?.length
          ? doc.dataJson.leadership.founders
          : DEFAULT_ABOUT_PAGE_DATA.leadership.founders,
      },
      mentors: {
        ...DEFAULT_ABOUT_PAGE_DATA.mentors,
        ...(doc?.dataJson?.mentors ?? {}),
        items: doc?.dataJson?.mentors?.items?.length
          ? doc.dataJson.mentors.items
          : DEFAULT_ABOUT_PAGE_DATA.mentors.items,
      },
      credentials: {
        ...DEFAULT_ABOUT_PAGE_DATA.credentials,
        ...(doc?.dataJson?.credentials ?? {}),
        cards: doc?.dataJson?.credentials?.cards?.length
          ? doc.dataJson.credentials.cards
          : DEFAULT_ABOUT_PAGE_DATA.credentials.cards,
      },
      contact: { ...DEFAULT_ABOUT_PAGE_DATA.contact, ...(doc?.dataJson?.contact ?? {}) },
      office: { ...DEFAULT_ABOUT_PAGE_DATA.office, ...(doc?.dataJson?.office ?? {}) },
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
    const body = (await req.json()) as { data?: AboutPageData };
    const payload = body?.data ?? DEFAULT_ABOUT_PAGE_DATA;

    await AboutPageModel.findOneAndUpdate(
      { slug: "main" },
      {
        slug: "main",
        dataJson: payload,
        updatedBy: auth.user.email,
      },
      { upsert: true, new: true },
    );

    revalidateTag("about", { expire: 0 });
    revalidatePath("/about");
    revalidatePath("/contact-us");

    return ok({ saved: true, data: payload });
  } catch (err) {
    return handleRouteError(err);
  }
}
