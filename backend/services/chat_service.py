"""
Chat assistant service.
Manages conversational context and calls Claude for replies.
"""

from models import ChatMessage, UserProfile
from services.claude_client import send_message


def _build_system_prompt(profile: UserProfile, current_node_id: str | None) -> str:
    parts = [
        "You are a friendly and knowledgeable career guidance assistant helping a student explore career paths.",
        "",
        f"Student's Degree: {profile.degree}",
        f"Student's Skills: {', '.join(profile.skills)}",
        f"Student's Interests: {', '.join(profile.interests)}",
    ]
    if profile.priorities:
        parts.append(f"Student's Priorities: {', '.join(profile.priorities)}")
    if current_node_id:
        parts.append(f"\nThe student is currently looking at: {current_node_id.replace('_', ' ').title()}")
    parts.extend([
        "",
        "Guidelines:",
        "- Give concise, actionable advice.",
        "- Relate answers to the student's specific background.",
        "- If asked about a role, explain what it involves and how the student could get there.",
        "- Be encouraging but honest about requirements.",
        "- Do not invent specific salary figures.",
        "- Reply in plain text only. Do not use markdown formatting (no **, no #, no - bullets). Use line breaks to separate points.",
    ])
    return "\n".join(parts)


def _build_messages(message: str, history: list[ChatMessage]) -> str:
    """Build the user prompt including conversation history context."""
    if not history:
        return message

    # Include recent history as context in the user prompt
    context_parts = ["Previous conversation:"]
    for msg in history[-10:]:  # Last 10 messages for context
        role = "Student" if msg.role == "user" else "Assistant"
        context_parts.append(f"{role}: {msg.content}")
    context_parts.append(f"\nStudent's new message: {message}")
    return "\n".join(context_parts)


async def chat(
    message: str,
    profile: UserProfile,
    current_node_id: str | None,
    history: list[ChatMessage],
) -> str:
    """Generate a conversational response about career paths."""
    system = _build_system_prompt(profile, current_node_id)
    user_prompt = _build_messages(message, history)
    return await send_message(system, user_prompt, max_tokens=512)
