import { useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";

// [API field, DB column, label, default hint]
const FIELDS = [
  ["installCommand", "install_command", "Install Command", "npm install"],
  ["buildCommand", "build_command", "Build Command", "npm run build"],
  ["startCommand", "start_command", "Start Command (servers only)", "npm start"],
  ["outputDir", "output_dir", "Output Directory (static only)", "auto-detect"]
];

export default function BuildSettings({ project, onSaved }) {
  const [form, setForm] = useState(null); // null = not editing, so polling can't overwrite input

  const startEditing = () =>
    setForm(Object.fromEntries(FIELDS.map(([key, column]) => [key, project?.[column] || ""])));

  const save = async () => {
    try {
      await api.put(`/projects/${project.id}/settings`, form);
      toast.success("Build settings saved. Deploy again to apply them.");
      setForm(null);
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save build settings");
    }
  };

  const button = "px-3 py-1.5 bg-zinc-950 border border-zinc-850 text-zinc-300 text-xs font-semibold rounded-lg cursor-pointer";

  return (
    <div className="glass-panel p-6 mt-6">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-850">
        <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">Build & Run Settings</h3>
        {form ? (
          <div className="flex gap-2">
            <button onClick={() => setForm(null)} className={button}>Cancel</button>
            <button onClick={save} className={button}>Save</button>
          </div>
        ) : (
          <button onClick={startEditing} className={button}>Edit Settings</button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {FIELDS.map(([key, column, label, hint]) => (
          <label key={key} className="block">
            <span className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">{label}</span>
            <input
              type="text"
              readOnly={!form}
              value={form ? form[key] : project?.[column] || ""}
              placeholder={hint}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg py-2 px-3 text-xs font-mono text-zinc-300 outline-none"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
