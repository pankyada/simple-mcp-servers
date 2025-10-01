"""Streamable HTTP MCP server that delivers random productivity tips."""

from __future__ import annotations

import os
import random
from typing import Dict, List

from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Random Tip Generator", stateless_http=True)

_TIPS: Dict[str, List[str]] = {
    "focus": [
        "Mute notifications during deep work blocks.",
        "Schedule email checks twice a day instead of reacting instantly.",
    "Start your day with the task you're procrastinating on."
    ],
    "communication": [
        "Summarize key decisions at the end of each meeting.",
        "Move long email threads into a quick call when tone matters.",
        "Ask clarifying questions before offering solutions."
    ],
    "learning": [
        "Teach a concept to someone else to lock it in.",
        "Pair new information with a real project immediately.",
        "Set a weekly 30-minute review of recent notes."
    ],
    "wellness": [
        "Take a 5-minute stretch break every hour.",
        "Drink water before your morning caffeine.",
    "End the workday with a quick gratitude note."
    ]
}


@mcp.tool()
def random_tip(topic: str | None = None) -> str:
    """Return a single random tip. Optionally filter by topic."""

    if topic:
        topic_key = topic.strip().lower()
        if topic_key not in _TIPS:
            valid = ", ".join(sorted(_TIPS))
            return f"Unknown topic '{topic}'. Try one of: {valid}."
        choice_pool = _TIPS[topic_key]
    else:
        # Flatten all tips when no topic provided.
        choice_pool = [tip for tips in _TIPS.values() for tip in tips]

    return random.choice(choice_pool)


@mcp.tool()
def list_topics() -> str:
    """List the available tip topics."""

    return ", ".join(sorted(_TIPS))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "3051"))
    host = os.environ.get("HOST", "0.0.0.0")
    mcp.run(transport="streamable-http", host=host, port=port)
