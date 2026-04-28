"use client";
import Link from "next/link";
import { Sparkles, Upload, Brain, Users, BarChart2, MapPin, Globe, Languages, ArrowRight, ChevronRight, Zap, Shield, CheckCircle2, Heart, Building2, Bot, Star, Award } from "lucide-react";
import { Button } from "@/components/ui/button";

const sdgs = [
  { num: "SDG 1", label: "No Poverty", color: "bg-red-500" },
  { num: "SDG 2", label: "Zero Hunger", color: "bg-yellow-500" },
  { num: "SDG 3", label: "Good Health", color: "bg-green-500" },
  { num: "SDG 11", label: "Sustainable Cities", color: "bg-amber-500" },
  { num: "SDG 17", label: "Partnerships", color: "bg-blue-500" },
];

const steps = [
  { n: 1, icon: Upload, title: "Upload Survey", desc: "NGO uploads paper/photo surveys from field workers", color: "from-blue-500 to-blue-600" },
  { n: 2, icon: Brain, title: "Gemini Extracts", desc: "AI reads Hindi/English surveys, structures needs data", color: "from-purple-500 to-purple-600" },
  { n: 3, icon: Users, title: "Smart Matching", desc: "AI matches volunteers by skill, location & availability", color: "from-green-500 to-green-600" },
  { n: 4, icon: BarChart2, title: "Track Impact", desc: "Real-time dashboards show community impact & progress", color: "from-amber-500 to-orange-500" },
];

const features = [
  { icon: Brain, title: "Gemini AI Survey OCR", desc: "Convert paper surveys to structured data in seconds — Hindi & English both supported", color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-100" },
  { icon: Bot, title: "AI Chatbot Assistant", desc: "Ask about needs, volunteers, and reports in natural language — get instant answers", color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
  { icon: MapPin, title: "Community Heatmap", desc: "Interactive map showing urgent needs by ward, city and district across Bharat", color: "text-red-600", bg: "bg-red-50", border: "border-red-100" },
  { icon: Zap, title: "Instant Volunteer Match", desc: "AI matches volunteers by skills, proximity and task history — in under 2 minutes", color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
  { icon: Languages, title: "Multi-language", desc: "Full Hindi + English interface for pan-India accessibility across all literacy levels", color: "text-teal-600", bg: "bg-teal-50", border: "border-teal-100" },
  { icon: Globe, title: "Offline PWA", desc: "Works without internet — perfect for rural field workers with poor connectivity", color: "text-green-600", bg: "bg-green-50", border: "border-green-100" },
];

const testimonials = [
  { name: "Anita Singh", role: "Program Director, Prerna Foundation, Patna", quote: "NeedBridge reduced our volunteer coordination time from 3 days to 2 hours. Gemini AI is a game changer for us.", avatar: "A" },
  { name: "Rahul Mehta", role: "Field Volunteer, Mumbai", quote: "I can see all tasks near me and accept them from my phone. The Hindi interface makes it so easy to use.", avatar: "R" },
  { name: "Dr. Kavya Nair", role: "Executive Director, Sahyog NGO, Kochi", quote: "The survey digitization alone saved us 40 hours/week. Now our data actually reaches decision makers.", avatar: "K" },
];

const stats = [
  { value: "500+", label: "NGOs onboarded", icon: Shield },
  { value: "50K+", label: "Active volunteers", icon: Users },
  { value: "1M+", label: "Needs resolved", icon: CheckCircle2 },
  { value: "2 min", label: "Avg match time", icon: Zap },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col">

      {/* ── HERO ──────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f0f4ff] via-white to-white">
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #e2e8f0 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-seva-primary/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-seva-purple/8 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24">
          {/* Google Solution Challenge Badge */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 shadow-sm">
              <Award className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-blue-700">Google Solution Challenge 2026</span>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            </div>
          </div>

          <div className="text-center max-w-5xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-gray-200 shadow-sm mb-6">
              <Sparkles className="w-4 h-4 text-seva-purple" />
              <span className="text-sm font-medium text-gray-600">Powered by Google Gemini AI · Firebase · Google Maps</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 mb-6 leading-tight">
              <span className="bg-gradient-to-r from-seva-primary via-seva-purple to-blue-600 bg-clip-text text-transparent">NeedBridge</span>
              <br />
              <span className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-800">Bridging Communities</span>
              <br />
              <span className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-gray-600">with AI for Bharat</span>
            </h1>

            <p className="text-xl text-gray-600 mb-4 max-w-3xl mx-auto leading-relaxed">
              AI-powered platform that helps NGOs digitize paper surveys, match the right volunteers, and resolve community needs{" "}
              <span className="font-bold text-gray-800">10× faster</span>.
            </p>
            <p className="text-sm text-gray-500 mb-10 max-w-2xl mx-auto">
              Supporting UN SDGs 1, 2, 3, 11 & 17 — serving food security, healthcare, shelter, and education needs across India.
            </p>

            {/* SDG Pills */}
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              {sdgs.map(s => (
                <span key={s.num} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white ${s.color}`}>
                  {s.num}: {s.label}
                </span>
              ))}
            </div>

            {/* Dual CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/ngo">
                <Button size="lg" className="bg-seva-primary hover:bg-seva-primary-dark text-white shadow-lg hover:shadow-xl transition-all px-8 h-13 text-base font-semibold gap-2">
                  <Building2 className="w-5 h-5" /> NGO Admin Portal <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/auth/volunteer">
                <Button size="lg" variant="outline" className="border-2 border-gray-300 text-gray-700 hover:border-seva-primary hover:text-seva-primary bg-white shadow-sm h-13 px-8 text-base font-semibold gap-2">
                  <Heart className="w-5 h-5" /> Join as Volunteer <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            {/* Trust bar */}
            <div className="flex flex-wrap items-center justify-center gap-6 mt-10 text-xs text-gray-400">
              {["Free for NGOs", "No credit card", "DPDP compliant", "Hindi + English"].map(t => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />{t}
                </span>
              ))}
            </div>
          </div>

          {/* Dashboard mockup strip */}
          <div className="mt-16 max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
              <div className="bg-gray-100 px-4 py-2.5 flex items-center gap-2 border-b border-gray-200">
                <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-red-400" /><div className="w-3 h-3 rounded-full bg-yellow-400" /><div className="w-3 h-3 rounded-full bg-green-400" /></div>
                <div className="flex-1 bg-white rounded-md px-3 py-1 text-xs text-gray-400 text-center border border-gray-200 max-w-xs mx-auto">needbridge.app/dashboard</div>
              </div>
              <div className="grid grid-cols-4 divide-x divide-gray-100 bg-gradient-to-br from-gray-50 to-white p-6 gap-4">
                {[{ label: "Open Needs", val: "127", color: "text-blue-600", bg: "bg-blue-50" }, { label: "Volunteers Available", val: "43", color: "text-green-600", bg: "bg-green-50" }, { label: "Critical Alerts", val: "8", color: "text-red-600", bg: "bg-red-50" }, { label: "Resolved Today", val: "31", color: "text-purple-600", bg: "bg-purple-50" }].map(s => (
                  <div key={s.label} className={`${s.bg} rounded-xl p-4 text-center`}>
                    <p className={`text-3xl font-extrabold ${s.color}`}>{s.val}</p>
                    <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ─────────────────────────────────────────── */}
      <section className="py-10 bg-gradient-to-r from-seva-primary via-seva-purple to-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {stats.map(s => (
              <div key={s.label}>
                <s.icon className="w-5 h-5 text-white/60 mx-auto mb-1" />
                <p className="text-4xl font-extrabold text-white">{s.value}</p>
                <p className="text-sm text-white/70 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────── */}
      <section id="about" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-seva-primary/10 text-seva-primary text-xs font-bold uppercase tracking-wider mb-3">Simple & Powerful</span>
            <h2 className="text-4xl font-bold text-gray-900">From Paper Survey to Resolved Need</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">4 simple steps powered by Gemini AI — what used to take days now happens in minutes.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.n} className="relative group">
                <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
                  <div className="absolute -top-3.5 left-5 w-7 h-7 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold shadow">{s.n}</div>
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                    <s.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{s.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
                {i < 3 && <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-gradient-to-r from-gray-300 to-gray-200 z-10" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────────── */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-seva-purple/10 text-seva-purple text-xs font-bold uppercase tracking-wider mb-3">Everything You Need</span>
            <h2 className="text-4xl font-bold text-gray-900">Features Built for Real Impact</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">Every feature is designed for the realities of NGO work in India — offline-first, multilingual, and AI-powered.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => (
              <div key={f.title} className={`bg-white rounded-2xl border-2 ${f.border} p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group`}>
                <div className={`w-13 h-13 w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHO IS IT FOR ─────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-gray-900">Built for Two Heroes</h2>
            <p className="text-gray-500 mt-3">One platform, two powerful portals — each designed for its users.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {/* NGO Card */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1565C0] to-seva-purple p-8 text-white">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/4 translate-x-1/4" />
              <Building2 className="w-10 h-10 mb-4 text-white/80" />
              <h3 className="text-2xl font-bold mb-2">NGO Administrators</h3>
              <p className="text-white/70 text-sm mb-6 leading-relaxed">Manage your entire operation — from survey upload to volunteer dispatch — in one intelligent dashboard.</p>
              <ul className="space-y-2 mb-8">
                {["AI Survey Digitization (Hindi + English)", "Smart Volunteer Assignment", "Real-time Needs Heatmap", "Impact Reports & Analytics", "Multi-member Team Access"].map(t => (
                  <li key={t} className="flex items-center gap-2 text-sm text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-green-300 flex-shrink-0" />{t}
                  </li>
                ))}
              </ul>
              <Link href="/auth/ngo">
                <Button className="bg-white text-seva-primary hover:bg-gray-100 font-semibold w-full">
                  NGO Admin Portal <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            {/* Volunteer Card */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0277BD] to-[#4CAF50] p-8 text-white">
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/4 -translate-x-1/4" />
              <Heart className="w-10 h-10 mb-4 text-white/80" />
              <h3 className="text-2xl font-bold mb-2">Volunteers</h3>
              <p className="text-white/70 text-sm mb-6 leading-relaxed">Accept tasks, track your impact, and help communities — all from your phone in Hindi or English.</p>
              <ul className="space-y-2 mb-8">
                {["View tasks matched to your skills", "Accept & complete tasks on the go", "Track your personal impact score", "Browse community needs map", "AI Chatbot for task guidance"].map(t => (
                  <li key={t} className="flex items-center gap-2 text-sm text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-green-200 flex-shrink-0" />{t}
                  </li>
                ))}
              </ul>
              <Link href="/auth/volunteer">
                <Button className="bg-white text-blue-700 hover:bg-gray-100 font-semibold w-full">
                  Join as Volunteer <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────── */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold uppercase tracking-wider mb-3">Trusted Voices</span>
            <h2 className="text-4xl font-bold text-gray-900">What Our Users Say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(t => (
              <div key={t.name} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-1 mb-4">
                  {Array(5).fill(0).map((_, i) => <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-sm text-gray-600 italic leading-relaxed mb-5">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-seva-primary to-seva-purple flex items-center justify-center text-white font-bold text-sm">{t.avatar}</div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section id="contact" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-gradient-to-br from-seva-primary via-seva-purple to-blue-700 rounded-3xl p-12 sm:p-16 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "24px 24px" }} />
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Ready to Transform Your NGO?</h2>
              <p className="text-white/80 mb-8 max-w-lg mx-auto">Join 500+ NGOs already using NeedBridge. Free forever for NGOs. Start in under 5 minutes.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/auth/ngo">
                  <Button size="lg" className="bg-white text-seva-primary hover:bg-gray-100 font-bold px-8 h-12 shadow-lg">
                    <Building2 className="w-5 h-5 mr-2" /> Register Your NGO Free
                  </Button>
                </Link>
                <Link href="/auth/volunteer">
                  <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 px-8 h-12">
                    <Heart className="w-5 h-5 mr-2" /> Become a Volunteer
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────── */}
      <footer className="bg-gray-950 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-seva-primary to-seva-purple flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">NeedBridge</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed max-w-sm">AI-powered NGO volunteer coordination platform. Built for Bharat, powered by Google Gemini AI and Firebase.</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {sdgs.map(s => <span key={s.num} className={`text-[10px] font-bold text-white px-2 py-0.5 rounded ${s.color}`}>{s.num}</span>)}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Portals</h4>
              <ul className="space-y-2.5">
                {[{ label: "NGO Admin Login", href: "/auth/ngo" }, { label: "Volunteer Login", href: "/auth/volunteer" }, { label: "NGO Register", href: "/auth/ngo" }, { label: "Volunteer Register", href: "/auth/volunteer" }].map(l => (
                  <li key={l.label}><Link href={l.href} className="text-sm text-gray-400 hover:text-white transition-colors">{l.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Legal</h4>
              <ul className="space-y-2.5">
                {[{ label: "Terms of Service", href: "/terms" }, { label: "Privacy Policy", href: "/privacy" }, { label: "About", href: "/#about" }, { label: "Features", href: "/#features" }].map(l => (
                  <li key={l.label}><Link href={l.href} className="text-sm text-gray-400 hover:text-white transition-colors">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">© 2026 NeedBridge. Built with ❤️ for Bharat. Google Solution Challenge 2026.</p>
            <p className="text-xs text-gray-500 flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Gemini AI + Firebase + Google Maps</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
