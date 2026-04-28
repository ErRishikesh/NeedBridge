export type Language = "en" | "hi";

const translations: Record<string, Record<Language, string>> = {
  // ─── Navbar ──────────────────────────────────────────
  "nav.dashboard": { en: "Dashboard", hi: "डैशबोर्ड" },
  "nav.upload": { en: "Upload Survey", hi: "सर्वे अपलोड" },
  "nav.map": { en: "Needs Map", hi: "ज़रूरतों का नक्शा" },
  "nav.volunteers": { en: "Volunteers", hi: "स्वयंसेवक" },
  "nav.chatbot": { en: "AI Chatbot", hi: "AI चैटबोट" },
  "nav.reports": { en: "Reports", hi: "रिपोर्ट" },
  "nav.settings": { en: "Settings", hi: "सेटिंग्स" },
  "nav.login": { en: "Login", hi: "लॉग इन" },
  "nav.logout": { en: "Logout", hi: "लॉग आउट" },

  // ─── Landing ─────────────────────────────────────────
  "landing.hero.title": {
    en: "NeedBridge — Bridging Communities with AI",
    hi: "सेवासेतु — AI से समुदायों को जोड़ना",
  },
  "landing.hero.subtitle": {
    en: "AI-powered volunteer coordination for NGOs across Bharat",
    hi: "भारत भर के NGOs के लिए AI-संचालित स्वयंसेवक समन्वय",
  },
  "landing.hero.ngo_login": { en: "NGO Login", hi: "NGO लॉग इन" },
  "landing.hero.volunteer_join": { en: "Volunteer Join", hi: "स्वयंसेवक बनें" },
  "landing.how.title": { en: "How It Works", hi: "यह कैसे काम करता है" },
  "landing.how.step1": { en: "NGO uploads paper surveys", hi: "NGO कागज़ी सर्वे अपलोड करता है" },
  "landing.how.step2": { en: "Gemini AI extracts needs", hi: "Gemini AI ज़रूरतें निकालता है" },
  "landing.how.step3": { en: "Smart volunteer matching", hi: "स्मार्ट स्वयंसेवक मिलान" },
  "landing.how.step4": { en: "Real-time impact tracking", hi: "वास्तविक समय प्रभाव ट्रैकिंग" },
  "landing.features.title": { en: "Features", hi: "विशेषताएं" },

  // ─── Dashboard ───────────────────────────────────────
  "dashboard.title": { en: "NGO Dashboard", hi: "NGO डैशबोर्ड" },
  "dashboard.open_tasks": { en: "Open Tasks", hi: "खुले कार्य" },
  "dashboard.active_volunteers": { en: "Active Volunteers", hi: "सक्रिय स्वयंसेवक" },
  "dashboard.urgent_needs": { en: "Urgent Needs", hi: "तत्काल ज़रूरतें" },
  "dashboard.resolved_today": { en: "Resolved Today", hi: "आज हल किये" },
  "dashboard.recent_needs": { en: "Recent Needs", hi: "हालिया ज़रूरतें" },
  "dashboard.upload_survey": { en: "Upload paper survey photo or PDF", hi: "कागज़ी सर्वे फ़ोटो या PDF अपलोड करें" },
  "dashboard.gemini_reading": { en: "Gemini is reading your survey...", hi: "Gemini आपका सर्वे पढ़ रहा है..." },
  "dashboard.assign_volunteer": { en: "Assign Volunteer", hi: "स्वयंसेवक नियुक्त करें" },

  // ─── Map ─────────────────────────────────────────────
  "map.title": { en: "Community Needs Heatmap", hi: "सामुदायिक ज़रूरतों का हीटमैप" },
  "map.search": { en: "Search location...", hi: "स्थान खोजें..." },
  "map.filter.all": { en: "All", hi: "सभी" },
  "map.filter.food": { en: "Food", hi: "भोजन" },
  "map.filter.medical": { en: "Medical", hi: "चिकित्सा" },
  "map.filter.shelter": { en: "Shelter", hi: "आश्रय" },
  "map.filter.education": { en: "Education", hi: "शिक्षा" },

  // ─── Volunteers ──────────────────────────────────────
  "volunteers.title": { en: "Volunteer Management", hi: "स्वयंसेवक प्रबंधन" },
  "volunteers.total": { en: "Total Volunteers", hi: "कुल स्वयंसेवक" },
  "volunteers.available": { en: "Available Now", hi: "अभी उपलब्ध" },
  "volunteers.on_task": { en: "On Task", hi: "कार्य पर" },
  "volunteers.completed_today": { en: "Completed Today", hi: "आज पूर्ण" },
  "volunteers.find_match": { en: "Find Best Match", hi: "सबसे अच्छा मिलान खोजें" },
  "volunteers.assign": { en: "Assign to Task", hi: "कार्य सौंपें" },

  // ─── Chatbot ─────────────────────────────────────────
  "chatbot.title": { en: "NeedBridge AI Assistant", hi: "नीडब्रिज AI सहायक" },
  "chatbot.placeholder": { en: "Ask anything about your community data...", hi: "अपने समुदाय डेटा के बारे में कुछ भी पूछें..." },
  "chatbot.new_chat": { en: "New Chat", hi: "नई चैट" },
  "chatbot.powered_by": { en: "Powered by Gemini 1.5 Flash", hi: "Gemini 1.5 Flash द्वारा संचालित" },

  // ─── Upload ──────────────────────────────────────────
  "upload.title": { en: "AI Survey Digitizer", hi: "AI सर्वे डिजिटाइज़र" },
  "upload.drop_text": { en: "Drag & drop survey image or PDF here", hi: "सर्वे छवि या PDF यहाँ डालें" },
  "upload.process": { en: "Process with Gemini AI", hi: "Gemini AI से प्रोसेस करें" },
  "upload.processing": { en: "Gemini is reading your survey...", hi: "Gemini आपका सर्वे पढ़ रहा है..." },
  "upload.result_placeholder": { en: "Upload a survey to see AI extraction", hi: "AI निष्कर्षण देखने के लिए सर्वे अपलोड करें" },
  "upload.add_dashboard": { en: "Add to Dashboard", hi: "डैशबोर्ड में जोड़ें" },
  "upload.edit_before_saving": { en: "Edit Before Saving", hi: "सहेजने से पहले संपादित करें" },

  // ─── Auth ────────────────────────────────────────────
  "auth.login_title": { en: "Welcome to NeedBridge", hi: "नीडब्रिज में आपका स्वागत है" },
  "auth.google_signin": { en: "Sign in with Google", hi: "Google से साइन इन करें" },
  "auth.phone_login": { en: "Login with Phone", hi: "फ़ोन से लॉग इन करें" },
  "auth.send_otp": { en: "Send OTP", hi: "OTP भेजें" },
  "auth.verify_otp": { en: "Verify OTP", hi: "OTP सत्यापित करें" },
  "auth.role_question": { en: "Are you logging in as...", hi: "आप किस रूप में लॉग इन कर रहे हैं..." },
  "auth.ngo_admin": { en: "NGO Administrator", hi: "NGO प्रशासक" },
  "auth.volunteer": { en: "Volunteer", hi: "स्वयंसेवक" },

  // ─── Reports ─────────────────────────────────────────
  "reports.title": { en: "Impact Report", hi: "प्रभाव रिपोर्ट" },
  "reports.needs_resolved": { en: "Needs Resolved", hi: "ज़रूरतें हल" },
  "reports.volunteers_deployed": { en: "Volunteers Deployed", hi: "स्वयंसेवक तैनात" },
  "reports.avg_response": { en: "Avg Response Time", hi: "औसत प्रतिक्रिया समय" },
  "reports.download_pdf": { en: "Download PDF", hi: "PDF डाउनलोड करें" },

  // ─── Common ──────────────────────────────────────────
  "common.loading": { en: "Loading...", hi: "लोड हो रहा है..." },
  "common.error": { en: "Something went wrong", hi: "कुछ गलत हो गया" },
  "common.view": { en: "View", hi: "देखें" },
  "common.edit": { en: "Edit", hi: "संपादित करें" },
  "common.delete": { en: "Delete", hi: "हटाएं" },
  "common.save": { en: "Save", hi: "सहेजें" },
  "common.cancel": { en: "Cancel", hi: "रद्द करें" },
  "common.search": { en: "Search...", hi: "खोजें..." },
};

export function t(key: string, lang: Language = "en"): string {
  return translations[key]?.[lang] ?? key;
}

export default translations;
