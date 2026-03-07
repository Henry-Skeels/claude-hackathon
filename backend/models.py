"""
Pydantic models — the single source of truth for all data structures.
Frontend TypeScript interfaces must mirror these exactly.
"""

from __future__ import annotations

from pydantic import BaseModel


# ── User Profile ──────────────────────────────────────────────────────────────


class UserProfile(BaseModel):
    degree: str
    skills: list[str]
    interests: list[str]
    priorities: list[str] = []  # e.g. ["creativity", "salary", "remote work"]


# ── Career Tree ───────────────────────────────────────────────────────────────


class CareerNode(BaseModel):
    id: str
    label: str
    type: str  # "root" | "domain" | "role" | "specialisation"
    description: str


class CareerEdge(BaseModel):
    source: str
    target: str


class CareerTree(BaseModel):
    nodes: list[CareerNode]
    edges: list[CareerEdge]


# ── Node Details (returned when a user clicks a node) ─────────────────────────


class NodeDetails(BaseModel):
    node_id: str
    label: str
    description: str
    responsibilities: list[str]
    key_skills: list[str]
    career_progression: list[str]
    example_employers: list[str]


# ── Skill Gap Analysis ────────────────────────────────────────────────────────


class SkillGap(BaseModel):
    node_id: str
    matching_skills: list[str]
    missing_skills: list[str]


# ── Chat ──────────────────────────────────────────────────────────────────────


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


# ── API Request / Response Schemas ────────────────────────────────────────────


class GenerateTreeRequest(BaseModel):
    profile: UserProfile


class GenerateTreeResponse(BaseModel):
    tree: CareerTree


class NodeDetailsRequest(BaseModel):
    node_id: str
    profile: UserProfile


class NodeDetailsResponse(BaseModel):
    details: NodeDetails


class SkillGapRequest(BaseModel):
    node_id: str
    profile: UserProfile


class SkillGapResponse(BaseModel):
    gap: SkillGap


class ChatRequest(BaseModel):
    message: str
    profile: UserProfile
    current_node_id: str | None = None
    history: list[ChatMessage] = []


class ChatResponse(BaseModel):
    reply: str


# ── Node Expansion ────────────────────────────────────────────────────────────


class ExpandNodeRequest(BaseModel):
    node_id: str
    node_label: str
    node_type: str  # "domain" | "role" | "specialisation"
    profile: UserProfile
    existing_child_ids: list[str] = []


class ExpandNodeResponse(BaseModel):
    nodes: list[CareerNode]
    edges: list[CareerEdge]
