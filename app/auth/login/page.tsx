"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import {
  doc, setDoc, getDoc, serverTimestamp, collection, addDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuthContext } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Sparkles, Mail, Lock, User, Building2, ArrowRight, Loader2, Eye, EyeOff, Users, ShieldCheck,
} from "lucide-react";
import Link from "next/link";

type Tab = "login" | "register";
type Role = "volunteer" | "ngo_admin";

export default function LoginPage() {
  const [tab, setTab] = useState<Tab>("login");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState(""); // for NGO
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("volunteer");

  const { user } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (user) router.push("/dashboard");
  }, [user, router]);

  // ── Create Firestore Docs for new user ──────────────────────
  const createUserDocs = async (
    uid: string,
    displayName: string,
    userEmail: string,
    userRole: Role,
    photoURL?: string,
    ngoOrg?: string,
  ) => {
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) return; // already registered

    if (userRole === "ngo_admin") {
      // Create NGO document first
      const ngoRef = await addDoc(collection(db, "ngos"), {
        name: ngoOrg || displayName + " Foundation",
        email: userEmail,
        adminUserId: uid,
        memberUserIds: [uid],
        city: "Unknown",
        createdAt: serverTimestamp(),
      });
      // Create user doc with ngoId reference
      await setDoc(userRef, {
        name: displayName,
        email: userEmail,
        role: "ngo_admin",
        ngoId: ngoRef.id,
        photoURL: photoURL || null,
        createdAt: serverTimestamp(),
      });
    } else {
      // Volunteer user doc
      await setDoc(userRef, {
        name: displayName,
        email: userEmail,
        role: "volunteer",
        photoURL: photoURL || null,
        createdAt: serverTimestamp(),
      });
      // Create volunteer profile
      await setDoc(doc(db, "volunteers", uid), {
        userId: uid,
        name: displayName,
        email: userEmail,
        skills: [],
        languages: ["Hindi"],
        isAvailable: true,
        rating: 5.0,
        tasksCompleted: 0,
        location: { city: "Unknown", lat: 25.5941, lng: 85.1376, address: "" },
        joinedAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
      });
    }
  };

  // ── Google Sign In ───────────────────────────────────────────
  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const fu = result.user;
      await createUserDocs(fu.uid, fu.displayName || "User", fu.email || "", role, fu.photoURL || undefined, orgName);
      toast.success("Signed in with Google!");
      router.push("/dashboard");
    } catch (err: unknown) {
      toast.error((err as Error).message || "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  // ── Email / Password ─────────────────────────────────────────
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === "register" && !name.trim()) { toast.error("Name is required"); return; }
    if (tab === "register" && role === "ngo_admin" && !orgName.trim()) {
      toast.error("Organization name is required"); return;
    }
    setLoading(true);
    try {
      if (tab === "login") {
        await signInWithEmailAndPassword(auth, email, password);
        toast.success("Welcome back!");
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name });
        await createUserDocs(cred.user.uid, name, email, role, undefined, orgName);
        toast.success(role === "ngo_admin"
          ? "NGO account created! Welcome to NeedBridge."
          : "Account created! Welcome to NeedBridge.");
      }
      router.push("/dashboard");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      const msg =
        code === "auth/user-not-found" ? "No account found. Please register first." :
        code === "auth/wrong-password" ? "Incorrect password." :
        code === "auth/invalid-credential" ? "Invalid email or password." :
        code === "auth/email-already-in-use" ? "Email already registered. Please login." :
        code === "auth/weak-password" ? "Password must be at least 6 characters." :
        (err as Error).message;
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex">
      {/* Left — Branding */}
      <div className="hidden lg:flex w-[45%] bg-gradient-to-br from-seva-primary via-seva-purple to-[#0d47a1] flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="absolute top-16 left-8 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-24 right-8 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="relative z-10 text-center text-white w-full max-w-sm">
          <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-3">NeedBridge</h1>
          <p className="text-white/80 text-lg mb-10">
            AI-powered NGO &amp; volunteer coordination for Bharat
          </p>

          {/* Role info cards */}
          <div className="space-y-3 text-left">
            <div className="bg-white/10 rounded-2xl p-4 border border-white/20">
              <div className="flex items-center gap-3 mb-2">
                <ShieldCheck className="w-5 h-5 text-green-300" />
                <p className="font-semibold text-sm">NGO Admin</p>
              </div>
              <ul className="space-y-1">
                {["Upload & digitize surveys with Gemini AI", "Manage community needs heatmap", "AI-powered volunteer matching", "View reports & analytics"].map(f => (
                  <li key={f} className="text-xs text-white/75 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 border border-white/20">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-5 h-5 text-blue-300" />
                <p className="font-semibold text-sm">Volunteer</p>
              </div>
              <ul className="space-y-1">
                {["View & accept assigned tasks", "Update task progress in real-time", "Browse open community needs", "Build your impact profile"].map(f => (
                  <li key={f} className="text-xs text-white/75 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-300 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-seva-primary to-seva-purple flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-seva-primary to-seva-purple bg-clip-text text-transparent">NeedBridge</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            {tab === "login" ? "Welcome back 👋" : "Create your account"}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            {tab === "login" ? "Sign in to access your portal" : "Join NeedBridge to start making an impact"}
          </p>

          {/* Login / Register Tabs */}
          <div className="flex rounded-xl bg-gray-100 p-1 mb-6">
            {(["login", "register"] as Tab[]).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}>
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {/* Role Selector — only on Register */}
          {tab === "register" && (
            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">I am joining as a</p>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { val: "volunteer" as Role, icon: Users, label: "Volunteer", desc: "Help communities" },
                  { val: "ngo_admin" as Role, icon: Building2, label: "NGO Admin", desc: "Manage my NGO" },
                ]).map(({ val, icon: Icon, label, desc }) => (
                  <button key={val} type="button" onClick={() => setRole(val)}
                    className={`flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all ${
                      role === val
                        ? "border-seva-primary bg-seva-primary/5 shadow-sm"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      role === val ? "bg-seva-primary text-white" : "bg-gray-100 text-gray-400"
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className={`text-sm font-semibold ${role === val ? "text-seva-primary" : "text-gray-700"}`}>{label}</p>
                    <p className="text-[11px] text-gray-400">{desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-3">
            {tab === "register" && (
              <>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="pl-9" required />
                </div>
                {role === "ngo_admin" && (
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input placeholder="Organization / NGO Name" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="pl-9" required />
                  </div>
                )}
              </>
            )}
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" required />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder={tab === "register" ? "Password (min 6 chars)" : "Password"}
                value={password} onChange={(e) => setPassword(e.target.value)}
                className="pl-9 pr-10" required minLength={6}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Button type="submit" disabled={loading}
              className="w-full bg-seva-primary hover:bg-seva-primary-dark text-white h-11 text-sm font-semibold mt-1">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                <>{tab === "login" ? "Sign In" : role === "ngo_admin" ? "Register NGO Account" : "Register as Volunteer"}<ArrowRight className="w-4 h-4 ml-2" /></>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">or continue with</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Google */}
          <Button variant="outline" onClick={handleGoogleSignIn} disabled={loading}
            className="w-full h-11 border-gray-200 hover:bg-gray-50 text-sm font-medium">
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            {tab === "register" ? `Sign up with Google as ${role === "ngo_admin" ? "NGO Admin" : "Volunteer"}` : "Sign in with Google"}
          </Button>

          <p className="text-center text-xs text-gray-400 mt-6">
            By signing in, you agree to our{" "}
            <Link href="/terms" className="text-seva-primary hover:underline">Terms</Link>{" "}and{" "}
            <Link href="/privacy" className="text-seva-primary hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

