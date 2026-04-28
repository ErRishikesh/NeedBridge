import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  orderBy,
  type QueryConstraint,
} from "firebase/firestore";
import {
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut as firebaseSignOut,
  type User,
  type ConfirmationResult,
} from "firebase/auth";
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import { db, auth, storage } from "./firebase";
import type { Need, Volunteer, Task, Survey } from "./types";

// ─── NEEDS ─────────────────────────────────────────────────

export async function addNeed(
  need: Omit<Need, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const docRef = await addDoc(collection(db, "needs"), {
    ...need,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getNeeds(filters?: {
  type?: string;
  urgency?: string;
  status?: string;
}): Promise<Need[]> {
  const constraints: QueryConstraint[] = [orderBy("createdAt", "desc")];
  if (filters?.type) constraints.push(where("type", "==", filters.type));
  if (filters?.urgency) constraints.push(where("urgency", "==", filters.urgency));
  if (filters?.status) constraints.push(where("status", "==", filters.status));

  const q = query(collection(db, "needs"), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Need);
}

export async function updateNeedStatus(
  needId: string,
  status: Need["status"]
): Promise<void> {
  await updateDoc(doc(db, "needs", needId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export function subscribeToNeeds(
  callback: (needs: Need[]) => void
): () => void {
  const q = query(collection(db, "needs"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const needs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Need);
    callback(needs);
  });
}

// ─── VOLUNTEERS ────────────────────────────────────────────

export async function addVolunteer(
  volunteer: Omit<Volunteer, "id" | "joinedAt" | "lastActiveAt">
): Promise<string> {
  const docRef = await addDoc(collection(db, "volunteers"), {
    ...volunteer,
    joinedAt: serverTimestamp(),
    lastActiveAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getVolunteers(filters?: {
  skills?: string[];
  isAvailable?: boolean;
}): Promise<Volunteer[]> {
  const constraints: QueryConstraint[] = [];
  if (filters?.isAvailable !== undefined) {
    constraints.push(where("isAvailable", "==", filters.isAvailable));
  }
  // Note: Firestore array-contains only supports single value
  if (filters?.skills && filters.skills.length > 0) {
    constraints.push(where("skills", "array-contains", filters.skills[0]));
  }

  const q = query(collection(db, "volunteers"), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Volunteer);
}

export async function updateVolunteerAvailability(
  volunteerId: string,
  isAvailable: boolean
): Promise<void> {
  await updateDoc(doc(db, "volunteers", volunteerId), {
    isAvailable,
    lastActiveAt: serverTimestamp(),
  });
}

// ─── TASKS ─────────────────────────────────────────────────

export async function createTask(
  needId: string,
  volunteerId: string,
  matchScore: number = 0,
  matchReason: string = ""
): Promise<string> {
  const docRef = await addDoc(collection(db, "tasks"), {
    needId,
    volunteerId,
    status: "assigned",
    matchScore,
    matchReason,
    assignedAt: serverTimestamp(),
  });

  // Update need status
  await updateNeedStatus(needId, "assigned");
  // Update volunteer availability
  await updateVolunteerAvailability(volunteerId, false);

  return docRef.id;
}

export async function updateTaskStatus(
  taskId: string,
  status: Task["status"]
): Promise<void> {
  const update: Record<string, unknown> = { status };
  if (status === "accepted") update.acceptedAt = serverTimestamp();
  if (status === "in_progress") update.startedAt = serverTimestamp();
  if (status === "completed") update.completedAt = serverTimestamp();

  await updateDoc(doc(db, "tasks", taskId), update);
}

// ─── SURVEYS ───────────────────────────────────────────────

export async function uploadSurveyImage(file: File): Promise<string> {
  const fileRef = storageRef(
    storage,
    `surveys/${Date.now()}-${file.name}`
  );
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}

export async function saveSurveyExtraction(
  survey: Omit<Survey, "id" | "createdAt">
): Promise<string> {
  const docRef = await addDoc(collection(db, "surveys"), {
    ...survey,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// ─── AUTH ──────────────────────────────────────────────────

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signInWithPhone(
  phone: string,
  recaptchaContainer: HTMLElement
): Promise<ConfirmationResult> {
  const verifier = new RecaptchaVerifier(auth, recaptchaContainer, {
    size: "invisible",
  });
  return signInWithPhoneNumber(auth, phone, verifier);
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export function getCurrentUser(): User | null {
  return auth.currentUser;
}
