# SafeAid — Accessible Multimodal Health & Safety Companion
> **Google Prompt-Wars 2026** | Track: *Assistive Health & Emergency Safety*

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)]()
[![Automated Tests](https://img.shields.io/badge/tests-14%20passed-success.svg)]()
[![Security Audit](https://img.shields.io/badge/security-passed-blue.svg)]()
[![Accessibility](https://img.shields.io/badge/WCAG-2.1%20AA-purple.svg)]()
[![License](https://img.shields.io/badge/license-MIT-blue.svg)]()

---

## 📌 Problem Statement & Solution

### The Challenge
> **"Assistive Health & Emergency Safety — Accessible Multimodal Health & Safety Companion"**
> *Accessing rapid, structured guidance during minor campus medical emergencies or physical safety hazards can be overwhelming. Design a lightweight multimodal AI assistant using Gemini that accepts text or image inputs to provide immediate step-by-step first-aid protocols, translate safety warnings into local languages, and alert designated emergency contacts.*

### The SafeAid Solution
SafeAid is a lightweight, responsive, multimodal emergency first-aid and safety companion engineered specifically for campus environments (dormitories, chemistry/physics labs, maker spaces, and sports facilities). 

When an incident occurs:
1. **Multimodal Assessment**: Users describe the situation via text or upload/snap a photo of the wound or hazard.
2. **Deterministic Structured First-Aid**: Google Gemini 3.6 Flash analyzes the multimodal inputs against rigorous clinical and safety rules via a strict JSON schema.
3. **Emergency Visual Hierarchy**: The UI renders a dedicated emergency interface with **Urgency Level**, **Situation Summary**, visually dominant **WHAT TO DO NOW** steps, **DON'T (Strictly Avoid)** prohibitions, and **WATCH FOR (Red Flags)** deterioration symptoms.
4. **Local Language Translation**: The safety guidance is translated on-demand into **Hindi (हिन्दी)**, **Bengali (বাংলা)**, and **Tamil (தமிழ்)** with zero-latency client-side caching.
5. **Emergency Number Directory**: One-tap dialer for **112**, India's single emergency number. Campus numbers are not listed because they have not been verified; check your campus's official channels.

---

## 🏛 Architecture & Data Flow

```
                                  [ SafeAid Architecture ]

  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                           React + Vite Frontend                             │
  │  ┌───────────────────────┐  ┌──────────────────────┐  ┌──────────────────┐  │
  │  │  Quick Category Chips │  │ Image Upload/Preview │  │ Multilingual Tab │  │
  │  │  (Injury, Burn, Fall) │  │  (JPG, PNG, WebP)    │  │  (EN, HI, BN, TA)│  │
  │  └───────────┬───────────┘  └──────────┬───────────┘  └────────▲─────────┘  │
  │              │                         │                       │            │
  │              └────────────┬────────────┘                       │            │
  └───────────────────────────┼────────────────────────────────────┼────────────┘
                              │ HTTP POST (In-Memory Base64)        │ Cached JSON
                              ▼                                    │
  ┌────────────────────────────────────────────────────────────────┴────────────┐
  │                     Vercel Serverless API Routes                            │
  │  ┌─────────────────────────────────┐   ┌─────────────────────────────────┐  │
  │  │        /api/analyze.js          │   │       /api/translate.js         │  │
  │  │  - Input/MIME/Size Validation   │   │  - Structure & Meaning Preserved│  │
  │  │  - Strict JSON Schema Guard     │   │  - Target Language Enforcement  │  │
  │  └────────────────┬────────────────┘   └────────────────┬────────────────┘  │
  │                   │                                     │                   │
  │                   │ process.env.GEMINI_API_KEY          │                   │
  │                   └──────────────────┬──────────────────┘                   │
  └──────────────────────────────────────┼──────────────────────────────────────┘
                                         ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                        Google Gemini 3.6 Flash                              │
  │  - Sub-second latency multimodal perception                                 │
  │  - Strict non-diagnostic emergency first-aid system instructions            │
  └─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🌟 Core Capabilities & Alignment Matrix

| Evaluation Dimension | Hack2Skill Requirement | SafeAid Implementation |
|---|---|---|
| **Multimodal Perception** | Text description + optional photo input | Ingests text + in-memory base64 JPEG/PNG/WEBP buffers into `gemini-3.6-flash`. |
| **Structured Protocols** | Step-by-step first aid instructions | Numbered, imperative action steps starting with action verbs + interactive checklist. |
| **Safety Prohibitions** | Warn against harmful practices | Dedicated high-contrast **DON'T (Strictly Avoid)** section preventing dangerous actions. |
| **Red Flag Escalation** | Clinical warning signs | Dedicated **WATCH FOR (Red Flags)** section detailing worsening symptoms. |
| **Multilingual Support** | Regional Indian languages | Server-side Gemini translation for **Hindi, Bengali, and Tamil** with client caching. |
| **Emergency Contacts** | 112 (India only) | One-tap calling for 112. Verified campus numbers are not published. |
| **Non-Diagnostic Scope** | Strict medical disclaimer | Persistent disclaimer banner, safety modals, and uncertainty disclaimers across all outputs. |

---

## 🔒 Security, Privacy & Safety Directives

1. **Zero Client-Side Secret Exposure**: `GEMINI_API_KEY` is referenced solely on the server in serverless API routes (`/api/analyze.js`, `/api/translate.js`). Frontend bundles contain zero keys or secrets.
2. **Ephemeral In-Memory Media**: Uploaded images are converted to temporary base64 memory buffers for the Gemini API call and are **never persisted to disk or cloud databases**.
3. **Payload & Format Validation**:
   - Text inputs capped at 1500 characters.
   - Restricts images to `image/jpeg`, `image/png`, `image/webp`.
   - File size enforced strictly to `< 4 MB`.
4. **XSS & Injection Protection**: Zero `dangerouslySetInnerHTML`. All model output is parsed into structured objects and rendered through native React JSX escaping.
5. **Sanitized Error Boundaries**: Errors return generic, user-safe instructions with zero stack traces or internal environment variables leaked.

---

## 🧪 Automated Testing Matrix

SafeAid includes a 14-point automated test suite running with zero external test overhead via Node's native `node:test` and `node:assert`:

```bash
npm test
```

```text
✔ 1. Health Endpoint returns status: healthy with metadata
✔ 2. Reject non-POST methods on /api/analyze and /api/translate
✔ 3. Empty Input Rejection on /api/analyze
✔ 4. Oversized Description Rejection (> 1500 chars)
✔ 5. Invalid Image MIME Type Rejection
✔ 6. Oversized Image Rejection (> 4MB)
✔ 7. Missing Guidance in Translation Request Rejection
✔ 8. Translation Target Language Validation (Invalid Code)
✔ 9. English Identity Passthrough in Translation Handler
✔ 10. Gemini API Key Missing or Unconfigured Error Handling
✔ 11. Structured Response & Safety Fields Validation across all Mock Scenarios
✔ 12. Category Presets and Prompt Starters Integrity
✔ 13. Emergency Contacts Directory Structure and Dialable URIs
✔ 14. Supported Languages Configuration and Flag Icons

ℹ tests 14 | pass 14 | fail 0 | duration_ms ~140ms
```

---

## ♿ Accessibility Compliance (WCAG 2.1 AA)

- **Semantic Landmarks**: `<header>`, `<main id="main-content">`, `<section>`, `<article>`, `<aside>`, `<nav>`, `<footer>`.
- **Keyboard Navigation**: Skip-to-content link, `Tab` order, visible `focus-visible:ring-2` focus rings, and `Escape` key handlers on all modals.
- **Screen Reader Optimization**: `aria-live="polite"` on guidance output cards and `aria-live="assertive"` on error boundaries.
- **Color Independence**: Emergency urgency levels (`LOW`, `MODERATE`, `HIGH`, `EMERGENCY`) are paired with bold text labels and icons, ensuring information is never conveyed by color alone.

---

## 🚀 Local Development & Production Build

### 1. Prerequisites
- Node.js (v18+)
- Google Gemini API Key ([Google AI Studio](https://aistudio.google.com/))

### 2. Setup
```bash
git clone https://github.com/NitishSolves/safeaid.git
cd safeaid
npm install
```

### 3. Configure Local Environment
Create `.env` in the root:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173). The Vite dev server includes simulated serverless middleware executing `/api/analyze`, `/api/translate`, and `/api/health` locally.

### 5. Production Build
```bash
npm run build
```

---

## 📄 License
MIT License. Built for **Google Prompt-Wars 2026**.
