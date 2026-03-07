"""
Career tree generation service.
Builds prompt from UserProfile, calls Claude, returns CareerTree.
"""

from models import CareerTree, UserProfile
from services.claude_client import send_message

SYSTEM_PROMPT = """\
You are a career guidance expert. Given a student profile, generate a career exploration tree.

Return ONLY valid JSON matching this exact schema:
{
  "nodes": [
    {"id": "snake_case_id", "label": "Display Name", "type": "root|domain|role|specialisation", "description": "One sentence"}
  ],
  "edges": [
    {"source": "parent_id", "target": "child_id"}
  ]
}

Rules:
- Exactly ONE node with type "root" derived from the user's degree/field.
- 4-6 nodes with type "domain" branching from root.
- Do NOT generate deeper levels (no "role" or "specialisation" nodes). Only root + domains.
- The user will expand domains interactively to discover roles and specialisations.
- All node IDs must be unique snake_case strings.
- Every non-root node must have exactly one incoming edge.
- Descriptions should be one clear sentence.
- Tailor domains to the user's skills and interests — prioritise relevant paths.
- Include some unexpected/non-obvious career domains to encourage exploration.
- Return ONLY the JSON object, no markdown fences, no extra text.
"""


def _build_user_prompt(profile: UserProfile) -> str:
    parts = [f"Degree/Field: {profile.degree}"]
    if profile.skills:
        parts.append(f"Skills: {', '.join(profile.skills)}")
    if profile.interests:
        parts.append(f"Interests: {', '.join(profile.interests)}")
    if profile.priorities:
        parts.append(f"Priorities: {', '.join(profile.priorities)}")
    return "\n".join(parts)


async def generate(profile: UserProfile) -> CareerTree:
    """Generate a career tree from a user profile."""
    user_prompt = _build_user_prompt(profile)
    raw = await send_message(SYSTEM_PROMPT, user_prompt, json_mode=True)
    return CareerTree.model_validate_json(raw)
