# Architecture & API Contract

This document defines the boundaries between frontend and backend so multiple agents can work in parallel.

## Project Layout

```
├── backend/
│   ├── main.py          # FastAPI app with route stubs
│   ├── models.py         # Pydantic models (source of truth)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── types.ts      # TypeScript interfaces (mirrors models.py)
│       ├── api.ts        # API client (one function per endpoint)
│       ├── App.tsx        # Root component wiring everything together
│       └── components/
│           ├── ProfileForm.tsx
│           ├── CareerTreeView.tsx
│           ├── NodePanel.tsx
│           └── ChatPanel.tsx
├── project.md            # Full project specification
└── ARCHITECTURE.md       # This file
```

## API Endpoints

All endpoints accept and return JSON. The backend runs on `http://localhost:8000`.

| Method | Path                 | Request Body            | Response Body            | Owner       |
| ------ | -------------------- | ----------------------- | ------------------------ | ----------- |
| GET    | `/health`            | —                       | `{ status: "ok" }`      | Backend     |
| POST   | `/api/generate-tree` | `GenerateTreeRequest`   | `GenerateTreeResponse`   | Backend AI  |
| POST   | `/api/node-details`  | `NodeDetailsRequest`    | `NodeDetailsResponse`    | Backend AI  |
| POST   | `/api/skill-gap`     | `SkillGapRequest`       | `SkillGapResponse`       | Backend AI  |
| POST   | `/api/chat`          | `ChatRequest`           | `ChatResponse`           | Backend AI  |

## Data Models (source of truth: `backend/models.py`)

### UserProfile
```
degree: str
skills: list[str]
interests: list[str]
priorities: list[str] (optional, default [])
```

### CareerNode
```
id: str
label: str
type: "root" | "domain" | "role" | "specialisation"
description: str
```

### CareerEdge
```
source: str (node id)
target: str (node id)
```

### CareerTree
```
nodes: list[CareerNode]
edges: list[CareerEdge]
```

### NodeDetails
```
node_id: str
label: str
description: str
responsibilities: list[str]
key_skills: list[str]
career_progression: list[str]
example_employers: list[str]
```

### SkillGap
```
node_id: str
matching_skills: list[str]
missing_skills: list[str]
```

### ChatMessage
```
role: "user" | "assistant"
content: str
```

## Parallel Work Boundaries

Each of these can be developed independently by a separate agent:

### Agent A: Backend AI Integration
- **Files:** `backend/main.py`, new file `backend/claude_service.py`
- **Task:** Implement the Claude API calls behind each endpoint. Parse Claude responses into the Pydantic models.
- **Contract:** Must return responses matching the existing Pydantic models exactly.

### Agent B: Tree Visualization
- **Files:** `frontend/src/components/CareerTreeView.tsx`
- **Task:** Implement proper tree layout (dagre/elk), styling per node type, expand/collapse behaviour.
- **Contract:** Receives `CareerTree` via props, calls `onNodeClick(nodeId)` on click.

### Agent C: Chat Assistant UI
- **Files:** `frontend/src/components/ChatPanel.tsx`
- **Task:** Polish chat UI, handle streaming (if added), improve message rendering.
- **Contract:** Uses `sendChatMessage` from `api.ts`. Receives `profile` and `currentNodeId` as props.

### Agent D: Profile Form + Skill Gap
- **Files:** `frontend/src/components/ProfileForm.tsx`, new component `SkillGapPanel.tsx`
- **Task:** Improve form UX (tag inputs, validation), build skill gap display component.
- **Contract:** `ProfileForm` calls `onSubmit(UserProfile)`. Skill gap component calls `getSkillGap` from `api.ts`.

## Running Locally

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # add your API key
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
