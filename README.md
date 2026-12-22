# Mystical Productions — Website & Admin CMS

Enterprise AR, VR, and **VR Safety Training** platform built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4**, **MongoDB + Mongoose**, and **AWS S3**, deployed on **Vercel**.

- **Live Website:** https://mystical-productions-website.vercel.app
- **Live Admin Panel:** https://mystical-productions-website.vercel.app/admin

---

## Tech Stack

- **Framework:** Next.js 16.5 (Turbopack, Cache Components, `proxy.ts`) + React 19 + TypeScript 5
- **Styling & UI:** Tailwind CSS 4, Inter font, Lucide icons, MagicUI Marquee
- **Database:** MongoDB Atlas + Mongoose 9 (`backend/db/` — 21 collections)
- **Auth & RBAC:** HTTP-only signed JWT cookies (`jose`) + `bcryptjs` password hashing (`admin` / `editor` roles), verified cryptographically in `proxy.ts`
- **Media Storage:** AWS S3 presigned upload & delete pipeline (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
- **Validation:** Zod v4 (`backend/validators/`)
- **Hosting:** Vercel (Frontend + Serverless API routes, auto-deployed from `main`)

---

## Features

### Public Website
- **Home (`/`):** Transparent-to-frosted-glass fixed Navbar, Hero with smooth-scroll CTA, Trusted by Industry Leaders (dynamic per page), Our Solutions (max 3), Industries We Serve (slanted desktop cards / mobile marquee, max 5), Expanding Case Studies showcase (max 4), Testimonials Marquee, 5-item FAQ Accordion, Insights & Resources (max 3), Strategic Support & Footer, and global **Book a Demo** modal.
- **VR Safety Training (`/hse-training`):** Single-page safety training experience with interactive filterable modules inside an internal vertical scroller (9 default + custom modules), all cards triggering Book a Demo.
- **Industries (`/industries/[slug]`):** Dynamic sector pages linked directly from the Navbar Industries dropdown — Hero, 4 KPIs, Critical Sector VR Modules (max 4), Proven Sector Deployments (max 2), Deployment Steps, and Sector Demo Card.
- **Case Studies (`/case-studies` & `/case-studies/[slug]`):** Dropdown-filtered case studies grid inside an internal vertical scroller (6 default + custom reports) with rich detail pages (Hero + 4-col metadata, Project Overview, Challenge/Solution, Project Highlights, Technologies Used with uploaded logo images, and Ready-to-Deploy CTA).

### Admin Panel (`/admin` & `/admin/login`)
- **Role-Based Access:**
  - **Admin:** Direct live publishing with immediate cache invalidation (`revalidateTag(tag, { expire: 0 })` + `revalidatePath("/", "layout")`), approval queue management, and Editor user management.
  - **Editor:** Submits drafts to the `change_requests` review queue for Admin approval.
- **Home Page CMS:** Manage Client Logos (Home / VR Safety Training / Case Studies visibility), Our Solutions (max 3), Home Industries (max 5, reorderable), Featured Case Studies (max 4, reorderable), Testimonials (max 10), FAQs (max 5), and Blogs (max 3 with background images).
- **VR Safety Training CMS:** Add, edit, delete, and reorder VR safety modules (`#1–#6 · First 6` priority badge), with diff-aware draft submission so only modified modules are queued.
- **Industries CMS:** Create/edit/delete industries (auto-synced to Navbar), pick up to 4 VR modules from the VR Safety Training library, pick up to 2 related Case Studies, and edit Compliance Steps & Demo Card.
- **Case Studies CMS:** Full CRUD for Hero, Industry/Region metadata, Overview, Challenge/Solution, Highlights, CTA, and **Technologies Used** with S3 logo uploads.
- **Media Library & Picker:** Upload images/videos to AWS S3 organized by page folder, preview in lightbox, delete from S3 + MongoDB, and reuse any asset anywhere via **Pick from Media Library** with non-blocking recommended pixel dimension hints (`frontend/lib/image-specs.ts`).
- **Desktop Live Preview:** Full-width preview modal with real site Header & Footer before publishing.
- **Users (Admin Only):** View accounts, toggle Active/Disabled, and create/delete Editor accounts (Admin accounts are protected from deletion/creation via both UI and API).

---

## Folder Structure

```text
mystical-productions-website/
├── frontend/
│   ├── components/
│   │   ├── admin/            # AdminStudio, HomeCmsView, HseCmsView, HseIndustriesView,
│   │   │                     # CaseStudiesCmsView, MediaLibraryView, MediaPickerModal,
│   │   │                     # PagePreviewModal, ReviewQueueView, UsersView
│   │   ├── ui/               # BookDemoModal, SmoothScrollLink, MagicUI Marquee
│   │   ├── layout/           # Navbar, Footer, TrustedByLeaders, PreFooterCta
│   │   ├── home/             # ExpandingCaseStudies, TestimonialsMarquee, FaqAccordion
│   │   ├── hse/              # ModulesCatalog (category filter + internal scroller)
│   │   └── case-studies/     # CaseStudiesGrid (dropdown filters + internal scroller)
│   └── lib/
│       ├── admin-api.ts      # Typed Admin CMS, S3 upload, and workflow API client
│       ├── image-specs.ts    # Recommended pixel dimensions & aspect ratios per slot
│       └── utils.ts          # cn() Tailwind class helper
├── backend/
│   ├── db/
│   │   ├── models/index.ts   # 21 Mongoose models (core, home, hse, industries, case_studies)
│   │   ├── index.ts          # Lazy MongoDB Atlas singleton + JSON-safe serializeDoc()
│   │   └── seed.ts           # Initial Admin user + homepage_blog_settings seeder
│   ├── auth/                 # password.ts & session.ts (JWT cookies, requireAuth / requireAdmin)
│   ├── s3/                   # Lazy AWS S3 presigned PUT URL & DeleteObject client
│   ├── validators/           # Zod v4 schemas for auth, users, media, and all CMS collections
│   ├── workflow/             # RBAC change_requests queue + instant cache revalidation
│   ├── api/                  # Unified HTTP response & Mongoose/Zod error handler
│   ├── queries/              # Cache-tagged public queries with built-in fallback data
│   └── env.ts                # Lazy environment variable getters
├── app/
│   ├── page.tsx              # HomePage + home.data.json
│   ├── hse-training/         # VR Safety Training page + data.json
│   ├── industries/[slug]/    # Dynamic industry pages
│   ├── case-studies/         # Case Studies listing + /[slug] detail page + data.json
│   ├── admin/                # Admin Panel + /login
│   ├── api/admin/            # REST API routes (auth, users, media, change-requests, cms)
│   └── (xr-technology|products|about|contact-us)/  # Phase 2 route folders
├── public/images/            # Local brand, hero, logo, industry, HSE, and case study assets
└── proxy.ts                  # Next.js 16 JWT auth proxy for /admin/* & /api/admin/*
```

TypeScript path aliases (`tsconfig.json`):
- `@/*` → project root
- `@frontend/*` → `frontend/*`
- `@backend/*` → `backend/*`

---

## Quick Start

### 1. Install & Run Locally
Public pages run out of the box with built-in fallback content even without database credentials:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` (gitignored) and populate:

```env
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/mystical_cms?retryWrites=true&w=majority"
AUTH_SESSION_SECRET="<64-char-hex-secret>"   # openssl rand -hex 32
AWS_REGION="ap-south-1"
AWS_S3_BUCKET="<your-s3-bucket>"
AWS_ACCESS_KEY_ID="<your-access-key>"
AWS_SECRET_ACCESS_KEY="<your-secret-key>"
AWS_CLOUDFRONT_URL=""                        # optional CDN URL
SEED_ADMIN_NAME="Krish Gupta"
SEED_ADMIN_EMAIL="admin@mysticalproductions.com"
SEED_ADMIN_PASSWORD="<strong-password>"
```

Seed the initial Admin user and singleton config:

```bash
npm run db:seed
```

---

## Admin API Overview

All `/api/admin/*` routes (except `POST /api/admin/auth/login`) require a valid HTTP-only session cookie verified in `proxy.ts` and route handlers.

- **Auth:** `POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, `GET /api/admin/auth/me`
- **Users (Admin only):** `GET/POST /api/admin/users`, `PATCH/DELETE /api/admin/users/[id]`
- **Media (AWS S3):** `POST /api/admin/media/presign`, `GET/POST /api/admin/media`, `DELETE /api/admin/media/[id]`
- **Approval Queue:** `GET /api/admin/change-requests`, `POST /api/admin/change-requests/[id]/approve`, `POST /api/admin/change-requests/[id]/reject`
- **Unified CMS Collections:** `GET/POST /api/admin/cms/[table]`, `PATCH/DELETE /api/admin/cms/[table]/[id]`

---

## Deployment (Vercel + MongoDB Atlas + AWS S3)

1. **Vercel Environment Variables:** Add `MONGODB_URI`, `AUTH_SESSION_SECRET`, `AWS_REGION`, `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, and `AWS_SECRET_ACCESS_KEY` in Vercel Project Settings.
2. **MongoDB Atlas Network Access:** Allow `0.0.0.0/0` so Vercel Serverless Functions can connect.
3. **AWS S3 CORS:** Include `http://localhost:3000`, `https://*.vercel.app`, and your custom domain in `AllowedOrigins` with methods `GET`, `PUT`, `POST`, `HEAD`.
4. **Auto-Deploy:** Pushing to `main` on GitHub automatically triggers a Vercel production deployment.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server (Turbopack) |
| `npm run build` | Run production Next.js build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:seed` | Seed initial Admin account & `homepage_blog_settings` in MongoDB |
