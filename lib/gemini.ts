import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Need, Volunteer, MatchResult, SurveyExtractedData } from "./types";

const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

// ── Model fallback chain (newest → lightest) ─────────────────
// Tries each in order until one works. Handles 404 (deprecated)
// and 429 (quota) gracefully.
const MODEL_CHAIN = [
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-1.5-flash",
  "gemini-1.5-flash-8b",
  "gemini-1.5-pro",
];

async function getWorkingModel() {
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");
  const genAI = new GoogleGenerativeAI(apiKey);

  for (const modelName of MODEL_CHAIN) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      // Quick probe — 1 token cost
      await model.generateContent("hi");
      return model;
    } catch (e: unknown) {
      const msg = (e as Error).message || "";
      // 404 = model not found, try next
      if (msg.includes("404")) continue;
      // 429 = quota exceeded for this model, try next lighter model
      if (msg.includes("429")) continue;
      // Any other error (auth, network) — rethrow immediately
      throw e;
    }
  }
  throw new Error("QUOTA_EXCEEDED");
}

// Cache the working model for the process lifetime to avoid re-probing
let _cachedModel: Awaited<ReturnType<typeof getWorkingModel>> | null = null;
let _cacheExpiry = 0;

async function getModel() {
  const now = Date.now();
  // Re-probe every 5 minutes in case quota resets
  if (_cachedModel && now < _cacheExpiry) return _cachedModel;
  _cachedModel = await getWorkingModel();
  _cacheExpiry = now + 5 * 60 * 1000;
  return _cachedModel;
}

// ─── 1. Survey OCR + Extraction ────────────────────────────

export async function extractSurveyData(
  imageBase64: string,
  mimeType: string = "image/jpeg"
): Promise<SurveyExtractedData> {
  const model = await getModel();

  const prompt = `You are an NGO data assistant for India. Analyze this community survey image/form and extract structured data.
  
Return ONLY valid JSON (no markdown, no code blocks, no explanation):
{
  "needType": "food|medical|shelter|education|other",
  "urgency": "low|medium|high|critical",
  "location": "extracted location string",
  "affectedCount": number,
  "description": "brief description in English",
  "confidence": 0-100
}

If the survey is in Hindi, translate to English in the output.
If you cannot extract certain fields, make reasonable estimates and lower the confidence score.`;

  const result = await model.generateContent([
    { inlineData: { data: imageBase64, mimeType } },
    prompt,
  ]);

  const text = result.response.text();
  const cleanJson = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(cleanJson) as SurveyExtractedData;
}

// ─── 2. Volunteer Matching ─────────────────────────────────

export async function matchVolunteers(
  need: Need,
  volunteers: Volunteer[]
): Promise<MatchResult[]> {
  const model = await getModel();

  const volunteerList = volunteers
    .map(
      (v) =>
        `ID: ${v.id}, Name: ${v.name}, Skills: ${v.skills.join(", ")}, Tasks done: ${v.tasksCompleted}, Rating: ${v.rating}, City: ${v.location.city}`
    )
    .join("\n");

  const prompt = `You are a volunteer coordinator AI. Match the best volunteers for this community need.

NEED:
Type: ${need.type}
Description: ${need.description}
Location: ${need.location.address}
Urgency: ${need.urgency}
Affected: ${need.affectedCount} people

AVAILABLE VOLUNTEERS:
${volunteerList}

Return ONLY valid JSON array of top 3 matches (no markdown, no explanation):
[{ "volunteerId": "id", "score": 0-100, "reason": "brief reason" }]

Rank by: skill relevance (40%), experience/rating (30%), and availability (30%).`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleanJson = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(cleanJson) as MatchResult[];
}

// ─── 3. AI Chatbot ─────────────────────────────────────────

export async function chatWithAssistant(
  message: string,
  context: {
    needs?: Need[];
    volunteers?: Volunteer[];
    ngoName?: string;
  }
): Promise<string> {
  const openNeeds = context.needs?.filter((n) => n.status === "open") || [];
  const criticalNeeds = context.needs?.filter((n) => n.urgency === "critical") || [];
  const availableVols = context.volunteers?.filter((v) => v.isAvailable) || [];

  const systemPrompt = `You are NeedBridge AI, an assistant for ${context.ngoName || "the NGO"} in India.

Current data summary:
- Total open needs: ${openNeeds.length}
- Critical needs: ${criticalNeeds.length}
- Available volunteers: ${availableVols.length}
- Total volunteers: ${context.volunteers?.length || 0}

Needs breakdown: ${JSON.stringify(
    openNeeds.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  )}

Answer concisely in the same language as the question (Hindi or English).
Be specific with numbers and data. Suggest actionable next steps.
Format tables using markdown when listing data.`;

  // Try Gemini API — catch quota/model errors and use smart fallback
  try {
    const model = await getModel();
    const result = await model.generateContent(`${systemPrompt}\n\nUser: ${message}`);
    return result.response.text();
  } catch (e: unknown) {
    const msg = (e as Error).message || "";
    if (msg === "QUOTA_EXCEEDED" || msg.includes("429") || msg.includes("quota")) {
      return buildFallbackResponse(message, { openNeeds, criticalNeeds, availableVols, context });
    }
    throw e;
  }
}

// ─── Smart offline fallback (when quota is exhausted) ──────
function buildFallbackResponse(
  message: string,
  data: {
    openNeeds: Need[];
    criticalNeeds: Need[];
    availableVols: Volunteer[];
    context: { ngoName?: string; needs?: Need[]; volunteers?: Volunteer[] };
  }
): string {
  const lc = message.toLowerCase();
  const { openNeeds, criticalNeeds, availableVols, context } = data;

  // Hindi detection
  const isHindi = /[\u0900-\u097F]/.test(message);

  if (lc.includes("critical") || lc.includes("urgent") || lc.includes("जरूरी")) {
    if (criticalNeeds.length === 0) {
      return isHindi
        ? "✅ अभी कोई जरूरी (critical) जरूरत नहीं है।"
        : "✅ No critical needs at the moment.";
    }
    const list = criticalNeeds
      .slice(0, 5)
      .map((n, i) => `${i + 1}. **${n.type}** — ${n.description} (${n.location?.city || "Unknown"})`)
      .join("\n");
    return isHindi
      ? `🚨 **${criticalNeeds.length} जरूरी जरूरतें:**\n\n${list}`
      : `🚨 **${criticalNeeds.length} critical need(s):**\n\n${list}`;
  }

  if (lc.includes("volunteer") || lc.includes("स्वयंसेवक")) {
    return isHindi
      ? `👥 **स्वयंसेवक सारांश:**\n- कुल: ${context.volunteers?.length || 0}\n- उपलब्ध: ${availableVols.length}\n- व्यस्त: ${(context.volunteers?.length || 0) - availableVols.length}`
      : `👥 **Volunteer Summary:**\n- Total: ${context.volunteers?.length || 0}\n- Available now: ${availableVols.length}\n- Assigned: ${(context.volunteers?.length || 0) - availableVols.length}`;
  }

  if (lc.includes("need") || lc.includes("जरूरत") || lc.includes("status") || lc.includes("summary")) {
    const byType = openNeeds.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const typeList = Object.entries(byType)
      .map(([t, c]) => `- **${t}**: ${c}`)
      .join("\n");
    return isHindi
      ? `📊 **वर्तमान स्थिति (${context.ngoName || "NGO"}):**\n- खुली जरूरतें: ${openNeeds.length}\n- जरूरी: ${criticalNeeds.length}\n\n**प्रकार अनुसार:**\n${typeList}`
      : `📊 **Current Status (${context.ngoName || "NGO"}):**\n- Open needs: ${openNeeds.length}\n- Critical: ${criticalNeeds.length}\n\n**By type:**\n${typeList}`;
  }

  // Generic fallback
  return isHindi
    ? `🤖 **NeedBridge AI** (ऑफ़लाइन मोड)\n\nGemini API की दैनिक सीमा समाप्त हो गई है। कृपया कल पुनः प्रयास करें या नई API key प्राप्त करें।\n\n**त्वरित डेटा:**\n- खुली जरूरतें: ${openNeeds.length}\n- जरूरी जरूरतें: ${criticalNeeds.length}\n- उपलब्ध स्वयंसेवक: ${availableVols.length}`
    : `🤖 **NeedBridge AI** (Offline Mode)\n\nGemini API daily quota exhausted. AI responses resume tomorrow, or [get a new API key](https://aistudio.google.com).\n\n**Quick Stats:**\n- Open needs: ${openNeeds.length}\n- Critical: ${criticalNeeds.length}\n- Available volunteers: ${availableVols.length}`;
}
