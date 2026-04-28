import { Badge } from "@/components/ui/badge";
import { NEED_TYPE_CONFIG } from "@/lib/constants";
import type { NeedType } from "@/lib/types";

interface NeedTypeBadgeProps {
  type: NeedType;
  showIcon?: boolean;
  className?: string;
}

export default function NeedTypeBadge({ type, showIcon = true, className = "" }: NeedTypeBadgeProps) {
  const config = NEED_TYPE_CONFIG[type];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`${config.bg} ${config.text} border-0 text-[11px] font-medium ${className}`}
    >
      {showIcon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </Badge>
  );
}
