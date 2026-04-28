"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle2, Clock, ClipboardList, MapPin, Star, Zap, User,
  AlertCircle, ArrowRight, Loader2, Sparkles, Users, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Sidebar from "@/components/layout/Sidebar";
import UrgencyBadge from "@/components/shared/UrgencyBadge";
import NeedTypeBadge from "@/components/shared/NeedTypeBadge";
import { useAuthContext } from "@/contexts/AuthContext";
import { useNeeds } from "@/hooks/useNeeds";
import { db } from "@/lib/firebase";
import {
  collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp,
} from "firebase/firestore";
import { toast } from "sonner";
import type { Task, Need } from "@/lib/types";
import Link from "next/link";

interface TaskWithNeed extends Task {
  need?: Need;
}

export default function VolunteerDashboard() {
  const { appUser } = useAuthContext();
  const { needs: openNeeds, loading: needsLoading } = useNeeds({ status: "open" });
  const [myTasks, setMyTasks] = useState<TaskWithNeed[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [updatingTask, setUpdatingTask] = useState<string | null>(null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // Fetch my tasks with need details
  useEffect(() => {
    if (!appUser?.id) return;
    setTasksLoading(true);

    const q = query(
      collection(db, "tasks"),
      where("volunteerId", "==", appUser.id),
    );

    const unsub = onSnapshot(q, async (snapshot) => {
      const tasks = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Task));

      // Enrich with need details
      const enriched: TaskWithNeed[] = [];
      for (const task of tasks) {
        if (task.status === "cancelled") continue;
        try {
          const needSnap = await import("firebase/firestore").then(m =>
            m.getDoc(m.doc(db, "needs", task.needId))
          );
          enriched.push({
            ...task,
            need: needSnap.exists() ? { id: needSnap.id, ...needSnap.data() } as Need : undefined,
          });
        } catch {
          enriched.push(task);
        }
      }
      setMyTasks(enriched);
      setTasksLoading(false);
    }, (err) => {
      console.error("Tasks error:", err);
      setTasksLoading(false);
    });

    return unsub;
  }, [appUser?.id]);

  const handleUpdateTask = async (taskId: string, newStatus: Task["status"], needId?: string) => {
    setUpdatingTask(taskId);
    try {
      const updates: Record<string, unknown> = { status: newStatus };
      if (newStatus === "accepted") updates.acceptedAt = serverTimestamp();
      if (newStatus === "in_progress") updates.startedAt = serverTimestamp();
      if (newStatus === "completed") {
        updates.completedAt = serverTimestamp();
        // Free up volunteer
        if (appUser?.id) {
          await updateDoc(doc(db, "volunteers", appUser.id), {
            isAvailable: true,
            lastActiveAt: serverTimestamp(),
            tasksCompleted: (appUser as any).tasksCompleted + 1 || 1,
          });
        }
        // Update need status
        if (needId) await updateDoc(doc(db, "needs", needId), { status: "completed", updatedAt: serverTimestamp() });
      }
      await updateDoc(doc(db, "tasks", taskId), updates);
      toast.success(
        newStatus === "accepted" ? "Task accepted! Head to the location." :
        newStatus === "in_progress" ? "Task marked as in progress." :
        "Task completed! Great work! 🎉"
      );
    } catch (err) {
      toast.error("Failed to update task: " + (err as Error).message);
    } finally {
      setUpdatingTask(null);
    }
  };

  const activeTasks = myTasks.filter(t => ["assigned", "accepted", "in_progress"].includes(t.status));
  const completedTasks = myTasks.filter(t => t.status === "completed");

  const statusConfig: Record<string, { label: string; color: string; next?: Task["status"]; nextLabel?: string }> = {
    assigned: { label: "Assigned", color: "bg-blue-50 text-blue-700", next: "accepted", nextLabel: "Accept Task" },
    accepted: { label: "Accepted", color: "bg-amber-50 text-amber-700", next: "in_progress", nextLabel: "Start Task" },
    in_progress: { label: "In Progress", color: "bg-purple-50 text-purple-700", next: "completed", nextLabel: "Mark Complete" },
    completed: { label: "Completed", color: "bg-green-50 text-green-700" },
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 min-h-[calc(100vh-64px)] bg-[#f8f9fa] overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                  <User className="w-3.5 h-3.5" /> Volunteer
                </div>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                {greeting}, {appUser?.name?.split(" ")[0] || "Volunteer"} 👋
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">Your tasks and community opportunities</p>
            </div>
            <Link href="/map">
              <Button variant="outline" className="border-seva-primary/30 text-seva-primary hover:bg-seva-primary/5">
                <MapPin className="w-4 h-4 mr-1.5" /> View Needs Map
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Active Tasks", value: tasksLoading ? "…" : activeTasks.length, icon: ClipboardList, color: "text-blue-600", bg: "bg-blue-50" },
              { label: "Completed", value: tasksLoading ? "…" : completedTasks.length, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
              { label: "Open Needs", value: needsLoading ? "…" : openNeeds.length, icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50" },
              { label: "Impact Score", value: completedTasks.length * 10, icon: Star, color: "text-purple-600", bg: "bg-purple-50" },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row gap-6">

            {/* My Active Tasks */}
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> My Active Tasks
              </h2>

              {tasksLoading ? (
                <div className="bg-white rounded-xl border border-gray-100 flex items-center justify-center p-16">
                  <Loader2 className="w-6 h-6 animate-spin text-seva-primary" />
                </div>
              ) : activeTasks.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-100 flex flex-col items-center justify-center p-14 text-center">
                  <ClipboardList className="w-12 h-12 text-gray-200 mb-4" />
                  <p className="text-gray-500 font-medium">No active tasks</p>
                  <p className="text-sm text-gray-400 mt-1 mb-5">You haven&apos;t been assigned any tasks yet</p>
                  <Link href="/map">
                    <Button className="bg-seva-primary text-white" size="sm">
                      <MapPin className="w-4 h-4 mr-1.5" /> Browse Open Needs
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeTasks.map(task => {
                    const cfg = statusConfig[task.status] || statusConfig.assigned;
                    const isUpdating = updatingTask === task.id;
                    return (
                      <div key={task.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex items-center gap-2">
                            {task.need && <NeedTypeBadge type={task.need.type} />}
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
                              {cfg.label}
                            </span>
                          </div>
                          {task.matchScore > 0 && (
                            <Badge variant="outline" className="text-[10px] bg-amber-50 border-amber-200 text-amber-700">
                              <Star className="w-2.5 h-2.5 mr-0.5 fill-amber-400" /> {task.matchScore}% match
                            </Badge>
                          )}
                        </div>

                        {task.need ? (
                          <>
                            <h3 className="text-base font-semibold text-gray-900 mb-1">{task.need.title}</h3>
                            <p className="text-sm text-gray-500 mb-2 line-clamp-2">{task.need.description}</p>
                            <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> {task.need.location?.address || "Location TBD"}
                              </span>
                              {task.need && <UrgencyBadge urgency={task.need.urgency} />}
                            </div>
                          </>
                        ) : (
                          <p className="text-sm text-gray-400 mb-4">Loading task details…</p>
                        )}

                        {cfg.next && (
                          <Button
                            disabled={isUpdating}
                            onClick={() => handleUpdateTask(task.id, cfg.next!, task.needId)}
                            className={`w-full text-sm ${
                              cfg.next === "completed"
                                ? "bg-green-600 hover:bg-green-700 text-white"
                                : "bg-seva-primary hover:bg-seva-primary-dark text-white"
                            }`}
                          >
                            {isUpdating ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>{cfg.next === "completed" ? <CheckCircle2 className="w-4 h-4 mr-1.5" /> : <Zap className="w-4 h-4 mr-1.5" />}{cfg.nextLabel}</>
                            )}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Completed Tasks */}
              {completedTasks.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Completed Tasks
                  </h3>
                  <div className="space-y-2">
                    {completedTasks.slice(0, 3).map(task => (
                      <div key={task.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-700">{task.need?.title || "Task " + task.id.slice(0, 6)}</p>
                          <p className="text-xs text-gray-400 mt-0.5">Completed successfully ✓</p>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Done
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right — Open Needs + Profile */}
            <div className="w-full lg:w-[300px] space-y-5">
              {/* My Profile Card */}
              <div className="bg-gradient-to-br from-seva-primary to-seva-purple rounded-xl p-5 text-white">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="w-12 h-12 ring-2 ring-white/30">
                    <AvatarFallback className="bg-white/20 text-white text-sm font-bold">
                      {appUser?.name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "V"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm">{appUser?.name || "Volunteer"}</p>
                    <p className="text-xs text-white/70">{appUser?.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Tasks", value: completedTasks.length },
                    { label: "Active", value: activeTasks.length },
                    { label: "Score", value: completedTasks.length * 10 },
                  ].map(s => (
                    <div key={s.label} className="bg-white/15 rounded-lg p-2 text-center">
                      <p className="text-lg font-bold">{s.value}</p>
                      <p className="text-[10px] text-white/70">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Open Community Needs */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-seva-primary" /> Open Needs Near You
                  </h3>
                  <Link href="/map" className="text-xs text-seva-primary hover:underline flex items-center gap-1">
                    Map <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="divide-y divide-gray-50">
                  {needsLoading ? (
                    <div className="flex items-center justify-center p-8">
                      <Loader2 className="w-5 h-5 animate-spin text-seva-primary" />
                    </div>
                  ) : openNeeds.length === 0 ? (
                    <div className="p-6 text-center text-sm text-gray-400">No open needs right now</div>
                  ) : (
                    openNeeds.slice(0, 5).map(need => (
                      <div key={need.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                          <NeedTypeBadge type={need.type} />
                          <UrgencyBadge urgency={need.urgency} />
                        </div>
                        <p className="text-xs font-medium text-gray-800 truncate">{need.title}</p>
                        <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {need.location?.address || "Unknown"}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* AI Chatbot CTA */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-seva-purple" />
                  <h3 className="text-sm font-semibold text-gray-900">AI Assistant</h3>
                </div>
                <p className="text-xs text-gray-500 mb-4">Ask Gemini AI about needs, routes, or get task help</p>
                <Link href="/chatbot">
                  <Button className="w-full bg-seva-purple hover:bg-seva-purple-dark text-white text-sm">
                    <Sparkles className="w-4 h-4 mr-1.5" /> Open AI Chat
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
