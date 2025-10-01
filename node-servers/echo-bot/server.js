import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "echo-bot",
  version: "1.0.0"
});

server.registerTool(
  "echo",
  {
    title: "Echo",
    description: "Return the same text that was sent.",
    inputSchema: { message: z.string().describe("Text to repeat back") }
  },
  async ({ message }) => ({
    content: [
      {
        type: "text",
        text: message
      }
    ]
  })
);

server.registerResource(
  "echo-resource",
  new ResourceTemplate("echo://{message}", { list: undefined }),
  {
    title: "Echo Resource",
    description: "Provides echo responses via resource reads"
  },
  async (uri, { message }) => ({
    contents: [
      {
        uri: uri.href,
        text: message
      }
    ]
  })
);

server.registerPrompt(
  "greeting",
  {
    title: "Greeting Prompt",
    description: "A friendly greeting prompt that asks the AI to respond cheerfully",
    arguments: [
      {
        name: "name",
        description: "The name of the person to greet",
        required: false
      }
    ]
  },
  async ({ name }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: name 
            ? `Please give a warm, friendly greeting to ${name}. Make it cheerful and welcoming!`
            : "Please give a warm, friendly greeting. Make it cheerful and welcoming!"
        }
      }
    ]
  })
);

server.registerPrompt(
  "creative-story",
  {
    title: "Creative Story Prompt",
    description: "Generate a short creative story based on a topic",
    arguments: [
      {
        name: "topic",
        description: "The topic or theme for the story",
        required: true
      }
    ]
  },
  async ({ topic }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Write a short, creative story (2-3 paragraphs) about: ${topic}. Make it engaging and imaginative!`
        }
      }
    ]
  })
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Echo MCP server (stdio) ready.");
}

main().catch((error) => {
  console.error("Fatal error in echo server:", error);
  process.exit(1);
});
