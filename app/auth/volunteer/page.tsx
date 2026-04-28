"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithPopup, GoogleAuthProvider,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuthContext } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Users, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Sparkles,
  Heart, MapPin, Star, CheckCircle2, ChevronRight, Navigation,
} from "lucide-react";
import Link from "next/link";
import { SKILL_OPTIONS, LANGUAGE_OPTIONS } from "@/lib/constants";

type Tab = "login" | "register";

export default function VolunteerAuthPage() {
  const [tab, setTab] = useState<Tab>("login");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedLangs, setSelectedLangs] = useState<string[]>(["Hindi"]);
  const { user } = useAuthContext();
  const router = useRouter();

  useEffect(() => { if (user) router.push("/dashboard"); }, [user, router]);

  const toggleSkill = (s: string) => setSelectedSkills(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);
  const toggleLang = (l: string) => setSelectedLangs(p => p.includes(l) ? p.filter(x => x !== l) : [...p, l]);

  const createVolunteerDocs = async (uid: string, displayName: string, userEmail: string, userCity: string, skills: string[], langs: string[], photoURL?: string) => {
    const userRef = doc(db, "users", uid);
    if ((await getDoc(userRef)).exists()) return;
    await setDoc(userRef, { name: displayName, email: userEmail, role: "volunteer", photoURL: photoURL || null, createdAt: serverTimestamp() });
    await setDoc(doc(db, "volunteers", uid), {
      userId: uid, name: displayName, email: userEmail,
      skills: skills.length > 0 ? skills : [],
      languages: langs.length > 0 ? langs : ["Hindi"],
      isAvailable: true, rating: 5.0, tasksCompleted: 0,
      location: { city: userCity || "Unknown", lat: 25.5941, lng: 85.1376, address: "" },
      joinedAt: serverTimestamp(), lastActiveAt: serverTimestamp(),
    });
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, new GoogleAuthProvider());
      const fu = result.user;
      await createVolunteerDocs(fu.uid, fu.displayName || "Volunteer", fu.email || "", city, selectedSkills, selectedLangs, fu.photoURL || undefined);
      toast.success("Welcome, Volunteer!"); router.push("/dashboard");
    } catch (e: unknown) {
      const code = (e as { code?: string }).code;
      // Silently ignore popup closed by user or cancelled
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      toast.error((e as Error).message || "Google sign-in failed");
    } finally { setLoading(false); }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === "register") {
      if (!name.trim()) { toast.error("Name is required"); return; }
      if (selectedSkills.length === 0) { toast.error("Select at least one skill"); return; }
    }
    setLoading(true);
    try {
      if (tab === "login") {
        await signInWithEmailAndPassword(auth, email, password);
        toast.success("Welcome back!");
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name });
        await createVolunteerDocs(cred.user.uid, name, email, city, selectedSkills, selectedLangs);
        toast.success("Welcome to NeedBridge! You're ready to make an impact.");
      }
      router.push("/dashboard");
    } catch (e: unknown) {
      const code = (e as { code?: string }).code;
      const msg = code === "auth/user-not-found" ? "No account found." :
        code === "auth/wrong-password" || code === "auth/invalid-credential" ? "Invalid email or password." :
        code === "auth/email-already-in-use" ? "Email already registered. Login instead." :
        code === "auth/weak-password" ? "Password must be 6+ characters." : (e as Error).message;
      toast.error(msg);
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex">
      {/* Left panel */}
      <div className="hidden lg:flex w-5/12 bg-gradient-to-br from-[#0277BD] via-[#0288D1] to-[#4CAF50] flex-col justify-center p-12 relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
        <div className="relative z-10 text-white">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white/60 uppercase tracking-widest">Volunteer Portal</p>
              <p className="text-xl font-bold">NeedBridge</p>
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-3 leading-tight">Be the change your community needs</h1>
          <p className="text-white/70 text-sm mb-8 leading-relaxed">Join 50,000+ volunteers helping communities across Bharat. Your skills can save lives.</p>

          {/* Impact stats */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              { icon: Users, value: "50,000+", label: "Active Volunteers" },
              { icon: CheckCircle2, value: "1M+", label: "Tasks Completed" },
              { icon: MapPin, value: "500+", label: "Cities Covered" },
              { icon: Star, value: "4.9★", label: "Volunteer Rating" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="bg-white/10 rounded-xl p-3 text-center border border-white/10 backdrop-blur-sm">
                <Icon className="w-4 h-4 text-white/70 mx-auto mb-1" />
                <p className="text-xl font-bold">{value}</p>
                <p className="text-[11px] text-white/60">{label}</p>
              </div>
            ))}
          </div>

          {[
            "Accept tasks based on your skills & location",
            "Track your impact with a personal dashboard",
            "Get AI-powered task recommendations",
          ].map(t => (
            <div key={t} className="flex items-center gap-2.5 mb-3">
              <CheckCircle2 className="w-4 h-4 text-green-300 flex-shrink-0" />
              <p className="text-sm text-white/80">{t}</p>
            </div>
          ))}
          <p className="mt-6 text-xs text-white/40 flex items-center gap-1.5"><Sparkles className="w-3 h-3" /> Powered by Google Gemini AI</p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-widest">Volunteer Portal</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            {tab === "login" ? "Sign in as Volunteer" : "Join as Volunteer"}
          </h2>
          <p className="text-sm text-gray-500 mb-5">
            {tab === "login" ? "Access your tasks and impact dashboard" : "Create your volunteer profile and start helping"}
          </p>

          {/* Tabs */}
          <div className="flex rounded-xl bg-gray-100 p-1 mb-5">
            {(["login", "register"] as Tab[]).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {tab === "register" && (
              <>
                <div>
                  <Label htmlFor="vol-name">Full Name *</Label>
                  <div className="relative mt-1.5">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input id="vol-name" placeholder="Priya Sharma" value={name} onChange={e => setName(e.target.value)} className="pl-9" required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="vol-city">City</Label>
                  <div className="relative mt-1.5 flex gap-2">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input id="vol-city" placeholder="Patna" value={city} onChange={e => setCity(e.target.value)} className="pl-9 flex-1" />
                    <Button type="button" variant="outline" size="icon" className="flex-shrink-0" title="Detect location">
                      <Navigation className="w-4 h-4 text-blue-500" />
                    </Button>
                  </div>
                </div>
              </>
            )}
            <div>
              <Label htmlFor="vol-email">Email *</Label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input id="vol-email" type="email" placeholder="priya@gmail.com" value={email} onChange={e => setEmail(e.target.value)} className="pl-9" required />
              </div>
            </div>
            <div>
              <Label htmlFor="vol-pass">Password *</Label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input id="vol-pass" type={showPass ? "text" : "password"} placeholder="Min 6 characters"
                  value={password} onChange={e => setPassword(e.target.value)} className="pl-9 pr-10" required minLength={6} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {tab === "register" && (
              <>
                <div>
                  <Label className="mb-2 block">Your Skills * <span className="text-gray-400 font-normal">(select all that apply)</span></Label>
                  <div className="flex flex-wrap gap-1.5">
                    {SKILL_OPTIONS.map(skill => (
                      <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                          selectedSkills.includes(skill) ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-200 hover:border-blue-400"
                        }`}>
                        {selectedSkills.includes(skill) && <CheckCircle2 className="w-3 h-3 inline mr-1" />}{skill}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="mb-2 block">Languages Spoken</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGE_OPTIONS.map(lang => (
                      <button key={lang} type="button" onClick={() => toggleLang(lang)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                          selectedLangs.includes(lang) ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-600 border-gray-200 hover:border-green-400"
                        }`}>
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 font-semibold mt-1">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                <>{tab === "login" ? "Sign In" : "Create Volunteer Account"}<ArrowRight className="w-4 h-4 ml-2" /></>
              )}
            </Button>
          </form>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-200" /><span className="text-xs text-gray-400">or</span><div className="flex-1 h-px bg-gray-200" />
          </div>

          <Button variant="outline" onClick={handleGoogle} disabled={loading} className="w-full h-11 border-gray-200 hover:bg-gray-50 text-sm font-medium">
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </Button>

          <div className="mt-5 p-4 bg-green-50 rounded-xl border border-green-100">
            <p className="text-xs text-green-700 font-medium mb-1">Are you an NGO Administrator?</p>
            <Link href="/auth/ngo" className="text-sm font-semibold text-seva-primary hover:underline flex items-center gap-1">
              Go to NGO Portal <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            <Link href="/terms" className="text-seva-primary hover:underline">Terms</Link> · <Link href="/privacy" className="text-seva-primary hover:underline">Privacy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
