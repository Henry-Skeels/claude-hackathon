"""
Shared Claude API client. All services import from here.
No other module should import anthropic directly.
"""

import json
import os

import anthropic
from dotenv import load_dotenv

load_dotenv()

_client = anthropic.AsyncAnthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

MODEL = "claude-sonnet-4-20250514"


async def send_message(
    system_prompt: str,
    user_prompt: str,
    *,
    json_mode: bool = False,
) -> str:
    """Send a message to Claude and return the text response.

    If json_mode is True, the response is expected to be valid JSON.
    Raises ValueError if Claude returns empty content.
    Raises anthropic.APIError on upstream failures.
    """
    messages = [{"role": "user", "content": user_prompt}]

    response = await _client.messages.create(
        model=MODEL,
        max_tokens=4096,
        system=system_prompt,
        messages=messages,
    )

    text = response.content[0].text
    if not text:
        raise ValueError("Claude returned empty response")

    if json_mode:
        # Strip markdown fences if Claude wraps the JSON
        stripped = text.strip()
        if stripped.startswith("```"):
            lines = stripped.split("\n")
            # Remove first line (```json) and last line (```)
            stripped = "\n".join(lines[1:-1]).strip()
        # Validate it's parseable JSON
        json.loads(stripped)
        return stripped

    return text
