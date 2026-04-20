"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import type { StoredFile } from "@/types";
import { bytesToSize, cn } from "@/lib/utils";

export function FileExplorer({
  files,
  selectedId,
  onSelect,
}: {
  files: StoredFile[];
  selectedId?: string;
  onSelect?: (file: StoredFile) => void;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const basis = query.toLowerCase();
    return files.filter((file) => `${file.name} ${file.path} ${file.language}`.toLowerCase().includes(basis));
  }, [files, query]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search files, paths, tags..."
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
        />
      </div>

      <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
        {filtered.map((file) => (
          <button
            key={file.id}
            type="button"
            onClick={() => onSelect?.(file)}
            className={cn(
              "w-full rounded-[22px] border px-4 py-4 text-left transition",
              selectedId === file.id
                ? "border-cyan-300/35 bg-cyan-400/10"
                : "border-white/8 bg-slate-950/35 hover:border-white/16 hover:bg-slate-900/65",
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-white">{file.name}</p>
                <p className="mt-1 text-xs leading-5 text-slate-400">{file.path}</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs uppercase tracking-[0.2em] text-cyan-100">
                {file.language}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
              <span>{bytesToSize(file.size)}</span>
              <span>{file.tags.join(" • ") || "untagged"}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
