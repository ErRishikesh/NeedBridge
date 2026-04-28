"use client";

import { useState, useEffect, useRef } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  type QueryConstraint,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuthContext } from "@/contexts/AuthContext";
import type { Need, NeedType, UrgencyLevel } from "@/lib/types";

interface UseNeedsOptions {
  type?: NeedType | "all";
  urgency?: UrgencyLevel | "all";
  status?: string;
}

export function useNeeds(options?: UseNeedsOptions) {
  const { appUser, loading: authLoading } = useAuthContext();
  const [needs, setNeeds] = useState<Need[]>([]);
  const [loading, setLoading] = useState(true);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Wait until auth is fully resolved
    if (authLoading) return;

    // If no appUser (e.g., logged out) — stop loading
    if (!appUser) {
      setNeeds([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const constraints: QueryConstraint[] = [];

    // NGO admins see only their NGO's needs
    if (appUser.role === "ngo_admin" && appUser.ngoId) {
      constraints.push(where("ngoId", "==", appUser.ngoId));
    }
    if (options?.type && options.type !== "all") {
      constraints.push(where("type", "==", options.type));
    }
    if (options?.urgency && options.urgency !== "all") {
      constraints.push(where("urgency", "==", options.urgency));
    }
    if (options?.status) {
      constraints.push(where("status", "==", options.status));
    }

    const q = query(collection(db, "needs"), ...constraints);

    // Clean up previous subscription
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() } as Need))
          .sort((a, b) => {
            const aTime = typeof a.createdAt === "string" ? a.createdAt : (a.createdAt as any)?.toMillis?.() ?? 0;
            const bTime = typeof b.createdAt === "string" ? b.createdAt : (b.createdAt as any)?.toMillis?.() ?? 0;
            return bTime - aTime;
          });
        setNeeds(data);
        setLoading(false);
      },
      (err) => {
        console.error("useNeeds error:", err);
        setLoading(false);
      }
    );

    unsubscribeRef.current = unsubscribe;
    return () => {
      unsubscribe();
      unsubscribeRef.current = null;
    };
  }, [appUser, authLoading, options?.type, options?.urgency, options?.status]);

  const stats = {
    total: needs.length,
    open: needs.filter((n) => n.status === "open").length,
    critical: needs.filter((n) => n.urgency === "critical").length,
    completed: needs.filter((n) => n.status === "completed").length,
    assigned: needs.filter((n) => n.status === "assigned").length,
    inProgress: needs.filter((n) => n.status === "in_progress").length,
  };

  return { needs, loading, stats };
}
