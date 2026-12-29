import { Link } from "react-router-dom";
import { GitBranch, GitCommit, Folder, ArrowRight } from "lucide-react";
import StatusBadge from "./StatusBadge";

export default function DeploymentCard({ deployment, onRollback }) {
  const getRepoName = (url) => {
    if (!url) return "unknown/repository";
    try {
      const cleaned = url.trim().replace(/\.git$/, "").replace(/\/$/, "");
      const parts = cleaned.split("/");
      if (parts.length >= 2) {
        return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
      }
      return url;
    } catch {
      return url;
    }
  };

  const formattedDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <Link
      to={`/deployments/${deployment.id}`}
      className="group block rounded-lg border border-zinc-850 bg-[#0a0a0a] hover:border-zinc-700 hover:bg-zinc-900/40 p-5 transition-colors"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-zinc-100 truncate max-w-[280px]">
              {getRepoName(deployment.repo_url)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-400">
              <GitBranch className="h-3.5 w-3.5 stroke-[1.5]" />
              {deployment.branch || "main"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
            {/^[0-9a-f]{40}$/i.test(deployment.commit_sha) && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <GitCommit className="h-3.5 w-3.5 stroke-[1.5]" />
                {deployment.commit_sha.slice(0, 7)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Folder className="h-3.5 w-3.5 stroke-[1.5]" />
              <span className="truncate">{deployment.output_directory || "dist"}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
          {onRollback && deployment.status === "SUCCESS" && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRollback(e, deployment);
              }}
              className="px-2.5 py-1 rounded-md border border-zinc-700 hover:border-zinc-500 bg-zinc-900 text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
            >
              Rollback
            </button>
          )}
          {deployment.status === "SUCCESS" && (
            <span
              className={`px-2 py-1 rounded-md border text-xs font-medium ${
                deployment.is_active
                  ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                  : "border-zinc-800 text-zinc-500"
              }`}
            >
              {deployment.is_active ? "Active" : "Superseded"}
            </span>
          )}
          <StatusBadge status={deployment.status} />
          <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-zinc-300 transition-colors hidden sm:block stroke-[1.5]" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-zinc-850 flex items-center justify-between text-xs text-zinc-500">
        <span className="tabular-nums">{formattedDate(deployment.created_at)}</span>
        <span className="font-mono">#{deployment.id.slice(0, 8)}</span>
      </div>
    </Link>
  );
}
