import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { LayoutGrid, Plus, Search, LogOut, ArrowLeft, Settings, Terminal, Activity } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ counts, search, onSearchChange }) {
  const { pathname } = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isProjectPage = pathname.startsWith("/projects/") && id;
  const isDeploymentPage = pathname.startsWith("/deployments/") && id;

  const navItems = isProjectPage
    ? [
      { to: `/projects/${id}`, label: "Deployments", icon: Terminal, exact: true },
      { to: `/projects/${id}/settings`, label: "Settings", icon: Settings, exact: true }
    ]
    : isDeploymentPage
      ? [
        { to: `/deployments/${id}`, label: "Logs", icon: Terminal, exact: true },
        { to: `/deployments/${id}/health-metrics`, label: "Health metrics", icon: Activity, exact: true }
      ]
      : [
        { to: "/", label: "Overview", icon: LayoutGrid, exact: true },
        { to: "/deploy", label: "New project", icon: Plus, exact: true }
      ];

  const sectionLabel = isProjectPage
    ? "Project"
    : isDeploymentPage
      ? "Deployment"
      : "Navigation";

  const statusRows = [
    { label: "Healthy", color: "bg-[#4cc38a]", value: counts?.healthy ?? 0 },
    { label: "Building", color: "bg-[#e5a044]", value: counts?.building ?? 0 },
    { label: "Failed", color: "bg-[#e5484d]", value: counts?.failed ?? 0 },
    { label: "Total", color: "bg-[#5b9cf6]", value: counts?.total ?? 0 }
  ];

  const handleLogout = () => {
    logout();
    toast.success("Signed out");
    navigate("/welcome");
  };

  return (
    <aside className="w-60 shrink-0 hidden md:flex flex-col border-r border-[rgba(237,237,237,0.08)] bg-[#0f0f10] h-screen sticky top-0">
      {/* Brand Header */}
      <div className="h-14 px-5 flex items-center justify-between border-b border-[rgba(237,237,237,0.06)]">
        <Link to="/" className="flex items-center gap-2.5 text-[15px] font-semibold text-[#ededed] tracking-tight">
          <span className="h-5 w-5 rounded-[5px] bg-[#ededed] text-[#0f0f10] inline-flex items-center justify-center text-[11px] font-semibold">
            F
          </span>
          FlowForge
        </Link>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-6 overflow-y-auto">
        {/* Back link on contextual pages, Search on workspace pages */}
        {isProjectPage || isDeploymentPage ? (
          <Link
            to="/"
            className="h-9 px-3 rounded-lg bg-[#19191b] hover:bg-[#232325] border border-[rgba(237,237,237,0.08)] flex items-center gap-2 text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
            Back to overview
          </Link>
        ) : (
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[#85858b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
            <input
              type="text"
              placeholder="Search"
              value={search || ""}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="w-full h-9 rounded-lg bg-[#19191b] border border-[rgba(237,237,237,0.08)] focus:border-[rgba(237,237,237,0.24)] pl-8 pr-12 text-xs text-[#ededed] placeholder-[#85858b] outline-none"
            />
          </div>
        )}

        {/* Contextual Navigation */}
        <nav className="space-y-1">
          <p className="px-3 pb-1.5 text-xs font-medium text-[#85858b]">
            {sectionLabel}
          </p>

          {navItems.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`h-9 flex items-center gap-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${active
                  ? "bg-[#232325] text-[#ededed] border border-[rgba(237,237,237,0.10)]"
                  : "text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b] border border-transparent"
                  }`}
              >
                <Icon className="h-4 w-4 shrink-0 stroke-[1.5]" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Status Breakdown (Overview page) */}
        {counts && (
          <div className="space-y-1 pt-2 border-t border-[rgba(237,237,237,0.06)]">
            <p className="px-3 pt-2 pb-1.5 text-xs font-medium text-[#85858b]">
              Status
            </p>
            {statusRows.map((row) => (
              <div
                key={row.label}
                className="h-8 px-3 flex items-center justify-between text-sm"
              >
                <span className="inline-flex items-center gap-2.5 text-[#a1a1a6]">
                  <span className={`h-2 w-2 rounded-full ${row.color}`} />
                  {row.label}
                </span>
                <span className="text-xs font-mono text-[#85858b] tabular-nums">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom User Row */}
      <div className="p-4 border-t border-[rgba(237,237,237,0.08)] space-y-2">
        {user?.email && (
          <p className="px-2 text-xs font-mono text-[#85858b] truncate" title={user.email}>
            {user.email}
          </p>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full h-8 px-2 flex items-center gap-2 rounded-md text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b] transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5 stroke-[1.5]" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
