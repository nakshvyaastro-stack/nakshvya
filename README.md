# 🔮 AstroGuru — AI-Powered Vedic Astrology Platform

AstroGuru is a modern full-stack Vedic Astrology platform combining classical Jyotish Shastra algorithms with multi-LLM orchestration, real-time voice & chat consultations, daily Panchang, Kundli matching, and automated remedies.

---

## 🌟 Key Features

1. **Janma Kundli Engine (`calculateVedicChartV1`)**
   - Precise planetary longitudes, Rashi, Nakshatra, Pada, Lagna, D1 & D9 Navamsha charts.
   - Vimshottari Mahadasha, Antardasha, and Pratyantardasha calculations.
   - Manglik Dosha detection & Shastra-backed summary generation.

2. **AI Astrologer Consultations (Chat & Voice)**
   - **Acharya Agastyaa & Specialised Astrologer Personas**.
   - Multi-provider LLM Routing (Gemini 2.5 Flash, Groq Llama-3, SambaNova, OpenRouter).
   - Voice Synthesis & Speech Recognition via **Sarvam AI** (`saaras:v2` STT, `bulbul:v1` TTS).
   - **Orchestrator HUD**: Real-time evidence tracing, quota monitoring & prompt inspection.

3. **Vedic Toolkit & Services**
   - **Match 36 Gunas (Ashta Koota)**: Kundli matching for marriage compatibility.
   - **Astro Archetype & Life Timeline**: Future peak periods & planetary strength analysis.
   - **Daily Remedies & Mantras**: Custom remedies based on active Dasha and transits.
   - **Tarot & Daily Panchang**: Real-time Tithi, Nakshatra, and Abhijit Muhurat.

4. **Wallet, Recharge & Streak System**
   - **Welcome Bonus**: 150 free credits on new account signup.
   - **Chat Rate**: 25 credits per message interaction.
   - **5-Hour Unlimited Trial Pack**: Available via Razorpay recharge options.
   - **Daily Claim Streak**: +5 credits daily, +20 bonus credits on Day 7. (Breaks if missed a day).
   - Integrated with **Razorpay Payment Gateway**.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- MongoDB Atlas database URI
- API keys for LLM providers (Gemini, Groq, SambaNova, OpenRouter, Sarvam AI, Razorpay)

### 2. Installation
```bash
# Install dependencies
npm install
```

### 3. Environment Variables (`.env`)
Create a `.env` file in the root directory:
```env
# Free LLM API Keys
GROQ_API_KEY="gsk_..."
GEMINI_API_KEY="AIzaSy..."
SAMBANOVA_API_KEY="..."
OPENROUTER_API_KEY="sk-or-v1-..."

# Sarvam AI API Key (STT & TTS)
SARVAM_API_KEY="sk_..."

# MongoDB Atlas URI
MONGODB_URI="mongodb+srv://<user>:<password>@cluster0.gq5rpja.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

# Clerk Auth Keys
VITE_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."

# Razorpay Credentials
RAZORPAY_KEY_ID="rzp_live_..."
RAZORPAY_KEY_SECRET="..."
RAZORPAY_WEBHOOK_SECRET="..."

SESSION_SECRET="your-secure-random-session-secret"
```

### 4. Development
```bash
# Run Next.js App Router & Dev server
npm run dev

# Or run standalone Express backend
npm run dev:server
```

---

## 📁 Project Structure

```
astroguru/
├── app/                  # Next.js App Router pages & API routes
│   └── api/              # API Endpoints (chat, kundli, user, wallet, payments, stt, tts)
├── src/
│   ├── components/       # UI Components & Page Views (Kundli, Tarot, Consult, BottomNav)
│   ├── lib/              # Core Engines (vedicEngine, llm router, sarvam, razorpay)
│   ├── data/             # Counsellor seeds & static data
│   └── types.ts          # TypeScript interfaces
├── tests/                # Unit tests & feature test scripts
├── .env                  # Environment variables (git-ignored)
└── package.json
```

---

## 🔒 Security Best Practices
- Never commit `.env` or payment secrets (`*.csv`, `*.key`) to version control.
- Rate limiting is enforced on all `/api/*` endpoints.
- Database operations fall back safely if MongoDB connection is temporarily unavailable.
