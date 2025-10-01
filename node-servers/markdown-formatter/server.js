import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "markdown-formatter",
  version: "1.0.0"
});

const listSchema = z
  .string()
  .describe("List items separated by newlines. Empty lines are ignored.");

server.registerTool(
  "format-markdown",
  {
    title: "Markdown Formatter",
    description: "Reformats plain text into a Markdown document.",
    inputSchema: {
      title: z.string().max(120).optional().describe("Optional document title."),
      intro: z.string().optional().describe("Optional introductory paragraph."),
      bullets: listSchema.optional(),
      numbered: listSchema.optional(),
      callouts: listSchema.optional()
    }
  },
  async ({ title, intro, bullets, numbered, callouts }) => {
    const lines = [];

    if (title) {
      lines.push(`# ${title.trim()}`);
      lines.push("");
    }

    if (intro) {
      lines.push(intro.trim());
      lines.push("");
    }

    const formatList = (raw, bulletPrefix) =>
      raw
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item, idx) =>
          bulletPrefix === "ordered" ? `${idx + 1}. ${item}` : `${bulletPrefix} ${item}`
        );

    if (bullets) {
      const unordered = formatList(bullets, "-");
      if (unordered.length) {
        lines.push(...unordered, "");
      }
    }

    if (numbered) {
      const ordered = formatList(numbered, "ordered");
      if (ordered.length) {
        lines.push(...ordered, "");
      }
    }

    if (callouts) {
      const calloutLines = formatList(callouts, "-")
        .map((item) => (item.startsWith("- ") ? item.slice(2) : item))
        .map((item) => `> ${item}`);
      if (calloutLines.length) {
        lines.push(...calloutLines, "");
      }
    }

    const markdown = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();

    return {
      content: [
        {
          type: "text",
          text: markdown
        }
      ]
    };
  }
);

server.registerResource(
  "markdown-template",
  new ResourceTemplate("markdown-template://outline/{name}", { list: undefined }),
  {
    title: "Markdown Outline Template",
    description: "Starter document structure trainees can edit"
  },
  async (uri, { name }) => ({
    contents: [
      {
        uri: uri.href,
        text: `# ${name}\n\n- Key point\n- Supporting detail\n\n1. Step one\n2. Step two`
      }
    ]
  })
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Markdown formatter MCP server (stdio) ready.");
}

main().catch((error) => {
  console.error("Fatal error in markdown formatter:", error);
  process.exit(1);
});
