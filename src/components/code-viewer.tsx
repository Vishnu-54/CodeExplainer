"use client";

import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

import type { StoredFile } from "@/types";

export function CodeViewer({ file }: { file?: StoredFile | null }) {
  if (!file) {
    return (
      <div className="rounded-[24px] border border-dashed border-white/12 bg-slate-950/30 p-8 text-sm text-slate-400">
        Select a file to preview its contents and run explanations.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[24px] border border-white/8 bg-slate-950/50">
      <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
        <div>
          <p className="font-medium text-white">{file.name}</p>
          <p className="text-xs text-slate-400">{file.path}</p>
        </div>
        <span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-cyan-100">
          {file.language}
        </span>
      </div>
      <SyntaxHighlighter
        language={file.language === "markdown" ? "markdown" : file.language}
        style={oneDark}
        customStyle={{ margin: 0, background: "transparent", maxHeight: "480px", fontSize: "0.84rem" }}
        showLineNumbers
      >
        {file.content}
      </SyntaxHighlighter>
    </div>
  );
}
