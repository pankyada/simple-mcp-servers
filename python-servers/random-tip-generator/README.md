# Random Tip Generator (Python, Streamable HTTP)

Stateless HTTP MCP server that streams back bite-sized productivity tips. Great for demonstrating the streamable transport without needing persistent state.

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

The server listens on `http://0.0.0.0:3051/mcp` by default. Override with the `HOST` or `PORT` environment variables.

## Tools

| Name | Summary |
| --- | --- |
| `random_tip` | Returns a single random tip. Pass `topic` to filter. |
| `list_topics` | Lists the available tip topics. |

## Reset

```bash
rm -rf .venv
```

## GPT-5-Codex Preview

Enable **“GPT-5-Codex (Preview) for all clients”** so trainees can see how preview models request multiple tips in a single session.
