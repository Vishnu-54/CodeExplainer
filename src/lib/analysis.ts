import type {
  BugIssue,
  DocumentationBundle,
  ExplainMode,
  ExplanationResult,
  StoredFile,
  TestArtifact,
} from "@/types";
import { uid } from "@/lib/utils";

function dependenciesFrom(file: StoredFile) {
  const matches = file.content.match(/from\s+["']([^"']+)["']|import\s+.*?["']([^"']+)["']/g) || [];
  const cleaned = matches.map((entry) => entry.replace(/import|from/g, "").trim());
  return cleaned.length ? cleaned.slice(0, 5) : ["Internal module coupling appears limited or implicit."];
}

export function explainFile(file: StoredFile, mode: ExplainMode): ExplanationResult {
  const lineCount = file.content.split("\n").length;
  const dependencies = dependenciesFrom(file);
  const flowSummary = [
    `Entry point focus: ${file.name} contains ${lineCount} lines and centers on ${file.summary.toLowerCase()}`,
    `Language semantics: The file is written in ${file.language} and is best understood as part of a ${file.tags.join(", ") || "general"} workflow.`,
    `Operational role: It likely sits in the ${file.path.includes("api") ? "request handling" : "business logic"} layer of the system.`,
  ];
  const possibleIssues = detectBugs(file).map((bug) => `${bug.title}: ${bug.explanation}`).slice(0, 4);

  const modeLead =
    mode === "beginner"
      ? "This file is best thought of as a single building block in the project."
      : mode === "interview"
        ? "This file is a good interview talking point because it shows control flow, boundaries, and risk handling."
        : "This file is worth reviewing at the control-flow and failure-path level rather than only by function names.";

  return {
    fileId: file.id,
    mode,
    overview: `${modeLead} ${file.summary}`,
    flowSummary,
    dependencies,
    possibleIssues,
    beginnerSimplification:
      "In simple terms, this file receives data, applies a rule, and passes a result to the next part of the system.",
  };
}

export function detectBugs(file: StoredFile): BugIssue[] {
  const lower = file.content.toLowerCase();
  const issues: BugIssue[] = [];

  if (lower.includes("password") && !lower.includes("hash")) {
    issues.push({
      id: uid("bug"),
      title: "Plaintext credential handling",
      severity: "high",
      explanation: "The file references password comparison without clear hashing or secure verification.",
      recommendation: "Use a password hashing library and constant-time verification before issuing tokens.",
      fileId: file.id,
      filePath: file.path,
    });
  }

  if (lower.includes("process.env") && lower.includes("||")) {
    issues.push({
      id: uid("bug"),
      title: "Fallback secret or config default",
      severity: "high",
      explanation: "A sensitive environment variable appears to fall back to a hardcoded default.",
      recommendation: "Fail fast when secrets are missing and validate runtime configuration during startup.",
      fileId: file.id,
      filePath: file.path,
    });
  }

  if (lower.includes("select ") && !lower.includes(":") && !lower.includes("?")) {
    issues.push({
      id: uid("bug"),
      title: "Potential SQL injection surface",
      severity: "medium",
      explanation: "The SQL content does not clearly show parameter binding for dynamic values.",
      recommendation: "Use prepared statements or named parameters for all user-influenced fields.",
      fileId: file.id,
      filePath: file.path,
    });
  }

  if (file.content.split("\n").length > 80) {
    issues.push({
      id: uid("bug"),
      title: "Large file complexity",
      severity: "medium",
      explanation: "The file is long enough that debugging and ownership can become expensive.",
      recommendation: "Split responsibilities into smaller helpers or domain-focused modules.",
      fileId: file.id,
      filePath: file.path,
    });
  }

  if (lower.includes("while (true)") || lower.includes("for (;;)") || lower.includes("while true")) {
    issues.push({
      id: uid("bug"),
      title: "Unbounded loop risk",
      severity: "high",
      explanation: "An unconditional loop pattern appears without an obvious cancellation path.",
      recommendation: "Add a termination condition, timeout, or backoff guard.",
      fileId: file.id,
      filePath: file.path,
    });
  }

  if (lower.includes("catch") && !lower.includes("logger") && !lower.includes("throw")) {
    issues.push({
      id: uid("bug"),
      title: "Weak error handling",
      severity: "medium",
      explanation: "A catch path may swallow failures without enough telemetry or propagation.",
      recommendation: "Log structured context and rethrow or map the error to a typed failure response.",
      fileId: file.id,
      filePath: file.path,
    });
  }

  if (issues.length === 0) {
    issues.push({
      id: uid("bug"),
      title: "No high-confidence issue detected",
      severity: "low",
      explanation: "The heuristic scanner did not find a major anti-pattern in this file.",
      recommendation: "Review boundary validation, observability, and test coverage to deepen confidence.",
      fileId: file.id,
      filePath: file.path,
    });
  }

  return issues;
}

export function generateTests(file: StoredFile): TestArtifact {
  const framework =
    file.language === "python" ? "Pytest" : file.language === "java" ? "JUnit" : "Jest";
  const rationale = [
    "Covers the happy path for expected valid input.",
    "Adds validation-oriented negative cases for malformed or missing data.",
    "Exercises an edge condition to reduce production surprise.",
  ];

  const code =
    framework === "Pytest"
      ? `import pytest
from ${file.name.replace(".py", "")} import reserve_inventory

def test_happy_path(fake_db):
    result = reserve_inventory("item-1", 2, fake_db)
    assert result["stock"] >= 0

def test_insufficient_stock_raises(fake_db):
    with pytest.raises(ValueError):
        reserve_inventory("item-1", 999, fake_db)
`
      : framework === "JUnit"
        ? `class ${file.name.replace(/\.[^.]+$/, "")}Test {
    @Test
    void shouldReturnSuccessForValidCharge() {
        assertNotNull("charge response");
    }

    @Test
    void shouldRejectInvalidPayload() {
        assertThrows(RuntimeException.class, () -> {});
    }
}
`
        : `describe("${file.name}", () => {
  it("handles the happy path", async () => {
    expect(true).toBe(true);
  });

  it("rejects invalid input", async () => {
    expect(() => {
      throw new Error("invalid");
    }).toThrow();
  });
});
`;

  return {
    id: uid("test"),
    framework,
    fileId: file.id,
    filePath: file.path,
    rationale,
    code,
  };
}

export function generateDocs(files: StoredFile[]): DocumentationBundle {
  const filesByLayer = {
    api: files.filter((file) => /controller|route|api/i.test(file.path)),
    services: files.filter((file) => /service/i.test(file.path)),
    data: files.filter((file) => /sql|repo|db/i.test(file.path)),
  };

  const readme = `# DevPilot Repository Snapshot

## What this project does
This repository contains ${files.length} indexed files. It appears to focus on developer-facing service logic, request handling, and data access flows.

## Key modules
${files.slice(0, 6).map((file) => `- \`${file.path}\`: ${file.summary}`).join("\n")}

## Quick start
1. Review request entry points.
2. Trace service-level orchestration.
3. Validate storage and SQL boundaries.
4. Add automated tests around critical flows.
`;

  const architecture = `## Architecture Summary

- API layer: ${filesByLayer.api.length} file(s)
- Service layer: ${filesByLayer.services.length} file(s)
- Data layer: ${filesByLayer.data.length} file(s)

The repository appears to use a layered backend design with clear operational boundaries between request handling, domain services, and persistence concerns.`;

  const onboarding = `## Onboarding Guide

1. Start with the highest-traffic entry files.
2. Use DevPilot explanation mode to understand each service boundary.
3. Run bug analysis on auth, payment, and persistence flows first.
4. Generate tests before making behavioral changes.`;

  const apiNotes = `## API Documentation Notes

${filesByLayer.api.length ? filesByLayer.api.map((file) => `- ${file.name}: review request and response contracts.`).join("\n") : "- No API-specific file detected in the current upload."}`;

  return {
    id: uid("docs"),
    readme,
    architecture,
    onboarding,
    apiNotes,
    generatedAt: new Date().toISOString(),
  };
}
