# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Status

This project is currently in the **specification phase** — `project.md` contains the full spec but no implementation exists yet. There is no `package.json`, no source code, and no build system configured.

## Project: Career Path Explorer

An AI-powered interactive tool that generates a branching career tree from a user's profile (degree, skills, interests, priorities) and lets users explore it interactively with a conversational AI assistant.

Full specification: `project.md`

## Intended Architecture

**Three-layer architecture:**

1. **Frontend** — React SPA with D3.js or React Flow for the interactive career tree visualisation. Key components: profile form, tree viewer, node detail panel, chat assistant.

2. **Backend** — Node.js/Express or Python/FastAPI. Manages prompt construction, Claude API calls, and JSON response parsing. Endpoints: profile submission, tree generation, node details, chat.

3. **AI Layer** — Claude API for three prompt types:
   - Career tree generation → returns structured JSON (`nodes[]` + `edges[]`)
   - Node explanation → returns structured role detail (description, responsibilities, skills, progression, employers)
   - Conversational assistant → maintains chat history with current node context

## Data Model

The career tree is a directed acyclic graph:

```typescript
type NodeType = 'root' | 'domain' | 'role' | 'specialisation';

interface Node {
  id: string;
  label: string;
  type: NodeType;
  description: string;
}

interface Edge {
  source: string; // parent node id
  target: string; // child node id
}

interface CareerTree {
  nodes: Node[];
  edges: Edge[];
}
```

## AI Prompt Constraints

- **Tree generation**: must return valid JSON with `nodes` and `edges`; at least 3 top-level domains; 2–4 roles per domain; tailored to user profile.
- **Node explanation**: structured response with clearly labelled sections; relate back to user's profile.
- **Chat**: conversational tone; grounded in user profile and current node context; avoid hallucinating salary figures.

## Key Requirements

- Career tree generation must complete within 10 seconds (NFR-4).
- Support local LLM models as an alternative to Claude API for demo/testing.
- MVP must include: profile form, AI-generated tree, interactive node expansion, node detail panel, basic chat assistant.
