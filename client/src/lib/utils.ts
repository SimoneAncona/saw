import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function daysUntil(dateStr: string): number {
  const now = new Date();
  const date = new Date(dateStr);
  return Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getDeterministicGradient(char: string) {
  const colorPairs = [
    { from: "from-pink-500", to: "to-rose-500" },
    { from: "from-purple-600", to: "to-indigo-600" },
    { from: "from-blue-500", to: "to-cyan-500" },
    { from: "from-emerald-400", to: "to-teal-700" },
    { from: "from-amber-200", to: "to-yellow-500" },
    { from: "from-fuchsia-600", to: "to-pink-600" },
    { from: "from-violet-600", to: "to-purple-900" },
    { from: "from-orange-400", to: "to-red-500" },
    { from: "from-sky-400", to: "to-blue-600" },
    { from: "from-lime-400", to: "to-lime-700" },
  ];

  if (!char || typeof char !== "string") {
    return "bg-gradient-to-br from-gray-400 to-gray-600";
  }

  const code = char.charCodeAt(0);
  const index = code % colorPairs.length;

  const selectedPair = colorPairs[index];
  return `bg-gradient-to-br ${selectedPair.from} ${selectedPair.to}`;
}

export function toDateInputValue(value: string | null | undefined): string {
  if (!value) return "";
  return value.slice(0, 10);
}
