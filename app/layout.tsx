import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "@/components/layout/Navbar";
import { AuthProvider } from "@/contexts/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "NeedBridge — AI Platform Bridging Communities & NGOs",
  description:
    "Connect NGOs with volunteers using Gemini AI. Real-time community needs tracking, smart volunteer matching, and AI-powered survey digitization for NGOs across India.",
  keywords: ["NeedBridge", "NGO", "volunteer", "India", "Gemini AI", "community needs", "SDG"],
  authors: [{ name: "NeedBridge Team" }],
  openGraph: {
    title: "NeedBridge — Bridging Communities with AI",
    description: "AI-powered volunteer coordination for NGOs across Bharat",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#1a73e8" />
        {/* Load Inter via CDN — no build-time network needed */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-background"
        style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}
        suppressHydrationWarning
      >
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Toaster position="bottom-right" richColors />
        </AuthProvider>
      </body>
    </html>
  );
}
