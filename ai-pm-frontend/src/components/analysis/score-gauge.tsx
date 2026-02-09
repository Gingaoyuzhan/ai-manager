"use client";

import { cn } from "@/lib/utils";

interface ScoreGaugeProps {
  score: number;
  label: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

// 根据分数获取颜色
function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-500";
  if (score >= 65) return "text-blue-500";
  if (score >= 50) return "text-yellow-500";
  return "text-red-500";
}

function getScoreBgColor(score: number): string {
  if (score >= 80) return "stroke-green-500";
  if (score >= 65) return "stroke-blue-500";
  if (score >= 50) return "stroke-yellow-500";
  return "stroke-red-500";
}

function getScoreLevel(score: number): string {
  if (score >= 80) return "优秀";
  if (score >= 65) return "良好";
  if (score >= 50) return "一般";
  return "较差";
}

export function ScoreGauge({ score, label, size = "md", showLabel = true }: ScoreGaugeProps) {
  const sizeConfig = {
    sm: { width: 80, strokeWidth: 6, fontSize: "text-lg" },
    md: { width: 120, strokeWidth: 8, fontSize: "text-2xl" },
    lg: { width: 160, strokeWidth: 10, fontSize: "text-4xl" },
  };

  const config = sizeConfig[size];
  const radius = (config.width - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: config.width, height: config.width }}>
        <svg className="transform -rotate-90" width={config.width} height={config.width}>
          {/* 背景圆环 */}
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={config.strokeWidth}
            className="text-muted/30"
          />
          {/* 进度圆环 */}
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            className={cn("transition-all duration-1000", getScoreBgColor(score))}
          />
        </svg>
        {/* 中心分数 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("font-bold", config.fontSize, getScoreColor(score))}>
            {score}
          </span>
          <span className="text-xs text-muted-foreground">{getScoreLevel(score)}</span>
        </div>
      </div>
      {showLabel && (
        <p className="mt-2 text-sm text-muted-foreground text-center">{label}</p>
      )}
    </div>
  );
}
