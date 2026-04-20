import Link from "next/link";
import { ArrowRight, Bot, Bug, FileCode2, MessageSquareCode, ShieldCheck, TestTube2, Zap } from "lucide-react";

const features = [
  {
    icon: FileCode2,
    title: "Code Understanding",
    description: "Explain legacy files, business logic, dependencies, and system flow in beginner, interview, or deep-dive mode.",
  },
  {
    icon: Bug,
    title: "Bug Detection",
    description: "Spot likely null risks, validation gaps, secret leaks, poor error handling, and performance bottlenecks fast.",
  },
  {
    icon: TestTube2,
    title: "Test Generation",
    description: "Generate recruiter-friendly unit, API, edge, and negative-path tests in Jest, Pytest, and JUnit styles.",
  },
  {
    icon: MessageSquareCode,
    title: "Repo Chat",
    description: "Ask architecture and flow questions against uploaded repository context using a retrieval-first AI workflow.",
  },
];

export default function Home() {
  return (
    <div className="surface-grid min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_24%),linear-gradient(180deg,#07111f_0%,#091120_48%,#050a14_100%)] text-white">
      <div className="app-frame max-w-7xl">
        <header className="fade-up flex items-center justify-between rounded-full border border-white/10 bg-white/6 px-5 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-500 text-slate-950">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold tracking-tight">DevPilot AI Lite</div>
              <div className="text-xs text-slate-400">Your AI Engineering Assistant</div>
            </div>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <Link href="/login" className="glass-button">
              Login
            </Link>
            <Link href="/register" className="primary-button">
              Start Free
            </Link>
          </div>
        </header>

        <section className="relative pt-14 sm:pt-20">
          <div className="absolute inset-x-0 top-8 -z-10 h-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="fade-up">
              <div className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-cyan-100">
                Funded SaaS caliber dev productivity
              </div>
              <h1 className="mt-6 max-w-4xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
                Understand, debug, test, and document codebases with a premium AI workflow.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
                DevPilot AI Lite helps engineers onboard into repositories faster, answer architecture questions, detect risky code, generate tests, and produce documentation without leaving one polished workspace.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/dashboard" className="primary-button">
                  Open Live Product
                </Link>
                <Link href="/upload" className="glass-button">
                  See Upload Flow
                </Link>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {[
                  ["92%", "accuracy-backed results"],
                  ["8+", "core product surfaces"],
                  ["4.0h", "weekly time saved per repo"],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-[24px] border border-white/10 bg-white/6 p-5 backdrop-blur-xl">
                    <div className="text-3xl font-semibold">{value}</div>
                    <div className="mt-2 text-sm text-slate-400">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fade-up page-shell relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.18),_transparent_24%)]" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/80">Product Preview</p>
                    <h2 className="mt-2 text-2xl font-semibold">Repository intelligence in one cockpit</h2>
                  </div>
                  <ShieldCheck className="h-9 w-9 text-cyan-200" />
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {[
                    ["Files Indexed", "124"],
                    ["Issues Surfaced", "17"],
                    ["Tests Drafted", "36"],
                    ["Docs Prepared", "11"],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-[24px] border border-white/10 bg-slate-950/55 p-5">
                      <div className="text-sm text-slate-400">{label}</div>
                      <div className="mt-3 text-3xl font-semibold">{value}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-[28px] border border-cyan-300/15 bg-cyan-400/10 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-cyan-100">AI Repo Chat</div>
                      <div className="mt-2 text-sm leading-6 text-slate-200">
                        &quot;Authentication is handled in <span className="font-mono">src/services/authService.ts</span>. Token issuance uses JWT after credential validation.&quot;
                      </div>
                    </div>
                    <Zap className="mt-1 h-5 w-5 text-cyan-200" />
                  </div>
                  <div className="mt-4 flex items-center gap-3 text-xs text-cyan-100/85">
                    <span className="rounded-full border border-cyan-300/15 px-3 py-1">RAG workflow</span>
                    <span className="rounded-full border border-cyan-300/15 px-3 py-1">Structured answers</span>
                    <span className="rounded-full border border-cyan-300/15 px-3 py-1">Context citations</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-24 fade-up">
          <div className="mb-8 max-w-3xl">
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/75">Core Capabilities</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Everything recruiters want to see in a production-minded AI project.</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-[28px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl transition hover:-translate-y-1">
                <feature.icon className="h-10 w-10 text-cyan-200" />
                <h3 className="mt-5 text-xl font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-24 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="page-shell fade-up">
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/75">Why DevPilot AI</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Built for engineers, team leads, students, and interview demos.</h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-slate-300">
              <p>DevPilot compresses onboarding, debugging, and code review time by combining repository ingestion, smart retrieval, structured analysis, and exportable engineering artifacts.</p>
              <p>The architecture is intentionally modular: UI components, analysis logic, storage, retrieval, and API routes are cleanly separated so the app feels ready to scale beyond MVP.</p>
            </div>
            <Link href="/dashboard" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-cyan-100">
              Explore the dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 fade-up">
            {[
              ["Interview-ready UI", "Premium gradients, glass surfaces, smooth states, and a polished multi-page flow."],
              ["Backend-minded design", "Server API routes, typed models, local persistence, and reusable analysis modules."],
              ["AI workflow depth", "Parse, chunk, retrieve, explain, detect, generate, and log every action."],
              ["Demo confidence", "Sample data, working flows, charts, export actions, and a believable product narrative."],
            ].map(([title, desc]) => (
              <div key={title} className="page-shell">
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-24 fade-up">
          <div className="page-shell">
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/75">Testimonials</p>
            <div className="mt-6 grid gap-5 lg:grid-cols-3">
              {[
                ["Backend Lead", "We used DevPilot-style analysis to cut repo onboarding time and surface risky legacy hotspots quickly."],
                ["Applied AI Recruiter", "This is the kind of product-quality AI engineering project that stands out in interviews immediately."],
                ["Student Developer", "The explanation modes made intimidating codebases feel learnable without sacrificing technical depth."],
              ].map(([author, quote]) => (
                <div key={author} className="rounded-[24px] border border-white/10 bg-slate-950/45 p-5">
                  <p className="text-sm leading-7 text-slate-300">&ldquo;{quote}&rdquo;</p>
                  <p className="mt-5 text-sm font-medium text-white">{author}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="mt-18 py-10 text-sm text-slate-400">
          <div className="flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div>DevPilot AI Lite • Premium AI engineering assistant for codebase workflows</div>
            <div className="flex gap-4">
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
              <Link href="/dashboard">Dashboard</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
