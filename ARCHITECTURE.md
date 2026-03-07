# Architecture Reference

> **This is the authoritative development reference.** All agents must read this before writing code.
> Do not modify data models, API contracts, or component prop interfaces without updating this document first.

---

## 1. Project Layout

```
career-path-explorer/
├── backend/                        # Python / FastAPI
│   ├── main.py                     # FastAPI app — route definitions only
│   ├── models.py                   # Pydantic models (SOURCE OF TRUTH for all data shapes)
│   ├── services/                   # Business logic — one module per domain
│   │   ├── __init__.py
│   │   ├── claude_client.py        # Thin wrapper around the Anthropic SDK
│   │   ├── tree_service.py         # Career tree generation logic + prompt
│   │   ├── node_service.py         # Node detail + skill gap logic + prompts
│   │   └── chat_service.py         # Chat assistant logic + prompt
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                       # React / Vite / TypeScript
│   └── src/
│       ├── types.ts                # TypeScript interfaces (mirrors models.py exactly)
│       ├── api.ts                  # API client — one function per backend endpoint
│       ├── App.tsx                 # Root component — owns top-level state, wires components
│       └── components/
│           ├── ProfileForm.tsx     # User profile input form
│           ├── CareerTreeView.tsx  # Interactive tree visualisation (React Flow)
│           ├── NodePanel.tsx       # Selected node detail display
│           ├── ChatPanel.tsx       # Conversational AI chat interface
│           └── SkillGapPanel.tsx   # Skill gap analysis display
│
├── project.md                      # Product specification
└── ARCHITECTURE.md                 # This file
```

### Rules

- **backend/models.py** is the single source of truth for every data shape. `frontend/src/types.ts` must mirror it exactly.
- **frontend/src/api.ts** is the single place that talks to the backend. Components never call `fetch` directly.
- **App.tsx** owns all top-level state (`profile`, `tree`, `selectedNodeId`, `nodeDetails`). Components receive data and callbacks via props.
- **backend/main.py** contains only route definitions. All logic lives in `backend/services/`.

---

## 2. Data Models

Source of truth: `backend/models.py`. Every field listed below is **frozen** — do not add, remove, or rename fields without coordinating across all agents.

### UserProfile

| Field        | Type         | Required | Default | Notes                                           |
| ------------ | ------------ | -------- | ------- | ----------------------------------------------- |
| `degree`     | `str`        | yes      | —       | User's degree or field of study                 |
| `skills`     | `list[str]`  | yes      | —       | Technical and soft skills                       |
| `interests`  | `list[str]`  | yes      | —       | Topics and areas of interest                    |
| `priorities` | `list[str]`  | no       | `[]`    | e.g. "creativity", "salary", "remote work"      |

### CareerNode

| Field         | Type   | Notes                                                      |
| ------------- | ------ | ---------------------------------------------------------- |
| `id`          | `str`  | Unique, snake_case (e.g. `"autonomous_systems_engineer"`)  |
| `label`       | `str`  | Human-readable display name                                |
| `type`        | `str`  | One of: `"root"`, `"domain"`, `"role"`, `"specialisation"` |
| `description` | `str`  | One-sentence summary of the path/role                      |

### CareerEdge

| Field    | Type  | Notes                  |
| -------- | ----- | ---------------------- |
| `source` | `str` | Parent node `id`       |
| `target` | `str` | Child node `id`        |

### CareerTree

| Field   | Type               | Notes                              |
| ------- | ------------------ | ---------------------------------- |
| `nodes` | `list[CareerNode]` | All nodes in the tree              |
| `edges` | `list[CareerEdge]` | Directed parent → child relations  |

### NodeDetails

| Field                | Type         | Notes                                        |
| -------------------- | ------------ | -------------------------------------------- |
| `node_id`            | `str`        | Matches a `CareerNode.id`                    |
| `label`              | `str`        | Display name                                 |
| `description`        | `str`        | Detailed role description (2-4 sentences)    |
| `responsibilities`   | `list[str]`  | 3-6 bullet points                            |
| `key_skills`         | `list[str]`  | Skills required for the role                 |
| `career_progression` | `list[str]`  | Typical next roles / growth paths            |
| `example_employers`  | `list[str]`  | Real companies that hire for this role        |

### SkillGap

| Field             | Type         | Notes                                     |
| ----------------- | ------------ | ----------------------------------------- |
| `node_id`         | `str`        | The role being compared against           |
| `matching_skills` | `list[str]`  | User skills that match role requirements  |
| `missing_skills`  | `list[str]`  | Skills the user should develop            |

### ChatMessage

| Field     | Type  | Notes                           |
| --------- | ----- | ------------------------------- |
| `role`    | `str` | `"user"` or `"assistant"`       |
| `content` | `str` | Message text                    |

---

## 3. API Contract

Base URL: `http://localhost:8000`

All endpoints accept and return `application/json`. Errors return `{ "detail": "..." }` with an appropriate HTTP status code.

### `GET /health`

Returns `{ "status": "ok" }`. No auth required. Use for connectivity checks.

### `POST /api/generate-tree`

Generates a full career tree from a user profile.

**Request body:**
```json
{
  "profile": {
    "degree": "Mechanical Engineering",
    "skills": ["Python", "CAD", "Data Analysis"],
    "interests": ["Robotics", "Sustainability"],
    "priorities": ["creativity"]
  }
}
```

**Response body:**
```json
{
  "tree": {
    "nodes": [
      { "id": "mechanical_engineering", "label": "Mechanical Engineering", "type": "root", "description": "..." },
      { "id": "robotics", "label": "Robotics", "type": "domain", "description": "..." },
      { "id": "autonomous_systems_engineer", "label": "Autonomous Systems Engineer", "type": "role", "description": "..." }
    ],
    "edges": [
      { "source": "mechanical_engineering", "target": "robotics" },
      { "source": "robotics", "target": "autonomous_systems_engineer" }
    ]
  }
}
```

**Tree structure rules:**
- Exactly one node with `type: "root"` (derived from user's degree).
- At least 3 `"domain"` nodes branching from root.
- Each domain has 2-4 `"role"` or `"specialisation"` children.
- All node `id` values are unique snake_case strings.
- Every non-root node must have exactly one incoming edge.

### `POST /api/node-details`

**Request body:**
```json
{
  "node_id": "autonomous_systems_engineer",
  "profile": { "degree": "...", "skills": [...], "interests": [...], "priorities": [...] }
}
```

**Response body:**
```json
{
  "details": {
    "node_id": "autonomous_systems_engineer",
    "label": "Autonomous Systems Engineer",
    "description": "...",
    "responsibilities": ["..."],
    "key_skills": ["..."],
    "career_progression": ["..."],
    "example_employers": ["..."]
  }
}
```

### `POST /api/skill-gap`

**Request body:**
```json
{
  "node_id": "autonomous_systems_engineer",
  "profile": { "degree": "...", "skills": [...], "interests": [...], "priorities": [...] }
}
```

**Response body:**
```json
{
  "gap": {
    "node_id": "autonomous_systems_engineer",
    "matching_skills": ["Python"],
    "missing_skills": ["ROS", "Control Systems"]
  }
}
```

### `POST /api/chat`

**Request body:**
```json
{
  "message": "What qualifications do I need for this role?",
  "profile": { "degree": "...", "skills": [...], "interests": [...], "priorities": [...] },
  "current_node_id": "autonomous_systems_engineer",
  "history": [
    { "role": "user", "content": "Tell me about this role" },
    { "role": "assistant", "content": "..." }
  ]
}
```

**Response body:**
```json
{
  "reply": "To become an Autonomous Systems Engineer, you would typically need..."
}
```

---

## 4. Frontend Component Contracts

Every component has a fixed prop interface. Agents working on a component must preserve these interfaces — internal implementation can change freely.

### `App.tsx` — Root Component

**Owns state:**
| State            | Type                   | Description                          |
| ---------------- | ---------------------- | ------------------------------------ |
| `profile`        | `UserProfile \| null`  | Set after form submission            |
| `tree`           | `CareerTree \| null`   | Set after tree generation            |
| `selectedNodeId` | `string \| null`       | Currently clicked node               |
| `nodeDetails`    | `NodeDetails \| null`  | Details for the selected node        |
| `treeLoading`    | `boolean`              | True while generating tree           |
| `detailsLoading` | `boolean`              | True while loading node details      |

**Wiring:** App renders components and passes state + callbacks. Components never call API functions that mutate App-level state directly (except `ChatPanel` which manages its own chat history).

### `ProfileForm`

```typescript
interface Props {
  onSubmit: (profile: UserProfile) => void;
  loading?: boolean;
}
```

- Renders the profile input form.
- Calls `onSubmit` with a complete `UserProfile` on form submission.
- Disables the submit button when `loading` is true.
- Internal form state is fully self-contained.

### `CareerTreeView`

```typescript
interface Props {
  tree: CareerTree;
  onNodeClick: (nodeId: string) => void;
}
```

- Renders the career tree using React Flow (`@xyflow/react`).
- Converts `CareerTree` nodes/edges into React Flow format internally.
- Calls `onNodeClick(nodeId)` when a user clicks any node.
- Must handle layout (node positioning) internally — the `CareerTree` data does not include positions.

### `NodePanel`

```typescript
interface Props {
  details: NodeDetails | null;
  loading?: boolean;
}
```

- Shows "Click a node to see details." when `details` is null and not loading.
- Shows a loading indicator when `loading` is true.
- Renders all `NodeDetails` fields when data is present.

### `ChatPanel`

```typescript
interface Props {
  profile: UserProfile;
  currentNodeId: string | null;
}
```

- Manages its own `history: ChatMessage[]` state internally.
- Calls `sendChatMessage` from `api.ts` directly (this is the one exception to "components don't call API").
- Sends `profile` and `currentNodeId` as context with every message.

### `SkillGapPanel` *(to be created)*

```typescript
interface Props {
  gap: SkillGap | null;
  loading?: boolean;
}
```

- Shows matching vs missing skills for the selected node.
- Passed data from App.tsx (App calls `getSkillGap` when a node is selected).

---

## 5. Backend Module Structure

### `backend/main.py` — Routes Only

Routes import services and call them. No business logic in route handlers.

```python
# Pattern for each endpoint:
@app.post("/api/generate-tree", response_model=GenerateTreeResponse)
async def generate_tree(req: GenerateTreeRequest):
    tree = await tree_service.generate(req.profile)
    return GenerateTreeResponse(tree=tree)
```

### `backend/services/claude_client.py` — Shared Claude API Wrapper

Single place that initialises the Anthropic client and sends messages. All other services import from here.

```python
# Responsibilities:
# - Load API key from environment
# - Initialise anthropic.AsyncAnthropic client
# - Provide a `send_message(system_prompt, user_prompt, json_mode=False)` function
# - Handle API errors and return clean exceptions
```

### `backend/services/tree_service.py`

```python
# Responsibilities:
# - Build the system + user prompt for career tree generation
# - Call claude_client.send_message with json_mode=True
# - Parse the JSON response into a CareerTree model
# - Validate tree structure (one root, unique IDs, all edges reference valid nodes)
```

### `backend/services/node_service.py`

```python
# Responsibilities:
# - get_node_details(node_id, profile) → NodeDetails
#   Build prompt, call Claude, parse into NodeDetails
# - get_skill_gap(node_id, profile) → SkillGap
#   Build prompt, call Claude, parse into SkillGap
```

### `backend/services/chat_service.py`

```python
# Responsibilities:
# - chat(message, profile, current_node_id, history) → str
# - Build system prompt with profile + node context
# - Send conversation history as messages
# - Return assistant reply text
```

---

## 6. State Flow

```
┌─────────────┐    UserProfile     ┌──────────────────┐
│ ProfileForm │ ──────────────────→│     App.tsx       │
└─────────────┘   onSubmit()       │                  │
                                   │  profile ────────────→ POST /api/generate-tree
                                   │                  │
                                   │  tree ←──────────────── GenerateTreeResponse
                                   │       │          │
                      ┌────────────┘       │          └──────────────────┐
                      ▼                    ▼                             ▼
              ┌───────────────┐    ┌──────────────┐              ┌────────────┐
              │CareerTreeView │    │  NodePanel   │              │ ChatPanel  │
              │               │    │              │              │            │
              │ onNodeClick() │    │ details prop │              │ Calls API  │
              │      │        │    └──────────────┘              │ directly   │
              └──────┼────────┘           ▲                      └────────────┘
                     │                    │
                     │  nodeId            │ NodeDetails
                     └──────→ App ───→ POST /api/node-details
                               │
                               └───→ POST /api/skill-gap ──→ SkillGapPanel
```

**Key rules:**
1. `App.tsx` is the only component that calls `generateTree` and `getNodeDetails` from `api.ts`.
2. `ChatPanel` calls `sendChatMessage` directly because it owns its own conversation state.
3. `SkillGapPanel` is passive — it receives `SkillGap | null` from App.
4. No component stores `CareerTree` or `UserProfile` — those live in App state.

---

## 7. Agent Work Boundaries

Each agent owns specific files. **Do not modify files outside your boundary** without coordinating.

### Agent A: Backend AI Integration

**Owns:** `backend/services/*`, modifications to `backend/main.py` (route bodies only)

**Task:** Implement all four service modules and wire them into `main.py` route handlers.

**Must not change:** `backend/models.py`, API paths, request/response schemas.

**Acceptance criteria:**
- `POST /api/generate-tree` returns a valid `CareerTree` from Claude
- `POST /api/node-details` returns populated `NodeDetails`
- `POST /api/skill-gap` returns `SkillGap` with meaningful comparisons
- `POST /api/chat` returns contextual conversational responses
- All responses validate against the Pydantic models

### Agent B: Tree Visualisation

**Owns:** `frontend/src/components/CareerTreeView.tsx`

**Task:** Implement proper hierarchical tree layout, node styling by type, and smooth interaction.

**Must not change:** Prop interface (`{ tree: CareerTree; onNodeClick: (nodeId: string) => void }`), `types.ts`, `api.ts`.

**Acceptance criteria:**
- Tree renders as a top-down or left-right hierarchy (not random positions)
- Nodes are visually differentiated by `type` (root / domain / role / specialisation)
- Clicking a node calls `onNodeClick` with the correct `nodeId`
- Tree fits the viewport and supports pan/zoom

### Agent C: Chat Assistant UI

**Owns:** `frontend/src/components/ChatPanel.tsx`

**Task:** Polish the chat UI — message bubbles, auto-scroll, loading states, empty state.

**Must not change:** Prop interface (`{ profile: UserProfile; currentNodeId: string | null }`), `types.ts`, `api.ts`.

**Acceptance criteria:**
- Messages display in a scrollable list with visual distinction between user/assistant
- Input field clears after send, disables during loading
- Auto-scrolls to latest message
- Shows a helpful empty state when no messages exist

### Agent D: Profile Form + Skill Gap

**Owns:** `frontend/src/components/ProfileForm.tsx`, `frontend/src/components/SkillGapPanel.tsx` (new file)

**Task:** Improve form UX and create the skill gap display component.

**Must not change:** `ProfileForm` prop interface (`{ onSubmit: (profile: UserProfile) => void; loading?: boolean }`), `SkillGapPanel` must use prop interface `{ gap: SkillGap | null; loading?: boolean }`.

**Acceptance criteria:**
- Profile form has clear labels, validation feedback, and polished layout
- `SkillGapPanel` renders matching and missing skills clearly
- Both components work with the existing App.tsx wiring

### Integration (App.tsx)

**Owner:** Coordinate after all agents complete. Only changes needed:
- Import and render `SkillGapPanel`
- Add `skillGap` state and call `getSkillGap` alongside `getNodeDetails` on node click

---

## 8. Conventions

### Backend

- Python 3.11+
- Use `async` for all route handlers and service functions
- All Claude interactions go through `claude_client.py` — never import `anthropic` elsewhere
- Return Pydantic model instances from services, not raw dicts
- Environment variables: `ANTHROPIC_API_KEY` (required), loaded via `python-dotenv`

### Frontend

- TypeScript strict mode
- Functional components with hooks only
- No global state libraries — React `useState` in App.tsx is sufficient for MVP
- All API calls go through `api.ts` functions
- CSS: use `App.css` for layout, component-level class names (e.g. `.node-panel`, `.chat-panel`)

### Naming

- Python: `snake_case` for everything
- TypeScript: `camelCase` for variables/functions, `PascalCase` for components/interfaces
- Node IDs: `snake_case` strings (e.g. `"autonomous_systems_engineer"`)
- API paths: `kebab-case` (e.g. `/api/generate-tree`)

### Error Handling

- Backend: Let FastAPI handle validation errors (422). For Claude API failures, raise `HTTPException(500, detail="...")`.
- Frontend: `api.ts` throws on non-2xx. Components catch errors and show user-friendly messages. Never silently swallow errors.

---

## 9. Running Locally

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # add your ANTHROPIC_API_KEY
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev   # starts on http://localhost:5173
```

### Verify Integration

1. Backend health: `curl http://localhost:8000/health`
2. Frontend loads at `http://localhost:5173`
3. Submit a profile — tree should render
4. Click a node — details panel should populate
5. Type in chat — assistant should respond

---

## 10. Files That Must Not Change Without Coordination

| File                          | Reason                                          |
| ----------------------------- | ----------------------------------------------- |
| `backend/models.py`          | Source of truth — all agents depend on these     |
| `frontend/src/types.ts`      | Must mirror `models.py` exactly                 |
| `frontend/src/api.ts`        | All components depend on these function signatures |
| `frontend/src/App.tsx`       | Orchestrates all components — integration point |
| `ARCHITECTURE.md`            | This contract document                          |
