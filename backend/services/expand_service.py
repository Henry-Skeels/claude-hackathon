"""
Node expansion service.
Given a parent node, generates deeper career branches and study opportunities.
"""

from models import CareerEdge, CareerNode, ExpandNodeResponse, UserProfile
from services.claude_client import send_message

SYSTEM_PROMPT = """\
You are a career guidance expert. Given a specific career node, generate deeper exploration branches.

Return ONLY valid JSON matching this exact schema:
{
  "nodes": [
    {"id": "snake_case_id", "label": "Display Name", "type": "role|specialisation", "description": "One sentence"}
  ],
  "edges": [
    {"source": "PARENT_NODE_ID", "target": "child_id"}
  ]
}

Rules:
- Generate 3-5 child nodes appropriate to the parent node type:
    * If parent type is "domain": generate specific "role" nodes.
    * If parent type is "role": generate "specialisation" nodes AND study/qualification paths
      (e.g. postgraduate degrees, professional certifications, bootcamps, apprenticeships).
    * If parent type is "specialisation": generate further "specialisation" nodes AND concrete
      study/certification paths relevant to this niche.
- Child node types must be "role" or "specialisation" only. Never use "root" or "domain".
- ALL child node IDs MUST start with the parent node ID followed by two underscores, e.g.
  if parent ID is "robotics_engineer" then children are "robotics_engineer__ros_developer",
  "robotics_engineer__msc_robotics", etc.
- ALL edges must have source equal to the exact parent node ID provided.
- Node IDs must be unique snake_case strings.
- Descriptions should be one clear sentence.
- Tailor branches to the user's skills and interests.
- Include both career advancement paths AND learning/qualification paths where appropriate.
- Return ONLY the JSON object, no markdown fences, no extra text.
"""


def _build_user_prompt(
    node_id: str, node_label: str, node_type: str, profile: UserProfile,
    existing_child_ids: list[str] = [],
) -> str:
    parts = [
        f"Parent node ID: {node_id}",
        f"Parent node label: {node_label}",
        f"Parent node type: {node_type}",
        "",
        "User profile:",
        f"Degree/Field: {profile.degree}",
    ]
    if profile.skills:
        parts.append(f"Skills: {', '.join(profile.skills)}")
    if profile.interests:
        parts.append(f"Interests: {', '.join(profile.interests)}")
    if profile.priorities:
        parts.append(f"Priorities: {', '.join(profile.priorities)}")
    parts.append("")
    if existing_child_ids:
        parts.append(f"Already generated child IDs (DO NOT repeat): {', '.join(existing_child_ids)}")
        parts.append(
            f"Generate EXACTLY 3 ADDITIONAL child nodes branching from '{node_label}' (ID: {node_id}), "
            f"distinct from the ones listed above. All child IDs must start with '{node_id}__'."
        )
    else:
        parts.append(
            f"Generate EXACTLY 4 child nodes branching from '{node_label}' (ID: {node_id}). "
            f"All child IDs must start with '{node_id}__'."
        )
    return "\n".join(parts)


async def expand(
    node_id: str, node_label: str, node_type: str, profile: UserProfile,
    existing_child_ids: list[str] = [],
) -> ExpandNodeResponse:
    """Generate deeper branches from a given parent node."""
    user_prompt = _build_user_prompt(node_id, node_label, node_type, profile, existing_child_ids)
    raw = await send_message(SYSTEM_PROMPT, user_prompt, json_mode=True)

    import json

    data = json.loads(raw)
    nodes = [CareerNode.model_validate(n) for n in data.get("nodes", [])]
    edges = [CareerEdge.model_validate(e) for e in data.get("edges", [])]

    return ExpandNodeResponse(nodes=nodes, edges=edges)
