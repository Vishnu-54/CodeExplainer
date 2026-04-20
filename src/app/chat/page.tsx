"use client";

import { useEffect, useState } from "react";
import { Bot, LoaderCircle, Radar, SendHorizontal } from "lucide-react";
import ReactMarkdown from "react-markdown";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import type { ChatMessage } from "@/types";

const prompts = [
  "What does this project do?",
  "Where is auth handled?",
  "Explain payment flow",
  "Which file is riskiest and why?",
  "How can this service be optimized?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState(prompts[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/chat", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setMessages(data.messages || []))
      .catch(() => setError("Chat history is temporarily unavailable while the dev server recompiles."));
  }, []);

  async function sendQuestion() {
    if (!question.trim()) return;
    setBusy(true);
    setError("");

    const tempUser: ChatMessage = {
      id: `temp_${Date.now()}`,
      role: "user",
      content: question,
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, tempUser]);
    const asked = question;
    setQuestion("");

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: asked }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Agent request failed.");
      setMessages((current) => current.filter((item) => item.id !== tempUser.id));
      setBusy(false);
      return;
    }

    setMessages((current) => [...current.filter((item) => item.id !== tempUser.id), tempUser, data.message]);
    setBusy(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="AI Agent"
        title="Repository-aware RAG chat with visible agent steps"
        description="This surface behaves more like an actual engineering assistant: it retrieves ranked code chunks, grounds the answer in repository evidence, and can route through Ollama when configured."
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard eyebrow="Conversation" title="DevPilot agent console" subtitle="Ask architecture, debugging, onboarding, optimization, and API flow questions against uploaded repository context.">
          <div className="space-y-4">
            <div className="max-h-[620px] space-y-4 overflow-y-auto pr-1">
              {messages.length ? (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`rounded-[26px] border p-5 ${message.role === "assistant" ? "border-cyan-300/18 bg-cyan-400/8" : "border-white/8 bg-slate-950/45"}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-slate-400">
                        {message.role === "assistant" ? <Bot className="h-4 w-4" /> : <Radar className="h-4 w-4" />}
                        {message.role}
                      </div>
                      {message.provider ? (
                        <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-cyan-100">
                          {message.provider} {message.confidence ? `• ${Math.round(message.confidence * 100)}%` : ""}
                        </div>
                      ) : null}
                    </div>

                    {message.role === "assistant" ? (
                      <div className="markdown-output mt-4">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="mt-3 text-sm leading-7 text-slate-200">{message.content}</p>
                    )}

                    {message.steps?.length ? (
                      <div className="mt-5 rounded-[22px] border border-white/8 bg-slate-950/45 p-4">
                        <p className="text-sm font-medium text-white">Agent workflow</p>
                        <div className="mt-3 space-y-3">
                          {message.steps.map((step) => (
                            <div key={step.label} className="rounded-2xl border border-white/6 bg-white/4 px-4 py-3">
                              <p className="text-sm font-medium text-cyan-100">{step.label}</p>
                              <p className="mt-1 text-sm leading-6 text-slate-300">{step.detail}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {message.retrievedChunks?.length ? (
                      <div className="mt-5">
                        <p className="text-sm font-medium text-white">Retrieved evidence</p>
                        <div className="mt-3 space-y-3">
                          {message.retrievedChunks.slice(0, 3).map((chunk) => (
                            <div key={chunk.id} className="rounded-[20px] border border-white/8 bg-slate-950/55 p-4">
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-sm font-medium text-cyan-100">{chunk.filePath}</span>
                                <span className="text-xs text-slate-400">score {chunk.score.toFixed(2)}</span>
                              </div>
                              <p className="mt-2 line-clamp-4 whitespace-pre-wrap font-mono text-xs leading-6 text-slate-300">{chunk.preview}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {message.citations?.length ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {message.citations.map((citation) => (
                          <span key={citation} className="rounded-full border border-white/10 px-3 py-1 text-xs text-cyan-100">
                            {citation}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              ) : (
                <EmptyState title="No agent runs yet" description="Ask your first repo question to trigger retrieval, context ranking, and a grounded engineering answer." />
              )}
            </div>

            <div className="rounded-[24px] border border-white/8 bg-slate-950/45 p-4">
              <div className="flex gap-3">
                <input value={question} onChange={(event) => setQuestion(event.target.value)} className="input-shell" placeholder="Ask DevPilot about this repository..." />
                <button type="button" onClick={sendQuestion} className="primary-button min-w-[150px]" disabled={busy}>
                  {busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <SendHorizontal className="mr-2 h-4 w-4" />}
                  Run agent
                </button>
              </div>
              {error ? <p className="mt-3 text-sm text-rose-200">{error}</p> : null}
            </div>
          </div>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard eyebrow="Prompt Starters" title="High-signal demo prompts" subtitle="These are the kinds of questions that show retrieval and engineering reasoning well in a demo.">
            <div className="space-y-3">
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setQuestion(prompt)}
                  className="w-full rounded-[22px] border border-white/8 bg-slate-950/45 px-4 py-4 text-left text-sm text-slate-200 transition hover:border-cyan-300/25 hover:bg-cyan-400/8"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </SectionCard>

          <SectionCard eyebrow="Agent Loop" title="How DevPilot answers" subtitle="The assistant now follows a real retrieval-first loop instead of hardcoded branching alone.">
            <div className="space-y-3">
              {[
                "Parse the developer question and identify high-signal repository intent.",
                "Chunk uploaded files and rank the most relevant snippets.",
                "Ground the answer in retrieved code evidence.",
                "Use Ollama when selected, otherwise fall back to the local retrieval agent.",
              ].map((item) => (
                <div key={item} className="rounded-[20px] border border-white/8 bg-slate-950/45 px-4 py-4 text-sm leading-7 text-slate-300">
                  {item}
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
