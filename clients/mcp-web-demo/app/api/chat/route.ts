import { NextRequest } from "next/server";
import { StreamingTextResponse, LangChainAdapter } from "ai";
import { ChatOpenAI } from "@langchain/openai";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import path from "node:path";

type StdioConfig = {
  transport: "stdio";
  command: string;
  args?: string[];
  cwd?: string;
  env?: Record<string, string>;
};

type HttpConfig = {
  transport: "streamable-http";
  url: string;
  headers?: Record<string, string>;
};

type MCPConfig = StdioConfig | HttpConfig;

type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

type RequestBody = {
  messages: ChatMessage[];
  config: MCPConfig;
};

const createMCPClient = (config: MCPConfig) => {
  const client = new Client({
    name: "mcp-chat-client",
    version: "1.0.0"
  });

  let transport;

  if (config.transport === "stdio") {
    const { command, args = [], cwd, env } = config;
    const resolvedCwd = cwd ? path.resolve(process.cwd(), cwd) : undefined;

    transport = new StdioClientTransport({
      command,
      args,
      cwd: resolvedCwd,
      env
    });
  } else {
    const url = new URL(config.url);
    const options: ConstructorParameters<typeof StreamableHTTPClientTransport>[1] = {};

    if (config.headers) {
      options.requestInit = {
        headers: config.headers
      };
    }

    transport = new StreamableHTTPClientTransport(url, options);
  }

  return { client, transport };
};

const zodSchemaFromMCP = (inputSchema: any): z.ZodObject<any> => {
  const shape: Record<string, z.ZodTypeAny> = {};

  if (inputSchema?.properties) {
    for (const [key, value] of Object.entries(inputSchema.properties as Record<string, any>)) {
      let zodType: z.ZodTypeAny;

      switch (value.type) {
        case "string":
          zodType = z.string();
          break;
        case "number":
          zodType = z.number();
          break;
        case "integer":
          zodType = z.number().int();
          break;
        case "boolean":
          zodType = z.boolean();
          break;
        case "array":
          zodType = z.array(z.any());
          break;
        case "object":
          zodType = z.record(z.any());
          break;
        default:
          zodType = z.any();
      }

      if (value.description) {
        zodType = zodType.describe(value.description);
      }

      if (!inputSchema.required?.includes(key)) {
        zodType = zodType.optional();
      }

      shape[key] = zodType;
    }
  }

  return z.object(shape);
};

const convertMCPToolsToLangChain = async (client: Client) => {
  const toolsResponse = await client.listTools();
  const tools: DynamicStructuredTool[] = [];

  for (const tool of toolsResponse.tools) {
    const schema = zodSchemaFromMCP(tool.inputSchema);

    const langchainTool = new DynamicStructuredTool({
      name: tool.name,
      description: tool.description || `MCP tool: ${tool.name}`,
      schema,
      func: async (input: Record<string, any>) => {
        try {
          const result = await client.callTool({
            name: tool.name,
            arguments: input
          });

          const content = result.content as any[];
          const textContent = content
            .filter((c: any) => c.type === "text")
            .map((c: any) => c.text)
            .join("\n");

          return textContent || JSON.stringify(result.content);
        } catch (error) {
          return `Error calling tool ${tool.name}: ${error instanceof Error ? error.message : String(error)}`;
        }
      }
    });

    tools.push(langchainTool);
  }

  return tools;
};

export async function POST(req: NextRequest) {
  let client: Client | undefined;
  let transport: any;

  try {
    const body: RequestBody = await req.json();
    const { messages, config } = body;

    // Create and connect MCP client
    const mcpSetup = createMCPClient(config);
    client = mcpSetup.client;
    transport = mcpSetup.transport;

    await client.connect(transport);

    // Convert MCP tools to LangChain tools
    const tools = await convertMCPToolsToLangChain(client);

    // Initialize ChatOpenAI with tools
    const model = new ChatOpenAI({
      modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.7,
      streaming: true,
      configuration: {
        baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
        apiKey: process.env.OPENAI_API_KEY
      }
    }).bind({
      tools: tools.length > 0 ? tools : undefined
    });

    // Convert messages to LangChain format
    const langchainMessages = messages.map((msg) => ({
      role: msg.role,
      content: msg.content
    }));

    // Stream the response
    const stream = await model.stream(langchainMessages);

    // Convert to data stream response
    const response = LangChainAdapter.toDataStreamResponse(stream);
    
    // Note: Cleanup handled by client-side connection management
    // MCP connections should be maintained per session, not per request

    return response;
  } catch (error) {
    console.error("Chat API error:", error);

    // Clean up on error
    try {
      await client?.close();
      if (typeof transport?.close === "function") {
        await transport.close();
      }
    } catch (cleanupError) {
      console.error("Cleanup error:", cleanupError);
    }

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}
