export const PROJECT_COLORS = [
  { value: "blue", bgClass: "bg-blue-500 hover:bg-blue-600", label: "Blue" },
  {
    value: "green",
    bgClass: "bg-emerald-500 hover:bg-emerald-600",
    label: "Green",
  },
  {
    value: "purple",
    bgClass: "bg-purple-500 hover:bg-purple-600",
    label: "Purple",
  },
  {
    value: "orange",
    bgClass: "bg-amber-500 hover:bg-amber-600",
    label: "Orange",
  },
  { value: "rose", bgClass: "bg-rose-500 hover:bg-rose-600", label: "Rose" },
  {
    value: "neutral",
    bgClass: "bg-zinc-500 hover:bg-zinc-600",
    label: "Neutral",
  },
];

export const PHASE_COLORS = [
  {
    value: "blue",
    bgClass: "bg-blue-500 hover:bg-blue-600",
    txtClass: "text-blue-500 hover:text-blue-600",
    label: "Blue",
  },
  {
    value: "green",
    bgClass: "bg-emerald-500 hover:bg-emerald-600",
    txtClass: "text-emerald-500 hover:text-emerald-600",
    label: "Green",
  },
  {
    value: "purple",
    bgClass: "bg-purple-500 hover:bg-purple-600",
    txtClass: "text-purple-500 hover:text-purple-600",
    label: "Purple",
  },
  {
    value: "orange",
    bgClass: "bg-amber-500 hover:bg-amber-600",
    txtClass: "text-amber-500 hover:text-amber-600",
    label: "Orange",
  },
  {
    value: "rose",
    bgClass: "bg-rose-500 hover:bg-rose-600",
    txtClass: "text-rose-500 hover:text-rose-600",
    label: "Rose",
  },
  {
    value: "neutral",
    bgClass: "bg-zinc-500 hover:bg-zinc-600",
    txtClass: "text-zinc-500 hover:text-zinc-600",
    label: "Neutral",
  },
];

export const TASK_STATUS_LABEL: Record<number, string> = {
  0: "Todo",
  1: "In Progress",
  2: "Done",
  3: "Suspended",
};

export const TASK_STATUS_COLOR: Record<number, string> = {
  0: "bg-muted text-muted-foreground",
  1: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  2: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  3: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
};
