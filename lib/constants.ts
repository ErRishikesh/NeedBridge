import {
  Utensils,
  Heart,
  Home,
  BookOpen,
  HelpCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCircle,
} from "lucide-react";
import type { NeedType, UrgencyLevel } from "./types";

// ─── Brand Colors ──────────────────────────────────────────
export const COLORS = {
  primary: "#1a73e8",
  primaryLight: "#e8f0fe",
  primaryDark: "#1557b0",
  success: "#34a853",
  successLight: "#e6f4ea",
  successDark: "#1e7e34",
  warning: "#fbbc04",
  warningLight: "#fef9e7",
  warningDark: "#c89400",
  danger: "#ea4335",
  dangerLight: "#fce8e6",
  dangerDark: "#b52d22",
  purple: "#534AB7",
  purpleLight: "#ede7f6",
  purpleDark: "#3730a3",
} as const;

// ─── Urgency Config ────────────────────────────────────────
export const URGENCY_CONFIG: Record<
  UrgencyLevel,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  critical: {
    label: "CRITICAL",
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-500",
    dot: "bg-red-500",
  },
  high: {
    label: "HIGH",
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-500",
    dot: "bg-amber-500",
  },
  medium: {
    label: "MEDIUM",
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-500",
    dot: "bg-green-500",
  },
  low: {
    label: "LOW",
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-500",
    dot: "bg-blue-500",
  },
};

// ─── Need Type Config ──────────────────────────────────────
export const NEED_TYPE_CONFIG: Record<
  NeedType,
  { label: string; color: string; bg: string; text: string; icon: typeof Utensils }
> = {
  food: {
    label: "Food",
    color: "#ea4335",
    bg: "bg-red-50",
    text: "text-red-600",
    icon: Utensils,
  },
  medical: {
    label: "Medical",
    color: "#1a73e8",
    bg: "bg-blue-50",
    text: "text-blue-600",
    icon: Heart,
  },
  shelter: {
    label: "Shelter",
    color: "#534AB7",
    bg: "bg-purple-50",
    text: "text-purple-600",
    icon: Home,
  },
  education: {
    label: "Education",
    color: "#34a853",
    bg: "bg-green-50",
    text: "text-green-600",
    icon: BookOpen,
  },
  other: {
    label: "Other",
    color: "#5f6368",
    bg: "bg-gray-50",
    text: "text-gray-600",
    icon: HelpCircle,
  },
};

// ─── Urgency Icons ─────────────────────────────────────────
export const URGENCY_ICONS = {
  critical: AlertCircle,
  high: AlertTriangle,
  medium: Info,
  low: CheckCircle,
} as const;

// ─── Skill Options ─────────────────────────────────────────
export const SKILL_OPTIONS = [
  "Medical",
  "Teaching",
  "Cooking",
  "Driving",
  "Carpentry",
  "Legal",
  "Counseling",
  "IT",
  "First Aid",
  "Logistics",
  "Translation",
  "Other",
] as const;

// ─── Language Options ──────────────────────────────────────
export const LANGUAGE_OPTIONS = [
  "Hindi",
  "English",
  "Bengali",
  "Telugu",
  "Marathi",
  "Tamil",
  "Urdu",
  "Gujarati",
  "Kannada",
  "Odia",
  "Punjabi",
  "Malayalam",
] as const;

// ─── Map Styles ────────────────────────────────────────────
export const MAP_STYLES = [
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#e9e9e9" }],
  },
  {
    featureType: "landscape",
    elementType: "geometry",
    stylers: [{ color: "#f5f5f5" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#ffffff" }],
  },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  {
    featureType: "administrative",
    elementType: "labels",
    stylers: [{ visibility: "on" }],
  },
];

// ─── Map Marker Colors ─────────────────────────────────────
export const MARKER_COLORS: Record<UrgencyLevel | "completed", string> = {
  critical: "#ea4335",
  high: "#fbbc04",
  medium: "#34a853",
  low: "#1a73e8",
  completed: "#9aa0a6",
};

// ─── Navigation Items ──────────────────────────────────────
export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/upload", label: "Upload Survey", icon: "Upload" },
  { href: "/map", label: "Needs Map", icon: "Map" },
  { href: "/volunteers", label: "Volunteers", icon: "Users" },
  { href: "/chatbot", label: "AI Chatbot", icon: "Bot" },
  { href: "/reports", label: "Reports", icon: "BarChart2" },
] as const;

// ─── Patna Center Coordinates ──────────────────────────────
export const MAP_CENTER = { lat: 25.5941, lng: 85.1376 };
export const DEFAULT_ZOOM = 13;
