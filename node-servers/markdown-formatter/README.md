# Markdown Formatter (Node, stdio)

Transforms free-form notes into polished Markdown so trainees can practice richer schemas while staying on stdio transport.

## Setup

```bash
npm install
```

## Run

```bash
npm run start
```

Connect your MCP-compatible client to the `npm run start` command using stdio transport.

## Tooling

| Name | Summary |
| --- | --- |
| `format-markdown` | Accepts optional title, intro, bullet, numbered, and callout sections and returns a Markdown document. |

## Resources

| URI pattern | Summary |
| --- | --- |
| `markdown-template://outline/{name}` | Provides a simple outline scaffold learners can customize. |

## Reset

```bash
npm run reset
```

## GPT-5-Codex Preview

Toggle **“GPT-5-Codex (Preview) for all clients”** so trainees can compare preview completions with the generated Markdown output.
