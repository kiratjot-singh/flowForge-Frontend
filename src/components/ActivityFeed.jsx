import { GitBranch } from "lucide-react";
import { Link } from "react-router-dom";

const STATUS_DOT = {
  SUCCESS: "bg-[#4cc38a]",
  FAILED: "bg-[#e5484d]",
  RUNNING: "bg-[#5b9cf6]",
  PENDING: "bg-[#e5a044]"
};

export default function ActivityFeed({ deployments = [] }) {
  const recent = deployments.slice(0, 6);

  const getRepoName = (url) => {
    if (!url) return "unknown";
    try {
      const cleaned = url.trim().replace(/\.git$/, "").replace(/\/$/, "");
      const parts = cleaned.split("/");
      return parts.length >= 2 ? parts[parts.length - 1] : "repo";
    } catch {
      return "repo";
    }
  };

  const formattedDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-[#ededed]">Recent deployments</h2>
        <span className="text-xs font-mono text-[#85858b] tabular-nums">{recent.length}</span>
      </div>

      {recent.length === 0 ? (
        <p className="text-sm text-[#85858b] py-6 text-center">No deployments yet</p>
      ) : (
        <div className="divide-y divide-[rgba(237,237,237,0.06)]">
          {recent.map((deployment) => (
            <Link
              key={deployment.id}
              to={`/deployments/${deployment.id}`}
              className="py-3 flex items-center justify-between gap-4 hover:bg-[#232325]/50 -mx-2 px-2 rounded-md transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`h-2 w-2 rounded-full shrink-0 ${STATUS_DOT[deployment.status] || STATUS_DOT.PENDING}`} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#ededed] truncate">
                    {getRepoName(deployment.repo_url)}
                  </p>
                  <p className="text-xs font-mono text-[#85858b] inline-flex items-center gap-1">
                    <GitBranch className="h-3 w-3 stroke-[1.5]" />
                    {deployment.branch || "main"}
                    <span>·</span>
                    #{deployment.id.slice(0, 7)}
                  </p>
                </div>
              </div>

              <span className="text-xs font-mono text-[#85858b] tabular-nums shrink-0">
                {formattedDate(deployment.created_at)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
