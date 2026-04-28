"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import UrgencyBadge from "@/components/shared/UrgencyBadge";
import NeedTypeBadge from "@/components/shared/NeedTypeBadge";
import type { Need, Volunteer } from "@/lib/types";
import { MapPin, Star, CheckCircle2, Users } from "lucide-react";
import { toast } from "sonner";

interface AssignModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  need: Need | null;
  volunteers: Volunteer[];
  onAssign?: (volunteerId: string) => Promise<void>;
}

// Simple skill match scoring
function getMatchScore(need: Need, volunteer: Volunteer): number {
  let score = 50;
  const needSkills: Record<string, string[]> = {
    food: ["Cooking", "Logistics", "Driving"],
    medical: ["Medical", "First Aid", "Counseling"],
    shelter: ["Carpentry", "Logistics", "Driving"],
    education: ["Teaching", "Translation", "IT"],
    other: ["Logistics", "IT"],
  };
  const relevantSkills = needSkills[need.type] || [];
  const matchedSkills = volunteer.skills.filter((s) => relevantSkills.includes(s));
  score += matchedSkills.length * 15;
  if (volunteer.tasksCompleted > 30) score += 10;
  if (volunteer.rating >= 4.5) score += 5;
  return Math.min(score, 99);
}

const avatarColors = [
  "bg-blue-500", "bg-green-500", "bg-purple-500", "bg-amber-500",
  "bg-red-500", "bg-teal-500", "bg-indigo-500", "bg-pink-500",
];

export default function AssignModal({ open, onOpenChange, need, volunteers, onAssign }: AssignModalProps) {
  if (!need) return null;

  const ranked = volunteers
    .filter((v) => v.isAvailable)
    .map((v) => ({ volunteer: v, score: getMatchScore(need, v) }))
    .sort((a, b) => b.score - a.score);

  const handleAssign = async (volunteer: Volunteer) => {
    if (onAssign) {
      await onAssign(volunteer.id);
    } else {
      toast.success(`${volunteer.name} assigned to "${need.title}"`);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-lg">Assign Volunteer</DialogTitle>
        </DialogHeader>

        {/* Need info */}
        <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <NeedTypeBadge type={need.type} />
            <UrgencyBadge urgency={need.urgency} />
          </div>
          <p className="text-sm font-medium text-gray-900">{need.title}</p>
          <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3" />
            {need.location?.address || "Location not specified"}
          </p>
        </div>

        {/* Volunteers list */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {ranked.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Users className="w-10 h-10 text-gray-300 mb-3" />
              <p className="text-sm font-medium text-gray-500">No available volunteers</p>
              <p className="text-xs text-gray-400 mt-1">
                All volunteers are currently on tasks. Check back later or{" "}
                <a href="/volunteers" className="text-seva-primary underline">add new volunteers</a>.
              </p>
            </div>
          ) : (
            ranked.map(({ volunteer, score }, i) => (
              <div
                key={volunteer.id}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:shadow-sm ${
                  i < 3
                    ? "border-amber-200 bg-amber-50/30"
                    : "border-gray-100 bg-white"
                }`}
              >
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarFallback className={`${avatarColors[i % avatarColors.length]} text-white text-sm font-bold`}>
                    {volunteer.name.split(" ").map((n) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {volunteer.name}
                    </p>
                    {i < 3 && (
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {volunteer.skills.slice(0, 3).map((skill) => (
                      <Badge key={skill} variant="outline" className="text-[10px] h-4 px-1.5 border-gray-200">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[11px] text-gray-400">
                      {volunteer.tasksCompleted} tasks done
                    </span>
                    <span className="text-[11px] text-gray-400">
                      ★ {volunteer.rating}
                    </span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className={`text-sm font-bold mb-1 ${score >= 80 ? "text-green-600" : score >= 60 ? "text-amber-600" : "text-gray-500"}`}>
                    {score}%
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAssign(volunteer)}
                    className="bg-seva-primary hover:bg-seva-primary-dark text-white text-xs h-7 px-3"
                  >
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Assign
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
