# Currency Converter (Python, Streamable HTTP)

Stateless HTTP MCP server that demonstrates numeric tool arguments by converting currencies with sample rates.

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

The service listens on `http://0.0.0.0:3052/mcp` unless overridden with `HOST` or `PORT` environment variables.

## Tools

| Name | Summary |
| --- | --- |
| `convert` | Converts an amount between two supported currencies using fixed demo rates. |
| `list_currencies` | Returns the list of sample ISO codes. |

## Reset

```bash
rm -rf .venv
```

## GPT-5-Codex Preview

Enable **“GPT-5-Codex (Preview) for all clients”** to let trainees observe higher-end reasoning across chained numeric tools.
