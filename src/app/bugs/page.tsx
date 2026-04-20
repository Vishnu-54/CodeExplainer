"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import type { BugIssue, StoredFile } from "@/types";

export default function BugsPage() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [issues, setIssues] = useState<BugIssue[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetch("/api/files")
      .then((response) => response.json())
      .then((data) => {
        setFiles(data.files || []);
        setSelectedId(data.files?.[0]?.id || "");
      });
  }, []);

  async function runScan() {
    if (!selectedId) return;
    setBusy(true);
    const response = await fetch("/api/analyze/bugs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId: selectedId }),
    });
    const data = await response.json();
    setIssues(data.issues || []);
    setBusy(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Bug Analyzer"
        title="Surface risky code paths before they turn into production incidents"
        description="Run heuristic analysis against uploaded files to identify security gaps, validation weaknesses, oversized functions, performance smells, and reliability risks."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard eyebrow="Scanner" title="Run a file-level scan" subtitle="Pick a file, scan it, and review severity-scored issue cards with recommendations.">
          <div className="space-y-4">
            <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className="input-shell">
              {files.map((file) => (
                <option key={file.id} value={file.id}>
                  {file.name}
                </option>
              ))}
            </select>
            <button type="button" onClick={runScan} className="primary-button w-full" disabled={busy}>
              {busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <AlertTriangle className="mr-2 h-4 w-4" />}
              Analyze file for bugs
            </button>
          </div>
        </SectionCard>

        <SectionCard eyebrow="Results" title="Severity-scored findings" subtitle="Use structured issue summaries to prioritize remediation and discuss improvements clearly in interviews or code reviews.">
          {issues.length ? (
            <div className="space-y-4">
              {issues.map((issue) => (
                <div key={issue.id} className="rounded-[24px] border border-white/8 bg-slate-950/45 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold text-white">{issue.title}</h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.24em] ${
                        issue.severity === "high"
                          ? "bg-rose-400/15 text-rose-100"
                          : issue.severity === "medium"
                            ? "bg-amber-300/15 text-amber-50"
                            : "bg-emerald-300/15 text-emerald-50"
                      }`}
                    >
                      {issue.severity}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{issue.explanation}</p>
                  <p className="mt-3 rounded-2xl border border-cyan-300/12 bg-cyan-400/8 px-4 py-3 text-sm text-cyan-50">
                    Fix recommendation: {issue.recommendation}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No scan yet" description="Select a file and run the analyzer to see structured bug findings with severity and remediation guidance." />
          )}
        </SectionCard>
      </div>
    </div>
  );
}
