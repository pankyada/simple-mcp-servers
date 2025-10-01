import express from "express";
import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

const PORT = Number.parseInt(process.env.PORT ?? "3050", 10);
const HOST = process.env.HOST ?? "0.0.0.0";

const knownTimezones = new Map([
  ["new york", "America/New_York"],
  ["sf", "America/Los_Angeles"],
  ["san francisco", "America/Los_Angeles"],
  ["seattle", "America/Los_Angeles"],
  ["london", "Europe/London"],
  ["paris", "Europe/Paris"],
  ["berlin", "Europe/Berlin"],
  ["tokyo", "Asia/Tokyo"],
  ["sydney", "Australia/Sydney"],
  ["singapore", "Asia/Singapore"],
  ["mumbai", "Asia/Kolkata"],
  ["dubai", "Asia/Dubai"],
  ["são paulo", "America/Sao_Paulo"],
  ["sao paulo", "America/Sao_Paulo"],
  ["toronto", "America/Toronto"],
  ["mexico city", "America/Mexico_City"],
  ["cairo", "Africa/Cairo"],
  ["johannesburg", "Africa/Johannesburg"],
  ["auckland", "Pacific/Auckland"]
]);

const timeRequestSchema = z.object({
  location: z.string().min(1).describe("City name or friendly label."),
  timezone: z
    .string()
    .optional()
    .describe("Optional IANA timezone like 'America/New_York'. Overrides location lookup."),
  includeRaw: z
    .boolean()
    .optional()
    .describe("Return the full worldtimeapi payload when true.")
});

const resolveTimezone = ({ location, timezone }) => {
  if (timezone && timezone.trim()) {
    return timezone.trim();
  }

  const key = location.trim().toLowerCase();
  return knownTimezones.get(key) ?? timezone;
};

const createServer = () => {
  const server = new McpServer({
    name: "timezone-lookup",
    version: "1.0.0"
  });

  server.registerTool(
    "current-time",
    {
      title: "Current Time by Location",
      description: "Looks up the current time for a city using worldtimeapi.org",
      inputSchema: timeRequestSchema
    },
    async ({ location, timezone, includeRaw }) => {
      const tz = resolveTimezone({ location, timezone });

      if (!tz) {
        throw new Error(
          `Unknown location '${location}'. Provide an explicit timezone (e.g., America/New_York).`
        );
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(
          `https://worldtimeapi.org/api/timezone/${encodeURIComponent(tz)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`WorldTime API returned ${response.status}`);
        }

        const payload = await response.json();
        const summary = `Current time in ${location} (${tz}): ${payload.datetime}`;

        const content = [
          {
            type: "text",
            text: summary
          }
        ];

        if (includeRaw) {
          content.push({
            type: "text",
            text: "```json\n" + JSON.stringify(payload, null, 2) + "\n```"
          });
        }

        return { content };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text",
              text: `Unable to determine current time: ${message}`
            }
          ],
          isError: true
        };
      } finally {
        clearTimeout(timeout);
      }
    }
  );

  return server;
};

const sessions = new Map();

const createSession = async () => {
  const server = createServer();
  const record = {
    server,
    transport: undefined
  };

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
    onsessioninitialized: (sessionId) => {
      record.sessionId = sessionId;
      sessions.set(sessionId, record);
    }
  });

  record.transport = transport;

  transport.onclose = async () => {
    if (transport.sessionId) {
      sessions.delete(transport.sessionId);
    }
    if (typeof server.close === "function") {
      try {
        await server.close();
      } catch (error) {
        console.error("Error closing MCP server:", error);
      }
    }
  };

  await server.connect(transport);
  return record;
};

const app = express();
app.use(express.json());

const ensureSession = async (req, res, body) => {
  const sessionId = req.headers["mcp-session-id"];
  let record = sessionId ? sessions.get(sessionId) : undefined;

  if (!record) {
    if (!isInitializeRequest(body)) {
      res.status(400).json({
        jsonrpc: "2.0",
        error: {
          code: -32000,
          message: "Missing or unknown MCP session. Start with an initialize request."
        },
        id: body?.id ?? null
      });
      return undefined;
    }

    record = await createSession();
  }

  return record;
};

app.post("/mcp", async (req, res) => {
  try {
    const record = await ensureSession(req, res, req.body);
    if (!record) {
      return;
    }

    await record.transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("POST /mcp error", error);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal server error"
        },
        id: req.body?.id ?? null
      });
    }
  }
});

const handleSessionRequest = async (req, res) => {
  try {
    const sessionId = req.headers["mcp-session-id"];
    if (!sessionId || !sessions.has(sessionId)) {
      res.status(400).send("Invalid or missing MCP-Session-Id header");
      return;
    }

    const record = sessions.get(sessionId);
    await record.transport.handleRequest(req, res);
  } catch (error) {
    console.error(`${req.method} /mcp error`, error);
    if (!res.headersSent) {
      res.status(500).end("Internal server error");
    }
  }
};

app.get("/mcp", handleSessionRequest);
app.delete("/mcp", handleSessionRequest);

app.listen(PORT, HOST, () => {
  console.log(`Timezone Lookup MCP server listening on http://${HOST}:${PORT}/mcp`);
});
