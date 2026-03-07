/**
 * TypeScript interfaces mirroring backend Pydantic models (backend/models.py).
 * Keep these in sync — the backend models are the source of truth.
 */

// ── User Profile ──────────────────────────────────────────────────────────────

export interface UserProfile {
  degree: string;
  skills: string[];
  interests: string[];
  priorities: string[];
}

// ── Career Tree ───────────────────────────────────────────────────────────────

export type NodeType = "root" | "domain" | "role" | "specialisation";

export interface CareerNode {
  id: string;
  label: string;
  type: NodeType;
  description: string;
}

export interface CareerEdge {
  source: string;
  target: string;
}

export interface CareerTree {
  nodes: CareerNode[];
  edges: CareerEdge[];
}

// ── Node Details ──────────────────────────────────────────────────────────────

export interface NodeDetails {
  node_id: string;
  label: string;
  description: string;
  responsibilities: string[];
  key_skills: string[];
  career_progression: string[];
  example_employers: string[];
}

// ── Skill Gap ─────────────────────────────────────────────────────────────────

export interface SkillGap {
  node_id: string;
  matching_skills: string[];
  missing_skills: string[];
}

// ── Chat ──────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// ── API Request / Response Types ──────────────────────────────────────────────

export interface GenerateTreeRequest {
  profile: UserProfile;
}

export interface GenerateTreeResponse {
  tree: CareerTree;
}

export interface NodeDetailsRequest {
  node_id: string;
  profile: UserProfile;
}

export interface NodeDetailsResponse {
  details: NodeDetails;
}

export interface SkillGapRequest {
  node_id: string;
  profile: UserProfile;
}

export interface SkillGapResponse {
  gap: SkillGap;
}

export interface ChatRequest {
  message: string;
  profile: UserProfile;
  current_node_id: string | null;
  history: ChatMessage[];
}

export interface ChatResponse {
  reply: string;
}

// ── Node Expansion ─────────────────────────────────────────────────────────────

export interface ExpandNodeRequest {
  node_id: string;
  node_label: string;
  node_type: NodeType;
  profile: UserProfile;
  existing_child_ids?: string[];
}

export interface ExpandNodeResponse {
  nodes: CareerNode[];
  edges: CareerEdge[];
}
