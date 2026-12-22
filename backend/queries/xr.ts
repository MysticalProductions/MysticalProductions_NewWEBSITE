import { unstable_cache } from "next/cache";
import { connectDb } from "@backend/db";
import { XrPageModel } from "@backend/db/models";
import { DEFAULT_XR_PAGE_DATA, type XrPageData } from "@backend/db/xr-defaults";

const fetchXrPageData = unstable_cache(
  async (): Promise<XrPageData> => {
    try {
      await connectDb();
      const doc = await XrPageModel.findOne({ slug: "main" }).lean<{
        dataJson?: Partial<XrPageData>;
      }>();

      if (!doc?.dataJson) return DEFAULT_XR_PAGE_DATA;

      return {
        hero: { ...DEFAULT_XR_PAGE_DATA.hero, ...(doc.dataJson.hero ?? {}) },
        capabilitiesHeader: {
          ...DEFAULT_XR_PAGE_DATA.capabilitiesHeader,
          ...(doc.dataJson.capabilitiesHeader ?? {}),
        },
        capabilities: doc.dataJson.capabilities?.length
          ? doc.dataJson.capabilities
          : DEFAULT_XR_PAGE_DATA.capabilities,
        ecosystemHeader: {
          ...DEFAULT_XR_PAGE_DATA.ecosystemHeader,
          ...(doc.dataJson.ecosystemHeader ?? {}),
        },
        pillars: doc.dataJson.pillars?.length
          ? doc.dataJson.pillars
          : DEFAULT_XR_PAGE_DATA.pillars,
      };
    } catch {
      return DEFAULT_XR_PAGE_DATA;
    }
  },
  ["xr-page-data"],
  { tags: ["xr"], revalidate: 300 },
);

export async function getXrPageData(): Promise<XrPageData> {
  return fetchXrPageData();
}
