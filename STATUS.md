# Project Status & Review

## What Exists

The Career Path Explorer has **two parallel implementations**:

### 1. Standalone Demo (`demo.html`)
A single-file, zero-dependency demo (1400 lines) using D3.js for tree rendering. Talks directly to Ollama or Claude API from the browser. Includes CV upload, GitHub URL input, chip-based skill/interest selection, preset profiles, chat assistant, and node detail panels. Fully self-contained — open in a browser and go.

### 2. Full-Stack App (`frontend/` + `backend/`)
A React + FastAPI application with proper separation of concerns.

**Backend (Python/FastAPI)** — 6 endpoints, all implemented:
- `GET /health` — connectivity check
- `POST /api/generate-tree` — career tree from profile via Claude
- `POST /api/node-details` — detailed role info for a selected node
- `POST /api/skill-gap` — matching vs missing skills for a role
- `POST /api/chat` — conversational career assistant
- `POST /api/expand-node` — generate deeper branches from any node

**Frontend (React/TypeScript/Vite)** — 5 components, all implemented:
- `ProfileForm` — degree, skills, interests, priorities input
- `CareerTreeView` — React Flow + Dagre for interactive tree layout
- `NodePanel` — displays role details when a node is clicked
- `SkillGapPanel` — shows matching/missing skills with visual indicators
- `ChatPanel` — conversational AI with message history

---

## What's Working End-to-End

| Feature | Backend | Frontend | Wired Up |
|---------|---------|----------|----------|
| Profile submission | Y | Y | Y |
| Tree generation | Y | Y | Y |
| Node click → details | Y | Y | Y |
| Node click → skill gap | Y | Y | Y |
| Chat assistant | Y | Y | Y |
| Node expansion (explore further) | Y | Y | **Partially** |

---

## What's Incomplete

### Node Expansion — UI not wired
The backend endpoint, API client function, and App.tsx handler (`handleExpandNode`) are all implemented. However:
- **`NodePanel` has no "Explore Further" button** — it still only accepts `{ details, loading }` props
- **`App.tsx` doesn't pass expansion props to `NodePanel`** — `onExpand`, `expanding`, `expanded` are not wired
- The state (`expandingNodeId`, `expandedNodeIds`) exists in App but is unused in the JSX

This is ~20 minutes of work to finish.

### CLAUDE.md is outdated
Still says "specification phase" and "no implementation exists." Should be updated to reflect the current state.

### README.md is empty
Just `# claude-hackathon`. Could use basic setup instructions.

### No error display in UI
All API errors go to `console.error`. The user sees nothing if tree generation, node details, or expansion fails. The demo.html handles this better with visible error messages.

### No "back to profile" button
Once the tree renders, there's no way to go back and edit the profile or regenerate.

---

## Suggestions for Continuing Work

### High Priority (complete the in-progress feature)

1. **Finish the "Explore Further" button** — Add `onExpand`, `expanding`, `expanded` props to `NodePanel` and wire them in `App.tsx`. This is the last step of the expansion feature that's already 90% done.

### Medium Priority (polish for demo)

2. **User-facing error messages** — Show errors inline instead of only in console. A toast or inline error banner when API calls fail.

3. **"Back to Profile" / Regenerate button** — Let users return to the profile form or regenerate with different inputs.

4. **Update CLAUDE.md and README** — Reflect the actual project state and add setup/run instructions.

### Lower Priority (feature additions from spec)

5. **Node expansion in demo.html** — The standalone demo doesn't have an "expand further" feature. Adding it would mirror the React app's capability for the simpler demo environment.

6. **CV and URL fields in React ProfileForm** — demo.html supports CV upload and GitHub URLs, but the React ProfileForm only has text inputs for degree, skills, interests, priorities. Adding these would bring parity.

7. **Visual indicators on expandable/expanded nodes** — Mark nodes in the tree that can be expanded (e.g., a small "+" icon) or have been expanded (different border/color).

8. **Course/study recommendations panel** — The expansion feature generates study paths as nodes, but a dedicated panel summarising recommended qualifications for a selected role would be more useful than navigating the tree.

### Future (from project.md spec)

9. **Salary statistics** — Display salary ranges per role (requires reliable data source).
10. **Save and compare** — Bookmark paths and compare trajectories side by side.
11. **Collaborative exploration** — Share annotated trees between advisors and students.
