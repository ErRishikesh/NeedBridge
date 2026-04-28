"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import {
  Menu, X, Globe, LogIn, LogOut, Sparkles, LayoutDashboard,
  Upload, Map, Users, Bot, BarChart2, Building2, Heart, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAuthContext } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";

const navItems = [
  { href: "/dashboard", label: "Dashboard", labelHi: "डैशबोर्ड", icon: LayoutDashboard },
  { href: "/upload", label: "Upload", labelHi: "अपलोड", icon: Upload },
  { href: "/map", label: "Map", labelHi: "नक्शा", icon: Map },
  { href: "/volunteers", label: "Volunteers", labelHi: "स्वयंसेवक", icon: Users },
  { href: "/chatbot", label: "AI Chat", labelHi: "AI चैट", icon: Bot },
  { href: "/reports", label: "Reports", labelHi: "रिपोर्ट", icon: BarChart2 },
];

const landingLinks = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#features", label: "Features" },
  { href: "/#contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, appUser, signOut } = useAuthContext();
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isLanding = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const initials = appUser?.name
    ? appUser.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out successfully");
      router.push("/");
    } catch {
      toast.error("Failed to sign out");
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isLanding && !scrolled
          ? "bg-transparent"
          : "bg-white/95 backdrop-blur-md border-b border-gray-200/60 shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">

          {/* ── Logo ── */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-seva-primary to-seva-purple flex items-center justify-center text-white shadow-md group-hover:shadow-lg transition-shadow">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-seva-primary to-seva-purple bg-clip-text text-transparent hidden sm:block">
              NeedBridge
            </span>
          </Link>

          {/* ── Center Nav — Landing only, logged-out ── */}
          {!user && isLanding && (
            <nav className="hidden lg:flex items-center gap-1">
              {landingLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-seva-primary hover:bg-gray-50 rounded-lg transition-all"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          )}

          {/* ── Logged-in: App nav (desktop) ── */}
          {user && (
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      active
                        ? "bg-seva-primary-light text-seva-primary"
                        : "text-gray-600 hover:text-seva-primary hover:bg-gray-50"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{lang === "en" ? item.label : item.labelHi}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* ── Right Actions ── */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Lang toggle */}
            <button
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all"
              title="Toggle language"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === "en" ? "HI" : "EN"}
            </button>

            {/* Not logged in */}
            {!user && <LoginDropdown lang={lang} />}

            {/* Logged in — desktop */}
            {user && (
              <>
                <div className="hidden lg:flex items-center gap-2">
                  <Link href="/dashboard">
                    <Avatar className="w-8 h-8 cursor-pointer ring-2 ring-seva-primary/20 hover:ring-seva-primary/50 transition-all">
                      {appUser?.photoURL && (
                        <AvatarImage src={appUser.photoURL} alt={appUser?.name} />
                      )}
                      <AvatarFallback className="bg-gradient-to-br from-seva-primary to-seva-purple text-white text-xs font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="hidden xl:block">
                    <p className="text-sm font-semibold text-gray-900 leading-tight">{appUser?.name?.split(" ")[0]}</p>
                    <p className="text-[11px] text-gray-400 capitalize">{appUser?.role?.replace("_", " ")}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSignOut}
                    className="text-gray-400 hover:text-red-500 hover:bg-red-50 text-xs gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden xl:inline">Sign Out</span>
                  </Button>
                </div>

                {/* Logged in — mobile hamburger */}
                <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                  <button
                    onClick={() => setMobileOpen(true)}
                    className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Menu className="w-5 h-5 text-gray-600" />
                    <span className="sr-only">Open menu</span>
                  </button>
                  <SheetContent side="right" className="w-72 p-0">
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                    <div className="flex flex-col h-full">
                      {/* Mobile user header */}
                      <div className="flex items-center justify-between px-5 py-4 border-b bg-gradient-to-r from-seva-primary-light to-white">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 ring-2 ring-seva-primary/30">
                            {appUser?.photoURL && <AvatarImage src={appUser.photoURL} />}
                            <AvatarFallback className="bg-gradient-to-br from-seva-primary to-seva-purple text-white font-bold">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{appUser?.name || "User"}</p>
                            <p className="text-xs text-seva-primary capitalize font-medium">{appUser?.role?.replace("_", " ")}</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)}>
                          <X className="w-5 h-5" />
                        </Button>
                      </div>

                      {/* Mobile nav */}
                      <nav className="flex-1 py-3 px-3 overflow-y-auto">
                        {navItems.map((item) => {
                          const active = pathname === item.href;
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium mb-1 transition-all ${
                                active
                                  ? "bg-seva-primary text-white shadow-sm"
                                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                              }`}
                            >
                              <item.icon className="w-5 h-5" />
                              <span>{lang === "en" ? item.label : item.labelHi}</span>
                            </Link>
                          );
                        })}
                      </nav>

                      {/* Mobile footer actions */}
                      <div className="px-4 py-4 border-t space-y-2 bg-gray-50">
                        <button
                          onClick={() => setLang(lang === "en" ? "hi" : "en")}
                          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-white transition-colors"
                        >
                          <Globe className="w-4 h-4" />
                          {lang === "en" ? "हिंदी में देखें" : "Switch to English"}
                        </button>
                        <button
                          onClick={() => { setMobileOpen(false); handleSignOut(); }}
                          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-red-500 border border-red-100 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

/* ── Login Dropdown ─────────────────────────────────────────── */
function LoginDropdown({ lang }: { lang: "en" | "hi" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <Button
        size="sm"
        onClick={() => setOpen(!open)}
        className="bg-seva-primary hover:bg-seva-primary-dark text-white shadow-sm gap-1.5 transition-all"
      >
        <LogIn className="w-4 h-4" />
        <span className="hidden sm:inline">{lang === "en" ? "Login" : "लॉग इन"}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </Button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-[100] overflow-hidden">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 pt-2 pb-3">Sign in as</p>

          <Link
            href="/auth/ngo"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors group border-b border-gray-50"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">NGO Admin</p>
              <p className="text-[11px] text-gray-400 leading-tight">Manage your organization</p>
            </div>
          </Link>

          <Link
            href="/auth/volunteer"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-green-50 transition-colors group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Volunteer</p>
              <p className="text-[11px] text-gray-400 leading-tight">Help your community</p>
            </div>
          </Link>

          <div className="px-4 pt-3 pb-2">
            <p className="text-[10px] text-gray-400 text-center">
              New here?{" "}
              <Link href="/auth/ngo" onClick={() => setOpen(false)} className="text-seva-primary font-semibold hover:underline">
                Register free →
              </Link>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
