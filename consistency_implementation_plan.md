# Data-Consistency Audit & Implementation Plan
### Admin Panel → Backend API → Public Frontend

> Companion to `implementation_plan.md`. That file is the original *design*; this file
> documents what is **actually built**, where **data diverges** between the admin CMS and
> the public site, and a **phased plan** to make everything consistent and accurate.

> ## ✅ STATUS — Implemented (2026-07-12)
> All four phases below are complete and verified green (`backend: tsc --noEmit`,
> `admin: npm run build`, `frontend: next build`). Highlights:
> - **P0:** rate-limiter was already bucket-scoped; projects page / Navbar+Footer / ContactSection
>   were done previously; **on-demand ISR revalidation now wired** (`frontend/app/api/revalidate`
>   + backend `triggerRevalidate` inside `invalidateCache`, tag-based).
> - **P1:** **Experience** is a full vertical slice (model→controller→routes→admin page w/ dnd→
>   frontend timeline). `themeConfig` now drives the shared glass system + brand accent via CSS
>   vars (`glassmorphicIntensity`→blur/opacity, `primaryColor`→accent). Hero typewriter +
>   `profileImageUrl` live; `skillsSummary` + `Testimonial.projectLink` rendered.
> - **P2:** **Categories** admin page (create/rename/delete, `updateCategory` route added) + the
>   already-present frontend filter. SEO **keywords** inputs on Project & Blog. **Media** persisted
>   (`Media` model, register-on-upload, list, Cloudinary-destroy delete).
> - **P3:** rich HTML **sanitized** (`isomorphic-dompurify`) on blog+project write; dead
>   `Blog.embedding` **removed**; HTML fields commented; `/privacy` + `/terms` added; homepage
>   **featured fallback** to latest 6.
> - **Intentionally deferred (documented, not blocking):** Skill `category` free-text stays a
>   separate taxonomy from the `Category` entity by design; Dashboard remains content-counts (no
>   analytics pipeline); the misnamed `markdownContent`/`richTextContent` fields keep their names
>   (commented as "sanitized HTML") to avoid a data migration.

---

## 1. What is actually built (architecture as-implemented)

**Monorepo (npm workspaces):** `backend` (Express + TS + Mongoose), `frontend` (Next.js 15
App Router, SSR/ISR), `admin` (Vite + React 19 SPA).

**Free-tier stack (swapped from the original plan):**
- DB: **MongoDB Atlas** (Mongoose 8) — `config/db.ts` retries, never hard-crashes on boot.
- Cache / rate-limit: **Upstash Redis** REST — `utils/redis.ts`, with an in-memory fallback.
- AI: **Google Gemini** (`gemini-1.5-flash`) — `services/geminiService.ts` (mock mode w/o key).
- Media: **Cloudinary** signed direct-upload — `controllers/mediaController.ts`.
- Email: **Nodemailer / Gmail** — `services/emailService.ts` (console fallback w/o creds).
- *Not implemented from the plan:* R2, BullMQ workers, Pinecone/vectors, audit logs, RBAC roles.

**Backend surface (all under `/api/v1`):** `auth`, `projects` (+categories), `blogs`, `skills`,
`testimonials`, `messages`, `settings`, `media`, `ai`. Each public list uses a read-through
Redis cache; every admin write calls `invalidateCache(...)`.

**Auth:** JWT access token (in-memory on the client) + httpOnly refresh cookie with rotation +
reuse-detection (`controllers/authController.ts`). Admin auto-seeds on first login. Axios
interceptor does single-flight silent refresh (`admin/src/lib/apiClient.ts`).

**Data model → who reads it:**

| Entity | Admin edits | Frontend renders | Status |
| --- | --- | --- | --- |
| Settings | ✅ all fields | ⚠️ Hero/SEO only — **most fields ignored** | Partial |
| Project | ✅ full form | ✅ list + detail | OK (see gaps) |
| Category | ⚠️ inline-in-project only | ❌ not used (no filter UI) | Weak |
| Blog | ✅ full form | ✅ list + detail | OK |
| Skill | ✅ full form | ✅ Skills grid | OK |
| Testimonial | ✅ full form | ✅ section (minus `projectLink`) | OK |
| Message | inbound + read/delete | ✅ contact form posts | OK |
| **Experience** | ❌ **no model/UI** | ⚠️ **hardcoded fake data** | **Missing** |
| Media | session-only list | Cloudinary URLs pasted into forms | Not persisted |

---

## 2. Data-consistency gaps (the core of this audit)

### 🔴 P0 — Broken or user-visible incorrect data

1. **`/projects` listing page does not exist.** `ProjectsSection` "Explore All Systems"
   links to `/projects` but only `app/projects/[slug]/page.tsx` exists → **404**.
   *(frontend/src/components/sections/ProjectsSection.tsx:17)*

2. **Navbar & Footer are 100% hardcoded** and ignore `Settings`. Footer shows placeholder
   socials (`github.com`, `linkedin.com`, `twitter.com`, `mailto:contact@example.com`) and a
   bio string — none come from `Settings.socialLinks` / `contactInfo` / `aboutSection.bio`.
   *(frontend/src/components/layout/Footer.tsx:26-35, Navbar.tsx)*

3. **Contact section email is hardcoded** `contact@abdulrehmanqureshi.dev` instead of
   `Settings.contactInfo.email`. The section receives no settings prop at all.
   *(frontend/src/components/sections/ContactSection.tsx:47)*

4. **Rate-limiter uses one shared Redis key per IP** (`ratelimit:${ip}`) for *all* endpoints.
   The contact limiter (5/hr) and AI-chat limiter (10/min) **collide** — whichever fires first
   sets the window, so limits are wrong for both.
   *(backend/src/utils/redis.ts:96 — key should include a route/limit discriminator)*

5. **Admin edits don't reach the live site for up to 1–24h.** Public pages use Next.js ISR
   (`revalidate: 3600`, settings/skills `86400`). Clearing the backend **Redis** cache on write
   does **not** invalidate Next's **ISR** cache — there is no on-demand revalidation
   (`revalidatePath`/tag/webhook). So the frontend can show stale data long after the CMS says
   "saved". *(frontend/src/lib/api.ts:41-75)*

### 🟠 P1 — Admin can set it, but the frontend ignores it (dead controls)

6. **Experience timeline is fake & uneditable.** `page.tsx` renders `<ExperienceTimeline />`
   with **no props**, so it always shows two hardcoded jobs. There is no Experience model,
   route, controller, or admin page. *(ExperienceTimeline.tsx:16-33; page.tsx:50)*

7. **`themeConfig.primaryColor` / `glassmorphicIntensity` do nothing.** The whole frontend is
   hardcoded violet/fuchsia; the admin color picker & intensity selector have zero effect.

8. **`heroSection.typewriterText` is stored but unused** — Hero shows a static subtitle, no
   typewriter. *(HeroSection.tsx:66-69)*

9. **`aboutSection.profileImageUrl` is ignored** — Hero always uses the static `/Profile.png`.
   *(HeroSection.tsx:31)*

10. **`aboutSection.skillsSummary` is never rendered anywhere** on the site (there is no
    "About" block; skills come only from the Skill entity).

11. **`Settings.resumeUrl` is never surfaced** — no resume/CV button in Navbar, Hero, or Footer,
    even though the admin uploads a PDF.

12. **`Testimonial.projectLink` is collected but never rendered.**
    *(TestimonialsSection.tsx)*

### 🟡 P2 — Admin/CMS completeness gaps

13. **No Categories management page.** CRUD is only inline-in-project (create + select). `categoryApi.remove`
    is dead code; category `description` is never sent; categories can't be renamed/deleted.
    Frontend has no category filter either → the whole taxonomy is nearly inert.

14. **`seoMetadata.keywords` is unreachable from admin** — Project/Blog forms only expose
    metaTitle/metaDescription, yet the project detail page reads `keywords` for SEO.

15. **Media library is session-only** (in-memory `{url,name}` list). Refresh loses it; there's
    no persisted Media collection, so uploaded assets can't be browsed/reused later.

16. **Dashboard shows counts, not analytics.** It derives `.length` from the four list
    endpoints — no visitor/traffic/lead-score/AI-token metrics that the plan promised.

17. **Skill `category` (free text) ≠ `Category` entity.** Two unrelated taxonomies; a typo in a
    skill's category silently creates a new grid column.

### 🟢 P3 — Correctness cleanups / minor

18. **`Blog.embedding` is dead** — declared (768-dim) but never populated; the chatbot uses
    context-stuffing, not vector search. Remove or wire it. *(models/Blog.ts:12)*

19. **`markdownContent` / `richTextContent` actually hold HTML** (Tiptap output), rendered via
    `dangerouslySetInnerHTML`. Name is misleading and there's **no server-side sanitization**
    (`isomorphic-dompurify` from the plan is absent) → stored-XSS risk on admin content.

20. **Footer legal links `/privacy` & `/terms` 404** (no pages).

21. **Homepage only shows `featured=true` projects** — if nothing is flagged featured, the
    "Featured Architectures" section renders empty. *(page.tsx:18)*

22. **Plan vs model drift:** `Message` dropped `leadScore`/`ipAddress`; no `audit_logs`, no
    `role`/RBAC. Fine to keep simplified — but update the design doc so it matches reality.

---

## 3. Implementation plan (phased)

Each task lists the primary files to touch. Verification is by **type-check / build**
(no live creds in this env): `backend: npx tsc --noEmit`, `admin: npm run build`,
`frontend: npx next build`.

### Phase 0 — Fix broken & incorrect data (P0)
- [ ] **Build `app/projects/page.tsx`** — full project grid using `getProjects()`, with optional
  `?category=` filter driven by `getCategories()` + category chips. Fixes the 404.
- [ ] **Wire Navbar & Footer to Settings.** Fetch settings in `layout.tsx` (server component),
  pass `socialLinks`, `contactInfo.email`, `aboutSection.bio`, `resumeUrl` down. Replace all
  placeholder URLs.
- [ ] **Pass `settings` into `ContactSection`** and render `settings.contactInfo.email` (+ phone/
  location) instead of the hardcoded address.
- [ ] **Fix the rate-limiter key.** Make `rateLimitCheck` accept a `bucket` id (or include
  `limit:window` in the key) so each route limits independently. Update `rateLimiter(...)` and
  its two call sites (`messages`, `ai`).
- [ ] **On-demand revalidation.** Add a Next route handler `POST /api/revalidate` (secret-guarded)
  that calls `revalidatePath` for `/`, `/projects`, `/blog` (+ the changed slug). Call it from the
  backend `invalidateCache` sites, **or** switch public reads to `cache: 'no-store'` + rely on
  Redis. (Recommended: tag-based `revalidateTag` per entity.)

### Phase 1 — Make CMS-controlled content actually control the site (P1)
- [ ] **Experience end-to-end (new vertical slice):** `models/Experience.ts`
  (`role, company, duration, description, tags[], orderIndex`), controller + routes
  (public GET, protected CRUD + reorder), admin `pages/Experience.tsx` + sidebar entry,
  frontend fetch in `page.tsx` and pass to `<ExperienceTimeline experience={...} />`
  (keep current hardcoded array only as an empty-state fallback).
- [ ] **Apply `themeConfig`.** Inject `primaryColor` as a CSS variable on `<html>` in
  `layout.tsx` (from settings) and refactor the hardcoded violet/fuchsia utilities to use it;
  map `glassmorphicIntensity` → blur/opacity of the `.premium-panel` class.
- [ ] **Hero uses live settings:** implement the typewriter from `heroSection.typewriterText`,
  use `aboutSection.profileImageUrl` (fallback `/Profile.png`).
- [ ] **Add a resume button** (Navbar or Hero) bound to `settings.resumeUrl` (hidden if empty).
- [ ] **Render an About block** using `aboutSection.bio` + `skillsSummary` (or fold `skillsSummary`
  into the Skills section header).
- [ ] **Render `Testimonial.projectLink`** as a "View project" link when present.

### Phase 2 — CMS completeness (P2)
- [ ] **Categories admin page** — list/create/rename/delete (wire the existing `categoryApi.remove`,
  send `description`). Add a category filter to the new `/projects` page.
- [ ] **Add `keywords` inputs** to Project & Blog SEO sections (comma-separated → array); add
  `keywords` to `BlogInput`/blog `seoMetadata` type + controller.
- [ ] **Persist media:** `models/Media.ts` (`url, publicId, filename, folder, bytes, format`),
  save on upload, `GET /media` list, `DELETE /media/:id` (Cloudinary destroy). Back the admin
  Media page with it.
- [ ] **Decide Skill taxonomy:** either make Skill `category` a dropdown of `Category` slugs, or
  document them as intentionally separate. (Recommend a fixed enum or Category-linked select.)
- [ ] *(optional)* **Real dashboard analytics** — a lightweight `AnalyticsEvent`/counter or an
  aggregation endpoint; otherwise relabel the cards as "Content counts" to avoid implying more.

### Phase 3 — Correctness & hardening (P3)
- [ ] **Sanitize rich content** with `isomorphic-dompurify` in `createBlog`/`updateBlog` and
  `createProject`/`updateProject` before save.
- [ ] **Resolve `Blog.embedding`:** remove the field, or populate it and switch the chatbot to
  vector retrieval (MongoDB Atlas Vector Search on the free tier).
- [ ] **Rename fields** `markdownContent`→`contentHtml`, `richTextContent`→`contentHtml`
  (with a migration), or add a comment clarifying they store sanitized HTML.
- [ ] Add `/privacy` & `/terms` pages (or remove the footer links).
- [ ] Homepage fallback: if no featured projects, show the latest N instead of an empty section.
- [ ] Update `implementation_plan.md` (or add a note) so the documented model matches the built
  one (no BullMQ/R2/audit-logs/leadScore/RBAC), preventing future confusion.

---

## 4. Suggested order of execution
`P0 (Phase 0)` → immediately fixes what a visitor/recruiter sees today (404, wrong email, dead
socials, stale content). `P1` → makes the admin panel's promises real (theme, hero, experience,
resume). `P2/P3` → depth, security, and housekeeping. Phases are independent enough to ship
one at a time; each ends green on type-check/build.
