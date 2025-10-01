# Echo Bot (Node, stdio)

A minimal Model Context Protocol (MCP) server that echoes whatever text it receives. Ideal for warm-up labs introducing stdio transports.

## Setup

```bash
npm install
```

## Run

```bash
npm run start
```

When attaching the server to an MCP-compatible client, point the client at the `npm run start` command and select the stdio transport.

## Tools

| Name | Summary |
| --- | --- |
| `echo` | Returns the same text that was passed in `message`. |

## Resources

| URI pattern | Summary |
| --- | --- |
| `echo://{message}` | Reading this resource yields the same `message` content. |

## Reset

```bash
npm run reset
```

This removes the `node_modules` directory so every trainee can reinstall dependencies from scratch.

## GPT-5-Codex Preview

Enable **“GPT-5-Codex (Preview) for all clients”** in your cohort’s MCP admin settings so trainees can compare completions while they experiment with the echo tool.
