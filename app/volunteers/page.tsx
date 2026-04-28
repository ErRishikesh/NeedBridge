"use client";

import { useState } from "react";
import {
  Users,
  UserCheck,
  Clock,
  CheckCircle2,
  Search,
  Star,
  Sparkles,
  MapPin,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Sidebar from "@/components/layout/Sidebar";
import StatCard from "@/components/dashboard/StatCard";
import UrgencyBadge from "@/components/shared/UrgencyBadge";
import NeedTypeBadge from "@/components/shared/NeedTypeBadge";
import { toast } from "sonner";
import { useAuthContext } from "@/contexts/AuthContext";
import { useVolunteers } from "@/hooks/useVolunteers";
import { useNeeds } from "@/hooks/useNeeds";
import { createTask } from "@/lib/firebaseHelpers";
import ProtectedRoute from "@/components/ProtectedRoute";

const avatarColors = [
  "bg-blue-500", "bg-green-500", "bg-purple-500", "bg-amber-500",
  "bg-red-500", "bg-teal-500", "bg-indigo-500", "bg-pink-500",
  "bg-cyan-500", "bg-orange-500", "bg-lime-500", "bg-rose-500",
];

export default function VolunteersPage() {
  const { appUser } = useAuthContext();
  const { volunteers, loading: loadingVols } = useVolunteers();
  const { needs, loading: loadingNeeds } = useNeeds();

  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState("all");
  const [matching, setMatching] = useState(false);
  const [matchedVolIds, setMatchedVolIds] = useState<string[]>([]);
  const [selectedNeedId, setSelectedNeedId] = useState<string | null>(null);

  const available = volunteers.filter((v) => v.isAvailable);
  const onTask = volunteers.filter((v) => !v.isAvailable);
  
  // To avoid complex task query for just a stat, we count "not available" as roughly active today
  const completedToday = volunteers.reduce((acc, v) => acc + (v.tasksCompleted > 0 ? 1 : 0), 0); // Simplified stat

  const filtered = volunteers.filter((v) => {
    if (search) {
      const q = search.toLowerCase();
      if (
        !v.name.toLowerCase().includes(q) &&
        !v.skills.some((s) => s.toLowerCase().includes(q))
      )
        return false;
    }
    if (availability === "available" && !v.isAvailable) return false;
    if (availability === "on_task" && v.isAvailable) return false;
    return true;
  });

  const openNeeds = needs.filter((n) => n.status === "open");

  const handleMatch = async (needId: string) => {
    setSelectedNeedId(needId);
    setMatching(true);
    setMatchedVolIds([]);
    
    try {
      const targetNeed = needs.find(n => n.id === needId);
      if (!targetNeed) throw new Error("Need not found");

      const response = await fetch("/api/gemini/match-volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ need: targetNeed, volunteers: available }),
      });

      if (!response.ok) throw new Error("Match request failed");

      const resData = await response.json();
      if (resData.success && resData.data.length > 0) {
        setMatchedVolIds(resData.data.map((m: any) => m.volunteerId));
        toast.success(`AI found ${resData.data.length} matches!`);
      } else {
        toast.error("No suitable volunteers found");
      }
    } catch (err: any) {
      console.error(err);
      toast.error("AI matching failed: " + err.message);
    } finally {
      setMatching(false);
    }
  };

  const handleAssign = async (volunteerId: string) => {
    if (!selectedNeedId) {
      toast.error("Please select a need to match first");
      return;
    }
    try {
      await createTask(selectedNeedId, volunteerId);
      toast.success("Volunteer assigned successfully!");
      setMatchedVolIds([]);
      setSelectedNeedId(null);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to assign volunteer: " + err.message);
    }
  };

  return (
    <ProtectedRoute requiredPermissions={["volunteers:view"]}>

      <div className="flex">
        <Sidebar />
        <div className="flex-1 min-h-[calc(100vh-64px)] bg-gray-50/50">
          <div className="p-6 lg:p-8 max-w-7xl">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Volunteer Management</h1>
              <p className="text-sm text-gray-500 mt-1">Manage volunteers and AI-powered task matching</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
              <StatCard label="Total Volunteers" value={volunteers.length} icon={Users} color="blue" trend={loadingVols ? "Loading..." : "Live"} />
              <StatCard label="Available Now" value={available.length} icon={UserCheck} color="green" trend="Ready to deploy" />
              <StatCard label="On Task" value={onTask.length} icon={Clock} color="purple" trend="Currently active" />
              <StatCard label="Volunteers Active" value={completedToday} icon={CheckCircle2} color="red" trend="With tasks done" />
            </div>

            {/* Search + Filter */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by name or skill..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={availability} onValueChange={(v) => v && setAvailability(v)}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="on_task">On Task</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Two panels */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Volunteer List */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100">
                    <h2 className="text-base font-semibold text-gray-900">
                      Volunteers ({filtered.length})
                    </h2>
                  </div>
                  <ScrollArea className="h-[600px]">
                    <div className="p-3 space-y-2">
                      {filtered.map((vol, i) => {
                        const isMatched = matchedVolIds.includes(vol.id);
                        const matchRank = matchedVolIds.indexOf(vol.id);

                        return (
                          <div
                            key={vol.id}
                            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                              isMatched
                                ? "border-amber-300 bg-amber-50/40 shadow-sm"
                                : "border-gray-100 hover:border-gray-200 hover:shadow-sm"
                            }`}
                          >
                            <Avatar className="w-11 h-11 flex-shrink-0">
                              <AvatarFallback className={`${avatarColors[i % avatarColors.length]} text-white text-sm font-bold`}>
                                {vol.name.split(" ").map((n) => n[0]).join("")}
                              </AvatarFallback>
                            </Avatar>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {vol.name}
                                </p>
                                {isMatched && (
                                  <Badge className="bg-amber-100 text-amber-700 border-0 text-[10px] h-4 px-1.5">
                                    <Star className="w-2.5 h-2.5 mr-0.5 fill-amber-500" />
                                    #{matchRank + 1} Match
                                  </Badge>
                                )}
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] h-4 px-1.5 border-0 ${
                                    vol.isAvailable
                                      ? "bg-green-50 text-green-600"
                                      : "bg-gray-100 text-gray-500"
                                  }`}
                                >
                                  {vol.isAvailable ? "Available" : "On Task"}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {vol.skills.map((skill) => (
                                  <Badge key={skill} variant="outline" className="text-[10px] h-4 px-1.5 bg-seva-primary-light/50 text-seva-primary border-seva-primary/20">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-[11px] text-gray-400 flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {vol.location?.city || "Unknown"}
                                </span>
                                <span className="text-[11px] text-gray-400">
                                  {vol.tasksCompleted} tasks
                                </span>
                                <span className="text-[11px] text-amber-500">
                                  ★ {vol.rating}
                                </span>
                              </div>
                            </div>

                            <Button
                              size="sm"
                              disabled={!vol.isAvailable || !selectedNeedId}
                              onClick={() => handleAssign(vol.id)}
                              className="bg-seva-primary hover:bg-seva-primary-dark text-white text-xs h-8 flex-shrink-0"
                            >
                              Assign
                            </Button>
                          </div>
                        );
                      })}
                      {filtered.length === 0 && !loadingVols && (
                        <div className="text-center py-8 text-gray-400 text-sm">
                          No volunteers found.
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>

              {/* Active Needs */}
              <div>
                <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100">
                    <h2 className="text-base font-semibold text-gray-900">
                      Needs Awaiting Assignment
                    </h2>
                  </div>
                  <ScrollArea className="h-[600px]">
                    <div className="p-3 space-y-2">
                      {matching && (
                        <div className="bg-seva-purple-light/50 rounded-xl p-4 text-center animate-gemini-pulse">
                          <Sparkles className="w-8 h-8 text-seva-purple mx-auto mb-2 animate-spin-slow" />
                          <p className="text-sm font-medium text-seva-purple">
                            AI is finding the best volunteer...
                          </p>
                        </div>
                      )}

                      {openNeeds.map((need) => {
                        const borderColor =
                          need.urgency === "critical"
                            ? "border-l-red-500"
                            : need.urgency === "high"
                            ? "border-l-amber-500"
                            : "border-l-green-500";

                        const isSelected = selectedNeedId === need.id;

                        return (
                          <div
                            key={need.id}
                            className={`bg-white rounded-lg border p-3 transition-all ${
                              isSelected ? "border-seva-purple shadow-md ring-1 ring-seva-purple" : "border-gray-100 hover:border-gray-300"
                            } border-l-4 ${borderColor}`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <NeedTypeBadge type={need.type} />
                              <UrgencyBadge urgency={need.urgency} />
                            </div>
                            <p className="text-sm font-medium text-gray-900 mb-1 line-clamp-1">
                              {need.title}
                            </p>
                            <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {need.location.address}
                            </p>
                            <Button
                              size="sm"
                              variant={isSelected ? "default" : "outline"}
                              onClick={() => handleMatch(need.id)}
                              disabled={matching}
                              className={`w-full text-xs h-7 ${
                                isSelected
                                  ? "bg-seva-purple hover:bg-seva-purple-dark text-white border-0"
                                  : "border-seva-purple/30 text-seva-purple hover:bg-seva-purple-light"
                              }`}
                            >
                              <Zap className="w-3 h-3 mr-1" />
                              {isSelected ? "Finding Matches..." : "Find Best Match"}
                            </Button>
                          </div>
                        );
                      })}
                      {openNeeds.length === 0 && !loadingNeeds && (
                        <div className="text-center py-8 text-gray-400 text-sm">
                          No open needs awaiting assignment.
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
