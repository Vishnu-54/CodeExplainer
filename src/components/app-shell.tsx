"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Bug, FileCog, Files, Gauge, History, MessageSquareCode, Settings2, Sparkles, TestTube2 } from "lucide-react";

import { navItems } from "@/lib/constants";
import { cn } from "@/lib/utils";

const icons = [Gauge, Files, MessageSquareCode, Bug, TestTube2, FileCog, History, Settings2];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_24%),linear-gradient(180deg,#07111f_0%,#091120_45%,#050a14_100%)] text-white">
      <div className="app-frame">
        <div className="flex min-h-[calc(100vh-2rem)] gap-6 rounded-[36px] border border-white/8 bg-white/[0.025] p-3 shadow-[0_50px_140px_-80px_rgba(0,0,0,0.95)] backdrop-blur-sm lg:p-4">
        <aside className="hidden w-[290px] shrink-0 rounded-[32px] border border-white/10 bg-slate-950/55 p-5 backdrop-blur-xl lg:flex lg:flex-col">
          <Link href="/" className="flex items-center gap-3 rounded-[24px] bg-white/5 px-4 py-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 via-sky-400 to-indigo-500 text-slate-950">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <div className="font-semibold tracking-tight">DevPilot AI Lite</div>
              <div className="text-xs text-slate-400">AI engineering assistant</div>
            </div>
          </Link>

          <div className="mt-8 space-y-2">
            {navItems.map((item, index) => {
              const Icon = icons[index];
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-[20px] px-4 py-3 text-sm transition",
                    active ? "bg-cyan-400/12 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-auto rounded-[24px] border border-cyan-300/15 bg-gradient-to-br from-cyan-400/12 to-indigo-500/12 p-5">
            <div className="flex items-center gap-2 text-cyan-100">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">Repo-aware AI workflow</span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Parse code, retrieve context, explain flows, surface risks, generate tests, and export docs from one polished workspace.
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <header className="rounded-[28px] border border-white/10 bg-slate-950/45 px-5 py-4 backdrop-blur-xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/75">Developer Productivity Platform</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight">Your AI Engineering Assistant for Understanding, Debugging, Testing, and Documenting Codebases.</h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100">
                  System Healthy
                </div>
                <Link href="/upload" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-100">
                  Upload Repository
                </Link>
              </div>
            </div>
          </header>
          <main className="page-gutter pb-6">{children}</main>
        </div>
        </div>
      </div>
    </div>
  );
}
