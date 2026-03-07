# Career Path Explorer

## 1. Project Overview

Career Path Explorer is an AI-powered interactive tool that helps students discover and navigate potential career trajectories. Rather than producing a single recommendation, the system generates a **branching career tree** based on a user's skills, interests, and field of study.

Users explore the tree interactively — clicking nodes to expand branches, inspect role details, and ask follow-up questions through a conversational AI assistant. The core philosophy is **exploration over prescription**: the tool surfaces a landscape of possibilities and lets the user chart their own course.

---

## 2. Problem Statement

Students face several challenges when exploring career options:

- **Limited awareness of possible paths.** Most students know only a handful of roles related to their degree and miss entire career domains they could pursue.
- **Fragmented career information.** Relevant data is scattered across job boards, university pages, and anecdotal advice, making it hard to build a coherent picture.
- **Overly narrow or generic advice.** Traditional career tools tend to either funnel users toward a single "best fit" role or offer broad suggestions that lack actionable depth.
- **Lack of trajectory visualisation.** Existing tools rarely show how careers branch, specialise, and evolve over time.

A tree-based exploration system addresses these problems by presenting career options as an interconnected graph that users can navigate at their own pace. Branching structures naturally communicate that many valid paths exist, and interactive expansion lets users dive deeper only into the areas that interest them.

---

## 3. Target Users

### Primary
- **High school students** considering study paths and wanting to understand where different degrees can lead.


### Secondary

- **Career advisors** looking for a visual tool to support guidance sessions.
- **Educators** who want to help students connect coursework to real-world career outcomes.
- **University students** exploring career options — particularly those in their first or second year who have not yet committed to a specialisation.
---

## 4. Core Concept

Users create a profile that includes:

- Degree or field of study
- Skills (technical and soft)
- Interests and passions
- Personal projects
- Optional career priorities (e.g. creativity, salary, remote work, impact)

The AI uses this profile to generate a **structured career tree** with multiple branches. Each branch represents a career domain, and each node within a branch represents a specific role or specialisation.

### Example Structure

```
Mechanical Engineering
├── Robotics
│   ├── Autonomous Systems Engineer
│   └── AI Robotics Researcher
├── Energy Systems
│   ├── Renewable Energy Engineer
│   └── Energy Policy Analyst
└── Manufacturing
    ├── Process Engineer
    └── Quality Assurance Manager
```

Users click nodes to expand deeper specialisations and reveal detailed information about each role. Each node represents a **career path or role** that the user could pursue from their current starting point.

---

## 5. Key Features

### User Profile Input

A simple form where users enter their degree, skills, interests, and optional priorities. The profile drives all downstream AI generation and personalisation.

### AI Career Tree Generation

The system sends the user profile to Claude and receives a structured career graph in return. The graph contains domains, roles, and specialisations organised as a tree with multiple levels of depth.

### Interactive Tree Visualisation

The career tree is rendered as an interactive, zoomable graph. Users can:

- Click nodes to expand or collapse branches.
- Pan and zoom to navigate large trees.
- Hover over nodes for quick summaries.

### Node Information Panel

Clicking a node opens a detail panel that displays:

- **Description** — what the role involves.
- **Responsibilities** — day-to-day tasks.
- **Key skills** — technical and soft skills required.
- **Career progression** — typical next steps from this role.
- **Example employers** — companies and organisations that hire for this role.

### Conversational Career Assistant

An AI chat interface lets users ask free-form questions about the currently selected node or their career exploration in general. Example questions:

- "What qualifications do I need for this role?"
- "How does this compare to the other branch?"
- "What is the job market like for autonomous systems engineers?"

### Skill Gap Analysis

The system compares the skills listed in the user's profile against the requirements for a selected role. Missing or underdeveloped skills are highlighted, giving the user a clear picture of what they need to work on.

---

## 6. System Architecture

The application follows a three-layer architecture:

### Frontend

- Single-page application built with a modern JavaScript framework (React recommended).
- Tree visualisation library (e.g. D3.js or React Flow) for rendering the interactive career graph.
- Chat panel component for the conversational assistant.
- Responsive layout targeting desktop browsers for the demo.

### Backend

- Lightweight API server (Node.js/Express or Python/FastAPI).
- Endpoints for profile submission, tree generation, node detail requests, and chat messages.
- Manages prompt construction, API calls, and response parsing.

### AI Layer

- **Claude API** for all text generation and reasoning tasks.
- Prompts are constructed server-side using the user profile and current exploration context.
- Responses are parsed into structured JSON for the tree and into plain text for chat and node details.
- give the option to use local llm models for demonstration and testing purposes

### Data Flow

```
User Input (profile form)
        │
        ▼
   Backend API
        │
        ▼
  Prompt Construction
        │
        ▼
   Claude API Call
        │
        ▼
  Response Parsing (JSON)
        │
        ▼
  Frontend Rendering (tree + panels)
```

1. The user submits their profile via the frontend.
2. The backend constructs a prompt incorporating the profile data and sends it to Claude.
3. Claude returns a structured career tree as JSON.
4. The backend parses and validates the response, then sends it to the frontend.
5. The frontend renders the tree. Subsequent interactions (node clicks, chat messages) follow the same loop.

---

## 7. Data Model

The career tree is represented as a graph with **nodes** and **edges**.

### Node

| Field         | Type   | Description                                      |
| ------------- | ------ | ------------------------------------------------ |
| `id`          | string | Unique identifier for the node                   |
| `label`       | string | Display name                                     |
| `type`        | string | One of `root`, `domain`, `role`, `specialisation` |
| `description` | string | Short description of the career path or role      |

### Edge

| Field    | Type   | Description                        |
| -------- | ------ | ---------------------------------- |
| `source` | string | `id` of the parent node            |
| `target` | string | `id` of the child node             |

### Example JSON

```json
{
  "nodes": [
    {
      "id": "mechanical_engineering",
      "label": "Mechanical Engineering",
      "type": "root",
      "description": "Starting point based on user degree"
    },
    {
      "id": "robotics",
      "label": "Robotics",
      "type": "domain",
      "description": "Field focused on designing intelligent machines"
    },
    {
      "id": "autonomous_systems_engineer",
      "label": "Autonomous Systems Engineer",
      "type": "role",
      "description": "Engineer building self-operating robotic systems"
    }
  ],
  "edges": [
    {
      "source": "mechanical_engineering",
      "target": "robotics"
    },
    {
      "source": "robotics",
      "target": "autonomous_systems_engineer"
    }
  ]
}
```

Nodes and edges together form a directed acyclic graph that the frontend renders as an explorable tree.

---

## 8. AI Prompt Design

Claude is used for three distinct prompt types:

### 1. Career Tree Generation

Given a user profile, generate a multi-level career tree returned as structured JSON matching the data model above. The prompt instructs Claude to produce diverse branches covering different career domains relevant to the user's background.

**Key instructions in the prompt:**

- Output must be valid JSON with `nodes` and `edges` arrays.
- Include at least three top-level domains.
- Each domain should have two to four roles or specialisations.
- Tailor branches to the user's stated skills and interests.

### 2. Career Node Explanation

Given a node ID and the user's profile, generate a detailed description of that career path. The response should include the role description, responsibilities, key skills, career progression, and example employers.

**Key instructions in the prompt:**

- Return a structured object with clearly labelled sections.
- Keep descriptions concise but informative.
- Relate the role back to the user's profile where relevant.

### 3. Conversational Assistant Responses

Given the current conversation history, the selected node context, and the user's profile, generate a helpful conversational response. The assistant should answer career-related questions, compare paths, and provide actionable advice.

**Key instructions in the prompt:**

- Maintain conversational tone.
- Ground answers in the context of the user's profile and current node.
- Avoid hallucinating specific salary figures or statistics unless sourced.

---

## 9. User Flow

1. **Enter profile** — The user fills in their degree, skills, interests, and optional priorities.
2. **Generate tree** — The user submits the form. A loading state appears while Claude generates the career tree.
3. **View tree** — The career tree renders on screen with the root node (user's degree) and top-level domain branches.
4. **Explore branches** — The user clicks nodes to expand deeper levels and discover roles and specialisations.
5. **Inspect node details** — Clicking a node opens the information panel with a detailed description, skills, progression, and employers.
6. **Chat with assistant** — The user opens the chat panel and asks follow-up questions about the selected node or their career exploration.
7. **Review skill gaps** — The user views a comparison between their current skills and the requirements for a selected role.

---

## 10. Functional Requirements

| ID   | Requirement                                                                 |
| ---- | --------------------------------------------------------------------------- |
| FR-1 | Users can input a profile (degree, skills, interests, priorities).          |
| FR-2 | The system generates an AI-powered career tree from the user profile.       |
| FR-3 | Users can expand and collapse tree nodes interactively.                     |
| FR-4 | Clicking a node displays a detail panel with role information.              |
| FR-5 | An AI chat assistant answers questions about career paths and nodes.        |
| FR-6 | The system performs skill gap analysis comparing user skills to role needs.  |
| FR-7 | The career tree is returned as structured JSON and rendered as a graph.     |

---

## 11. Non-Functional Requirements

| ID    | Requirement                                                                          |
| ----- | ------------------------------------------------------------------------------------ |
| NFR-1 | **Responsiveness** — The UI must be usable on standard desktop screen sizes.         |
| NFR-2 | **Simple UI** — The interface should be clean and intuitive with minimal onboarding. |
| NFR-3 | **Reliable demo** — The system must work consistently for live demonstration.        |
| NFR-4 | **Low generation time** — Career tree generation should complete within 10 seconds.  |

---

## 12. Demonstration

The MVP for demonstration should include:

- **Profile input** — A working form that accepts degree, skills, and interests.
- **AI-generated career tree** — A tree generated by Claude from the submitted profile.
- **Interactive node expansion** — Clickable nodes that expand to reveal deeper branches.
- **Node explanation** — A detail panel populated by AI for each selected node.
- **Basic chat assistant** — A conversational interface for asking questions about career paths.

---

## 14. Future Extensions

- **Salary statistics** — Display salary ranges and compensation data for each role.
- **Course recommendations** — Suggest specific courses, certifications, or learning resources for each career path.
- **Recommended skills to learn** — Prioritised list of skills the user should develop based on their target roles and current gaps.
- **Save and compare** — Let users bookmark paths and compare multiple career trajectories side by side.
- **Collaborative exploration** — Allow career advisors to share annotated trees with students.
