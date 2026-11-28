import type { ReactNode } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  percentage: string;
  positive: boolean;
  icon: ReactNode;
  color: string;
}

export default function StatCard({
  title,
  value,
  description,
  percentage,
  positive,
  icon,
  color,
}: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className="stat-title">{title}</span>

        <div className={`stat-icon ${color}`}>
          {icon}
        </div>
      </div>

      <div className="stat-value">{value}</div>

      <div className="stat-footer">
        <span className={`stat-percentage ${positive ? "positive" : "negative"}`}>
          {positive ? (
            <ArrowUpRight size={15} />
          ) : (
            <ArrowDownRight size={15} />
          )}

          {percentage}
        </span>

        <span className="stat-description">{description}</span>
      </div>
    </div>
  );
}