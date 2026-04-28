import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Survey } from "@/lib/types";

export function useSurveys() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, "surveys"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          // Ensure createdAt is parsed properly if it's a Firestore Timestamp
          createdAt: doc.data().createdAt?.toDate
            ? doc.data().createdAt.toDate().toISOString()
            : doc.data().createdAt,
        })) as Survey[];
        
        setSurveys(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching surveys:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return { surveys, loading };
}
