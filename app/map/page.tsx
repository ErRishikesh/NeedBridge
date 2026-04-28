"use client";

import { useState } from "react";
import { Search, MapPin, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Sidebar from "@/components/layout/Sidebar";
import UrgencyBadge from "@/components/shared/UrgencyBadge";
import NeedTypeBadge from "@/components/shared/NeedTypeBadge";
import type { NeedType, UrgencyLevel } from "@/lib/types";
import { NEED_TYPE_CONFIG } from "@/lib/constants";
import { useNeeds } from "@/hooks/useNeeds";
import { useAuthContext } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

const typeFilters: (NeedType | "all")[] = ["all", "food", "medical", "shelter", "education"];
const urgencyFilters: (UrgencyLevel | "all")[] = ["all", "critical", "high", "medium"];

export default function MapPage() {
  const { appUser } = useAuthContext();
  const { needs, loading } = useNeeds();

  const [typeFilter, setTypeFilter] = useState<NeedType | "all">("all");
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyLevel | "all">("all");
  const [search, setSearch] = useState("");

  const filtered = needs.filter((n) => {
    if (typeFilter !== "all" && n.type !== typeFilter) return false;
    if (urgencyFilter !== "all" && n.urgency !== urgencyFilter) return false;
    if (search && !n.title.toLowerCase().includes(search.toLowerCase()) && !n.location.address.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const urgentCount = needs.filter((n) => n.urgency === "critical" || n.urgency === "high").length;
  const openCount = needs.filter((n) => n.status === "open").length;
  const resolvedCount = needs.filter((n) => n.status === "completed").length;

  return (
    <ProtectedRoute>

      <div className="flex">
        <Sidebar />
        <div className="flex-1 min-h-[calc(100vh-64px)] flex flex-col lg:flex-row">
          {/* Left Panel — Filters & Needs List */}
          <div className="w-full lg:w-[340px] bg-white border-r border-gray-200/60 flex flex-col">
            <div className="p-4 border-b border-gray-100 space-y-3">
              <h2 className="text-lg font-semibold text-gray-900">Community Needs</h2>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>

              {/* Type filters */}
              <div className="flex flex-wrap gap-1.5">
                {typeFilters.map((t) => (
                  <Button
                    key={t}
                    size="sm"
                    variant={typeFilter === t ? "default" : "outline"}
                    onClick={() => setTypeFilter(t)}
                    className={`text-xs h-7 px-2.5 ${
                      typeFilter === t
                        ? "bg-seva-primary text-white"
                        : "text-gray-600 border-gray-200"
                    }`}
                  >
                    {t === "all" ? "All" : NEED_TYPE_CONFIG[t].label}
                  </Button>
                ))}
              </div>

              {/* Urgency filters */}
              <div className="flex flex-wrap gap-1.5">
                <Filter className="w-3.5 h-3.5 text-gray-400 mt-1" />
                {urgencyFilters.map((u) => (
                  <Button
                    key={u}
                    size="sm"
                    variant={urgencyFilter === u ? "default" : "ghost"}
                    onClick={() => setUrgencyFilter(u)}
                    className={`text-xs h-6 px-2 ${
                      urgencyFilter === u
                        ? "bg-gray-900 text-white"
                        : "text-gray-500"
                    }`}
                  >
                    {u === "all" ? "All" : u.charAt(0).toUpperCase() + u.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Needs list */}
            <ScrollArea className="flex-1">
              <div className="p-3 space-y-2">
                {filtered.map((need) => {
                  const borderColor =
                    need.urgency === "critical"
                      ? "border-l-red-500"
                      : need.urgency === "high"
                      ? "border-l-amber-500"
                      : need.urgency === "medium"
                      ? "border-l-green-500"
                      : "border-l-blue-500";

                  return (
                    <div
                      key={need.id}
                      className={`bg-white rounded-lg border border-gray-100 border-l-4 ${borderColor} p-3 hover:shadow-md transition-all cursor-pointer`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <NeedTypeBadge type={need.type} />
                        <UrgencyBadge urgency={need.urgency} />
                      </div>
                      <p className="text-sm font-medium text-gray-900 mb-1 line-clamp-1">
                        {need.title}
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mb-2">
                        <MapPin className="w-3 h-3" />
                        {need.location.address}
                      </p>
                      <p className="text-xs text-gray-400 line-clamp-2">
                        {need.description}
                      </p>
                    </div>
                  );
                })}

                {filtered.length === 0 && !loading && (
                  <div className="text-center py-10 text-gray-400">
                    <MapPin className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No needs match your filters</p>
                  </div>
                )}
                {loading && (
                  <div className="text-center py-10 text-gray-400 text-sm">
                    Loading map data...
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Right Panel — Map */}
          <div className="flex-1 relative bg-gray-100">
            {/* Map placeholder */}
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50">
              {/* Simulated map with dots */}
              <div className="relative w-full h-full overflow-hidden">
                {/* Grid lines */}
                <div className="absolute inset-0 opacity-[0.08]"
                  style={{
                    backgroundImage: "linear-gradient(#1a73e8 1px, transparent 1px), linear-gradient(90deg, #1a73e8 1px, transparent 1px)",
                    backgroundSize: "60px 60px",
                  }}
                />

                {/* Need markers */}
                {filtered.map((need, i) => {
                  // Rough mapping of Patna coords (25.55 to 25.65 lat, 85.0 to 85.2 lng)
                  const x = 15 + ((need.location.lng - 85.05) / 0.15) * 70;
                  const y = 10 + ((25.65 - need.location.lat) / 0.1) * 80;
                  const color =
                    need.urgency === "critical"
                      ? "bg-red-500"
                      : need.urgency === "high"
                      ? "bg-amber-500"
                      : need.urgency === "medium"
                      ? "bg-green-500"
                      : "bg-blue-500";

                  return (
                    <div
                      key={need.id}
                      className="absolute group"
                      style={{ left: `${Math.min(Math.max(x, 5), 90)}%`, top: `${Math.min(Math.max(y, 5), 90)}%` }}
                    >
                      {/* Pulse ring for critical */}
                      {need.urgency === "critical" && (
                        <div className="absolute -inset-2 rounded-full bg-red-400/30 animate-ping" />
                      )}
                      <div
                        className={`w-4 h-4 rounded-full ${color} border-2 border-white shadow-lg cursor-pointer hover:scale-150 transition-transform relative z-10`}
                      />
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white rounded-lg shadow-xl border border-gray-200 p-3 min-w-[200px] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                        <p className="text-xs font-semibold text-gray-900 mb-1">{need.title}</p>
                        <p className="text-[10px] text-gray-500">{need.location.address}</p>
                        <div className="flex gap-1 mt-1.5">
                          <NeedTypeBadge type={need.type} />
                          <UrgencyBadge urgency={need.urgency} />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Map label */}
                <div className="absolute bottom-4 left-4 text-xs text-gray-400 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-sm">
                  📍 Patna, Bihar — Simulated Map View
                </div>

                {/* Legend */}
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-gray-200 p-3">
                  <p className="text-[10px] font-semibold text-gray-500 uppercase mb-2">Legend</p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="text-[11px] text-gray-600">Critical</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="text-[11px] text-gray-600">High</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-[11px] text-gray-600">Medium</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="text-[11px] text-gray-600">Low</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating stats */}
            <div className="absolute top-4 right-4 z-10 flex gap-2">
              <Badge className="bg-red-500/90 backdrop-blur-sm text-white border-0 shadow-md">
                {urgentCount} urgent
              </Badge>
              <Badge className="bg-blue-500/90 backdrop-blur-sm text-white border-0 shadow-md">
                {openCount} open
              </Badge>
              <Badge className="bg-green-500/90 backdrop-blur-sm text-white border-0 shadow-md">
                {resolvedCount} resolved
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
