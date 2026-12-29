import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const token = searchParams.get("token");
    const error = searchParams.get("error");

    if (error || !token) {
      toast.error(error || "Authentication failed. Please try again.");
      navigate("/login", { replace: true });
      return;
    }

    loginWithToken(token)
      .then(() => {
        toast.success("Signed in successfully!");
        navigate("/", { replace: true });
      })
      .catch(() => {
        toast.error("Failed to complete sign in.");
        navigate("/login", { replace: true });
      });
  }, [searchParams, loginWithToken, navigate]);

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-400 flex items-center justify-center text-sm">
      Completing sign in...
    </div>
  );
}
