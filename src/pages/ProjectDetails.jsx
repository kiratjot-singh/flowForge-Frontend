import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Settings, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import MainLayout from "../layouts/MainLayout";
import DeploymentCard from "../components/DeploymentCard";
import api from "../services/api";

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjectDetails();
    const interval = setInterval(fetchProjectDetails, 3000);
    return () => clearInterval(interval);
  }, [id]);

  async function fetchProjectDetails() {
    try {
      const response = await api.get(`/projects/${id}`);
      if (response.data?.success) {
        setProject(response.data.project);
        setDeployments(response.data.deployments || []);
      }
    } catch (error) {
      console.error("Failed to load project details:", error);
      toast.error("Error loading project");
      navigate("/");
    } finally {
      setLoading(false);
    }
  }

  const handleManualDeploy = async () => {
    setDeploying(true);
    try {
      const response = await api.post(`/projects/${id}/deploy`, {
        commitSha: `manual-${Math.random().toString(16).slice(2, 9)}`
      });
      if (response.data?.success) {
        toast.success("Deployment triggered");
        fetchProjectDetails();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to trigger deployment");
    } finally {
      setDeploying(false);
    }
  };

  const handleRollback = async (targetDeploymentId) => {
    if (!confirm("Rollback to this deployment version?")) return;
    try {
      const response = await api.post(`/projects/${id}/deployments/${targetDeploymentId}/rollback`);
      if (response.data?.success) {
        toast.success("Rollback triggered");
        fetchProjectDetails();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to trigger rollback");
    }
  };

  const getRepoName = (url) => {
    if (!url) return "unknown/repository";
    try {
      const cleaned = url.trim().replace(/\.git$/, "").replace(/\/$/, "");
      const parts = cleaned.split("/");
      return parts.length >= 2 ? `${parts[parts.length - 2]}/${parts[parts.length - 1]}` : url;
    } catch {
      return url;
    }
  };

  if (loading) {
    return (
      <MainLayout breadcrumb="Deployments">
        <div className="space-y-4 animate-pulse">
          <div className="h-9 w-48 bg-[#19191b] rounded-lg" />
          <div className="h-24 bg-[#19191b] border border-[rgba(237,237,237,0.08)] rounded-xl" />
          <div className="h-24 bg-[#19191b] border border-[rgba(237,237,237,0.08)] rounded-xl" />
        </div>
      </MainLayout>
    );
  }

  const latestSuccessDep = deployments.find((d) => d.status === "SUCCESS");

  return (
    <MainLayout breadcrumb={project?.name || "Project"}>
      <div className="space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#85858b] hover:text-[#ededed] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
          Back to overview
        </Link>

        {/* Project Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[rgba(237,237,237,0.08)]">
          <div className="min-w-0 space-y-1">
            <h1 className="text-2xl md:text-3xl font-medium tracking-[-0.02em] text-[#ededed] truncate">
              {project?.name}
            </h1>
            <p className="text-xs font-mono text-[#85858b] truncate">
              {getRepoName(project?.repo_url)} · {project?.branch || "main"}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to={`/projects/${id}/settings`}
              className="h-9 px-3.5 rounded-lg bg-[#19191b] hover:bg-[#232325] border border-[rgba(237,237,237,0.10)] text-[#ededed] text-xs font-medium inline-flex items-center gap-2 transition-colors"
            >
              <Settings className="h-3.5 w-3.5 stroke-[1.5]" />
              Settings
            </Link>

            <button
              type="button"
              onClick={handleManualDeploy}
              disabled={deploying}
              className="h-9 px-4 rounded-lg bg-[#ededed] hover:bg-white disabled:opacity-50 text-[#141415] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {deploying && <RefreshCw className="h-3.5 w-3.5 animate-spin stroke-[1.5]" />}
              {deploying ? "Deploying..." : "Deploy now"}
            </button>
          </div>
        </div>

        {/* Deployment History Only */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-[#ededed]">Deployment history</h2>
            <span className="text-xs font-mono text-[#85858b] tabular-nums">
              {deployments.length} total
            </span>
          </div>

          {deployments.length === 0 ? (
            <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-12 text-center">
              <p className="text-sm font-medium text-[#ededed]">No deployments yet</p>
              <p className="text-xs text-[#85858b] mt-1">
                Click Deploy now or push to your repository to start building
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {deployments.map((dep) => (
                <DeploymentCard
                  key={dep.id}
                  deployment={{
                    ...dep,
                    repo_url: project?.repo_url,
                    branch: project?.branch
                  }}
                  onRollback={
                    latestSuccessDep && dep.id !== latestSuccessDep.id
                      ? (e, targetDep) => handleRollback(targetDep.id)
                      : null
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
}
