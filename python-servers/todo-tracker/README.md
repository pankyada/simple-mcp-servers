# Todo Tracker (Python, stdio)

A lightweight MCP server that keeps an in-memory list of todos. Perfect for practicing multi-tool workflows and stateful stdio sessions.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

## Run

```bash
python server.py
```

Attach your MCP client to the `python server.py` command using stdio transport.

## Tools

| Name | Summary |
| --- | --- |
| `add_task` | Add a new todo with optional priority label. |
| `list_tasks` | Return the current todo list, optionally hiding completed items. |
| `complete_task` | Mark a todo as done. |
| `clear_tasks` | Empty the list when `confirm=true`. |

## Reset

```bash
rm -rf .venv
```

Recreate the virtual environment before the next run so each trainee starts clean.

## GPT-5-Codex Preview

Enable **“GPT-5-Codex (Preview) for all clients”** to show how more capable models reason about list state and tool chaining.
