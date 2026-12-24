import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format a number with K/M suffix for display
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

// Truncate text to a max number of words
export function truncateWords(text: string, maxWords: number): string {
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(" ") + "...";
}

// Check if user is onboarding completed
export function isOnboardingComplete(
  profiles: { onboarding_completed?: boolean } | null | undefined
): boolean {
  return profiles?.onboarding_completed === true;
}

// Format age band display
export function ageBandDisplay(ageBand: string): string {
  const bands: Record<string, string> = {
    "13-15": "13–15",
    "16-17": "16–17",
    "18-20": "18–20",
    "21-25": "21–25",
    "26+": "26+",
  };
  return bands[ageBand] || ageBand;
}