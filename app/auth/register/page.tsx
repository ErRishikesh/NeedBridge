"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  MapPin,
  Navigation,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SKILL_OPTIONS, LANGUAGE_OPTIONS } from "@/lib/constants";
import { toast } from "sonner";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedLangs, setSelectedLangs] = useState<string[]>(["Hindi"]);
  const [loading, setLoading] = useState(false);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const toggleLang = (lang: string) => {
    setSelectedLangs((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Email and password are required.");
      return;
    }
    if (selectedSkills.length === 0) {
      toast.error("Please select at least one skill.");
      return;
    }

    setLoading(true);
    try {
      // 1. Create Firebase Auth User
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Create User Profile in Firestore
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        name: name,
        role: "volunteer",
        createdAt: new Date().toISOString(),
      });

      // 3. Create Volunteer Profile in Firestore
      await setDoc(doc(db, "volunteers", user.uid), {
        userId: user.uid,
        name: name,
        phone: phone,
        skills: selectedSkills,
        languages: selectedLangs,
        isAvailable: true,
        rating: 5.0,
        tasksCompleted: 0,
        location: {
          city: city || "Unknown",
          lat: 25.64, // Default rough coord for Patna (simulate location detection)
          lng: 85.05,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      toast.success("Registration successful! Welcome to NeedBridge.");
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Registration error:", error);
      toast.error(error.message || "Failed to register.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50/50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-seva-primary to-seva-purple flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Join as a Volunteer
          </h1>
          <p className="text-sm text-gray-500">
            Help communities across Bharat — your skills matter
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Priya Sharma" className="mt-1.5" required />
            </div>
            <div>
              <Label htmlFor="reg-phone">Phone Number *</Label>
              <div className="flex gap-2 mt-1.5">
                <div className="flex items-center px-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
                  +91
                </div>
                <Input id="reg-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" className="flex-1" required />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="priya@gmail.com" className="mt-1.5" required />
            </div>
            <div>
              <Label htmlFor="password">Password *</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" className="mt-1.5" required minLength={6} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="city">City *</Label>
              <div className="flex gap-2 mt-1.5 max-w-sm">
                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Patna" className="flex-1" required />
                <Button type="button" variant="outline" size="icon" className="flex-shrink-0" title="Detect location">
                  <Navigation className="w-4 h-4 text-seva-primary" />
                </Button>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div>
            <Label className="mb-2 block">Skills (select all that apply) *</Label>
            <div className="flex flex-wrap gap-2">
              {SKILL_OPTIONS.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                    selectedSkills.includes(skill)
                      ? "bg-seva-primary text-white border-seva-primary shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:border-seva-primary/50"
                  }`}
                >
                  {selectedSkills.includes(skill) && (
                    <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                  )}
                  {skill}
                </button>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div>
            <Label className="mb-2 block">Languages Spoken</Label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_OPTIONS.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLang(lang)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                    selectedLangs.includes(lang)
                      ? "bg-seva-purple text-white border-seva-purple shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:border-seva-purple/50"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-seva-primary hover:bg-seva-primary-dark text-white h-12 text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  Register as Volunteer
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
            <p className="text-center text-sm text-gray-500 mt-4">
              Already registered?{" "}
              <Link href="/auth/login" className="text-seva-primary font-semibold hover:underline">
                Login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

