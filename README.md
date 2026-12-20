<p align="center">
  <img src="https://www.buildathon.studio1hq.com/brand-kit/readme-banner.jpg" alt="Studio1 Buildathon 2026 Banner" />
</p>

# HealP (Health Pillar)

**One portable, consent-first medical memory for patients moving across hospitals and clinics — in English & বাংলা.**

![Buildathon 2026](https://img.shields.io/badge/Buildathon-2026-00635D)
![Problem statement PS-01](https://img.shields.io/badge/Problem%20statement-PS--01-0F172A)
![Memory Geniffy](https://img.shields.io/badge/Memory-Geniffy-5EEAD4)

[Demo](#demo) · [Problem](#the-problem) · [Geniffy](#how-geniffy-is-used) · [Run it](#run-it-locally) · [Team](#team)

---

## Demo

| Item | Link / Details |
| :--- | :--- |
| **Video (3 minutes)** | [Watch 3-min Demo](https://drive.google.com/file/d/1T6LH7iqPnpXYiVA4GRg1of8nxiGVshXu/view?usp=sharing) |
| **Live app** | [heal-p.vercel.app](https://heal-p.vercel.app/) |
| **Slides (PDF)** | [View Presentation](https://docs.google.com/presentation/d/164mj-ifJw0Xknrihi1fZoAo9uBiTx6Ui/edit?usp=sharing&ouid=105791394410091438926&rtpof=true&sd=true) |
| **Problem statement** | PS-01 · Continuity of Care Across Hospitals ([all statements](https://www.buildathon.studio1hq.com/problem-statements)) |

---

## The Problem

Patients moving between hospitals, medical colleges, and neighborhood OPDs lose paper prescriptions, discharge slips, and lab reports between visits. Without accessible history at the next clinic, doctors re-order recent tests at the patient's expense and risk missing severe drug allergies because clinical context remains trapped in isolated paper silos.

---

## What We Built

- **Portable Patient ID & Paper Capture ([/patients](app/patients/page.tsx) & Patient Dashboard):** Patients register for a scannable QR HealP ID (`HP-XXXX-XXXX`), download a physical-style ID card, scan handwritten prescriptions or lab slips with Gemini Vision OCR (`[Patient-uploaded]`, keeping full timing like `1 Morning, 1 Night` and `Advice Given & Follow-Up` intact), view a plain-language **Your Health Story** with date-grouped visit cards, and update or permanently erase their medical memory at any time.
- **Consent-Gated Doctor Portal ([/doctor](app/doctor/page.tsx) & Doctor Dashboard):** Clinicians sign in, scan the patient's QR code via webcam or uploaded image (`html5-qrcode`), unlock records only after verifying a 6-digit Patient Consent OTP, review a **30-Second Clinical Briefing** (severe allergies, active medicines, recent labs), run live **Allergy Clash & Duplicate Test Checks** (such as Amoxicillin vs. Penicillin), and append `[Doctor-verified]` visits (read + append only; clinicians cannot alter or delete patient history).
- **Bilingual by Default:** Seamless **English** and **বাংলা (Bangla)** support across registration, QR ID cards, portals, clinical forms, AI briefings, and safety alerts.

---

## How Geniffy Is Used

| Stage | Where in Code | Geniffy SDK Method & Behavior |
| :--- | :--- | :--- |
| **Save** | [app/api/visit/route.ts](app/api/visit/route.ts), [app/api/memory/route.ts](app/api/memory/route.ts), [lib/memory.ts](lib/memory.ts) | `remember(patientId, note)` calls `spaceFor(patientId).memories.add({ messages: [{ role: "user", content: note }] })` to store factual visit notes & advice; `correctMemory()` calls `memories.correct(memoryId, updatedText)` for medicine stoppages/updates. |
| **Return** | [app/patients/page.tsx](app/patients/page.tsx), [app/doctor/page.tsx](app/doctor/page.tsx), [app/dashboard/[patientId]/page.tsx](app/dashboard/%5BpatientId%5D/page.tsx) | Returning patients or consent-verified clinicians open `/dashboard/<patientId>` from any device or browser via HealP ID (`HP-XXXX-XXXX`) or QR scan. |
| **Retrieve** | [app/api/briefing/route.ts](app/api/briefing/route.ts), [app/api/memory/route.ts](app/api/memory/route.ts), [lib/memory.ts](lib/memory.ts) | `recall(patientId, cue)` calls `spaceFor(patientId).briefing({ cue })`; `getAllMemories(patientId)` calls `spaceFor(patientId).context("Complete medical history: allergies, diagnoses, medicines, and lab tests")`; `listMemoryRecords(patientId)` calls `memories.list({ limit })`. |
| **Continue** | [app/api/briefing/route.ts](app/api/briefing/route.ts), [app/api/clash-check/route.ts](app/api/clash-check/route.ts), [app/dashboard/[patientId]/page.tsx](app/dashboard/%5BpatientId%5D/page.tsx) | Injects recalled `<memory>` context into Gemini for 30-second clinical briefings, drug-class allergy clash & duplicate lab detection, and supports full patient erasure via `forget(patientId)` (`client.forgetSpace("patient_" + patientId)`). |

- **Spaces:** One isolated Geniffy space per patient (`patient_<HP-XXXX-XXXX>`).
- **Data:** Test/consented data only, strict per-patient memory isolation, and patient-controlled **"Erase my medical memory"** (Forget me) supported.

---

## Impact

- **30-second OPD briefing:** Doctors see critical allergies, active medicines, recent labs, and past context immediately instead of sorting faded paper slips.
- **Zero repeated recent tests:** Prior lab panels (e.g., CBC, HbA1c) with hospital and date are surfaced before new orders are placed.
- **Instant allergy-clash protection:** Flags direct and drug-class conflicts (e.g., Amoxicillin vs. recorded Penicillin anaphylaxis) prior to prescribing.
- **Day-1 usability for paper clinics:** Any patient or clinic can digitize paper prescriptions with a phone camera or downloaded QR ID card without waiting for hospital EHR integration.

---

## How It Works

![Architecture](docs/architecture.png)

1. **Client Portals (`app/` & `components/`):** Patients (`/patients`) and clinicians (`/doctor`) authenticate via consent-first flows and navigate to `/dashboard/[patientId]`.
2. **Next.js API Layer (`app/api/`):** Validates patient consent and routes uploads, visit records, briefing queries, and safety checks strictly on the server.
3. **Gemini Reasoning (`lib/gemini.ts`):** Parses uploaded prescription/lab images (Gemini Vision) and synthesizes `<memory>`-grounded 30-second briefings and allergy/duplicate-test clash checks.
4. **Geniffy Memory (`lib/memory.ts`):** Maintains all patient memory operations exclusively through one server-side module with isolated per-patient spaces (`patient_<id>`).

---

## Project Structure

```text
healp/
├── app/
│   ├── api/
│   │   ├── briefing/route.ts           # Recall memory + generate 30-sec doctor briefing
│   │   ├── clash-check/route.ts        # Allergy/drug-class & duplicate lab checker
│   │   ├── memory/route.ts             # GET history/records, PATCH correction, DELETE space
│   │   ├── parse-prescription/route.ts # Gemini Vision OCR intake endpoint
│   │   └── visit/route.ts              # Save structured visit & advice to Geniffy
│   ├── dashboard/
│   │   ├── page.tsx                    # Redirects to /patients
│   │   └── [patientId]/page.tsx        # Role-gated Patient & Doctor dashboard
│   ├── doctor/page.tsx                 # Consent-first Doctor Portal + QR scanner
│   ├── patients/page.tsx               # Patient Portal + QR ID card registration
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                        # HealP landing page
├── components/
│   ├── core/border-trail.tsx
│   ├── portal/
│   │   ├── OtpInputSection.tsx
│   │   ├── PatientQrScannerModal.tsx
│   │   ├── PhysicalHealPCard.tsx
│   │   └── PortalNavbar.tsx
│   ├── DashboardHeader.tsx
│   ├── DoctorPortal.tsx
│   ├── HealPDashboard.tsx
│   ├── LandingPage.tsx
│   └── PatientPortal.tsx
├── lib/
│   ├── api-error.ts                    # Shared API error formatter + X-Request-ID logging
│   ├── dashboard-role-ui.ts            # Clinical text sanitizer, story & visit grouping
│   ├── doctor-session.ts               # Clinician session guard & source tag helpers
│   ├── gemini.ts                       # Gemini Vision OCR, briefing & clash prompts
│   ├── hospitals.ts                    # Demo hospitals & demo patient definitions
│   ├── i18n.ts                         # English & বাংলা dashboard translations
│   ├── memory.ts                       # Exclusive Geniffy SDK wrapper (server-only)
│   ├── patients-store.ts               # HealP ID generator & localStorage profile store
│   └── portal-i18n.ts                  # English & বাংলা portal copy
├── public/
├── scripts/
│   ├── test-memory.ts                  # Standalone Geniffy remember/briefing/forget check
│   └── verify-memory.ts
├── docs/                               # Buildathon slides & architecture diagram
├── .env.example                        # GENIFFY_API_KEY= and GEMINI_API_KEY=
├── .gitignore                          # Ignores .env* (except .env.example)
└── package.json
```

---

## Run It Locally

### 1. Clone and configure environment variables

```bash
git clone https://github.com/Arijit-Mondal04/HealP.git
cd HealP
cp .env.example .env.local
```

Add your keys to `.env.local` (all `.env*` files except `.env.example` are gitignored):

```env
GENIFFY_API_KEY=your_geniffy_api_key
GEMINI_API_KEY=your_gemini_api_key
```

### 2. Install dependencies and start the dev server

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 3. Optional: Verify Geniffy memory integration

```bash
npx tsx --env-file=.env.local scripts/test-memory.ts
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling & Motion** | Tailwind CSS v4, GSAP (`gsap`, `@gsap/react`), Lenis, Framer Motion, Lucide React |
| **QR Generation & Scanning** | `react-qr-code`, `html5-qrcode` |
| **AI & OCR** | Google Gemini API (`@google/genai`) |
| **Longitudinal Memory** | Geniffy (`geniffy`) |

---

## Team

| Name | Role | GitHub |
| :--- | :--- | :--- |
| **Arijit Mondal (Team Khela sesh)** | Full-Stack & AI Engineer | [@Arijit-Mondal04](https://github.com/Arijit-Mondal04) |

---

## Submission Checklist

- [x] **One isolated Geniffy space per patient (`patient_<HP-XXXX-XXXX>`)** implemented exclusively in [lib/memory.ts](lib/memory.ts)
- [x] **Bilingual English & বাংলা workflows** across `/patients`, `/doctor`, and `/dashboard/[patientId]`
- [x] **No secrets committed** (`.env.example` holds empty keys and `.gitignore` excludes `.env*` / `.env.local`)
- [x] **3-minute demo video** uploaded and linked above
- [x] **Live Vercel deployment & presentation slides** linked above
- [ ] **Developer feedback form** submitted before deadline

---

Built for [Studio1 Buildathon 2026](https://www.buildathon.studio1hq.com) · Powered by [Geniffy](https://geniffy.com).
