import Link from "next/link";
import { Bot } from "lucide-react";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.16),_transparent_20%),linear-gradient(180deg,#07111f_0%,#050a14_100%)] px-5 py-8 text-white">
      <div className="mx-auto grid min-h-[90vh] max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="page-shell">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-500 text-slate-950">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold">Create your workspace</h1>
              <p className="mt-1 text-sm text-slate-400">Spin up a polished AI engineering cockpit for your next codebase review.</p>
            </div>
          </div>
          <form className="mt-8 grid gap-4 sm:grid-cols-2">
            <input className="input-shell" placeholder="Full name" />
            <input className="input-shell" placeholder="Work email" />
            <input className="input-shell sm:col-span-2" placeholder="Company or school" />
            <input className="input-shell sm:col-span-2" placeholder="Password" type="password" />
            <Link href="/dashboard" className="primary-button sm:col-span-2">
              Launch DevPilot
            </Link>
          </form>
          <p className="mt-6 text-sm text-slate-400">
            Already have access?{" "}
            <Link href="/login" className="text-cyan-100">
              Sign in
            </Link>
          </p>
        </div>
        <div className="grid gap-5">
          {[
            ["Recruiter-ready outcome", "Showcase AI workflows, retrieval, storage, and premium UX in one product."],
            ["Production-minded structure", "Typed models, modular services, and API-driven features keep the codebase strong."],
            ["Fast demo path", "Upload code, ask a repo question, scan bugs, generate tests, and export docs in minutes."],
          ].map(([title, desc]) => (
            <div key={title} className="page-shell">
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
