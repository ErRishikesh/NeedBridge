"use client";

import { useState } from "react";
import {
  ClipboardList, Users, AlertCircle, CheckCircle2, Upload, Camera, Loader2,
  Eye, Plus, Sparkles, ArrowRight, Clock, Building2, FileText, MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/Sidebar";
import StatCard from "@/components/dashboard/StatCard";
import UrgencyBadge from "@/components/shared/UrgencyBadge";
import NeedTypeBadge from "@/components/shared/NeedTypeBadge";
import AssignModal from "@/components/dashboard/AssignModal";
import { useNeeds } from "@/hooks/useNeeds";
import { useVolunteers } from "@/hooks/useVolunteers";
import { useAuthContext } from "@/contexts/AuthContext";
import { addNeed, createTask } from "@/lib/firebaseHelpers";
import { toast } from "sonner";
import type { Need, NeedType, UrgencyLevel } from "@/lib/types";
import Link from "next/link";

// ── Add Need Modal ────────────────────────────────────────────
function AddNeedModal({ open, onOpenChange, onSubmit }: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (d: { title: string; type: NeedType; urgency: UrgencyLevel; description: string; address: string; affectedCount: number }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<NeedType>("food");
  const [urgency, setUrgency] = useState<UrgencyLevel>("medium");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [affectedCount, setAffectedCount] = useState(1);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !address.trim()) { toast.error("Title and address are required"); return; }
    setSaving(true);
    try {
      await onSubmit({ title, type, urgency, description, address, affectedCount });
      setTitle(""); setType("food"); setUrgency("medium");
      setDescription(""); setAddress(""); setAffectedCount(1);
      onOpenChange(false);
    } finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-seva-primary/10 flex items-center justify-center">
              <FileText className="w-4 h-4 text-seva-primary" />
            </div>
            Add Community Need
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          <div>
            <Label htmlFor="n-title">Need Title *</Label>
            <Input id="n-title" placeholder="e.g. Food required for 20 families" value={title} onChange={e => setTitle(e.target.value)} className="mt-1.5" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Type *</Label>
              <Select value={type} onValueChange={v => setType(v as NeedType)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="food">🍛 Food</SelectItem>
                  <SelectItem value="medical">🏥 Medical</SelectItem>
                  <SelectItem value="shelter">🏠 Shelter</SelectItem>
                  <SelectItem value="education">📚 Education</SelectItem>
                  <SelectItem value="other">📦 Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Urgency *</Label>
              <Select value={urgency} onValueChange={v => setUrgency(v as UrgencyLevel)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">🟢 Low</SelectItem>
                  <SelectItem value="medium">🟡 Medium</SelectItem>
                  <SelectItem value="high">🟠 High</SelectItem>
                  <SelectItem value="critical">🔴 Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="n-addr" className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Address *</Label>
            <Input id="n-addr" placeholder="e.g. Ward 4, Rajendra Nagar, Patna" value={address} onChange={e => setAddress(e.target.value)} className="mt-1.5" required />
          </div>
          <div>
            <Label htmlFor="n-count">People Affected</Label>
            <Input id="n-count" type="number" min={1} value={affectedCount} onChange={e => setAffectedCount(parseInt(e.target.value) || 1)} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="n-desc">Description</Label>
            <textarea id="n-desc" placeholder="Describe the situation..." value={description} onChange={e => setDescription(e.target.value)} rows={3}
              className="w-full mt-1.5 px-3 py-2 text-sm border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-seva-primary/30 focus:border-seva-primary" />
          </div>
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving} className="flex-1 bg-seva-primary hover:bg-seva-primary-dark text-white">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Need"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── NGO Dashboard ─────────────────────────────────────────────
export default function NGODashboard() {
  const { appUser } = useAuthContext();
  const { needs, loading: needsLoading, stats } = useNeeds();
  const { volunteers, loading: volLoading } = useVolunteers();

  const [selectedNeed, setSelectedNeed] = useState<Need | null>(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [addNeedOpen, setAddNeedOpen] = useState(false);

  const availableVols = volunteers.filter(v => v.isAvailable);
  const recentNeeds = needs.slice(0, 8);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const handleAddNeed = async (data: { title: string; type: NeedType; urgency: UrgencyLevel; description: string; address: string; affectedCount: number }) => {
    try {
      await addNeed({
        title: data.title, type: data.type, urgency: data.urgency,
        description: data.description, affectedCount: data.affectedCount, status: "open",
        location: { address: data.address, lat: 25.5941, lng: 85.1376, ward: "", city: data.address.split(",").pop()?.trim() || "Unknown" },
        reportedBy: appUser?.id || "unknown",
        ngoId: appUser?.ngoId || appUser?.id || "unknown",
      });
      toast.success("Need added to community map!");
    } catch (err) { toast.error("Failed to add need: " + (err as Error).message); throw err; }
  };

  const handleAssign = async (volunteerId: string) => {
    if (!selectedNeed) return;
    try {
      await createTask(selectedNeed.id, volunteerId, 0, "Manual assignment");
      toast.success("Volunteer assigned successfully!");
      setAssignModalOpen(false);
      setSelectedNeed(null);
    } catch (err) { toast.error("Failed: " + (err as Error).message); }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 min-h-[calc(100vh-64px)] bg-[#f8f9fa] overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                  <Building2 className="w-3.5 h-3.5" /> NGO Admin
                </div>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                {greeting}, {appUser?.name?.split(" ")[0] || "Admin"} 👋
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage needs, volunteers & community impact</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/upload">
                <Button variant="outline" className="border-seva-primary/30 text-seva-primary hover:bg-seva-primary/5">
                  <Upload className="w-4 h-4 mr-1.5" /> Upload Survey
                </Button>
              </Link>
              <Button onClick={() => setAddNeedOpen(true)} className="bg-seva-primary hover:bg-seva-primary-dark text-white shadow-sm">
                <Plus className="w-4 h-4 mr-1" /> Add Need
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Open Needs" value={needsLoading ? "…" : stats.open} trend="Awaiting assignment" trendUp={true} icon={ClipboardList} color="blue" />
            <StatCard label="Available Volunteers" value={volLoading ? "…" : availableVols.length} trend="Ready to deploy" trendUp={true} icon={Users} color="green" />
            <StatCard label="Critical Needs" value={needsLoading ? "…" : stats.critical} trend="Immediate action" trendUp={false} icon={AlertCircle} color="red" />
            <StatCard label="Completed" value={needsLoading ? "…" : stats.completed} trend="Resolved needs" trendUp={true} icon={CheckCircle2} color="purple" />
          </div>

          {/* Main Grid */}
          <div className="flex flex-col lg:flex-row gap-6 mb-8">
            {/* Needs Table */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Community Needs</h2>
                <Link href="/map" className="text-sm font-medium text-seva-primary hover:underline flex items-center gap-1">
                  View Map <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {needsLoading ? (
                  <div className="flex items-center justify-center p-16">
                    <Loader2 className="w-6 h-6 animate-spin text-seva-primary" />
                  </div>
                ) : recentNeeds.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-16 text-center">
                    <ClipboardList className="w-10 h-10 text-gray-300 mb-3" />
                    <p className="text-gray-500 font-medium">No needs yet</p>
                    <p className="text-sm text-gray-400 mt-1 mb-4">Upload a survey or add manually</p>
                    <Button onClick={() => setAddNeedOpen(true)} className="bg-seva-primary text-white" size="sm">
                      <Plus className="w-4 h-4 mr-1" /> Add First Need
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50/50">
                          <TableHead className="text-xs font-semibold text-gray-500 uppercase">Type</TableHead>
                          <TableHead className="text-xs font-semibold text-gray-500 uppercase">Need</TableHead>
                          <TableHead className="text-xs font-semibold text-gray-500 uppercase">Location</TableHead>
                          <TableHead className="text-xs font-semibold text-gray-500 uppercase">Urgency</TableHead>
                          <TableHead className="text-xs font-semibold text-gray-500 uppercase">Status</TableHead>
                          <TableHead className="text-xs font-semibold text-gray-500 uppercase text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentNeeds.map((need) => (
                          <TableRow key={need.id} className="hover:bg-gray-50 transition-colors">
                            <TableCell className="py-3"><NeedTypeBadge type={need.type} /></TableCell>
                            <TableCell className="py-3 max-w-[200px]">
                              <p className="text-sm font-medium text-gray-900 truncate">{need.title}</p>
                              <p className="text-xs text-gray-400 truncate">{need.description}</p>
                            </TableCell>
                            <TableCell className="py-3 text-sm text-gray-600 whitespace-nowrap max-w-[120px] truncate">
                              {need.location?.address || "—"}
                            </TableCell>
                            <TableCell className="py-3"><UrgencyBadge urgency={need.urgency} /></TableCell>
                            <TableCell className="py-3">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                need.status === "open" ? "bg-blue-50 text-blue-700"
                                : need.status === "assigned" ? "bg-amber-50 text-amber-700"
                                : need.status === "in_progress" ? "bg-purple-50 text-purple-700"
                                : "bg-green-50 text-green-700"
                              }`}>{need.status.replace("_", " ")}</span>
                            </TableCell>
                            <TableCell className="py-3 text-right">
                              {need.status === "open" ? (
                                <Button size="sm" onClick={() => { setSelectedNeed(need); setAssignModalOpen(true); }}
                                  className="bg-seva-primary hover:bg-seva-primary-dark text-white text-xs h-8 px-3">
                                  Assign
                                </Button>
                              ) : (
                                <Button size="sm" variant="outline" className="text-gray-600 text-xs h-8 px-3">
                                  <Eye className="w-3.5 h-3.5 mr-1" />View
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel — Upload + Insights */}
            <div className="w-full lg:w-[320px] flex flex-col gap-5">
              {/* Upload card */}
              <div className="bg-white rounded-xl shadow-sm border-2 border-dashed border-seva-primary/40 p-5 text-center hover:border-seva-primary/70 transition-colors group">
                <div className="w-12 h-12 rounded-full bg-seva-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6 text-seva-primary" />
                </div>
                <p className="text-sm font-semibold text-gray-900 mb-1">AI Survey Upload</p>
                <p className="text-xs text-gray-500 mb-4">Gemini extracts needs automatically</p>
                <Link href="/upload">
                  <Button variant="outline" size="sm" className="w-full border-gray-300">
                    <Camera className="w-3.5 h-3.5 mr-1.5" /> Choose File / Camera
                  </Button>
                </Link>
              </div>

              {/* Gemini AI Insights */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-seva-purple" />
                  <h3 className="text-sm font-semibold text-gray-900">Gemini Insights</h3>
                </div>
                <div className="space-y-3.5">
                  {[
                    { dot: "bg-red-500", text: `${stats.critical} critical needs require action`, link: "View →", href: "/map" },
                    { dot: "bg-green-500", text: `${availableVols.length} volunteers available now`, link: "Match →", href: "/volunteers" },
                    { dot: "bg-seva-purple", text: `${stats.assigned + stats.inProgress} tasks in progress`, link: "Reports →", href: "/reports" },
                    { dot: "bg-amber-500", text: "Survey AI: 96% extraction accuracy", link: "Upload →", href: "/upload" },
                  ].map((item, i) => (
                    <Link key={i} href={item.href} className="flex items-start justify-between gap-3 group cursor-pointer">
                      <div className="flex items-start gap-2.5">
                        <div className={`w-2 h-2 rounded-full ${item.dot} mt-1.5 shrink-0`} />
                        <p className="text-xs text-gray-700">{item.text}</p>
                      </div>
                      <span className="text-xs font-medium text-seva-primary group-hover:underline shrink-0">{item.link}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Quick Volunteer Stats */}
              <div className="bg-gradient-to-br from-seva-primary to-seva-purple rounded-xl p-5 text-white">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5" />
                  <h3 className="text-sm font-semibold">Volunteer Overview</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Total", value: volLoading ? "…" : volunteers.length },
                    { label: "Available", value: volLoading ? "…" : availableVols.length },
                    { label: "On Task", value: volLoading ? "…" : volunteers.filter(v => !v.isAvailable).length },
                    { label: "Needs Open", value: needsLoading ? "…" : stats.open },
                  ].map(s => (
                    <div key={s.label} className="bg-white/15 rounded-lg p-2.5 text-center">
                      <p className="text-xl font-bold">{s.value}</p>
                      <p className="text-xs text-white/70">{s.label}</p>
                    </div>
                  ))}
                </div>
                <Link href="/volunteers">
                  <Button variant="outline" size="sm" className="w-full mt-4 border-white/30 text-white hover:bg-white/10 text-xs">
                    Manage Volunteers <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" /> Recent Activity
            </h2>
            <div className="space-y-4">
              {[
                { text: "New survey uploaded — Gemini extracted 3 needs", time: "12 min ago", color: "bg-seva-primary" },
                { text: "Critical need: Shelter for flood victims in Rajendra Nagar", time: "1 hour ago", color: "bg-red-500" },
                { text: "Volunteer Rahul Kumar assigned to food distribution", time: "2 hours ago", color: "bg-green-500" },
                { text: "Task completed: Medical care for elderly in Sector 7", time: "3 hours ago", color: "bg-green-500" },
              ].map((a, i, arr) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex flex-col items-center mt-1">
                    <div className={`w-2 h-2 rounded-full ${a.color}`} />
                    {i !== arr.length - 1 && <div className="w-px h-5 bg-gray-200 my-1" />}
                  </div>
                  <div>
                    <p className="text-sm text-gray-800">{a.text}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AddNeedModal open={addNeedOpen} onOpenChange={setAddNeedOpen} onSubmit={handleAddNeed} />
      <AssignModal open={assignModalOpen} onOpenChange={setAssignModalOpen} need={selectedNeed} volunteers={availableVols} onAssign={handleAssign} />
    </div>
  );
}
