import Sidebar from "../components/Sidebar";
import { LayoutGrid } from "lucide-react";
import { Link } from "react-router-dom";

export default function MainLayout({ children, counts, search, onSearchChange, breadcrumb = "Overview" }) {
  return (
    <div className="min-h-screen bg-[#141415] text-[#ededed] flex font-sans antialiased">
      <Sidebar counts={counts} search={search} onSearchChange={onSearchChange} />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Quiet top breadcrumb bar */}
        <header className="h-14 shrink-0 px-6 md:px-8 border-b border-[rgba(237,237,237,0.06)] bg-[#141415]/90 backdrop-blur-sm sticky top-0 z-40 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-[#ededed]">
            <LayoutGrid className="h-4 w-4 text-[#85858b] stroke-[1.5]" />
            <span>{breadcrumb}</span>
          </div>

          <Link
            to="/deploy"
            className="h-8 px-3 rounded-lg bg-[#ededed] hover:bg-white text-[#141415] text-xs font-medium inline-flex items-center transition-colors"
          >
            New project
          </Link>
        </header>

        <main className="flex-1 min-w-0 px-6 py-8 md:px-8">
          <div className="max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
