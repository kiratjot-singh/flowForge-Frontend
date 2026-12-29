import { Link } from "react-router-dom";
import { GitBranch, ArrowRight } from "lucide-react";
import StatusBadge from "./StatusBadge";

export default function ProjectCard({ project }) {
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
    if (!dateString) return "No deployments yet";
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
      to={`/projects/${project.id}`}
      className="group block rounded-lg border border-zinc-850 bg-[#0a0a0a] hover:border-zinc-700 hover:bg-zinc-900/40 p-5 transition-colors"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-semibold text-zinc-100 truncate">
            {project.name}
          </h3>
          <p
            className="text-xs text-zinc-500 font-mono truncate"
            title={project.repo_url}
          >
            {getRepoName(project.repo_url)}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {project.latest_deployment_status ? (
            <StatusBadge status={project.latest_deployment_status} />
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-zinc-800 text-xs font-medium text-zinc-500">
              No runs
            </span>
          )}
          <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-zinc-300 transition-colors stroke-[1.5]" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-zinc-850 flex items-center justify-between gap-4 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5 font-mono truncate">
          <GitBranch className="h-3.5 w-3.5 stroke-[1.5]" />
          {project.branch || "main"}
        </span>
        <span className="tabular-nums whitespace-nowrap">
          {formattedDate(project.latest_deployment_date)}
        </span>
      </div>
    </Link>
  );
}
