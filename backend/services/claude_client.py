"""
Shared Claude API client. All services import from here.
No other module should import anthropic directly.
"""

import asyncio
import json
import os

import anthropic
from dotenv import load_dotenv

load_dotenv()

_client = anthropic.AsyncAnthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

MODEL = "claude-sonnet-4-20250514"
_MAX_RETRIES = 3


async def send_message(
    system_prompt: str,
    user_prompt: str,
    *,
    json_mode: bool = False,
    max_tokens: int = 1024,
) -> str:
    """Send a message to Claude and return the text response.

    Retries up to 3 times with exponential backoff on overload (529) or rate-limit (429) errors.
    If json_mode is True, the response is expected to be valid JSON.
    Raises ValueError if Claude returns empty content.
    Raises anthropic.APIError on upstream failures after all retries.
    """
    messages = [{"role": "user", "content": user_prompt}]

    for attempt in range(_MAX_RETRIES):
        try:
            response = await _client.messages.create(
                model=MODEL,
                max_tokens=max_tokens,
                system=system_prompt,
                messages=messages,
            )
            break
        except (anthropic.InternalServerError, anthropic.RateLimitError):
            if attempt == _MAX_RETRIES - 1:
                raise
            await asyncio.sleep(2**attempt)  # 1s, 2s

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
