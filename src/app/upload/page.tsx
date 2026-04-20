"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, FolderOpen, LoaderCircle, Sparkles, UploadCloud, X } from "lucide-react";

import { CodeViewer } from "@/components/code-viewer";
import { EmptyState } from "@/components/empty-state";
import { FileExplorer } from "@/components/file-explorer";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { bytesToSize } from "@/lib/utils";
import type { ExplainMode, ExplanationResult, StoredFile } from "@/types";

type UploadCandidate = {
  id: string;
  file: File;
  label: string;
};

const allowedExtensions = [".java", ".js", ".ts", ".py", ".json", ".sql", ".html", ".css", ".md"];

export default function UploadPage() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [selected, setSelected] = useState<StoredFile | null>(null);
  const [pendingFiles, setPendingFiles] = useState<UploadCandidate[]>([]);
  const [manualPath, setManualPath] = useState("src/newFeature.ts");
  const [manualCode, setManualCode] = useState("");
  const [mode, setMode] = useState<ExplainMode>("interview");
  const [explanation, setExplanation] = useState<ExplanationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (folderInputRef.current) {
      folderInputRef.current.setAttribute("webkitdirectory", "");
      folderInputRef.current.setAttribute("directory", "");
    }

    let cancelled = false;

    async function loadFiles(retries = 2) {
      try {
        const response = await fetch("/api/files", { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`Failed with status ${response.status}`);
        }
        const data = await response.json();
        if (cancelled) return;
        setFiles(data.files || []);
        setSelected(data.files?.[0] ?? null);
      } catch {
        if (cancelled) return;
        if (retries > 0) {
          window.setTimeout(() => {
            void loadFiles(retries - 1);
          }, 800);
        } else {
          setError("Could not load indexed files yet. If the dev server just recompiled, retry once.");
        }
      }
    }

    void loadFiles();

    return () => {
      cancelled = true;
    };
  }, []);

  const uploadSummary = useMemo(() => {
    const totalSize = pendingFiles.reduce((sum, item) => sum + item.file.size, 0);
    return `${pendingFiles.length} pending file${pendingFiles.length === 1 ? "" : "s"} • ${bytesToSize(totalSize)}`;
  }, [pendingFiles]);

  function normalizeSelection(fileList: FileList | null) {
    if (!fileList) return;

    const next = Array.from(fileList)
      .filter((file) => allowedExtensions.some((ext) => file.name.toLowerCase().endsWith(ext)))
      .map((file) => ({
        id: `${file.name}_${file.size}_${file.lastModified}`,
        file,
        label: (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name,
      }));

    setPendingFiles((current) => {
      const merged = [...current];
      for (const item of next) {
        if (!merged.some((existing) => existing.id === item.id && existing.label === item.label)) {
          merged.push(item);
        }
      }
      return merged;
    });

    if (next.length !== Array.from(fileList).length) {
      setStatus("Some unsupported files were skipped. Supported: java, js, ts, py, json, sql, html, css, md.");
    } else if (next.length) {
      setStatus(`Added ${next.length} file${next.length === 1 ? "" : "s"} to the upload queue.`);
    }
  }

  async function submitUpload() {
    setBusy(true);
    setError("");
    setStatus("");

    const formData = new FormData();
    pendingFiles.forEach((item) => {
      formData.append("files", item.file, item.label);
    });

    if (manualPath.trim() && manualCode.trim()) {
      formData.append("manualPath", manualPath.trim());
      formData.append("manualCode", manualCode.trim());
    }

    const response = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Upload failed. Try again.");
      setBusy(false);
      return;
    }

    setFiles(data.files || []);
    setSelected(data.files?.[0] ?? null);
    setPendingFiles([]);
    setManualCode("");
    setExplanation(null);
    setStatus(`Indexed ${data.uploaded} new repository asset${data.uploaded === 1 ? "" : "s"}.`);
    setBusy(false);
  }

  async function runExplanation() {
    if (!selected) return;
    setBusy(true);
    setError("");

    const response = await fetch("/api/analyze/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId: selected.id, mode }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Explanation failed.");
      setBusy(false);
      return;
    }

    setExplanation(data);
    setBusy(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Upload Center"
        title="Import repositories like a real engineering workspace"
        description="Queue files or folders, review exactly what will be indexed, and then inspect the resulting repository with syntax-aware previews and AI explanation modes."
      />

      <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
        <div className="space-y-6">
          <SectionCard
            eyebrow="Repository Intake"
            title="Drag, drop, browse, or upload a folder"
            subtitle="The uploader now shows the actual queued batch before indexing so the flow feels dependable instead of hidden."
          >
            <div
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                normalizeSelection(event.dataTransfer.files);
              }}
              className="rounded-[28px] border border-dashed border-cyan-300/25 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.12),_transparent_36%),rgba(8,15,28,0.7)] p-6"
            >
              <div className="flex flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-cyan-400/12 text-cyan-100">
                  <UploadCloud className="h-8 w-8" />
                </div>
                <h3 className="mt-5 text-2xl font-semibold text-white">Drop repository files here</h3>
                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
                  Add individual files or full folders. DevPilot preserves relative paths for folder uploads so repository context stays meaningful during retrieval.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="primary-button">
                    Browse Files
                  </button>
                  <button type="button" onClick={() => folderInputRef.current?.click()} className="glass-button">
                    <FolderOpen className="mr-2 h-4 w-4" />
                    Upload Folder
                  </button>
                </div>
              </div>

              <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(event) => normalizeSelection(event.target.files)} />
              <input ref={folderInputRef} type="file" multiple className="hidden" onChange={(event) => normalizeSelection(event.target.files)} />

              <div className="mt-6 flex flex-wrap gap-2">
                {allowedExtensions.map((ext) => (
                  <span key={ext} className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                    {ext}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[24px] border border-white/8 bg-slate-950/45 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">Queued upload batch</p>
                    <p className="mt-1 text-sm text-slate-400">{uploadSummary}</p>
                  </div>
                  {pendingFiles.length ? (
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-emerald-100">
                      Ready
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                  {pendingFiles.length ? (
                    pendingFiles.map((item) => (
                      <div key={`${item.id}_${item.label}`} className="flex items-center justify-between gap-3 rounded-[20px] border border-white/8 bg-white/5 px-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">{item.label}</p>
                          <p className="text-xs text-slate-400">{bytesToSize(item.file.size)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingFiles((current) => current.filter((entry) => entry.id !== item.id || entry.label !== item.label))
                          }
                          className="rounded-full border border-white/10 p-2 text-slate-400 transition hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <EmptyState title="Nothing queued yet" description="Choose files or a folder and DevPilot will show the exact upload batch here before indexing." />
                  )}
                </div>
              </div>

              <div className="rounded-[24px] border border-white/8 bg-slate-950/45 p-5">
                <p className="text-sm font-medium text-white">Paste a one-off snippet</p>
                <p className="mt-1 text-sm text-slate-400">Useful for debugging a single function alongside a larger repository upload.</p>
                <input value={manualPath} onChange={(event) => setManualPath(event.target.value)} className="input-shell mt-4" placeholder="src/feature.ts" />
                <textarea
                  value={manualCode}
                  onChange={(event) => setManualCode(event.target.value)}
                  className="input-shell mt-3 min-h-40"
                  placeholder="Paste code here if you want to add an extra snippet."
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button type="button" onClick={submitUpload} className="primary-button" disabled={busy}>
                {busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                Index selected repository assets
              </button>
              {status ? <span className="rounded-full border border-cyan-300/15 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">{status}</span> : null}
              {error ? <span className="rounded-full border border-rose-400/15 bg-rose-400/10 px-4 py-2 text-sm text-rose-100">{error}</span> : null}
            </div>
          </SectionCard>

          <SectionCard eyebrow="Repository Explorer" title="Search indexed files" subtitle="Inspect path, size, language, and tags across the uploaded repository without leaving the page.">
            <FileExplorer
              files={files}
              selectedId={selected?.id}
              onSelect={(file) => {
                setSelected(file);
                setExplanation(null);
              }}
            />
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard eyebrow="Preview" title="Code viewer" subtitle="Select any indexed file to preview syntax-highlighted source before asking the AI to explain it.">
            <CodeViewer file={selected} />
          </SectionCard>

          <SectionCard eyebrow="AI Explanation" title="Explain the selected file" subtitle="Switch between beginner, interview, and deep-dive modes depending on whether you are onboarding, presenting, or debugging.">
            {selected ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  {(["beginner", "interview", "deep-dive"] as ExplainMode[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setMode(item)}
                      className={`rounded-full px-4 py-2 text-sm transition ${mode === item ? "bg-white text-slate-950" : "border border-white/10 bg-white/6 text-white"}`}
                    >
                      {item}
                    </button>
                  ))}
                  <button type="button" onClick={runExplanation} className="glass-button">
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate explanation
                  </button>
                </div>

                {explanation ? (
                  <div className="space-y-4 rounded-[24px] border border-white/8 bg-slate-950/45 p-5">
                    <p className="text-sm leading-7 text-slate-200">{explanation.overview}</p>
                    <div>
                      <p className="text-sm font-medium text-white">Flow summary</p>
                      <ul className="mt-3 space-y-2 text-sm text-slate-300">
                        {explanation.flowSummary.map((item) => (
                          <li key={item}>- {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Dependencies</p>
                      <p className="mt-2 text-sm leading-7 text-slate-300">{explanation.dependencies.join(" | ")}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Possible issues</p>
                      <p className="mt-2 text-sm leading-7 text-slate-300">{explanation.possibleIssues.join(" | ")}</p>
                    </div>
                  </div>
                ) : (
                  <EmptyState title="No explanation yet" description="Pick a file and run the explanation engine to get flow, dependency, and issue-oriented analysis." />
                )}
              </div>
            ) : (
              <EmptyState title="No file selected" description="Choose an indexed file to activate explanation mode." />
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
