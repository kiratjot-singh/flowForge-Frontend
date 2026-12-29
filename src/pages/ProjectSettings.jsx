import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import MainLayout from "../layouts/MainLayout";
import api, { getBackendHost } from "../services/api";

export default function ProjectSettings() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showSecret, setShowSecret] = useState(false);
  const [togglingAutoDeploy, setTogglingAutoDeploy] = useState(false);

  const [rootDir, setRootDir] = useState("");
  const [commands, setCommands] = useState({
    installCommand: "",
    buildCommand: "",
    startCommand: "",
    outputDir: ""
  });
  const [savingBuild, setSavingBuild] = useState(false);

  const [envStr, setEnvStr] = useState("");
  const [savingEnv, setSavingEnv] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [id]);

  async function fetchProject() {
    try {
      const response = await api.get(`/projects/${id}`);
      if (response.data?.success) {
        const p = response.data.project;
        setProject(p);
        setRootDir(p.root_directory || "");
        setCommands({
          installCommand: p.install_command || "",
          buildCommand: p.build_command || "",
          startCommand: p.start_command || "",
          outputDir: p.output_dir || ""
        });
        const envVars = p.env_variables || {};
        setEnvStr(
          Object.entries(envVars)
            .map(([k, v]) => `${k}=${v}`)
            .join("\n")
        );
      }
    } catch {
      toast.error("Error loading project settings");
      navigate("/");
    } finally {
      setLoading(false);
    }
  }

  const handleCopy = (val, label) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    toast.success(`${label} copied`);
  };

  const handleToggleAutoDeploy = async () => {
    setTogglingAutoDeploy(true);
    try {
      const next = !project?.auto_deploy_enabled;
      const res = await api.put(`/projects/${id}/settings`, { autoDeployEnabled: next });
      if (res.data?.success) {
        toast.success(`Auto-deploy ${next ? "enabled" : "disabled"}`);
        setProject((prev) => ({ ...prev, auto_deploy_enabled: next }));
      }
    } catch {
      toast.error("Failed to update auto-deploy setting");
    } finally {
      setTogglingAutoDeploy(false);
    }
  };

  const handleSaveBuildAndDeploy = async (e) => {
    e.preventDefault();
    setSavingBuild(true);
    try {
      const res = await api.put(`/projects/${id}/settings`, {
        rootDirectory: rootDir.trim(),
        installCommand: commands.installCommand.trim(),
        buildCommand: commands.buildCommand.trim(),
        startCommand: commands.startCommand.trim(),
        outputDir: commands.outputDir.trim()
      });
      if (res.data?.success) {
        await api.post(`/projects/${id}/deploy`, {
          commitSha: `settings-${Math.random().toString(16).slice(2, 9)}`
        });
        toast.success("Settings saved and deployment triggered");
        navigate(`/projects/${id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save settings");
    } finally {
      setSavingBuild(false);
    }
  };

  const handleSaveEnvAndDeploy = async (e) => {
    e.preventDefault();
    setSavingEnv(true);
    try {
      const envVariables = {};
      if (envStr.trim()) {
        envStr.split("\n").forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) return;
          const idx = trimmed.indexOf("=");
          if (idx !== -1) {
            const k = trimmed.substring(0, idx).trim();
            let v = trimmed.substring(idx + 1).trim();
            if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
              v = v.substring(1, v.length - 1);
            }
            if (k) envVariables[k] = v;
          }
        });
      }

      const res = await api.put(`/projects/${id}/env`, { envVariables });
      if (res.data?.success) {
        toast.success("Environment variables saved and deployment triggered");
        navigate(`/projects/${id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save environment variables");
    } finally {
      setSavingEnv(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!confirm(`Delete "${project?.name}" and all its deployments and logs?`)) return;
    try {
      const res = await api.delete(`/projects/${id}`);
      if (res.data?.success) {
        toast.success("Project deleted");
        navigate("/");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete project");
    }
  };

  if (loading) {
    return (
      <MainLayout breadcrumb="Settings">
        <div className="space-y-4 animate-pulse max-w-3xl">
          <div className="h-9 w-48 bg-[#19191b] rounded-lg" />
          <div className="h-48 bg-[#19191b] border border-[rgba(237,237,237,0.08)] rounded-xl" />
          <div className="h-48 bg-[#19191b] border border-[rgba(237,237,237,0.08)] rounded-xl" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout breadcrumb={`${project?.name || "Project"} / Settings`}>
      <div className="max-w-3xl space-y-6">
        <Link
          to={`/projects/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#85858b] hover:text-[#ededed] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
          Back to deployment history
        </Link>

        <div className="pb-6 border-b border-[rgba(237,237,237,0.08)]">
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#ededed]">
            Project settings
          </h1>
          <p className="text-sm text-[#85858b] mt-1">
            Saving build or environment changes automatically triggers a new deployment
          </p>
        </div>

        {/* GitHub Webhook & Auto-Deploy */}
        <section className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[rgba(237,237,237,0.06)]">
            <div>
              <h2 className="text-sm font-medium text-[#ededed]">GitHub webhook & auto-deploy</h2>
              <p className="text-xs text-[#85858b] mt-0.5">
                Trigger builds automatically when commits are pushed to {project?.branch || "main"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleAutoDeploy}
              disabled={togglingAutoDeploy}
              className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                project?.auto_deploy_enabled
                  ? "border-[#4cc38a]/30 bg-[#4cc38a]/10 text-[#4cc38a]"
                  : "border-[rgba(237,237,237,0.12)] bg-[#0f0f10] text-[#a1a1a6]"
              }`}
            >
              {project?.auto_deploy_enabled ? "Enabled" : "Disabled"}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs text-[#a1a1a6] mb-1.5">Payload URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${getBackendHost()}/api/v1/webhooks/github/${id}`}
                  className="flex-1 h-9 rounded-lg bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] px-3 text-xs font-mono text-[#ededed] outline-none select-all"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(`${getBackendHost()}/api/v1/webhooks/github/${id}`, "Payload URL")}
                  className="h-9 px-3 rounded-lg bg-[#232325] hover:bg-[#2c2c30] text-xs font-medium text-[#ededed] transition-colors cursor-pointer"
                >
                  Copy
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-[#a1a1a6]">Secret token</label>
                <button
                  type="button"
                  onClick={() => setShowSecret((s) => !s)}
                  className="text-xs text-[#a1a1a6] hover:text-[#ededed] cursor-pointer"
                >
                  {showSecret ? "Hide" : "Reveal"}
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type={showSecret ? "text" : "password"}
                  readOnly
                  value={project?.webhook_secret || ""}
                  className="flex-1 h-9 rounded-lg bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] px-3 text-xs font-mono text-[#ededed] outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(project?.webhook_secret, "Secret token")}
                  className="h-9 px-3 rounded-lg bg-[#232325] hover:bg-[#2c2c30] text-xs font-medium text-[#ededed] transition-colors cursor-pointer"
                >
                  Copy
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Build & Root Directory Settings */}
        <form
          onSubmit={handleSaveBuildAndDeploy}
          className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-6 space-y-4"
        >
          <div className="pb-4 border-b border-[rgba(237,237,237,0.06)]">
            <h2 className="text-sm font-medium text-[#ededed]">Build & directory settings</h2>
            <p className="text-xs text-[#85858b] mt-0.5">
              Changes save immediately and trigger a fresh deployment
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs text-[#a1a1a6]">Root directory</span>
            <input
              type="text"
              value={rootDir}
              onChange={(e) => setRootDir(e.target.value)}
              placeholder="e.g. backend (leave empty for root)"
              className="w-full h-9 rounded-lg bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] px-3 text-xs font-mono text-[#ededed] outline-none"
            />
          </label>

          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ["installCommand", "Install command", "npm install"],
              ["buildCommand", "Build command", "npm run build"],
              ["startCommand", "Start command", "npm start"],
              ["outputDir", "Output directory", "dist"]
            ].map(([key, label, placeholder]) => (
              <label key={key} className="block space-y-1.5">
                <span className="text-xs text-[#a1a1a6]">{label}</span>
                <input
                  type="text"
                  value={commands[key]}
                  onChange={(e) => setCommands({ ...commands, [key]: e.target.value })}
                  placeholder={placeholder}
                  className="w-full h-9 rounded-lg bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] px-3 text-xs font-mono text-[#ededed] outline-none"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingBuild}
              className="h-9 px-4 rounded-lg bg-[#ededed] hover:bg-white text-[#141415] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingBuild && <RefreshCw className="h-3.5 w-3.5 animate-spin stroke-[1.5]" />}
              {savingBuild ? "Saving..." : "Save & deploy"}
            </button>
          </div>
        </form>

        {/* Environment Variables */}
        <form
          onSubmit={handleSaveEnvAndDeploy}
          className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-6 space-y-4"
        >
          <div className="pb-4 border-b border-[rgba(237,237,237,0.06)]">
            <h2 className="text-sm font-medium text-[#ededed]">Environment variables</h2>
            <p className="text-xs text-[#85858b] mt-0.5">
              One KEY=value per line. Saving automatically redeploys with the updated values
            </p>
          </div>

          <textarea
            value={envStr}
            onChange={(e) => setEnvStr(e.target.value)}
            rows={6}
            placeholder="PORT=3000&#10;API_KEY=your_value"
            className="w-full rounded-lg bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] p-3 text-xs font-mono text-[#ededed] outline-none"
          />

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingEnv}
              className="h-9 px-4 rounded-lg bg-[#ededed] hover:bg-white text-[#141415] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingEnv && <RefreshCw className="h-3.5 w-3.5 animate-spin stroke-[1.5]" />}
              {savingEnv ? "Saving..." : "Save & deploy"}
            </button>
          </div>
        </form>

        {/* Danger Zone */}
        <section className="rounded-xl border border-[#e5484d]/25 bg-[#19191b] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-medium text-[#ededed]">Delete project</h2>
            <p className="text-xs text-[#85858b] mt-0.5">
              Permanently remove this project, its deployments, and build logs
            </p>
          </div>
          <button
            type="button"
            onClick={handleDeleteProject}
            className="h-9 px-4 rounded-lg border border-[#e5484d]/40 bg-[#e5484d]/10 hover:bg-[#e5484d]/20 text-[#e5484d] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
            Delete project
          </button>
        </section>
      </div>
    </MainLayout>
  );
}
