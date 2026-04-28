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
import type { Volunteer } from "@/lib/types";

interface UseVolunteersOptions {
  available?: boolean;
  skill?: string;
}

export function useVolunteers(options?: UseVolunteersOptions) {
  const { appUser, loading: authLoading } = useAuthContext();
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Wait until auth is fully resolved
    if (authLoading) return;

    // If no appUser (logged out) — stop loading
    if (!appUser) {
      setVolunteers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const constraints: QueryConstraint[] = [];

    if (options?.available !== undefined) {
      constraints.push(where("isAvailable", "==", options.available));
    }
    if (options?.skill) {
      constraints.push(where("skills", "array-contains", options.skill));
    }

    const q = query(collection(db, "volunteers"), ...constraints);

    // Clean up previous subscription
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map(
          (d) => ({ id: d.id, ...d.data() } as Volunteer)
        );
        setVolunteers(data);
        setLoading(false);
      },
      (err) => {
        console.error("useVolunteers error:", err);
        setLoading(false);
      }
    );

    unsubscribeRef.current = unsubscribe;
    return () => {
      unsubscribe();
      unsubscribeRef.current = null;
    };
  }, [appUser, authLoading, options?.available, options?.skill]);

  const stats = {
    total: volunteers.length,
    available: volunteers.filter((v) => v.isAvailable).length,
    onTask: volunteers.filter((v) => !v.isAvailable).length,
  };

  return { volunteers, loading, stats };
}
