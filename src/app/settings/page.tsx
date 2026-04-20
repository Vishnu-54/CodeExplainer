"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import type { AppSettings } from "@/types";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    void fetch("/api/settings")
      .then((response) => response.json())
      .then((data) => setSettings(data.settings));
  }, []);

  async function save() {
    if (!settings) return;
    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await response.json();
    setSettings(data.settings);
    setStatus("Settings saved successfully.");
    setTimeout(() => setStatus(""), 2200);
  }

  if (!settings) {
    return null;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Configure AI provider preferences and analysis behavior"
        description="Adjust the provider abstraction, local model preference, chunking behavior, and scan strictness while keeping the architecture ready for future upgrades."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard eyebrow="AI Provider" title="Inference configuration" subtitle="Keep the MVP free-friendly with local heuristics today and an Ollama path tomorrow.">
          <div className="space-y-4">
            <select
              value={settings.aiProvider}
              onChange={(event) => setSettings({ ...settings, aiProvider: event.target.value as AppSettings["aiProvider"] })}
              className="input-shell"
            >
              <option value="heuristic-local">Heuristic Local Engine</option>
              <option value="ollama">Ollama (pluggable)</option>
            </select>
            <input
              value={settings.preferredModel}
              onChange={(event) => setSettings({ ...settings, preferredModel: event.target.value })}
              className="input-shell"
              placeholder="Preferred model"
            />
          </div>
        </SectionCard>

        <SectionCard eyebrow="Analysis Controls" title="Repository workflow defaults" subtitle="Tune how aggressively DevPilot indexes and scans the codebase.">
          <div className="space-y-4">
            <label className="flex items-center justify-between rounded-[22px] border border-white/8 bg-slate-950/45 px-4 py-4 text-sm text-slate-200">
              Dark mode ready UI
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={(event) => setSettings({ ...settings, darkMode: event.target.checked })}
                className="accent-cyan-300"
              />
            </label>
            <label className="flex items-center justify-between rounded-[22px] border border-white/8 bg-slate-950/45 px-4 py-4 text-sm text-slate-200">
              Auto chunk repository files
              <input
                type="checkbox"
                checked={settings.autoChunk}
                onChange={(event) => setSettings({ ...settings, autoChunk: event.target.checked })}
                className="accent-cyan-300"
              />
            </label>
            <select
              value={settings.bugSensitivity}
              onChange={(event) => setSettings({ ...settings, bugSensitivity: event.target.value as AppSettings["bugSensitivity"] })}
              className="input-shell"
            >
              <option value="balanced">Balanced bug sensitivity</option>
              <option value="strict">Strict bug sensitivity</option>
            </select>
          </div>
        </SectionCard>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="button" onClick={save} className="primary-button">
          <Save className="mr-2 h-4 w-4" />
          Save settings
        </button>
        {status ? <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100">{status}</span> : null}
      </div>
    </div>
  );
}
