# SafeAid — Accessible Multimodal Health & Safety Companion
> Built for **Google Prompt-Wars 2026**

SafeAid is a lightweight, responsive, multimodal emergency first-aid and safety companion tailored for campus environments. It empowers students, faculty, and lab personnel to describe emergencies or upload hazard photos to instantly receive structured, prioritized first-aid protocols, critical prohibitions (*what NOT to do*), and zero-latency translations in regional languages (Hindi, Tamil, Telugu, Spanish) alongside direct one-tap campus emergency dispatch lines.

---

## 🌟 Key Features

1. **Structured First-Aid Guidance (Gemini 2.5 Flash)**:
   - **Urgency Level Assessment**: Categorized into `LOW`, `MODERATE`, `HIGH`, `CRITICAL` with visual badges and distinct color tokens.
   - **Step-by-Step Action Checklist**: Actionable, numbered first-aid steps starting with clear imperative verbs.
   - **Critical Prohibitions ("What NOT to do")**: Clear warnings against harmful misconceptions (e.g., applying ice directly to burns, neutralizing acids with bases).
   - **Hospital Escalation Red Flags**: Observable symptoms requiring immediate medical transfer.
2. **Multimodal Analysis**:
   - Optional photo upload (burns, wounds, lab hazard placards) with client-side type and size validation (< 4 MB).
   - Visual ambiguity acknowledgment—explicitly avoids ungrounded conclusions.
3. **Zero-Latency Multilingual Translation**:
   - Guidance translated into **English, Hindi (हिन्दी), Tamil (தமிழ்), Telugu (తెలుగు), and Spanish (Español)** generated in a single structured Gemini turn for instant tab switching during panic.
4. **Campus SOS Quick-Dial Directory**:
   - Direct click-to-call integration for Campus Security, Campus Health Clinic, National Emergency (112), and Poison Control.
5. **Strict Non-Diagnostic Safety & Security**:
   - Non-diagnostic disclaimers permanently visible across the application.
   - Zero client-side API key exposure. `GEMINI_API_KEY` is kept server-side via Vercel Serverless API routes.
   - XSS protection: No raw HTML rendering.

---

## 🛠 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend / Serverless**: Vercel Serverless Functions (`/api/analyze.js`)
- **AI Engine**: Google Gemini API (`gemini-2.5-flash` with `@google/genai` SDK and strict `responseSchema`)
- **Deployment**: Vercel

---

## 🚀 Getting Started Locally

### 1. Prerequisites
- Node.js (v18+)
- Google Gemini API Key ([Get one here](https://aistudio.google.com/))

### 2. Clone & Install
```bash
git clone https://github.com/<your-username>/SafeAid.git
cd SafeAid
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the project root:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser. The Vite dev server includes simulated serverless middleware that seamlessly executes `/api/analyze` locally.

### 5. Build for Production
```bash
npm run build
```

---

## 🔒 Security & Privacy Posture

- **No Secrets in Frontend**: `GEMINI_API_KEY` is strictly accessed in server-side API routes via `process.env.GEMINI_API_KEY`.
- **Ephemeral Media**: Images are processed strictly in-memory (base64 inlineData) and are never persisted to disk or external databases.
- **Input Sanitization**: Client and server restrict text length (< 1000 characters), file types (JPG, PNG, WebP), and payload sizes.
- **Error Shielding**: Internal error stacks and database traces are sanitized before responding to clients.

---

## ⚠️ Medical & Emergency Disclaimer

SafeAid is an educational and assistive first-aid companion and **NOT a diagnostic medical system**. It does not prescribe medications, recommend specific drug dosages, or perform invasive clinical procedures. In any life-threatening emergency, always contact national emergency services (**112 / 911**) or campus medical staff immediately.

---

## 📄 License
MIT License. Built for Google Prompt-Wars 2026.
