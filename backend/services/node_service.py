"""
Node detail and skill gap service.
"""

from models import NodeDetails, SkillGap, UserProfile
from services.claude_client import send_message

NODE_DETAILS_SYSTEM = """\
You are a career guidance expert. Given a career role/path and a student profile, provide detailed information about that role.

Return ONLY valid JSON matching this exact schema:
{
  "node_id": "the_node_id",
  "label": "Display Name",
  "description": "Detailed 2-4 sentence description of the role",
  "responsibilities": ["3-6 bullet points of day-to-day tasks"],
  "key_skills": ["technical and soft skills required"],
  "career_progression": ["typical next roles or growth paths"],
  "example_employers": ["real companies that hire for this role"]
}

Tailor the information to the student's background where relevant.
Return ONLY the JSON object, no markdown fences, no extra text.
"""

SKILL_GAP_SYSTEM = """\
You are a career guidance expert. Given a career role and a student's current skills, analyse the skill gap.

Return ONLY valid JSON matching this exact schema:
{
  "node_id": "the_node_id",
  "matching_skills": ["skills the student already has that are relevant to this role"],
  "missing_skills": ["skills the student should develop for this role"]
}

Rules:
- matching_skills should only include skills from the student's profile that genuinely apply.
- missing_skills should list important skills for the role that the student does not have.
- Be specific — name concrete skills, not vague categories.
Return ONLY the JSON object, no markdown fences, no extra text.
"""


async def get_node_details(node_id: str, profile: UserProfile) -> NodeDetails:
    """Get detailed information about a career node."""
    user_prompt = (
        f"Role/Path ID: {node_id}\n"
        f"Student's Degree: {profile.degree}\n"
        f"Student's Skills: {', '.join(profile.skills)}\n"
        f"Student's Interests: {', '.join(profile.interests)}"
    )
    raw = await send_message(NODE_DETAILS_SYSTEM, user_prompt, json_mode=True)
    return NodeDetails.model_validate_json(raw)


async def get_skill_gap(node_id: str, profile: UserProfile) -> SkillGap:
    """Compare user skills against a role's requirements."""
    user_prompt = (
        f"Role/Path ID: {node_id}\n"
        f"Student's Current Skills: {', '.join(profile.skills)}"
    )
    raw = await send_message(SKILL_GAP_SYSTEM, user_prompt, json_mode=True)
    return SkillGap.model_validate_json(raw)
