"use client";

import { useEffect, useState } from "react";
import { Download, FileCog, LoaderCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import type { DocumentationBundle } from "@/types";

export default function DocsPage() {
  const [docs, setDocs] = useState<DocumentationBundle | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetch("/api/generate/docs")
      .then((response) => response.json())
      .then((data) => setDocs(data.docs || null));
  }, []);

  async function generate() {
    setBusy(true);
    const response = await fetch("/api/generate/docs", { method: "POST" });
    setDocs(await response.json());
    setBusy(false);
  }

  function downloadMarkdown() {
    if (!docs) return;
    const blob = new Blob([`${docs.readme}\n\n${docs.architecture}\n\n${docs.onboarding}\n\n${docs.apiNotes}`], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "devpilot-docs-bundle.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Docs Center"
        title="Generate README, architecture notes, onboarding guidance, and API docs"
        description="Turn repository context into structured documentation that is easy to share with teammates, interviewers, or future maintainers."
      />
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <SectionCard eyebrow="Generator" title="Build documentation bundle" subtitle="Refresh repository docs whenever your indexed files change.">
          <div className="space-y-4">
            <button type="button" onClick={generate} className="primary-button w-full" disabled={busy}>
              {busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <FileCog className="mr-2 h-4 w-4" />}
              Generate docs
            </button>
            <button type="button" onClick={downloadMarkdown} className="glass-button w-full">
              <Download className="mr-2 h-4 w-4" />
              Export markdown bundle
            </button>
          </div>
        </SectionCard>
        <SectionCard eyebrow="Output" title="Generated documentation" subtitle="Clean, exportable documentation output that feels ready for internal engineering use.">
          {docs ? (
            <div className="markdown-output space-y-6 rounded-[24px] border border-white/8 bg-slate-950/45 p-5">
              <ReactMarkdown>{`${docs.readme}\n\n${docs.architecture}\n\n${docs.onboarding}\n\n${docs.apiNotes}`}</ReactMarkdown>
            </div>
          ) : (
            <EmptyState title="No docs yet" description="Generate the documentation bundle to see README, architecture, onboarding, and API notes." />
          )}
        </SectionCard>
      </div>
    </div>
  );
}
