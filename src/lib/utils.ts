import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { RiskTier } from "@/types/vigil";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return isoString;
  }
}

export function getRelativeTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date("2026-08-27T11:20:00Z"); // Anchored to hackathon demo time
    const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return "just now";
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)} min ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)} hr ago`;
    return `${Math.floor(diffSeconds / 86400)} days ago`;
  } catch {
    return "recent";
  }
}

export function getRiskColorClass(riskTier: RiskTier): {
  bg: string;
  text: string;
  border: string;
  dot: string;
  badge: string;
  glow: string;
} {
  switch (riskTier) {
    case "HIGH":
      return {
        bg: "bg-red-500/10",
        text: "text-red-400",
        border: "border-red-500/30",
        dot: "bg-red-500",
        badge: "bg-red-950/70 border-red-500/40 text-red-300",
        glow: "shadow-[0_0_15px_rgba(239,68,68,0.35)]",
      };
    case "MEDIUM":
      return {
        bg: "bg-amber-500/10",
        text: "text-amber-400",
        border: "border-amber-500/30",
        dot: "bg-amber-500",
        badge: "bg-amber-950/70 border-amber-500/40 text-amber-300",
        glow: "shadow-[0_0_15px_rgba(245,158,11,0.35)]",
      };
    case "LOW":
      return {
        bg: "bg-emerald-500/10",
        text: "text-emerald-400",
        border: "border-emerald-500/30",
        dot: "bg-emerald-500",
        badge: "bg-emerald-950/70 border-emerald-500/40 text-emerald-300",
        glow: "shadow-[0_0_15px_rgba(34,197,94,0.35)]",
      };
  }
}
