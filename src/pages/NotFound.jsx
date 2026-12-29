import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center gap-4 p-10">
      <h1 className="text-6xl font-extrabold text-indigo-400">404</h1>
      <p className="text-zinc-400">Page not found</p>
      <Link to="/" className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-indigo-600">
        Back to Projects
      </Link>
    </div>
  );
}
