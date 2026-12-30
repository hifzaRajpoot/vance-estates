# Vance Estates

Modern architectural luxury real estate web application built for international buyers across the **United States, United Kingdom, and Europe**.

Designed & developed as a full-stack showcase with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, and **live Supabase PostgreSQL** (with automatic local JSON fallback).

---

## Key Features
- **Split Bento Hero & Global Search:** Multi-currency price filters (`USD` / `GBP` / `EUR`), `For Sale` / `Off-Market` toggle, and live portfolio metrics.
- **Unified Residences Portfolio (`/residences` & `/europe`):** Debounced search, region/type/status/beds/price filtering, sort modes, grid/list views, and aligned editorial cards.
- **Live Currency & Locale Sync:** Switch between `USD`, `GBP`, and `EUR` globally with locale-aware formatting (`en-US`, `en-GB`, `de-DE`) and automatic sq ft ↔ m² conversion.
- **Side-by-Side Compare Bar:** Compare up to 3 residences across price, value/area, location, grounds, yield, and status.
- **Interactive Mortgage & Investment Calculator:** Live down payment, interest rate, and loan term sliders synced with the active currency — plus confidential **Assumed Acquisition Budget** mode for `Price Upon Request` estates so private asking prices are never exposed.
- **Private Advisory Timeline (`/advisory`):** Interactive 4-step acquisition process timeline with keyboard/ARIA tab support and executive partner profiles.
- **The Vance Journal (`/journal`):** Featured lead essay + editorial dispatches modal with keyboard navigation (`Enter`/`Escape`).
- **Contact & Global Offices (`/contact`):** Live timezone-aware office status pills (`Open Now` / `By Appointment`) for New York, London, and Geneva.
- **Server-Persisted Shortlist & Leads:** HMAC-signed `HttpOnly` session cookies (`vance_sid`), rate-limited APIs, honeypot traps, and `ADMIN_API_KEY`-protected inquiry reads.

---

## Design System
- **Palette:** Pure White (`#FFFFFF`), Soft Cool Mist (`#F1F5F9`), Deep Slate Charcoal (`#0F172A`), Muted Steel (`#475569`), Architectural Sky Blue (`#0284C7` / `#0EA5E9`).
- **Typography:** `Plus Jakarta Sans` (display headings) paired with `Inter` (body copy & metrics) via `next/font/google`.
- **Motion:** Snappy spring-based Framer Motion animations (`ScrollProgressBar`, `RevealText`, `MotionSection`, `AnimatePresence` transitions).

---

## Running Locally
```bash
npm install --legacy-peer-deps
npm run dev
```
Open `http://localhost:3000`. Without `.env.local`, all features run seamlessly using the built-in local JSON fallback.

---

## Connecting Supabase (Live Database)
1. Create a Supabase project and run [supabase/schema.sql](supabase/schema.sql) in the SQL Editor (includes tables, RLS policies, least-privilege Data API grants, and indexes).
2. Run [supabase/seed.sql](supabase/seed.sql) to populate 4 managing partners, 9 trophy residences, and 4 journal essays.
3. Copy `.env.example` to `.env.local` and configure:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only — never expose to client)
   - `ADMIN_API_KEY` (protects `GET /api/inquiries`)
   - `SESSION_SECRET` (signs `vance_sid` shortlist cookies)
   - `NEXT_PUBLIC_SITE_URL` (for OpenGraph metadata, `sitemap.xml`, and `robots.txt`)
4. Visit `GET /api/health` to confirm `"dataSource": "supabase"` and `"reachable": true`.

---

## REST API Routes
- `GET /api/health` — Live service health & Supabase connectivity probe
- `GET /api/properties` — Filterable portfolio (`region`, `country`, `type`, `status`, `beds`, `minPrice`, `maxPrice`, `search`, `featured`, `sort`) with confidential price redaction
- `GET /api/properties/[slug]` — Residence dossier + lead advisor
- `GET /api/advisors` — Global managing partners directory
- `GET /api/journal` — Deterministic date-sorted market journal briefings
- `GET /api/inquiries` — Admin-protected (`x-admin-api-key`) consultation list
- `POST /api/inquiries` — Rate-limited confidential viewing & consultation submissions
- `POST /api/newsletter` — Rate-limited newsletter subscription persistence
- `GET / POST / DELETE /api/saved` — HMAC-signed `HttpOnly` cookie shortlist sync

---

## Credit
Designed & Developed by **Hifza** | Veloce Web Studio
