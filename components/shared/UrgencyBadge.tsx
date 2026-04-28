import { Badge } from "@/components/ui/badge";
import { URGENCY_CONFIG } from "@/lib/constants";
import type { UrgencyLevel } from "@/lib/types";

interface UrgencyBadgeProps {
  urgency: UrgencyLevel;
  className?: string;
}

export default function UrgencyBadge({ urgency, className = "" }: UrgencyBadgeProps) {
  const config = URGENCY_CONFIG[urgency];
  return (
    <Badge
      variant="outline"
      className={`${config.bg} ${config.text} border-0 text-[11px] font-semibold tracking-wide ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} mr-1.5`} />
      {config.label}
    </Badge>
  );
}
