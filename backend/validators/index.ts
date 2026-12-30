import { z } from "zod";
import {
  BLOG_SORT_MODES,
  CONTENT_STATUSES,
  HSE_CATEGORIES,
  MEDIA_FOLDERS,
  USER_ROLES,
} from "@backend/db/models";

const objectIdOrNull = z.string().min(1).nullable().optional();

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const createUserSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(USER_ROLES).default("editor"),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  role: z.enum(USER_ROLES).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).optional(),
});

export const presignMediaSchema = z
  .object({
    folder: z.enum(MEDIA_FOLDERS),
    filename: z.string().min(1).max(200),
    contentType: z.string().min(3),
  })
  .superRefine((data, ctx) => {
    const isVideo = data.contentType.startsWith("video/");
    if (!isVideo) {
      const isWebpMime = data.contentType.toLowerCase() === "image/webp";
      const isWebpExt = data.filename.toLowerCase().endsWith(".webp");
      if (!isWebpMime || !isWebpExt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contentType"],
          message: "Only .webp images are allowed. Please upload a WebP image.",
        });
      }
    }
  });

const mediaUrlOrPath = z
  .string()
  .min(1)
  .refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), "Must be a valid URL or /path")
  .nullable()
  .optional();

export const createMediaSchema = z.object({
  title: z.string().min(1).max(200),
  imageUrl: mediaUrlOrPath,
  videoUrl: mediaUrlOrPath,
  s3Key: z.string().min(1).nullable().optional(),
  folder: z.enum(MEDIA_FOLDERS),
});

export const reviewDecisionSchema = z.object({
  reviewComment: z.string().max(1000).optional(),
});

export const kpiItemSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
  subtext: z.string().optional(),
});

export const CMS_VALIDATORS = {
  industry_leaders: z.object({
    companyName: z.string().min(1).max(160),
    logoImageId: objectIdOrNull,
    showOnAll: z.boolean().default(false),
    showOnHome: z.boolean().default(false),
    showOnHse: z.boolean().default(false),
    showOnIndustries: z.boolean().default(false),
    showOnCaseStudies: z.boolean().default(false),
    showOnXrTechnology: z.boolean().default(false),
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
  our_solutions: z.object({
    title: z.string().min(1).max(160),
    badgeText: z.string().max(80).default(""),
    description: z.string().min(1),
    imageId: objectIdOrNull,
    ctaLink: z.string().min(1),
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
  homepage_featured_case_studies: z.object({
    caseStudyId: z.string().min(1),
    sortOrder: z.number().int().default(0),
  }),
  home_testimonials: z.object({
    slotNumber: z.number().int().min(1).max(10),
    authorName: z.string().min(1).max(120),
    roleOrCompany: z.string().min(1).max(160),
    quoteText: z.string().min(1),
  }),
  home_faqs: z.object({
    slotNumber: z.number().int().min(1).max(5),
    faqQuestion: z.string().min(1),
    faqAnswer: z.string().min(1),
    isDefaultOpen: z.boolean().default(false),
  }),
  blogs: z.object({
    title: z.string().min(1),
    industry: z.string().min(1).max(80),
    coverImageId: objectIdOrNull,
    redirectUrl: z.string().min(1),
    customOrder: z.number().int().nullable().optional(),
    isPublished: z.boolean().default(true),
    publishedAt: z.string().datetime().optional(),
  }),
  homepage_blog_settings: z.object({
    sortMode: z.enum(BLOG_SORT_MODES),
    filterIndustry: z.string().max(80).nullable().optional(),
    displayLimit: z.number().int().min(1).max(12).default(3),
    viewAllUrl: z.string().trim().max(500).nullable().optional(),
  }),
  hse_modules: z.object({
    title: z.string().min(1).max(180),
    category: z.enum(HSE_CATEGORIES),
    badgeTag: z.string().min(1).max(80),
    shortDesc: z.string().min(1),
    durationMins: z.number().int().min(1).default(25),
    trainingMode: z.string().min(1).max(80).default("Learn / Test"),
    hardwareSync: z.boolean().default(false),
    imageId: objectIdOrNull,
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
  hse_high_consequence_drills: z.object({
    badgeLabel: z.string().min(1).max(80),
    cardTitle: z.string().min(1).max(160),
    shortDesc: z.string().min(1),
    imageId: objectIdOrNull,
    linkedModuleId: objectIdOrNull,
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
  hse_featured_case_studies: z.object({
    caseStudyId: z.string().min(1),
    sortOrder: z.number().int().default(0),
  }),
  industries: z.object({
    slug: z.string().min(1).max(120).regex(/^[a-z0-9-]+$/),
    name: z.string().min(1).max(140),
    cardSubtitle: z.string().min(1).max(240),
    navIcon: z.string().max(40).default(""),
    cardImageId: objectIdOrNull,
    heroBadge: z.string().max(120).default(""),
    heroTitle: z.string().min(1),
    heroSubtitle: z.string().default(""),
    heroBody: z.string().default(""),
    heroCtaLabel: z.string().max(80).default("BOOK SECTOR DEMO"),
    heroImageId: objectIdOrNull,
    kpisJson: z.array(kpiItemSchema).default([]),
    status: z.enum(CONTENT_STATUSES).default("draft"),
    isActive: z.boolean().default(true),
  }),
  main_industry_page: z.object({
    industryId: z.string().min(1),
    sortOrder: z.number().int().default(0),
    isVisible: z.boolean().default(true),
  }),
  industry_training_portfolio: z.object({
    industryId: z.string().min(1),
    badgeTag: z.string().min(1).max(80),
    title: z.string().min(1).max(160),
    shortDesc: z.string().min(1),
    durationTime: z.string().max(80).default("25 mins"),
    imageId: objectIdOrNull,
    linkedHseModuleId: objectIdOrNull,
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
  industry_featured_case_studies: z.object({
    industryId: z.string().min(1),
    caseStudyId: z.string().min(1),
    sortOrder: z.number().int().default(0),
  }),
  industry_compliance_steps: z.object({
    industryId: z.string().min(1),
    titleMain: z.string().min(1).max(180),
    stepNumber: z.string().min(1).max(10),
    title: z.string().min(1).max(160),
    description: z.string().min(1),
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
  industry_compliance_demo_card: z.object({
    industryId: z.string().min(1),
    badgeText: z.string().min(1).max(120),
    cardTitle: z.string().min(1).max(200),
    highlightTags: z.string().max(260).default(""),
    bulletPoints: z.array(z.string()).default([]),
    ctaLabel: z.string().max(80).default("SCHEDULE SECTOR DEMO ↗"),
    isActive: z.boolean().default(true),
  }),
  case_studies: z.object({
    slug: z.string().min(1).max(140).regex(/^[a-z0-9-]+$/),
    industryId: objectIdOrNull,
    moduleTag: z.string().min(1).max(100),
    clientName: z.string().min(1).max(140),
    eyebrowBadge: z.string().min(1).max(140),
    heading: z.string().min(1),
    summary: z.string().min(1),
    coverImageId: objectIdOrNull,
    heroVideoId: objectIdOrNull,
    cardTags: z.string().max(240).default(""),
    metaPlatform: z.string().max(160).default(""),
    metaTimeline: z.string().max(80).default(""),
    metaRegion: z.string().max(120).default(""),
    isHeroFeatured: z.boolean().default(false),
    resultsKpisJson: z.array(kpiItemSchema).default([]),
    overviewBody: z.string().default(""),
    targetWorkforce: z.string().max(140).default(""),
    projectType: z.string().max(140).default(""),
    projectYear: z.number().int().min(2000).max(2100).default(2025),
    challengesJson: z.array(z.string()).default([]),
    solutionsJson: z.array(z.string()).default([]),
    techStackJson: z
      .array(
        z.union([
          z.string(),
          z.object({
            name: z.string().min(1),
            imageUrl: z.string().nullable().optional(),
          }),
        ]),
      )
      .default([]),
    ctaTitle: z.string().default(""),
    ctaSubtitle: z.string().default(""),
    ctaButtonLabel: z.string().max(100).default("REQUEST SIMILAR DEPLOYMENT ↗"),
    status: z.enum(CONTENT_STATUSES).default("draft"),
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
  case_study_highlights: z.object({
    caseStudyId: z.string().min(1),
    title: z.string().min(1).max(160),
    imageId: objectIdOrNull,
    sortOrder: z.number().int().default(0),
  }),
  page_kpis: z.object({
    pageKey: z.enum(["hse", "case_studies"]),
    kpisJson: z.array(kpiItemSchema).min(1).max(4),
    heroJson: z
      .object({
        title: z.string().min(1),
        subtitle: z.string().default(""),
        description: z.string().default(""),
        mediaType: z.enum(["image", "video"]).default("image"),
        mediaUrl: z.string().default(""),
        mediaId: objectIdOrNull,
      })
      .nullable()
      .optional(),
  }),
} as const;

export type ValidatedCmsTable = keyof typeof CMS_VALIDATORS;
