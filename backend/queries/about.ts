import { unstable_cache } from "next/cache";
import { connectDb } from "@backend/db";
import { AboutPageModel } from "@backend/db/models";
import { DEFAULT_ABOUT_PAGE_DATA, type AboutPageData } from "@backend/db/about-defaults";

const fetchAboutPageData = unstable_cache(
  async (): Promise<AboutPageData> => {
    try {
      await connectDb();
      const doc = await AboutPageModel.findOne({ slug: "main" }).lean<{
        dataJson?: Partial<AboutPageData>;
      }>();

      if (!doc?.dataJson) return DEFAULT_ABOUT_PAGE_DATA;

      const storyHero =
        !doc.dataJson.story?.heroImageUrl ||
        doc.dataJson.story.heroImageUrl === "/images/hse/hero-vr-loto.png"
          ? DEFAULT_ABOUT_PAGE_DATA.story.heroImageUrl
          : doc.dataJson.story.heroImageUrl;

      return {
        story: {
          ...DEFAULT_ABOUT_PAGE_DATA.story,
          ...(doc.dataJson.story ?? {}),
          heroImageUrl: storyHero,
        },
        stats: doc.dataJson.stats?.length
          ? doc.dataJson.stats
          : DEFAULT_ABOUT_PAGE_DATA.stats,
        journey: { ...DEFAULT_ABOUT_PAGE_DATA.journey, ...(doc.dataJson.journey ?? {}) },
        whyUs: {
          ...DEFAULT_ABOUT_PAGE_DATA.whyUs,
          ...(doc.dataJson.whyUs ?? {}),
          cards: doc.dataJson.whyUs?.cards?.length
            ? doc.dataJson.whyUs.cards
            : DEFAULT_ABOUT_PAGE_DATA.whyUs.cards,
        },
        leadership: {
          ...DEFAULT_ABOUT_PAGE_DATA.leadership,
          ...(doc.dataJson.leadership ?? {}),
          founders: doc.dataJson.leadership?.founders?.length
            ? doc.dataJson.leadership.founders
            : DEFAULT_ABOUT_PAGE_DATA.leadership.founders,
        },
        mentors: {
          ...DEFAULT_ABOUT_PAGE_DATA.mentors,
          ...(doc.dataJson.mentors ?? {}),
          items: doc.dataJson.mentors?.items?.length
            ? doc.dataJson.mentors.items
            : DEFAULT_ABOUT_PAGE_DATA.mentors.items,
        },
        credentials: {
          ...DEFAULT_ABOUT_PAGE_DATA.credentials,
          ...(doc.dataJson.credentials ?? {}),
          cards: doc.dataJson.credentials?.cards?.length
            ? doc.dataJson.credentials.cards
            : DEFAULT_ABOUT_PAGE_DATA.credentials.cards,
        },
        contact: { ...DEFAULT_ABOUT_PAGE_DATA.contact, ...(doc.dataJson.contact ?? {}) },
        office: { ...DEFAULT_ABOUT_PAGE_DATA.office, ...(doc.dataJson.office ?? {}) },
      };
    } catch {
      return DEFAULT_ABOUT_PAGE_DATA;
    }
  },
  ["about-page-data-v2"],
  { tags: ["about"], revalidate: 300 },
);

export async function getAboutPageData(): Promise<AboutPageData> {
  return fetchAboutPageData();
}
