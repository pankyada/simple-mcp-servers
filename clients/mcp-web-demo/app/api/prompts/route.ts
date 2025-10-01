import { NextRequest } from "next/server";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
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

const createMCPClient = (config: MCPConfig) => {
  const client = new Client({
    name: "mcp-prompts-client",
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

export async function POST(req: NextRequest) {
  let client: Client | undefined;
  let transport: any;

  try {
    const body: { config: MCPConfig } = await req.json();
    const { config } = body;

    const mcpSetup = createMCPClient(config);
    client = mcpSetup.client;
    transport = mcpSetup.transport;

    await client.connect(transport);

    const promptsResponse = await client.listPrompts();

    await client.close();
    if (typeof transport?.close === "function") {
      await transport.close();
    }

    return new Response(JSON.stringify({ prompts: promptsResponse.prompts }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Prompts API error:", error);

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
        error: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}
