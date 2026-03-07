"""
Career Path Explorer — FastAPI backend.

All endpoints are stubbed with correct request/response schemas.
Each endpoint will be implemented by connecting to the Claude API.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from models import (
    ChatRequest,
    ChatResponse,
    GenerateTreeRequest,
    GenerateTreeResponse,
    NodeDetailsRequest,
    NodeDetailsResponse,
    SkillGapRequest,
    SkillGapResponse,
)

app = FastAPI(title="Career Path Explorer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health ────────────────────────────────────────────────────────────────────


@app.get("/health")
async def health():
    return {"status": "ok"}


# ── Career Tree Generation ───────────────────────────────────────────────────


@app.post("/api/generate-tree", response_model=GenerateTreeResponse)
async def generate_tree(req: GenerateTreeRequest):
    """Generate a career tree from a user profile using Claude."""
    # TODO: implement Claude API call with career tree generation prompt
    raise NotImplementedError("generate_tree not yet implemented")


# ── Node Details ──────────────────────────────────────────────────────────────


@app.post("/api/node-details", response_model=NodeDetailsResponse)
async def node_details(req: NodeDetailsRequest):
    """Get detailed information about a specific career node."""
    # TODO: implement Claude API call with node explanation prompt
    raise NotImplementedError("node_details not yet implemented")


# ── Skill Gap Analysis ───────────────────────────────────────────────────────


@app.post("/api/skill-gap", response_model=SkillGapResponse)
async def skill_gap(req: SkillGapRequest):
    """Compare user skills against a role's requirements."""
    # TODO: implement Claude API call for skill gap analysis
    raise NotImplementedError("skill_gap not yet implemented")


# ── Chat Assistant ────────────────────────────────────────────────────────────


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Conversational career assistant powered by Claude."""
    # TODO: implement Claude API call with conversational prompt
    raise NotImplementedError("chat not yet implemented")
