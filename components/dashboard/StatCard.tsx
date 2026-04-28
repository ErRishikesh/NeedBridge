import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
  icon: LucideIcon;
  color: "blue" | "green" | "red" | "purple";
}

const colorMap = {
  blue: {
    iconBg: "bg-blue-50",
    iconColor: "text-seva-primary",
    valueBg: "text-seva-primary",
    trendColor: "text-seva-success",
  },
  green: {
    iconBg: "bg-green-50",
    iconColor: "text-seva-success",
    valueBg: "text-seva-success",
    trendColor: "text-seva-success",
  },
  red: {
    iconBg: "bg-red-50",
    iconColor: "text-seva-danger",
    valueBg: "text-seva-danger",
    trendColor: "text-seva-danger",
  },
  purple: {
    iconBg: "bg-purple-50",
    iconColor: "text-seva-purple",
    valueBg: "text-seva-purple",
    trendColor: "text-seva-success",
  },
};

export default function StatCard({ label, value, trend, trendUp = true, icon: Icon, color }: StatCardProps) {
  const c = colorMap[color];

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-[13px] text-gray-500 font-medium">{label}</p>
          <p className={`text-3xl font-bold ${c.valueBg} tracking-tight`}>{value}</p>
          {trend && (
            <p className={`text-xs font-medium ${trendUp ? "text-green-600" : "text-red-500"} flex items-center gap-1`}>
              <span>{trendUp ? "↑" : "↓"}</span>
              {trend}
            </p>
          )}
        </div>
        <div
          className={`w-11 h-11 rounded-xl ${c.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
        >
          <Icon className={`w-5 h-5 ${c.iconColor}`} />
        </div>
      </div>
    </div>
  );
}
