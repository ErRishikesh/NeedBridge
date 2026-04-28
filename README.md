# 🌉 NeedBridge — AI Platform Bridging Communities & NGOs

> **Google Solution Challenge 2026** — Finalist-Ready Submission  
> Built with Google Gemini AI · Firebase · Google Maps · Next.js

[![Google Solution Challenge 2026](https://img.shields.io/badge/Google%20Solution%20Challenge-2026-blue?style=for-the-badge&logo=google)](https://developers.google.com/community/gdsc-solution-challenge)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-orange?style=for-the-badge&logo=firebase)](https://firebase.google.com)
[![Gemini AI](https://img.shields.io/badge/Gemini-2.0%20Flash-blue?style=for-the-badge&logo=google)](https://ai.google.dev)

---

## 🎯 Problem We Solve

**1 billion+ people** in India lack timely access to relief services — not because NGOs don't exist, but because:
- ❌ Paper surveys take **3–7 days** to process
- ❌ Volunteer matching is **manual and inefficient**
- ❌ Community needs are **invisible to decision-makers**
- ❌ Language barriers limit NGO reach to urban areas

**NeedBridge** bridges this gap using AI.

---

## 🌍 SDG Alignment

| SDG | How NeedBridge Contributes |
|-----|---------------------------|
| **SDG 1** — No Poverty | Connect underserved communities to NGO resources instantly |
| **SDG 2** — Zero Hunger | Real-time food need tracking & volunteer dispatch |
| **SDG 3** — Good Health | Medical need alerts with AI triage and volunteer routing |
| **SDG 11** — Sustainable Cities | Data-driven community needs dashboard for civic planning |
| **SDG 17** — Partnerships | NGO ↔ Volunteer ↔ Community digital bridge |

---

## ✨ Key Features

### 🤖 Gemini AI Integration
- **Survey Digitization** — Upload paper survey photos → Gemini extracts structured data (type, urgency, location, affected count) in seconds
- **AI Chatbot** — NGO dashboard assistant trained on live community data; answers in Hindi & English
- **Smart Volunteer Matching** — AI ranks volunteers by skill relevance, experience, and proximity

### 📊 NGO Dashboard
- Real-time community needs board (Kanban-style)
- Volunteer roster with availability tracking
- CSV export and print-ready reports
- Critical alert system with instant notifications

### 👥 Volunteer Portal
- Location-aware task discovery (Google Maps)
- Skill-based matching and task history
- Hindi/English bilingual interface
- PWA — works offline in rural areas

### 🔐 Authentication
- Google Sign-In (one-click)
- Email/Password for both NGOs and Volunteers
- Role-based access control (Firestore security rules)

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, React 19, TypeScript |
| **Styling** | Tailwind CSS, shadcn/ui, Framer-like animations |
| **AI** | Google Gemini 2.0 Flash (via `@google/generative-ai`) |
| **Database** | Cloud Firestore (real-time) |
| **Auth** | Firebase Authentication (Google + Email) |
| **Maps** | Google Maps JavaScript API |
| **Hosting** | Firebase Hosting / Vercel |
| **PWA** | Web App Manifest + Service Worker |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Firebase project ([create here](https://console.firebase.google.com))
- Gemini API key ([get here](https://aistudio.google.com))
- Google Maps API key ([get here](https://console.cloud.google.com))

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/needbridge.git
cd needbridge

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in your API keys in .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment Variables

Create `.env.local` with the following:

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Gemini AI (server-side only — never expose publicly)
GEMINI_API_KEY=your_gemini_key

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_maps_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 📁 Project Structure

```
needbridge/
├── app/                    # Next.js App Router pages
│   ├── api/gemini/chat/    # Gemini AI chatbot API route
│   ├── auth/ngo/           # NGO authentication portal
│   ├── auth/volunteer/     # Volunteer authentication portal
│   ├── chatbot/            # AI assistant interface
│   ├── dashboard/          # Role-based dashboard
│   └── page.tsx            # Landing page
├── components/
│   ├── layout/             # Navbar, Sidebar
│   ├── dashboard/          # NGO & Volunteer dashboard widgets
│   └── ui/                 # shadcn/ui components
├── contexts/
│   └── AuthContext.tsx     # Firebase auth state management
├── lib/
│   ├── gemini.ts           # Gemini AI functions (with fallback chain)
│   ├── firebase.ts         # Firebase initialization
│   ├── permissions.ts      # Role-based access control
│   └── translations.ts     # Hindi/English i18n
└── firestore.rules         # Database security rules
```

---

## 🌐 Deployment

### Deploy to Firebase Hosting
```bash
npm run build
firebase deploy
```

### Deploy to Vercel
```bash
npx vercel
```

Set all environment variables in your Vercel/Firebase project settings.

---

## 📸 Screenshots

> NGO Dashboard, AI Chatbot, Volunteer Portal — powered by Google Gemini & Firebase

---

## 👥 Team

Built with ❤️ for **Google Solution Challenge 2026**

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

*NeedBridge — Bridging Community Needs to Action, powered by Google AI*
