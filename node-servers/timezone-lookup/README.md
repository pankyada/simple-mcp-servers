# Timezone Lookup (Node, Streamable HTTP)

HTTP-streaming MCP server that reports the current time for popular cities using the public [worldtimeapi.org](https://worldtimeapi.org) service.

## Setup

```bash
npm install
```

## Run

```bash
npm run start
```

By default the server listens on `http://0.0.0.0:3050/mcp`. Override the port with the `PORT` environment variable when needed.

## Endpoint Summary

- **Transport**: Streamable HTTP (stateful sessions)
- **POST /mcp**: Client requests
- **GET /mcp**: Server-to-client notifications (SSE)
- **DELETE /mcp**: Session termination

## Tools

| Name | Summary |
| --- | --- |
| `current-time` | Accepts a `location` (or explicit `timezone`) and returns the current time. Set `includeRaw=true` to append the raw API payload. |

## Reset

```bash
npm run reset
```

## GPT-5-Codex Preview

Enable **“GPT-5-Codex (Preview) for all clients”** in your environment so learners can see how advanced models consume HTTP-streaming tool responses.
