import { format } from "date-fns";
import { Activity, Bot, BrainCircuit, FolderSearch2, Radar, ShieldAlert } from "lucide-react";

import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { DistributionChart, SeverityChart, WeeklyUsageChart } from "@/components/charts";
import { checkOllamaStatus } from "@/lib/ai-provider";
import { buildDashboardData } from "@/lib/dashboard";
import { readDatabase } from "@/lib/storage";

export default async function DashboardPage() {
  const db = await readDatabase();
  const dashboard = buildDashboardData(db);
  const ollamaStatus = await checkOllamaStatus(db.settings.preferredModel);

  return (
    <div>
      <PageHeader
        eyebrow="Command Center"
        title="A stronger cockpit for repository intelligence"
        description="Track upload coverage, AI agent readiness, quality risk, and engineering output from a dashboard designed to look and feel more like a serious product."
      />

      <section className="grid gap-6 xl:grid-cols-[1.18fr_0.82fr]">
        <div className="rounded-[34px] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.14),_transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] p-6 shadow-[0_40px_140px_-70px_rgba(0,0,0,0.95)]">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-2xl">
              <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-400/10 px-3 py-2 text-xs uppercase tracking-[0.28em] text-cyan-100">
                AI Agent + RAG
              </div>
              <h2 className="mt-5 text-4xl font-semibold tracking-tight text-white">{dashboard.spotlight.title}</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">{dashboard.spotlight.summary}</p>
            </div>

            <div className="rounded-[26px] border border-white/10 bg-slate-950/40 p-5">
              <div className="flex items-center gap-3">
                <Bot className="h-5 w-5 text-cyan-100" />
                <span className="text-sm font-medium text-white">Provider status</span>
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-6">
                  <span className="text-slate-400">Configured mode</span>
                  <span className="text-white">{dashboard.spotlight.provider}</span>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <span className="text-slate-400">Ollama runtime</span>
                  <span className={`${ollamaStatus.available ? "text-emerald-200" : "text-amber-100"}`}>{ollamaStatus.label}</span>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <span className="text-slate-400">Indexed chunks</span>
                  <span className="text-white">{dashboard.spotlight.indexedChunks}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { icon: FolderSearch2, label: "Coverage", value: dashboard.spotlight.coverage },
              { icon: BrainCircuit, label: "Retrieval", value: `${dashboard.spotlight.indexedChunks} code chunks ranked` },
              { icon: Radar, label: "Workflow", value: "Parse -> Retrieve -> Ground -> Answer" },
            ].map((item) => (
              <div key={item.label} className="rounded-[24px] border border-white/8 bg-slate-950/45 p-5">
                <item.icon className="h-5 w-5 text-cyan-100" />
                <p className="mt-4 text-sm text-slate-400">{item.label}</p>
                <p className="mt-2 text-lg font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <SectionCard
          eyebrow="Architecture Signals"
          title="Operational readiness"
          subtitle="A tighter dashboard summary of the system knobs that matter for the demo."
        >
          <div className="space-y-3">
            {dashboard.architectureSignals.map((signal) => (
              <div key={signal.label} className="flex items-center justify-between rounded-[22px] border border-white/8 bg-slate-950/45 px-4 py-4">
                <span className="text-sm text-slate-400">{signal.label}</span>
                <span className="text-sm font-medium text-white">{signal.value}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboard.metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <SectionCard eyebrow="Weekly Signal" title="Usage momentum" subtitle="Daily activity across the past week, with more visual breathing room and a stronger chart treatment.">
          <WeeklyUsageChart data={dashboard.weeklyUsage} />
        </SectionCard>

        <SectionCard eyebrow="Top Risks" title="Most urgent findings" subtitle="High and medium severity hotspots DevPilot would surface first during a live review.">
          <div className="space-y-3">
            {dashboard.topRisks.map((risk) => (
              <div key={`${risk.filePath}_${risk.title}`} className="rounded-[22px] border border-white/8 bg-slate-950/45 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">{risk.title}</p>
                    <p className="mt-1 text-sm text-slate-400">{risk.filePath}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.24em] ${
                      risk.severity === "high" ? "bg-rose-400/15 text-rose-100" : "bg-amber-300/15 text-amber-50"
                    }`}
                  >
                    {risk.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SectionCard eyebrow="Repository Mix" title="File type distribution" subtitle="Language mix across the currently indexed repository surface.">
          <DistributionChart data={dashboard.fileTypeDistribution} />
        </SectionCard>
        <SectionCard eyebrow="Quality" title="Severity breakdown" subtitle="How the current repository risk profile is distributed across high, medium, and low severity findings.">
          <SeverityChart data={dashboard.severityBreakdown} />
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard eyebrow="Agent Loop" title="How DevPilot works" subtitle="A more explicit product story for recruiters and reviewers.">
          <div className="space-y-3">
            {[
              { icon: Activity, title: "Parse Input", detail: "Identify repository intent, candidate entities, and likely target layers." },
              { icon: FolderSearch2, title: "Retrieve Context", detail: "Chunk uploaded files and rank the best snippets for the question." },
              { icon: BrainCircuit, title: "Grounded Generation", detail: "Use Ollama or the local agent to answer from retrieved evidence." },
              { icon: ShieldAlert, title: "Return Structured Output", detail: "Show citations, confidence, and workflow steps instead of black-box text." },
            ].map((step) => (
              <div key={step.title} className="rounded-[22px] border border-white/8 bg-slate-950/45 p-4">
                <div className="flex items-center gap-3">
                  <step.icon className="h-5 w-5 text-cyan-100" />
                  <p className="font-medium text-white">{step.title}</p>
                </div>
                <p className="mt-2 text-sm leading-7 text-slate-300">{step.detail}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Recent Activity" title="Live analysis timeline" subtitle="Uploads, scans, generations, and repo chat are all visible here as a single operating log.">
          <div className="space-y-3">
            {dashboard.recentActivity.map((item) => (
              <div key={item.id} className="rounded-[22px] border border-white/8 bg-slate-950/45 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-white">{item.summary}</p>
                    <p className="mt-1 text-sm text-slate-400">{item.fileName}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{item.detail}</p>
                  </div>
                  <span className="text-xs uppercase tracking-[0.22em] text-slate-500">{format(new Date(item.timestamp), "MMM d, HH:mm")}</span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
