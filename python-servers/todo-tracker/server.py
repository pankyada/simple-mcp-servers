"""Stdio-based MCP server that manages an in-memory todo list."""

from __future__ import annotations

import itertools
from dataclasses import dataclass, field
from typing import List

from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Todo Tracker")

_id_counter = itertools.count(1)


@dataclass(slots=True)
class TodoItem:
    """Simple todo entry for training purposes."""

    title: str
    priority: str | None = None
    id: int = field(default_factory=lambda: next(_id_counter))
    done: bool = False


_TODOS: List[TodoItem] = []


@mcp.tool()
def add_task(title: str, priority: str | None = None) -> str:
    """Add a todo item to the list."""

    item = TodoItem(title=title.strip(), priority=priority.strip() if priority else None)
    _TODOS.append(item)
    details = f"#{item.id} '{item.title}'"
    if item.priority:
        details += f" (priority: {item.priority})"
    return f"Added {details}."


@mcp.tool()
def list_tasks(show_completed: bool = True) -> str:
    """Return the current todo list."""

    lines: list[str] = []
    for todo in _TODOS:
        if not show_completed and todo.done:
            continue
        status = "✓" if todo.done else "✗"
        priority = f" · priority: {todo.priority}" if todo.priority else ""
        lines.append(f"[{status}] #{todo.id} {todo.title}{priority}")

    if not lines:
        return "No todo items yet. Add one with the `add_task` tool."

    return "\n".join(lines)


@mcp.tool()
def complete_task(task_id: int) -> str:
    """Mark a todo item as complete."""

    for todo in _TODOS:
        if todo.id == task_id:
            if todo.done:
                return f"Task #{task_id} is already completed."
            todo.done = True
            return f"Completed task #{task_id}."
    return f"Task #{task_id} was not found."


@mcp.tool()
def clear_tasks(confirm: bool = False) -> str:
    """Clear the todo list after explicit confirmation."""

    if not confirm:
        return "Set confirm=true to clear the todo list."

    _TODOS.clear()
    return "Cleared all todo items."


@mcp.prompt()
def organize_tasks_prompt() -> str:
    """Generate a prompt to help organize and prioritize tasks."""
    return "Please help me organize my todo list. Look at all tasks and suggest which ones should be prioritized, which can be grouped together, and what order I should tackle them in."


@mcp.prompt()
def productivity_summary_prompt() -> str:
    """Generate a prompt to get a productivity summary."""
    return "Based on my todo list, can you provide a summary of my productivity? How many tasks are completed vs pending? Any suggestions for improvement?"


if __name__ == "__main__":
    mcp.run()
