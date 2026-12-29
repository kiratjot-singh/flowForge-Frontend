import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3, rootMargin: "0px 0px -100px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: "1100ms",
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)"
      }}
      className={`transition-[opacity,transform] motion-reduce:transition-none ${
        visible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-12 scale-[0.97]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

const GLYPH_ROWS = [
  "0101100100101110010100110110101001011010",
  "1010011011010010110110010011010110100101",
  "0011010100101101011001011010011010110010",
  "1100101101010010100110100101101001011011",
  "0110100110101101001011011010010110100110",
  "1001011001010010110100100110101101001101",
  "0101101010011011010010110101001011010010",
  "1010010101100100101101001010110100101101",
  "0011011010010110100110101100100110101001",
  "1100100101101001011001010011011001010110",
  "0110101100101101001011011001010110101001",
  "1001010011010010110100100110101001011010"
];

export default function Welcome() {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-[#ededed] flex flex-col overflow-x-hidden">
      {/* Quiet Top Nav (Image 3 style) */}
      <header className="h-16 px-6 md:px-10 max-w-6xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/welcome" className="flex items-center gap-2.5 text-[15px] font-semibold text-[#ededed] tracking-tight">
            <span className="h-5 w-5 rounded-[5px] bg-[#ededed] text-[#0c0c0e] inline-flex items-center justify-center text-[11px] font-semibold">
              F
            </span>
            FlowForge
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-[#a1a1a6]">
            <a href="#workflow" className="hover:text-[#ededed] transition-colors">Workflow</a>
            <a href="#features" className="hover:text-[#ededed] transition-colors">Features</a>
            <a href="#preview" className="hover:text-[#ededed] transition-colors">Preview</a>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm text-[#a1a1a6] hover:text-[#ededed] transition-colors">
            Sign in
          </Link>
          <Link
            to="/login"
            className="h-9 px-4 rounded-lg bg-[#ededed] hover:bg-white text-[#141415] text-sm font-medium inline-flex items-center transition-colors"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Asymmetric Split Hero (Image 3 composition) */}
      <section className="max-w-6xl w-full mx-auto px-6 md:px-10 pt-16 md:pt-24 pb-12 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl sm:text-5xl md:text-[62px] leading-[1.04] font-medium tracking-[-0.03em] text-[#ededed]">
            Deployments that
            <br />
            build themselves
          </h1>
          <p className="text-base md:text-lg leading-relaxed text-[#a1a1a6] max-w-md">
            Connect a GitHub repository, push to your branch, and watch FlowForge build, run, and monitor it in Docker
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/login"
              className="h-11 px-5 rounded-lg bg-[#ededed] hover:bg-white text-[#141415] text-sm font-medium inline-flex items-center transition-colors"
            >
              Get started
            </Link>
            <a
              href="#preview"
              className="h-11 px-5 rounded-lg bg-[#19191b] hover:bg-[#232325] border border-[rgba(237,237,237,0.12)] text-[#ededed] text-sm font-medium inline-flex items-center transition-colors"
            >
              See dashboard
            </a>
          </div>
        </div>

        {/* Right Hero Visual: Glyph Matrix + Pinned Green Status Callouts */}
        <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden bg-[#0a0d16] border border-[rgba(237,237,237,0.08)] flex items-center justify-center p-6">
          <div className="font-mono text-[11px] leading-[1.45] tracking-[0.14em] text-[#3554a6]/55 select-none overflow-hidden whitespace-pre">
            {GLYPH_ROWS.map((row, idx) => (
              <div key={idx}>{row}</div>
            ))}
          </div>

          {/* Crisp status shape highlight inside matrix */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 60% 45%, rgba(76,195,138,0.16), transparent 48%), linear-gradient(to right, #0c0c0e 0%, transparent 18%, transparent 82%, #0c0c0e 100%)"
            }}
          />

          {/* Pinned callouts mirroring Image 3 */}
          <span className="absolute top-6 left-8 px-2.5 py-1 rounded bg-[#4cc38a] text-[#0b120e] text-xs font-mono font-medium">
            git push main
          </span>
          <span className="absolute top-16 right-10 px-2.5 py-1 rounded bg-[#4cc38a] text-[#0b120e] text-xs font-mono font-medium">
            Image built
          </span>
          <span className="absolute bottom-20 left-16 px-2.5 py-1 rounded bg-[#4cc38a] text-[#0b120e] text-xs font-mono font-medium">
            Container healthy
          </span>
          <span className="absolute bottom-8 right-12 px-2.5 py-1 rounded bg-[#4cc38a] text-[#0b120e] text-xs font-mono font-medium">
            200 OK · :3000
          </span>
        </div>
      </section>

      {/* Rising Product Preview Window (Image 3 bottom frame) */}
      <section id="preview" className="max-w-6xl w-full mx-auto px-6 md:px-10 pt-4 pb-20">
        <Reveal delay={80}>
        <div className="rounded-2xl border border-[rgba(237,237,237,0.10)] bg-[#141415] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.6)]">
          {/* Fake browser dots */}
          <div className="h-9 px-4 border-b border-[rgba(237,237,237,0.06)] bg-[#0f0f10] flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a3f]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a3f]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a3f]" />
          </div>

          <div className="grid md:grid-cols-[200px_1fr] min-h-[280px]">
            {/* Mini Sidebar */}
            <div className="hidden md:flex flex-col border-r border-[rgba(237,237,237,0.06)] bg-[#0f0f10] p-4 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#ededed]">
                <span className="h-4 w-4 rounded bg-[#ededed] text-[#0f0f10] inline-flex items-center justify-center text-[9px]">F</span>
                FlowForge
              </div>
              <div className="h-7 rounded bg-[#19191b] border border-[rgba(237,237,237,0.08)] px-2.5 flex items-center text-[11px] text-[#85858b]">
                Search
              </div>
              <div className="space-y-1 text-xs">
                <div className="px-2.5 py-1.5 rounded bg-[#232325] text-[#ededed] font-medium">Overview</div>
                <div className="px-2.5 py-1.5 text-[#85858b]">Projects</div>
                <div className="px-2.5 py-1.5 text-[#85858b]">Deployments</div>
              </div>
            </div>

            {/* Mini Dashboard Content */}
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xl font-medium tracking-tight text-[#ededed]">
                  December <span className="text-[#85858b]">2026</span>
                </p>
                <span className="text-xs font-mono text-[#85858b] border border-[rgba(237,237,237,0.08)] bg-[#19191b] px-2.5 py-1 rounded-md">
                  Last 7 days
                </span>
              </div>

              <div className="grid sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-4">
                  <p className="text-[11px] text-[#85858b]">Healthy</p>
                  <p className="text-2xl font-medium text-[#ededed] mt-1 tabular-nums">12</p>
                  <p className="text-[11px] text-[#4cc38a] mt-1">All live</p>
                </div>
                <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-4">
                  <p className="text-[11px] text-[#85858b]">Failed</p>
                  <p className="text-2xl font-medium text-[#ededed] mt-1 tabular-nums">01</p>
                  <p className="text-[11px] text-[#85858b] mt-1">2 fewer vs last week</p>
                </div>
                <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-4">
                  <p className="text-[11px] text-[#85858b]">Deployments</p>
                  <p className="text-2xl font-medium text-[#ededed] mt-1 tabular-nums">48</p>
                  <p className="text-[11px] text-[#4cc38a] mt-1">96% success</p>
                </div>
                <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-4 flex flex-col justify-between">
                  <p className="text-[11px] text-[#85858b]">Builds</p>
                  <div className="flex items-end gap-1 h-10 mt-2">
                    {[28, 42, 35, 58, 48, 72, 65, 92].map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}%` }}
                        className={`flex-1 rounded-sm ${i === 7 ? "bg-[#e5a044]" : "bg-[#2c2c30]"}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      {/* Workflow & Features */}
      <section id="workflow" className="max-w-6xl w-full mx-auto px-6 md:px-10 py-16 border-t border-[rgba(237,237,237,0.06)]">
        <Reveal>
          <p className="text-xs font-mono text-[#85858b]">How it works</p>
          <h2 className="text-2xl md:text-3xl font-medium tracking-[-0.02em] text-[#ededed] mt-2">
            From commit to live container in three steps
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          {[
            ["01", "Connect", "Sign in with GitHub and import any public or private repository"],
            ["02", "Build", "FlowForge clones the branch and builds an isolated Docker image"],
            ["03", "Monitor", "Stream build logs live and track container health checks"]
          ].map(([step, title, desc], i) => (
            <Reveal key={step} delay={i * 220}>
              <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-6 h-full">
                <p className="text-xs font-mono text-[#85858b]">{step}</p>
                <h3 className="text-base font-medium text-[#ededed] mt-3">{title}</h3>
                <p className="text-sm text-[#a1a1a6] mt-1.5 leading-relaxed">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="features" className="max-w-6xl w-full mx-auto px-6 md:px-10 py-16 border-t border-[rgba(237,237,237,0.06)]">
        <Reveal>
          <p className="text-xs font-mono text-[#85858b]">Features</p>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {[
            ["GitHub webhooks", "Every push to your configured branch starts a fresh build"],
            ["Private repo cloning", "Encrypted GitHub tokens authenticate builds automatically"],
            ["Live logs", "Follow every line of build output in the browser"],
            ["Instant rollbacks", "Redeploy an earlier passing commit in one click"],
            ["Environment variables", "Encrypted per-project secrets injected at build and runtime"],
            ["Health metrics", "Track CPU, memory, and restart events per deployment"]
          ].map(([title, desc], i) => (
            <Reveal key={title} delay={(i % 3) * 180}>
              <div className="rounded-xl border border-[rgba(237,237,237,0.08)] bg-[#19191b] p-5 h-full">
                <h3 className="text-sm font-medium text-[#ededed]">{title}</h3>
                <p className="text-sm text-[#85858b] mt-1.5 leading-relaxed">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <footer className="border-t border-[rgba(237,237,237,0.06)] px-6 py-8 text-center text-xs text-[#85858b]">
        FlowForge · Node.js, PostgreSQL, Redis, Docker
      </footer>
    </div>
  );
}
