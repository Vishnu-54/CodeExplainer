import Link from "next/link";
import { Bot, Sparkles } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.14),_transparent_20%),linear-gradient(180deg,#07111f_0%,#050a14_100%)] px-5 py-8 text-white">
      <div className="mx-auto grid min-h-[90vh] max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="page-shell">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-500 text-slate-950">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold">Welcome back</h1>
              <p className="mt-1 text-sm text-slate-400">Sign in to continue analyzing repositories with DevPilot AI Lite.</p>
            </div>
          </div>
          <form className="mt-8 space-y-4">
            <input className="input-shell" placeholder="Work email" />
            <input className="input-shell" placeholder="Password" type="password" />
            <div className="flex items-center justify-between text-sm text-slate-400">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-cyan-300" />
                Keep me signed in
              </label>
              <span>Demo auth mode</span>
            </div>
            <Link href="/dashboard" className="primary-button w-full">
              Enter Workspace
            </Link>
          </form>
          <p className="mt-6 text-sm text-slate-400">
            New here?{" "}
            <Link href="/register" className="text-cyan-100">
              Create an account
            </Link>
          </p>
        </div>
        <div className="page-shell">
          <div className="flex items-center gap-2 text-cyan-100">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">Why teams log in daily</span>
          </div>
          <div className="mt-6 grid gap-4">
            {[
              "Repository-aware Q&A with context citations",
              "Bug detection and test generation for critical files",
              "Architecture summaries and exportable onboarding docs",
            ].map((item) => (
              <div key={item} className="rounded-[22px] border border-white/10 bg-slate-950/45 p-4 text-sm text-slate-300">
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
