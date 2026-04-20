"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import type { HistoryItem } from "@/types";

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    void fetch("/api/history")
      .then((response) => response.json())
      .then((data) => setHistory(data.history || []));
  }, []);

  const filtered = useMemo(() => {
    return history.filter((item) => {
      const matchesQuery = `${item.fileName} ${item.summary} ${item.detail}`.toLowerCase().includes(query.toLowerCase());
      const matchesFilter = filter === "all" || item.action === filter;
      return matchesQuery && matchesFilter;
    });
  }, [filter, history, query]);

  return (
    <div>
      <PageHeader
        eyebrow="History"
        title="Search and filter past analysis activity"
        description="Track uploads, chat sessions, bug scans, test generation, and documentation runs to make your workflow auditable and demo-friendly."
      />
      <SectionCard eyebrow="Timeline" title="Analysis log" subtitle="Search by file, summary, or action to revisit previous work quickly.">
        <div className="mb-5 grid gap-4 md:grid-cols-[1fr_220px]">
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="input-shell" placeholder="Search history..." />
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="input-shell">
            <option value="all">All actions</option>
            <option value="upload">Uploads</option>
            <option value="explain">Explanations</option>
            <option value="bug-scan">Bug scans</option>
            <option value="test-gen">Test generation</option>
            <option value="docs-gen">Docs generation</option>
            <option value="chat">Chat</option>
          </select>
        </div>

        {filtered.length ? (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div key={item.id} className="rounded-[24px] border border-white/8 bg-slate-950/45 p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-lg font-semibold text-white">{item.summary}</p>
                    <p className="mt-2 text-sm text-slate-400">{item.fileName}</p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">{item.detail}</p>
                  </div>
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-500">{format(new Date(item.timestamp), "MMM d, yyyy HH:mm")}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No history match" description="Try another search term or filter to find the analysis run you want." />
        )}
      </SectionCard>
    </div>
  );
}
