import { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowDown, RefreshCw, Copy, ExternalLink, Search, Activity, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import MainLayout from "../layouts/MainLayout";
import StatusBadge from "../components/StatusBadge";
import api, { getBackendHost } from "../services/api";

const button = "h-8 px-3 inline-flex items-center gap-2 rounded-lg text-xs font-medium transition-colors cursor-pointer";
const quiet = `${button} text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900`;

const repoName = (url) =>
  url ? url.replace(/\.git$/, "").replace(/\/$/, "").split("/").slice(-2).join("/") : "unknown/repository";

export default function DeploymentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deployment, setDeployment] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logSearch, setLogSearch] = useState("");
  const logsRef = useRef(null);

  useEffect(() => {
    const fetchDeployment = async () => {
      try {
        const response = await api.get(`/deployments/${id}/details`);
        setDeployment(response.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchDeployment();
    const interval = setInterval(fetchDeployment, 2000);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    api.get(`/deployments/${id}/logs`)
      .then((response) => setLogs(response.data.logs || []))
      .catch(console.error)
      .finally(() => setLoading(false));

    const socket = io(getBackendHost() || window.location.origin);
    socket.emit("join", `deployment:${id}`);
    socket.on("log", (line) => setLogs((prev) => [...prev, { log: line }]));
    return () => {
      socket.emit("leave", `deployment:${id}`);
      socket.disconnect();
    };
  }, [id]);

  const scrollToBottom = () => {
    if (logsRef.current) logsRef.current.scrollTop = logsRef.current.scrollHeight;
  };
  useEffect(scrollToBottom, [logs]);

  const copy = (text, message) => {
    if (!text) return toast.error("Nothing to copy");
    navigator.clipboard.writeText(text);
    toast.success(message);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this deployment run? This removes its files and build logs, and stops the container if active.")) return;
    try {
      const response = await api.delete(`/deployments/${id}`);
      if (response.data?.success) {
        toast.success("Deployment deleted");
        navigate(`/projects/${deployment.project_id}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete deployment");
    }
  };

  if (loading) {
    return (
      <MainLayout breadcrumb="Deployment">
        <div className="flex items-center justify-center min-h-[400px] gap-2 text-sm text-zinc-500">
          <RefreshCw className="h-4 w-4 animate-spin" />
          Loading deployment
        </div>
      </MainLayout>
    );
  }

  const isServer = deployment?.type === "SERVER" || deployment?.type === "DOCKERFILE";
  const sha = /^[0-9a-f]{40}$/i.test(deployment?.commit_sha) ? deployment.commit_sha.slice(0, 7) : null;
  const liveUrl = isServer
    ? `http://${window.location.hostname}:${deployment?.assigned_port}`
    : `${getBackendHost()}/api/v1/deployments/${id}`;

  const meta = [
    ["Repository", repoName(deployment?.repo_url)],
    ["Branch", deployment?.branch || "main"],
    ["Commit", sha || "Not recorded"],
    isServer
      ? ["Port", deployment?.assigned_port || "Not assigned"]
      : ["Output", deployment?.output_directory || "Not detected"]
  ];

  const lines = logs.filter((l) => l.log?.toLowerCase().includes(logSearch.toLowerCase()));

  // Color only carries outcome
  const tone = (text = "") => {
    if (/error|failed/i.test(text)) return "text-rose-400";
    if (/success/i.test(text)) return "text-emerald-400";
    return "text-zinc-300";
  };

  return (
    <MainLayout breadcrumb="Deployment">
      <Link to={deployment ? `/projects/${deployment.project_id}` : "/"} className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-200 mb-4">
        <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
        Back to project
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-medium">
            Deploy <span className="font-mono">{sha || id.slice(0, 8)}</span>
          </h1>
          {deployment && <StatusBadge status={deployment.status} />}
          {deployment?.status === "SUCCESS" && !deployment.is_active && (
            <span className="text-xs text-zinc-500">Superseded</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Link to={`/deployments/${id}/health-metrics`} className={quiet}>
            <Activity className="h-4 w-4 stroke-[1.5]" />
            Health metrics
          </Link>
          <button onClick={() => copy(liveUrl, "URL copied")} className={quiet}>
            <Copy className="h-4 w-4 stroke-[1.5]" />
            Copy URL
          </button>
          <button onClick={handleDelete} className={`${button} text-zinc-400 hover:text-rose-400 hover:bg-zinc-900`}>
            <Trash2 className="h-4 w-4 stroke-[1.5]" />
            Delete run
          </button>
          {deployment?.is_active && (
            <a href={liveUrl} target="_blank" rel="noreferrer" className={`${button} bg-zinc-100 hover:bg-white text-zinc-950`}>
              Open site
              <ExternalLink className="h-4 w-4 stroke-[1.5]" />
            </a>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 py-4 border-y border-zinc-850">
        {meta.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-zinc-500">{label}</dt>
            <dd className="mt-1 text-sm font-mono truncate" title={String(value)}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 rounded-xl border border-zinc-850 bg-[#0f0f10] overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-zinc-850">
          <h2 className="text-sm font-medium">Build log</h2>
          <div className="flex items-center gap-1">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-zinc-500 stroke-[1.5]" />
              <input
                type="text"
                placeholder="Search"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="h-8 w-44 rounded-lg pl-8 pr-2 text-xs font-mono"
              />
            </div>
            <button onClick={scrollToBottom} className={quiet} aria-label="Scroll to latest" title="Scroll to latest">
              <ArrowDown className="h-4 w-4 stroke-[1.5]" />
            </button>
            <button onClick={() => copy(logs.map((l) => l.log).join("\n"), "Logs copied")} className={quiet} aria-label="Copy logs" title="Copy logs">
              <Copy className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>
        </div>

        <div ref={logsRef} className="p-4 h-[60vh] min-h-[400px] overflow-y-auto font-mono text-xs leading-relaxed space-y-1">
          {lines.length === 0 ? (
            <p className="text-zinc-500">{logSearch ? "No matching lines" : "No logs yet"}</p>
          ) : (
            lines.map((line, i) => (
              <div key={i} className={`whitespace-pre-wrap break-all ${tone(line.log)}`}>{line.log}</div>
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
}
