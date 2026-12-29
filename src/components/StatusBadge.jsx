import { Loader2 } from "lucide-react";

const STATUS_MAP = {
  RUNNING: {
    label: "Running",
    dot: "bg-sky-400",
    text: "text-sky-400",
    border: "border-sky-500/20",
    bg: "bg-sky-500/5",
    spin: true
  },
  SUCCESS: {
    label: "Healthy",
    dot: "bg-emerald-400",
    text: "text-emerald-400",
    border: "border-emerald-500/20",
    bg: "bg-emerald-500/5",
    spin: false
  },
  FAILED: {
    label: "Failed",
    dot: "bg-rose-400",
    text: "text-rose-400",
    border: "border-rose-500/20",
    bg: "bg-rose-500/5",
    spin: false
  },
  PENDING: {
    label: "Pending",
    dot: "bg-amber-400",
    text: "text-amber-400",
    border: "border-amber-500/20",
    bg: "bg-amber-500/5",
    spin: false
  }
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.PENDING;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap ${cfg.border} ${cfg.bg} ${cfg.text}`}
    >
      {cfg.spin ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[1.5]" />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      )}
      {cfg.label}
    </span>
  );
}
