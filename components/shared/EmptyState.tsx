import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-fade-in">
      <div className="w-20 h-20 rounded-2xl bg-gray-50 flex items-center justify-center mb-5">
        <Icon className="w-10 h-10 text-gray-300" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1.5">{title}</h3>
      <p className="text-sm text-gray-500 max-w-sm mb-6">{description}</p>
      {actionLabel && (actionHref ? (
        <Link href={actionHref}>
          <Button className="bg-seva-primary hover:bg-seva-primary-dark text-white">
            {actionLabel}
          </Button>
        </Link>
      ) : (
        <Button onClick={onAction} className="bg-seva-primary hover:bg-seva-primary-dark text-white">
          {actionLabel}
        </Button>
      ))}
    </div>
  );
}
