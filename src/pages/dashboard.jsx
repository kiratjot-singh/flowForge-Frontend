import { useEffect, useState } from "react";
import { FolderGit } from "lucide-react";

import ActivityFeed from "../components/ActivityFeed";
import DeploymentChart from "../components/DeploymentChart";
import MainLayout from "../layouts/MainLayout";
import ProjectCard from "../components/ProjectCard";
import api from "../services/api";

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 3000);
    return () => clearInterval(interval);
  }, []);

  async function fetchDashboardData() {
    try {
      const [projectsResponse, deploymentsResponse] = await Promise.all([
        api.get("/projects"),
        api.get("/deployments")
      ]);
      setProjects(projectsResponse.data.projects || []);
      setDeployments(deploymentsResponse.data.deployments || []);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }

  const filteredProjects = projects.filter((project) => {
    const query = search.toLowerCase();
    return (
      project.name?.toLowerCase().includes(query) ||
      project.repo_url?.toLowerCase().includes(query) ||
      project.branch?.toLowerCase().includes(query)
    );
  });

  const total = projects.length;
  const healthy = projects.filter((p) => p.latest_deployment_status === "SUCCESS").length;
  const failed = projects.filter((p) => p.latest_deployment_status === "FAILED").length;
  const building = projects.filter(
    (p) => p.latest_deployment_status === "RUNNING" || p.latest_deployment_status === "PENDING"
  ).length;

  const counts = { healthy, building, failed, total };
  const monthName = new Date().toLocaleDateString(undefined, { month: "long" });
  const yearNum = new Date().getFullYear();

  const latestActive = deployments.find((d) => d.status === "SUCCESS") || deployments[0];

  if (loading) {
    return (
      <MainLayout counts={counts} search={search} onSearchChange={setSearch}>
        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-56 bg-[#19191b] rounded-lg" />
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2 h-32 bg-[#19191b] border border-[rgba(237,237,237,0.08)] rounded-xl" />
            <div className="h-32 bg-[#19191b] border border-[rgba(237,237,237,0.08)] rounded-xl" />
          </div>
          <div className="h-72 bg-[#19191b] border border-[rgba(237,237,237,0.08)] rounded-xl" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout counts={counts} search={search} onSearchChange={setSearch}>
      <div className="space-y-6">
        {/* Month / Year Title (Image 2 style) */}
        <h1 className="text-3xl md:text-[36px] leading-[1.15] font-medium tracking-[-0.02em] text-[#ededed]">
          {monthName} <span className="text-[#85858b]">{yearNum}</span>
        </h1>

        {/* Asymmetric Top Stat Row */}
        <div className="grid md:grid-cols-3 gap-4">
          {/* Primary Stat Card with Tilted Container Card Object */}
          <div className="md:col-span-2 rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-6 relative overflow-hidden flex items-center justify-between gap-4 min-h-[132px]">
            <div className="relative z-10">
              <p className="text-xs font-medium text-[#a1a1a6]">Active projects</p>
              <p className="text-[32px] leading-none font-medium tracking-[-0.02em] text-[#ededed] mt-2 tabular-nums">
                {String(healthy).padStart(2, "0")}
              </p>
              <p className="text-xs text-[#85858b] mt-2">
                <span className="text-[#4cc38a] font-medium tabular-nums">{total}</span> total connected repositories
              </p>
            </div>

            {/* Coded product object: sleek dark container status card */}
            <div
              className="hidden sm:flex flex-col justify-between w-48 h-28 rounded-xl border border-[rgba(237,237,237,0.14)] bg-gradient-to-br from-[#2a2a2e] via-[#1c1c1f] to-[#111113] p-3.5 shrink-0 rotate-[-4deg] shadow-[0_14px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)]"
              aria-hidden="true"
            >
              <div className="flex items-center justify-between">
                <span className="h-2 w-2 rounded-full bg-[#4cc38a]" />
                <span className="text-[10px] font-mono text-[#a1a1a6]">DOCKER</span>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#ededed] truncate">
                  {latestActive ? `run-${latestActive.id.slice(0, 8)}` : "ready"}
                </p>
                <p className="text-[10px] font-mono text-[#85858b]">
                  {latestActive?.branch || "main"} · :3000
                </p>
              </div>
            </div>
          </div>

          {/* Compact Secondary Stat Card */}
          <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-6 flex flex-col justify-between min-h-[132px]">
            <p className="text-xs font-medium text-[#a1a1a6]">Failed builds</p>
            <p className="text-[32px] leading-none font-medium tracking-[-0.02em] text-[#ededed] tabular-nums">
              {String(failed).padStart(2, "0")}
            </p>
            <p className="text-xs text-[#85858b]">
              <span className={building > 0 ? "text-[#e5a044] font-medium" : "text-[#4cc38a] font-medium"}>
                {building} building
              </span>{" "}
              right now
            </p>
          </div>
        </div>

        {/* Main Multi-Series Deployment Chart (Image 2 hero moment) */}
        <DeploymentChart deployments={deployments} />

        {/* Projects Grid */}
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-[#ededed]">Projects</h2>
            <span className="text-xs font-mono text-[#85858b] tabular-nums">
              {filteredProjects.length} shown
            </span>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-8 flex flex-col items-center justify-center text-center">
              <FolderGit className="h-5 w-5 text-[#85858b] mb-2 stroke-[1.5]" />
              <p className="text-sm font-medium text-[#ededed]">No projects found</p>
              <p className="text-xs text-[#85858b] mt-1">
                Use New project in the header to connect a GitHub repository
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </section>

        {/* Recent Activity */}
        <ActivityFeed deployments={deployments} />
      </div>
    </MainLayout>
  );
}
