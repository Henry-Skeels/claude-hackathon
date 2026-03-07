"""
Career Path Explorer — FastAPI backend.
Routes only — all logic lives in services/.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import (
    ChatRequest,
    ChatResponse,
    ExpandNodeRequest,
    ExpandNodeResponse,
    GenerateTreeRequest,
    GenerateTreeResponse,
    NodeDetailsRequest,
    NodeDetailsResponse,
    SkillGapRequest,
    SkillGapResponse,
)
from services import chat_service, expand_service, node_service, tree_service

app = FastAPI(title="Career Path Explorer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/generate-tree", response_model=GenerateTreeResponse)
async def generate_tree(req: GenerateTreeRequest):
    """Generate a career tree from a user profile using Claude."""
    try:
        tree = await tree_service.generate(req.profile)
        return GenerateTreeResponse(tree=tree)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/node-details", response_model=NodeDetailsResponse)
async def node_details(req: NodeDetailsRequest):
    """Get detailed information about a specific career node."""
    try:
        details = await node_service.get_node_details(req.node_id, req.profile)
        return NodeDetailsResponse(details=details)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/skill-gap", response_model=SkillGapResponse)
async def skill_gap(req: SkillGapRequest):
    """Compare user skills against a role's requirements."""
    try:
        gap = await node_service.get_skill_gap(req.node_id, req.profile)
        return SkillGapResponse(gap=gap)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Conversational career assistant powered by Claude."""
    try:
        reply = await chat_service.chat(
            req.message, req.profile, req.current_node_id, req.history
        )
        return ChatResponse(reply=reply)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/expand-node", response_model=ExpandNodeResponse)
async def expand_node(req: ExpandNodeRequest):
    """Generate deeper career branches and study opportunities from a node."""
    try:
        result = await expand_service.expand(
            req.node_id, req.node_label, req.node_type, req.profile, req.existing_child_ids
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
