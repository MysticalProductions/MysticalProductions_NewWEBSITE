import mongoose, { Schema, type Model, type SchemaOptions } from "mongoose";

export const USER_ROLES = ["editor", "admin"] as const;
export const MEDIA_FOLDERS = [
  "home",
  "case_study",
  "hse_training",
  "industries",
  "xr_tech",
  "product",
  "about",
  "contact_us",
] as const;
export const CHANGE_ACTIONS = ["create", "update", "delete"] as const;
export const CHANGE_STATUSES = ["pending_review", "approved_pushed", "rejected"] as const;
export const CONTENT_STATUSES = ["draft", "pending_review", "published"] as const;
export const BLOG_SORT_MODES = ["by_industry", "by_date", "custom"] as const;
export const HSE_CATEGORIES = [
  "Work at Height",
  "LOTO & Electrical",
  "Confined Space",
  "Fire & Chemical",
  "Lifting",
  "Arc Flash",
] as const;

const baseOptions: SchemaOptions = {
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      delete ret._id;
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      delete ret._id;
      return ret;
    },
  },
};

function getOrCreateModel(name: string, schema: Schema): Model<Record<string, unknown>> {
  if (process.env.NODE_ENV !== "production") {
    if (mongoose.models[name]) {
      mongoose.deleteModel(name);
    }
    if (mongoose.connection.models[name]) {
      mongoose.connection.deleteModel(name);
    }
  }
  return (
    (mongoose.models[name] as Model<Record<string, unknown>> | undefined) ??
    mongoose.model<Record<string, unknown>>(name, schema, name)
  );
}

// 1. users
const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: USER_ROLES, default: "editor", required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { ...baseOptions, timestamps: true },
);

// 2. media_assets
const MediaAssetSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: null },
    videoUrl: { type: String, default: null },
    s3Key: { type: String, default: null },
    folder: { type: String, enum: MEDIA_FOLDERS, default: "home", required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "users", default: null },
    createdAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 3. change_requests
const ChangeRequestSchema = new Schema(
  {
    targetTable: { type: String, required: true },
    targetRecordId: { type: String, default: null },
    action: { type: String, enum: CHANGE_ACTIONS, required: true },
    draftSaved: { type: Schema.Types.Mixed, required: true },
    status: { type: String, enum: CHANGE_STATUSES, default: "pending_review", required: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: "users", required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "users", default: null },
    reviewComment: { type: String, default: null },
    submittedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date, default: null },
  },
  baseOptions,
);

// 4. industry_leaders
const IndustryLeaderSchema = new Schema(
  {
    companyName: { type: String, required: true },
    logoImageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    showOnAll: { type: Boolean, default: false },
    showOnHome: { type: Boolean, default: true },
    showOnHse: { type: Boolean, default: false },
    showOnIndustries: { type: Boolean, default: false },
    showOnCaseStudies: { type: Boolean, default: false },
    showOnXrTechnology: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  baseOptions,
);

// 5. our_solutions
const OurSolutionSchema = new Schema(
  {
    title: { type: String, required: true },
    badgeText: { type: String, default: "" },
    description: { type: String, required: true },
    imageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    ctaLink: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  baseOptions,
);

// 6. homepage_featured_case_studies
const HomepageFeaturedCaseStudySchema = new Schema(
  {
    caseStudyId: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
  },
  baseOptions,
);

// 7. home_testimonials (1..10)
const HomeTestimonialSchema = new Schema(
  {
    slotNumber: { type: Number, required: true, unique: true, min: 1, max: 10 },
    authorName: { type: String, required: true },
    roleOrCompany: { type: String, required: true },
    quoteText: { type: String, required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 8. home_faqs (1..5)
const HomeFaqSchema = new Schema(
  {
    slotNumber: { type: Number, required: true, unique: true, min: 1, max: 5 },
    faqQuestion: { type: String, required: true },
    faqAnswer: { type: String, required: true },
    isDefaultOpen: { type: Boolean, default: false },
    updatedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 9. blogs
const BlogSchema = new Schema(
  {
    title: { type: String, required: true },
    industry: { type: String, required: true },
    coverImageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    redirectUrl: { type: String, required: true },
    customOrder: { type: Number, default: null },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 10. homepage_blog_settings (singleton singletonId = 1)
const HomepageBlogSettingsSchema = new Schema(
  {
    singletonId: { type: Number, default: 1, unique: true },
    sortMode: { type: String, enum: BLOG_SORT_MODES, default: "by_date" },
    filterIndustry: { type: String, default: null },
    displayLimit: { type: Number, default: 3 },
    viewAllUrl: { type: String, default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: "users", default: null },
  },
  baseOptions,
);

// 11. hse_high_consequence_drills
const HseHighConsequenceDrillSchema = new Schema(
  {
    badgeLabel: { type: String, required: true },
    cardTitle: { type: String, required: true },
    shortDesc: { type: String, required: true },
    imageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    linkedModuleId: { type: Schema.Types.ObjectId, ref: "hse_modules", default: null },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  baseOptions,
);

// 12. hse_featured_case_studies
const HseFeaturedCaseStudySchema = new Schema(
  {
    caseStudyId: { type: Schema.Types.ObjectId, ref: "case_studies", required: true },
    sortOrder: { type: Number, default: 0 },
  },
  baseOptions,
);

// 13. hse_modules
const HseModuleSchema = new Schema(
  {
    title: { type: String, required: true },
    category: { type: String, enum: HSE_CATEGORIES, required: true },
    badgeTag: { type: String, required: true },
    shortDesc: { type: String, required: true },
    durationMins: { type: Number, default: 25 },
    trainingMode: { type: String, default: "Learn / Test" },
    hardwareSync: { type: Boolean, default: false },
    imageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    updatedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 14. main_industry_page
const MainIndustryPageSchema = new Schema(
  {
    industryId: { type: String, required: true, unique: true },
    sortOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "users", default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 15. industries
const IndustrySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true },
    cardSubtitle: { type: String, required: true },
    navIcon: { type: String, default: "" },
    cardImageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    heroBadge: { type: String, default: "" },
    heroTitle: { type: String, default: "" },
    heroSubtitle: { type: String, default: "" },
    heroBody: { type: String, default: "" },
    heroCtaLabel: { type: String, default: "BOOK SECTOR DEMO" },
    heroImageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    kpisJson: { type: Schema.Types.Mixed, default: [] },
    status: { type: String, enum: CONTENT_STATUSES, default: "published" },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "users", default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 16. industry_training_portfolio
const IndustryTrainingPortfolioSchema = new Schema(
  {
    industryId: { type: Schema.Types.ObjectId, ref: "industries", required: true, index: true },
    badgeTag: { type: String, required: true },
    title: { type: String, required: true },
    shortDesc: { type: String, required: true },
    durationTime: { type: String, default: "25 mins · Multi-User" },
    imageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    linkedHseModuleId: { type: Schema.Types.ObjectId, ref: "hse_modules", default: null },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  baseOptions,
);

// 17. industry_featured_case_studies
const IndustryFeaturedCaseStudySchema = new Schema(
  {
    industryId: { type: Schema.Types.ObjectId, ref: "industries", required: true, index: true },
    caseStudyId: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
  },
  baseOptions,
);

// 18. industry_compliance_steps
const IndustryComplianceStepSchema = new Schema(
  {
    industryId: { type: Schema.Types.ObjectId, ref: "industries", required: true, index: true },
    titleMain: { type: String, required: true },
    stepNumber: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  baseOptions,
);

// 19. industry_compliance_demo_card (1-to-1 per industry)
const IndustryComplianceDemoCardSchema = new Schema(
  {
    industryId: { type: Schema.Types.ObjectId, ref: "industries", required: true, unique: true },
    badgeText: { type: String, required: true },
    cardTitle: { type: String, required: true },
    highlightTags: { type: String, default: "" },
    bulletPoints: { type: [String], default: [] },
    ctaLabel: { type: String, default: "SCHEDULE SECTOR DEMO ↗" },
    isActive: { type: Boolean, default: true },
    updatedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 20. case_studies (Updated v2 schema)
const CaseStudySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    industryId: { type: Schema.Types.ObjectId, ref: "industries", default: null, index: true },
    moduleTag: { type: String, required: true },
    clientName: { type: String, required: true },
    eyebrowBadge: { type: String, required: true },
    heading: { type: String, required: true },
    summary: { type: String, required: true },
    coverImageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    heroVideoId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    cardTags: { type: String, default: "" },
    metaPlatform: { type: String, default: "" },
    metaTimeline: { type: String, default: "" },
    metaRegion: { type: String, default: "" },
    isHeroFeatured: { type: Boolean, default: false },
    resultsKpisJson: { type: Schema.Types.Mixed, default: [] },
    overviewBody: { type: String, default: "" },
    targetWorkforce: { type: String, default: "" },
    projectType: { type: String, default: "" },
    projectYear: { type: Number, default: 2025 },
    challengesJson: { type: [String], default: [] },
    solutionsJson: { type: [String], default: [] },
    techStackJson: { type: Schema.Types.Mixed, default: [] },
    ctaTitle: { type: String, default: "" },
    ctaSubtitle: { type: String, default: "" },
    ctaButtonLabel: { type: String, default: "REQUEST SIMILAR DEPLOYMENT ↗" },
    status: { type: String, enum: CONTENT_STATUSES, default: "published" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "users", default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 21. case_study_highlights
const CaseStudyHighlightSchema = new Schema(
  {
    caseStudyId: { type: Schema.Types.ObjectId, ref: "case_studies", required: true, index: true },
    title: { type: String, required: true },
    imageId: { type: Schema.Types.ObjectId, ref: "media_assets", default: null },
    sortOrder: { type: Number, default: 0 },
  },
  baseOptions,
);

// 22. page_kpis (Hero + 4-KPI strip for VR Safety Training & Case Studies main pages)
const PageKpisSchema = new Schema(
  {
    pageKey: { type: String, required: true, unique: true, enum: ["hse", "case_studies"] },
    kpisJson: { type: Schema.Types.Mixed, default: [] },
    heroJson: { type: Schema.Types.Mixed, default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  baseOptions,
);

// 23. demo_requests (Public Book a Demo leads)
const DemoRequestSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    company: { type: String, required: true, trim: true },
    industry: { type: String, default: "Not specified", trim: true },
    interest: { type: String, default: "VR Safety Training", trim: true },
    preferredDate: { type: String, default: "" },
    timeWindow: { type: String, default: "" },
    details: { type: String, default: "" },
    status: {
      type: String,
      enum: ["new", "contacted", "scheduled", "archived"],
      default: "new",
    },
    notifiedEmail: { type: String, default: "" },
    emailSent: { type: Boolean, default: false },
    emailError: { type: String, default: "" },
  },
  { ...baseOptions, timestamps: true },
);

// 24. site_settings (Key-value admin settings, e.g., demo notification recipient email)
const SiteSettingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: String, default: "", trim: true },
    updatedBy: { type: String, default: "" },
  },
  { ...baseOptions, timestamps: true },
);

// 25. about_page (Single-document CMS config for About & Contact Us pages)
const AboutPageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, default: "main" },
    dataJson: { type: Schema.Types.Mixed, default: null },
    updatedBy: { type: String, default: "" },
  },
  { ...baseOptions, timestamps: true },
);

// 26. xr_page (Single-document CMS config for XR Technologies page)
const XrPageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, default: "main" },
    dataJson: { type: Schema.Types.Mixed, default: null },
    updatedBy: { type: String, default: "" },
  },
  { ...baseOptions, timestamps: true },
);

export const UserModel = getOrCreateModel("users", UserSchema);
export const MediaAssetModel = getOrCreateModel("media_assets", MediaAssetSchema);
export const ChangeRequestModel = getOrCreateModel("change_requests", ChangeRequestSchema);
export const IndustryLeaderModel = getOrCreateModel("industry_leaders", IndustryLeaderSchema);
export const OurSolutionModel = getOrCreateModel("our_solutions", OurSolutionSchema);
export const HomepageFeaturedCaseStudyModel = getOrCreateModel(
  "homepage_featured_case_studies",
  HomepageFeaturedCaseStudySchema,
);
export const HomeTestimonialModel = getOrCreateModel("home_testimonials", HomeTestimonialSchema);
export const HomeFaqModel = getOrCreateModel("home_faqs", HomeFaqSchema);
export const BlogModel = getOrCreateModel("blogs", BlogSchema);
export const HomepageBlogSettingsModel = getOrCreateModel(
  "homepage_blog_settings",
  HomepageBlogSettingsSchema,
);
export const HseHighConsequenceDrillModel = getOrCreateModel(
  "hse_high_consequence_drills",
  HseHighConsequenceDrillSchema,
);
export const HseFeaturedCaseStudyModel = getOrCreateModel(
  "hse_featured_case_studies",
  HseFeaturedCaseStudySchema,
);
export const HseModuleModel = getOrCreateModel("hse_modules", HseModuleSchema);
export const MainIndustryPageModel = getOrCreateModel("main_industry_page", MainIndustryPageSchema);
export const IndustryModel = getOrCreateModel("industries", IndustrySchema);
export const IndustryTrainingPortfolioModel = getOrCreateModel(
  "industry_training_portfolio",
  IndustryTrainingPortfolioSchema,
);
export const IndustryFeaturedCaseStudyModel = getOrCreateModel(
  "industry_featured_case_studies",
  IndustryFeaturedCaseStudySchema,
);
export const IndustryComplianceStepModel = getOrCreateModel(
  "industry_compliance_steps",
  IndustryComplianceStepSchema,
);
export const IndustryComplianceDemoCardModel = getOrCreateModel(
  "industry_compliance_demo_card",
  IndustryComplianceDemoCardSchema,
);
export const CaseStudyModel = getOrCreateModel("case_studies", CaseStudySchema);
export const CaseStudyHighlightModel = getOrCreateModel(
  "case_study_highlights",
  CaseStudyHighlightSchema,
);
export const PageKpisModel = getOrCreateModel("page_kpis", PageKpisSchema);
export const DemoRequestModel = getOrCreateModel("demo_requests", DemoRequestSchema);
export const SiteSettingModel = getOrCreateModel("site_settings", SiteSettingSchema);
export const AboutPageModel = getOrCreateModel("about_page", AboutPageSchema);
export const XrPageModel = getOrCreateModel("xr_page", XrPageSchema);

export const CMS_MODELS = {
  industry_leaders: IndustryLeaderModel,
  our_solutions: OurSolutionModel,
  homepage_featured_case_studies: HomepageFeaturedCaseStudyModel,
  home_testimonials: HomeTestimonialModel,
  home_faqs: HomeFaqModel,
  blogs: BlogModel,
  homepage_blog_settings: HomepageBlogSettingsModel,
  hse_high_consequence_drills: HseHighConsequenceDrillModel,
  hse_featured_case_studies: HseFeaturedCaseStudyModel,
  hse_modules: HseModuleModel,
  main_industry_page: MainIndustryPageModel,
  industries: IndustryModel,
  industry_training_portfolio: IndustryTrainingPortfolioModel,
  industry_featured_case_studies: IndustryFeaturedCaseStudyModel,
  industry_compliance_steps: IndustryComplianceStepModel,
  industry_compliance_demo_card: IndustryComplianceDemoCardModel,
  case_studies: CaseStudyModel,
  case_study_highlights: CaseStudyHighlightModel,
  page_kpis: PageKpisModel,
  about_page: AboutPageModel,
  xr_page: XrPageModel,
} as const;

export type CmsTableName = keyof typeof CMS_MODELS;
