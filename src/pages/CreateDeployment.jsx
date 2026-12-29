import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GitBranch, GitFork, ArrowRight, ArrowLeft, Loader2, Info, FolderOpen, Lock, Search } from "lucide-react";
import toast from "react-hot-toast";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";

export default function CreateDeployment() {
  const [step, setStep] = useState("choose"); // "choose" | "github" | "configure"
  const [name, setName] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [branch, setBranch] = useState("main");
  const [rootDirectory, setRootDirectory] = useState("");
  const [envStr, setEnvStr] = useState("");
  const [commands, setCommands] = useState({ installCommand: "", buildCommand: "", startCommand: "", outputDir: "" });
  const [loading, setLoading] = useState(false);

  const [githubRepos, setGithubRepos] = useState([]);
  const [reposLoading, setReposLoading] = useState(false);
  const [repoSearch, setRepoSearch] = useState("");
  const navigate = useNavigate();

  const handleFetchGithubRepos = async () => {
    setStep("github");
    setReposLoading(true);
    try {
      const res = await api.get("/auth/github/repos");
      if (res.data?.success && Array.isArray(res.data.repos)) {
        setGithubRepos(res.data.repos);
      } else {
        setGithubRepos([]);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Connect your GitHub account to fetch repositories.");
      setStep("choose");
    } finally {
      setReposLoading(false);
    }
  };

  const handleSelectRepo = (repo) => {
    setName(repo.name);
    setRepoUrl(repo.html_url);
    setBranch(repo.default_branch || "main");
    setStep("configure");
  };

  const filteredRepos = githubRepos.filter((repo) =>
    repo.full_name.toLowerCase().includes(repoSearch.toLowerCase())
  );

  async function handleCreateProject(e) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Project name is required");
      return;
    }

    setLoading(true);
    try {
      const envVariables = {};
      if (envStr.trim()) {
        envStr.split("\n").forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) return;
          const index = trimmed.indexOf("=");
          if (index !== -1) {
            const k = trimmed.substring(0, index).replace(/^export\s+/, "").trim();
            let v = trimmed.substring(index + 1).trim();
            if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
              v = v.substring(1, v.length - 1);
            }
            if (k) envVariables[k] = v;
          }
        });
      }

      const response = await api.post("/projects", {
        name,
        repoUrl,
        branch,
        rootDirectory: rootDirectory.trim(),
        envVariables,
        ...commands
      });

      if (response.data?.success) {
        toast.success("Project created and deployment triggered!");
        navigate("/");
      } else {
        toast.error(response.data?.message || "Failed to create project");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to create project. Check server status.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout>
      <div className="max-w-2xl space-y-6">
        <div className="pb-6 border-b border-zinc-800/80">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            New Project
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {step === "choose" && "Choose how you want to connect your repository."}
            {step === "github" && "Select a GitHub repository to deploy."}
            {step === "configure" && "Configure the project details and deploy."}
          </p>
        </div>

        {/* Step 1: Choose Source */}
        {step === "choose" && (
          <div className="grid sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={handleFetchGithubRepos}
              className="rounded-xl border border-zinc-800 hover:border-zinc-600 bg-[#111111] hover:bg-zinc-900 p-6 text-left transition-colors cursor-pointer space-y-3"
            >
              <div className="h-9 w-9 rounded-lg bg-zinc-800 flex items-center justify-center text-white">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.68.8.56A11.52 11.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
                </svg>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Fetch from GitHub</h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Import a repository directly from your connected GitHub account.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStep("configure")}
              className="rounded-xl border border-zinc-800 hover:border-zinc-600 bg-[#111111] hover:bg-zinc-900 p-6 text-left transition-colors cursor-pointer space-y-3"
            >
              <div className="h-9 w-9 rounded-lg bg-zinc-800 flex items-center justify-center text-white">
                <GitFork className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Enter Repository URL</h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Paste any public Git repository URL and configure it manually.
                </p>
              </div>
            </button>
          </div>
        )}

        {/* Step 2: GitHub Repo Picker */}
        {step === "github" && (
          <div className="rounded-xl border border-zinc-800/80 bg-[#111111] p-6 space-y-4">
            <button
              type="button"
              onClick={() => setStep("choose")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            {reposLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-sm text-zinc-400">
                <Loader2 className="h-5 w-5 animate-spin" />
                Fetching your GitHub repositories...
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search repositories..."
                    value={repoSearch}
                    onChange={(e) => setRepoSearch(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-600 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-200 placeholder-zinc-500 outline-none"
                  />
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800/80 border border-zinc-800/80 rounded-lg bg-zinc-950/60">
                  {filteredRepos.length === 0 ? (
                    <p className="p-6 text-xs text-zinc-500 text-center">No repositories found.</p>
                  ) : (
                    filteredRepos.map((repo) => (
                      <button
                        key={repo.id}
                        type="button"
                        onClick={() => handleSelectRepo(repo)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-zinc-800/50 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-zinc-100 truncate">
                              {repo.full_name}
                            </span>
                            {repo.private && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-300">
                                <Lock className="h-2.5 w-2.5" />
                                Private
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-zinc-500">
                            Branch: {repo.default_branch || "main"}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-white bg-zinc-800 px-3 py-1.5 rounded-md">
                          Import
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Step 3: Necessary Inputs Form */}
        {step === "configure" && (
          <form
            onSubmit={handleCreateProject}
            className="rounded-xl border border-zinc-800/80 bg-[#111111] p-6 space-y-5"
          >
            <button
              type="button"
              onClick={() => setStep(githubRepos.length > 0 ? "github" : "choose")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-300">Project Name</label>
              <div className="relative">
                <Info className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="my-app"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-600 rounded-lg pl-9 pr-3 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-medium text-zinc-300">Repository URL</label>
                <div className="relative">
                  <GitFork className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    placeholder="https://github.com/username/repo"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-600 rounded-lg pl-9 pr-3 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-300">Branch</label>
                <div className="relative">
                  <GitBranch className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="main"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-600 rounded-lg pl-9 pr-3 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-300">Root Directory (optional)</label>
              <div className="relative">
                <FolderOpen className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="e.g. backend (leave empty for root)"
                  value={rootDirectory}
                  onChange={(e) => setRootDirectory(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-600 rounded-lg pl-9 pr-3 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 outline-none"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                ["installCommand", "Install Command", "npm install"],
                ["buildCommand", "Build Command", "npm run build"],
                ["startCommand", "Start Command (servers)", "npm start"],
                ["outputDir", "Output Directory (static)", "dist"]
              ].map(([key, label, placeholder]) => (
                <label key={key} className="space-y-1.5 block">
                  <span className="block text-xs font-medium text-zinc-300">{label}</span>
                  <input
                    type="text"
                    placeholder={placeholder}
                    value={commands[key]}
                    onChange={(e) => setCommands({ ...commands, [key]: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-600 rounded-lg px-3 py-2.5 text-sm font-mono text-zinc-200 placeholder-zinc-500 outline-none"
                  />
                </label>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-300">Environment Variables (.env format)</label>
              <textarea
                placeholder="PORT=3000&#10;API_KEY=your_api_key"
                value={envStr}
                onChange={(e) => setEnvStr(e.target.value)}
                rows={4}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-600 rounded-lg px-3 py-2.5 text-sm font-mono text-zinc-200 placeholder-zinc-500 outline-none"
              />
            </div>

            <div className="pt-4 border-t border-zinc-800/80 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Deploy Project
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </MainLayout>
  );
}
