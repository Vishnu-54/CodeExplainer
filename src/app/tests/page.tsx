"use client";

import { useEffect, useState } from "react";
import { Copy, Download, LoaderCircle, TestTube2 } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import type { StoredFile, TestArtifact } from "@/types";

export default function TestsPage() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [artifact, setArtifact] = useState<TestArtifact | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetch("/api/files")
      .then((response) => response.json())
      .then((data) => {
        setFiles(data.files || []);
        setSelectedId(data.files?.[0]?.id || "");
      });
  }, []);

  async function generate() {
    if (!selectedId) return;
    setBusy(true);
    const response = await fetch("/api/generate/tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId: selectedId }),
    });
    setArtifact(await response.json());
    setBusy(false);
  }

  function download() {
    if (!artifact) return;
    const blob = new Blob([artifact.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${artifact.filePath.split("/").at(-1) || "tests"}.${artifact.framework.toLowerCase()}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Test Generator"
        title="Generate unit and API-style tests from repository code"
        description="Draft happy-path, negative-path, validation, and edge-case tests in frameworks that map naturally to the selected language."
      />
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard eyebrow="Generator" title="Create test drafts" subtitle="Use the selected file as the grounding context for framework-specific tests.">
          <div className="space-y-4">
            <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className="input-shell">
              {files.map((file) => (
                <option key={file.id} value={file.id}>
                  {file.name}
                </option>
              ))}
            </select>
            <button type="button" onClick={generate} className="primary-button w-full" disabled={busy}>
              {busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <TestTube2 className="mr-2 h-4 w-4" />}
              Generate test cases
            </button>
          </div>
        </SectionCard>
        <SectionCard eyebrow="Artifact" title="Generated test suite" subtitle="Copy or download the generated test draft and adapt it to your real fixtures and assertions.">
          {artifact ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-white">{artifact.framework} output</p>
                  <p className="text-sm text-slate-400">{artifact.filePath}</p>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => navigator.clipboard.writeText(artifact.code)} className="glass-button">
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </button>
                  <button type="button" onClick={download} className="glass-button">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </button>
                </div>
              </div>
              <div className="rounded-[24px] border border-white/8 bg-slate-950/55 p-4">
                <p className="text-sm font-medium text-white">Coverage rationale</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {artifact.rationale.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <pre className="overflow-x-auto rounded-[24px] border border-white/8 bg-slate-950/70 p-5 font-mono text-sm leading-7 text-cyan-100">
                {artifact.code}
              </pre>
            </div>
          ) : (
            <EmptyState title="No tests generated yet" description="Select a file and generate tests to see a framework-ready draft with rationale and export actions." />
          )}
        </SectionCard>
      </div>
    </div>
  );
}
