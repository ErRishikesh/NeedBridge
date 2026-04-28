import { Timestamp } from "firebase/firestore";

// ─── Need Types ────────────────────────────────────────────
export type NeedType = "food" | "medical" | "shelter" | "education" | "other";
export type UrgencyLevel = "low" | "medium" | "high" | "critical";
export type NeedStatus = "open" | "assigned" | "in_progress" | "completed";

export interface NeedLocation {
  lat: number;
  lng: number;
  address: string;
  ward: string;
  city: string;
}

export interface Need {
  id: string;
  title: string;
  type: NeedType;
  urgency: UrgencyLevel;
  description: string;
  location: NeedLocation;
  affectedCount: number;
  status: NeedStatus;
  assignedVolunteerId?: string;
  reportedBy: string;
  ngoId: string;
  surveyId?: string;
  createdAt: Timestamp | string;
  updatedAt: Timestamp | string;
}

// ─── Volunteer Types ───────────────────────────────────────
export interface Volunteer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  location: {
    lat: number;
    lng: number;
    city: string;
    address: string;
  };
  skills: string[];
  languages: string[];
  isAvailable: boolean;
  tasksCompleted: number;
  rating: number;
  fcmToken?: string;
  joinedAt: Timestamp | string;
  lastActiveAt: Timestamp | string;
}

// ─── Task Types ────────────────────────────────────────────
export type TaskStatus =
  | "assigned"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface Task {
  id: string;
  needId: string;
  volunteerId: string;
  ngoId: string;
  status: TaskStatus;
  matchScore: number;
  matchReason: string;
  assignedAt: Timestamp | string;
  acceptedAt?: Timestamp | string;
  startedAt?: Timestamp | string;
  completedAt?: Timestamp | string;
  volunteerNote?: string;
  ngoFeedback?: string;
  ngoRating?: number;
}

// ─── Survey Types ──────────────────────────────────────────
export type SurveyStatus = "uploading" | "processing" | "done" | "error";

export interface SurveyExtractedData {
  needType: NeedType;
  urgency: UrgencyLevel;
  location: string;
  affectedCount: number;
  description: string;
  confidence: number;
  rawText?: string;
}

export interface Survey {
  id: string;
  imageUrl: string;
  thumbnailUrl?: string;
  uploadedBy: string;
  ngoId: string;
  status: SurveyStatus;
  extractedData?: SurveyExtractedData;
  needId?: string;
  createdAt: Timestamp | string;
}

// ─── NGO Types ─────────────────────────────────────────────
export interface NGO {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  registrationNumber?: string;
  adminUserId: string;
  memberUserIds: string[];
  createdAt: Timestamp | string;
}

// ─── User Types ────────────────────────────────────────────
export type UserRole = "ngo_admin" | "volunteer" | "superadmin";

export interface AppUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: UserRole;
  ngoId?: string;
  volunteerId?: string;
  photoURL?: string;
  createdAt: Timestamp | string;
}

// ─── Chat Types ────────────────────────────────────────────
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  structuredData?: Record<string, unknown>;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}

// ─── AI Match Result ───────────────────────────────────────
export interface MatchResult {
  volunteerId: string;
  score: number;
  reason: string;
}
