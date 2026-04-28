"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { AppUser } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  appUser: AppUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  appUser: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        try {
          const userRef = doc(db, "users", firebaseUser.uid);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists()) {
            const data = userSnap.data();
            // Ensure role is always valid
            const role = data.role ?? "volunteer";
            setAppUser({ id: userSnap.id, ...data, role } as AppUser);
          } else {
            // First-ever login (Google OAuth) — create the user doc
            const newUser: Omit<AppUser, "id"> = {
              name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
              email: firebaseUser.email || undefined,
              phone: firebaseUser.phoneNumber || undefined,
              photoURL: firebaseUser.photoURL || undefined,
              role: "volunteer", // default role
              createdAt: new Date().toISOString(),
            };
            await setDoc(userRef, { ...newUser, createdAt: serverTimestamp() });
            setAppUser({ id: firebaseUser.uid, ...newUser });
          }
        } catch (err) {
          console.error("AuthContext: error fetching user profile", err);
          // Even if Firestore fails, build a minimal appUser so app doesn't hang
          setAppUser({
            id: firebaseUser.uid,
            name: firebaseUser.displayName || "User",
            email: firebaseUser.email || undefined,
            photoURL: firebaseUser.photoURL || undefined,
            role: "volunteer",
            createdAt: new Date().toISOString(),
          });
        }
      } else {
        setAppUser(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setAppUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, appUser, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => useContext(AuthContext);
