export type Language =
  | "typescript"
  | "javascript"
  | "python"
  | "java"
  | "json"
  | "sql"
  | "html"
  | "css"
  | "markdown"
  | "text";

export type ExplainMode = "beginner" | "interview" | "deep-dive";
export type Severity = "low" | "medium" | "high";
export type HistoryAction =
  | "upload"
  | "explain"
  | "bug-scan"
  | "test-gen"
  | "docs-gen"
  | "chat";

export interface StoredFile {
  id: string;
  name: string;
  path: string;
  language: Language;
  size: number;
  content: string;
  summary: string;
  uploadedAt: string;
  tags: string[];
}

export interface BugIssue {
  id: string;
  title: string;
  severity: Severity;
  explanation: string;
  recommendation: string;
  fileId: string;
  filePath: string;
}

export interface TestArtifact {
  id: string;
  framework: "Jest" | "Pytest" | "JUnit";
  fileId: string;
  filePath: string;
  rationale: string[];
  code: string;
}

export interface DocumentationBundle {
  id: string;
  readme: string;
  architecture: string;
  onboarding: string;
  apiNotes: string;
  generatedAt: string;
}

export interface ExplanationResult {
  fileId: string;
  mode: ExplainMode;
  overview: string;
  flowSummary: string[];
  dependencies: string[];
  possibleIssues: string[];
  beginnerSimplification: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  citations?: string[];
  provider?: string;
  confidence?: number;
  steps?: AgentStep[];
  retrievedChunks?: RetrievedChunk[];
}

export interface HistoryItem {
  id: string;
  action: HistoryAction;
  fileName: string;
  timestamp: string;
  summary: string;
  detail: string;
}

export interface AppSettings {
  aiProvider: "heuristic-local" | "ollama";
  preferredModel: string;
  darkMode: boolean;
  autoChunk: boolean;
  bugSensitivity: "balanced" | "strict";
}

export interface StoredDatabase {
  files: StoredFile[];
  history: HistoryItem[];
  chat: ChatMessage[];
  docs: DocumentationBundle | null;
  settings: AppSettings;
}

export interface MetricCardData {
  label: string;
  value: string;
  trend: string;
  helper: string;
}

export interface DashboardData {
  metrics: MetricCardData[];
  weeklyUsage: { day: string; value: number }[];
  fileTypeDistribution: { label: string; value: number }[];
  severityBreakdown: { label: string; value: number }[];
  recentActivity: HistoryItem[];
  spotlight: {
    title: string;
    summary: string;
    provider: string;
    coverage: string;
    indexedChunks: number;
  };
  topRisks: { title: string; severity: Severity; filePath: string }[];
  architectureSignals: { label: string; value: string }[];
}

export interface RetrievedChunk {
  id: string;
  fileId: string;
  filePath: string;
  preview: string;
  score: number;
}

export interface AgentStep {
  label: string;
  detail: string;
}
