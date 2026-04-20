# DevPilot AI Lite

Your AI Engineering Assistant for Understanding, Debugging, Testing, and Documenting Codebases.

## Overview

DevPilot AI Lite is a recruiter-impressive, production-styled AI developer productivity platform built with Next.js, TypeScript, and Tailwind CSS. It helps engineers upload codebases, understand unfamiliar files, detect likely bugs, generate tests, produce documentation, and ask repository-aware questions through a clean multi-page SaaS interface.

## Core Features

- Premium landing, auth, dashboard, upload, chat, bug analysis, test generation, docs, history, and settings pages
- Repository upload flow for supported code and documentation files
- Searchable file explorer with metadata, language tags, and syntax-highlighted preview
- AI explanation engine with beginner, interview, and deep-dive modes
- Heuristic bug detector with structured severity, explanation, and fix guidance
- Test case generation for Jest, Pytest, and JUnit-style outputs
- Documentation bundle generation for README, architecture summary, onboarding, and API notes
- Repository-aware chat using retrieval over uploaded file context
- Local JSON persistence layer designed to be easily upgraded to SQLite or another backing store
- Dashboard charts, metrics, recent activity feed, export actions, and polished empty/loading states

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- React 19
- Local file-backed storage in `storage/devpilot-db.json`
- Modular analysis, retrieval, parser, and dashboard services in `src/lib`

## Project Structure

```text
src/
  app/
    api/
    dashboard/
    upload/
    chat/
    bugs/
    tests/
    docs/
    history/
    settings/
  components/
  data/
  lib/
  types/
storage/
  devpilot-db.json
```

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deployment

### Recommended: Render with Docker

This app includes a production-ready [Dockerfile](/d:/Downloads/finassist%20agent/Dockerfile:1) and [render.yaml](/d:/Downloads/finassist%20agent/render.yaml:1).

1. Push this project to GitHub.
2. Create a new Web Service on Render.
3. Point Render to the repository.
4. Render will detect `render.yaml` and build the Docker image automatically.
5. Deploy.

If you configure Ollama elsewhere, set `OLLAMA_BASE_URL` in Render environment variables.

### Important persistence note

The current MVP stores repository data in `storage/devpilot-db.json`. In Docker or Render this is container-local storage, so data can reset on restart or redeploy. For durable production persistence, move this layer to SQLite on a disk volume or a managed database.

### Netlify note

Netlify is not the best target for this version because DevPilot uses server routes plus local file-backed storage. Render is the cleaner deployment path for the current architecture.

## Demo Flow

1. Open the landing page.
2. Enter the workspace from login or register.
3. Upload files or paste code in Upload Center.
4. Ask a repository question in AI Chat.
5. Run a bug scan on a selected file.
6. Generate tests.
7. Generate documentation.
8. Review metrics on the dashboard.
9. Search prior activity in History.

## Notes

- The MVP uses a local heuristic engine so it works without paid APIs.
- The settings page includes a pluggable `Ollama` option as a future integration path.
- Seed data is included to make the product demo-ready immediately after launch.
