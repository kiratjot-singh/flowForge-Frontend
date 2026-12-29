import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Signed out");
    navigate("/welcome");
  };

  return (
    <header className="sticky top-0 z-50 h-14 border-b border-[rgba(237,237,237,0.08)] bg-[#0f0f10]">
      <div className="h-full w-full max-w-[1600px] mx-auto px-6 flex items-center justify-between gap-4">
        <Link to="/" className="text-[16px] font-semibold text-[#ededed] tracking-tight">
          FlowForge
        </Link>

        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:block text-[#85858b] font-mono text-xs">
              {user.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="h-8 px-3 rounded-lg text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
