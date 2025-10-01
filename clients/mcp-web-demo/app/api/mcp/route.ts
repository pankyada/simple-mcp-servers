import path from "node:path";
import { NextResponse } from "next/server";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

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

type RequestBody = {
  action: string;
  config: StdioConfig | HttpConfig;
  payload?: Record<string, unknown>;
};

const createClient = () =>
  new Client({
    name: "mcp-web-demo",
    version: "1.0.0"
  });

const connectTransport = (config: StdioConfig | HttpConfig) => {
  if (config.transport === "stdio") {
    const { command, args = [], cwd, env } = config;
    const resolvedCwd = cwd ? path.resolve(process.cwd(), cwd) : undefined;

    return new StdioClientTransport({
      command,
      args,
      cwd: resolvedCwd,
      env
    });
  }

  const url = new URL(config.url);
  const options: ConstructorParameters<typeof StreamableHTTPClientTransport>[1] = {};

  if (config.headers) {
    options.requestInit = {
      headers: config.headers
    };
  }

  return new StreamableHTTPClientTransport(url, options);
};

const runAction = async (
  client: Client,
  action: string,
  payload: RequestBody["payload"]
) => {
  switch (action) {
    case "listTools":
      return client.listTools();
    case "listResources":
      return client.listResources();
    case "listPrompts":
      return client.listPrompts();
    case "callTool":
      if (!payload || typeof payload.name !== "string") {
        throw new Error("callTool requires a tool name");
      }
      return client.callTool({
        name: payload.name,
        arguments: (payload.arguments as Record<string, unknown>) ?? {}
      });
    case "readResource":
      if (!payload || typeof payload.uri !== "string") {
        throw new Error("readResource requires a URI");
      }
      return client.readResource({ uri: payload.uri });
    default:
      throw new Error(`Unsupported action: ${action}`);
  }
};

export async function POST(request: Request) {
  let transport: ReturnType<typeof connectTransport> | undefined;
  let client: Client | undefined;

  try {
    const body = (await request.json()) as RequestBody;
    client = createClient();
    transport = connectTransport(body.config);
    await client.connect(transport);

    const result = await runAction(client, body.action, body.payload);

    await client.close();
    if (typeof (transport as { close?: () => Promise<void> }).close === "function") {
      await (transport as { close?: () => Promise<void> }).close?.();
    }

    return NextResponse.json({ ok: true, data: result });
  } catch (error) {
    console.error("MCP API error", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  } finally {
    try {
      await client?.close();
    } catch (error) {
      console.warn("Failed to close MCP client", error);
    }
    try {
      await (transport as { close?: () => Promise<void> })?.close?.();
    } catch (error) {
      console.warn("Failed to close MCP transport", error);
    }
  }
}
