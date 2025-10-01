'use client';

import { useCallback, useEffect, useMemo, useState, useRef } from "react";

type StdioTransportConfig = {
  transport: "stdio";
  command: string;
  args: string[];
  cwd?: string;
  env?: Record<string, string>;
};

type StreamableHTTPTransportConfig = {
  transport: "streamable-http";
  url: string;
  headers?: Record<string, string>;
};

type TransportConfig = StdioTransportConfig | StreamableHTTPTransportConfig;

type Preset = {
  key: string;
  label: string;
  description: string;
  config: TransportConfig;
};

type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
  id: string;
};

type MCPPrompt = {
  name: string;
  description?: string;
  arguments?: Array<{
    name: string;
    description?: string;
    required?: boolean;
  }>;
};

const PRESETS: Preset[] = [
  {
    key: "echo-bot",
    label: "Echo Bot (Node stdio)",
    description: "Runs npm start in node-servers/echo-bot and echoes text back.",
    config: {
      transport: "stdio",
      command: "npm",
      args: ["run", "start"],
      cwd: "../../node-servers/echo-bot"
    }
  },
  {
    key: "markdown-formatter",
    label: "Markdown Formatter (Node stdio)",
    description:
      "Formats structured input into Markdown via stdio, useful for schema practice.",
    config: {
      transport: "stdio",
      command: "npm",
      args: ["run", "start"],
      cwd: "../../node-servers/markdown-formatter"
    }
  },
  {
    key: "todo-tracker",
    label: "Todo Tracker (Python stdio)",
    description: "Python FastMCP server managing an in-memory todo list.",
    config: {
      transport: "stdio",
      command: "python3",
      args: ["server.py"],
      cwd: "../../python-servers/todo-tracker"
    }
  },
  {
    key: "timezone-lookup",
    label: "Timezone Lookup (Node HTTP)",
    description:
      "Fetches current time from worldtimeapi.org over Streamable HTTP (ensure the server is running).",
    config: {
      transport: "streamable-http",
      url: "http://localhost:3050/mcp"
    }
  },
  {
    key: "random-tip",
    label: "Random Tip Generator (Python HTTP)",
    description:
      "Returns stateless productivity tips via Streamable HTTP (start the server on port 3051).",
    config: {
      transport: "streamable-http",
      url: "http://localhost:3051/mcp"
    }
  },
  {
    key: "currency-converter",
    label: "Currency Converter (Python HTTP)",
    description:
      "Converts amounts with sample FX rates over Streamable HTTP (server must listen on 3052).",
    config: {
      transport: "streamable-http",
      url: "http://localhost:3052/mcp"
    }
  }
];

const cloneConfig = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

const formatPreview = (value: unknown) =>
  typeof value === "string" ? value : JSON.stringify(value, null, 2);

export default function HomePage() {
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>(PRESETS[0]?.key ?? "custom");
  const [config, setConfig] = useState<TransportConfig>(() =>
    PRESETS[0] ? cloneConfig(PRESETS[0].config) : { transport: "stdio", command: "node", args: [] }
  );
  const [argsText, setArgsText] = useState<string>(
    config.transport === "stdio" ? JSON.stringify(config.args) : ""
  );
  const [envText, setEnvText] = useState<string>(
    config.transport === "stdio" && config.env
      ? Object.entries(config.env)
          .map(([key, value]) => `${key}=${value}`)
          .join("\n")
      : ""
  );
  const [headersText, setHeadersText] = useState<string>(
    config.transport === "streamable-http" && config.headers
      ? JSON.stringify(config.headers, null, 2)
      : ""
  );
  const [result, setResult] = useState<string>("Pick an action to see output here.");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toolName, setToolName] = useState<string>("");
  const [toolArgsText, setToolArgsText] = useState<string>("{}");
  const [resourceUri, setResourceUri] = useState<string>("");
  const [actionError, setActionError] = useState<string | null>(null);
  
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>("");
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [availablePrompts, setAvailablePrompts] = useState<MCPPrompt[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (config.transport === "stdio") {
      setArgsText(JSON.stringify(config.args));
      setEnvText(
        config.env
          ? Object.entries(config.env)
              .map(([key, value]) => `${key}=${value}`)
              .join("\n")
          : ""
      );
      setHeadersText("");
    } else {
      setHeadersText(
        config.headers ? JSON.stringify(config.headers, null, 2) : ""
      );
      setArgsText("");
      setEnvText("");
    }
  }, [config]);

  const activePreset = useMemo(
    () => PRESETS.find((preset) => preset.key === selectedPresetKey),
    [selectedPresetKey]
  );

  const handlePresetChange = (key: string) => {
    setSelectedPresetKey(key);
    const preset = PRESETS.find((p) => p.key === key);
    if (preset) {
      setConfig(cloneConfig(preset.config));
    }
  };

  const parseArgsSafe = useCallback(
    (value: string): string[] | null => {
      if (!value.trim()) {
        return [];
      }
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
          return parsed;
        }
      } catch (error) {
        // ignore and fall through
      }
      return null;
    },
    []
  );

  const parseHeadersSafe = useCallback((value: string): Record<string, string> | null => {
    if (!value.trim()) {
      return {};
    }
    try {
      const parsed = JSON.parse(value);
      if (
        parsed &&
        typeof parsed === "object" &&
        Object.values(parsed).every((v) => typeof v === "string")
      ) {
        return parsed as Record<string, string>;
      }
    } catch (error) {
      // ignore and fall through
    }
    return null;
  }, []);

  const parseEnv = useCallback((value: string): Record<string, string> => {
    if (!value.trim()) {
      return {};
    }
    const entries = value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.split("=", 2))
      .filter((parts): parts is [string, string] => parts.length === 2 && parts[0] !== "");

    return Object.fromEntries(entries);
  }, []);

  const runAction = useCallback(
    async (action: string, payload?: Record<string, unknown>) => {
      setIsLoading(true);
      setActionError(null);
      try {
        const response = await fetch("/api/mcp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            action,
            config,
            payload
          })
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
          throw new Error(data.error ?? "Unknown error");
        }

        setResult(formatPreview(data.data));
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setActionError(message);
        setResult(`Error: ${message}`);
      } finally {
        setIsLoading(false);
      }
    },
    [config]
  );

  const handleListTools = () => runAction("listTools");
  const handleListResources = () => runAction("listResources");
  const handleListPrompts = () => runAction("listPrompts");

  const handleCallTool = async () => {
    if (!toolName.trim()) {
      setActionError("Provide a tool name before calling a tool.");
      return;
    }
    try {
      const parsed = toolArgsText.trim() ? JSON.parse(toolArgsText) : {};
      if (parsed && typeof parsed === "object") {
        await runAction("callTool", { name: toolName.trim(), arguments: parsed });
      } else {
        throw new Error("Tool arguments must be a JSON object.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setActionError(message);
    }
  };

  const handleReadResource = async () => {
    if (!resourceUri.trim()) {
      setActionError("Enter a resource URI to read.");
      return;
    }
    await runAction("readResource", { uri: resourceUri.trim() });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadPrompts = useCallback(async () => {
    try {
      const response = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config })
      });

      const data = await response.json();
      if (response.ok && data.prompts) {
        setAvailablePrompts(data.prompts);
      }
    } catch (error) {
      console.error("Failed to load prompts:", error);
    }
  }, [config]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isChatLoading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: inputMessage.trim(),
      id: Date.now().toString()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          config
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      let assistantMessage = "";
      const assistantId = (Date.now() + 1).toString();

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        assistantMessage += chunk;

        setMessages((prev) => {
          const existing = prev.find((m) => m.id === assistantId);
          if (existing) {
            return prev.map((m) =>
              m.id === assistantId ? { ...m, content: assistantMessage } : m
            );
          }
          return [
            ...prev,
            { role: "assistant", content: assistantMessage, id: assistantId }
          ];
        });
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        role: "assistant",
        content: `Error: ${error instanceof Error ? error.message : "Failed to get response"}`,
        id: (Date.now() + 1).toString()
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleUsePrompt = (prompt: MCPPrompt) => {
    setInputMessage(`Use prompt: ${prompt.name}${prompt.description ? ` - ${prompt.description}` : ""}`);
  };

  return (
    <main>
      <h1>MCP Chat Playground</h1>
      <p>
        Chat with AI powered by Model Context Protocol servers. The AI can use MCP tools and prompts in real-time.
        Select a server preset below and start chatting!
      </p>

      <section className="card">
        <h2>🎯 Server Configuration</h2>
        
        <div className="preset-grid">
          {PRESETS.map((preset) => (
            <div
              key={preset.key}
              className={`preset-card ${selectedPresetKey === preset.key ? 'active' : ''}`}
              onClick={() => handlePresetChange(preset.key)}
            >
              <h4>{preset.label}</h4>
              <p>{preset.description}</p>
              <span className="transport-tag">
                {preset.config.transport === 'stdio' ? 'STDIO' : 'HTTP'}
              </span>
            </div>
          ))}
          <div
            className={`preset-card ${selectedPresetKey === 'custom' ? 'active' : ''}`}
            onClick={() => handlePresetChange('custom')}
          >
            <h4>Custom Config</h4>
            <p>Manually configure your own MCP server connection.</p>
            <span className="transport-tag">CUSTOM</span>
          </div>
        </div>

        {!activePreset && selectedPresetKey === 'custom' && (
          <p style={{ marginTop: '1.5rem', color: '#94a3b8', fontStyle: 'italic' }}>
            Custom configuration in use. Modify the fields below.
          </p>
        )}

        {config.transport === "stdio" ? (
          <div className="tool-section">
            <h3>⚙️ Stdio Transport Options</h3>
            <label>Command</label>
            <input
              value={config.command}
              onChange={(event) =>
                setConfig({ ...config, command: event.target.value } as StdioTransportConfig)
              }
              placeholder="npm"
            />

            <label>Arguments (JSON array)</label>
            <input
              value={argsText}
              onChange={(event) => {
                const next = event.target.value;
                setArgsText(next);
                const parsed = parseArgsSafe(next);
                if (parsed) {
                  setConfig({
                    ...config,
                    args: parsed
                  } as StdioTransportConfig);
                }
              }}
              placeholder='["run", "start"]'
            />
            <small>Example: ["run", "start"]</small>

            <label>Working directory (relative to this app)</label>
            <input
              value={config.cwd ?? ""}
              onChange={(event) =>
                setConfig({ ...config, cwd: event.target.value || undefined } as StdioTransportConfig)
              }
              placeholder="../../node-servers/echo-bot"
            />

            <label>Environment variables (KEY=value per line)</label>
            <textarea
              value={envText}
              onChange={(event) => {
                const next = event.target.value;
                setEnvText(next);
                setConfig({
                  ...config,
                  env: parseEnv(next)
                } as StdioTransportConfig);
              }}
              rows={4}
              placeholder="API_KEY=your_key_here&#10;DEBUG=true"
            />
          </div>
        ) : (
          <div className="tool-section">
            <h3>🌐 Streamable HTTP Transport Options</h3>
            <label>Endpoint URL</label>
            <input
              value={config.url}
              onChange={(event) =>
                setConfig({ ...config, url: event.target.value } as StreamableHTTPTransportConfig)
              }
              placeholder="http://localhost:3050/mcp"
            />
            <label>Headers (JSON object, optional)</label>
            <textarea
              value={headersText}
              onChange={(event) => {
                const next = event.target.value;
                setHeadersText(next);
                const parsed = parseHeadersSafe(next);
                if (parsed) {
                  setConfig({
                    ...config,
                    headers: parsed
                  } as StreamableHTTPTransportConfig);
                }
              }}
              rows={4}
              placeholder='{"Authorization": "Bearer token123"}'
            />
            <small>
              ⚠️ HTTP servers must be running separately. Use the Run instructions in each
              project README.
            </small>
          </div>
        )}
      </section>

      <section className="card">
        <h2>� Chat</h2>
        <div style={{
          display: "flex",
          gap: "1rem",
          marginBottom: "1rem"
        }}>
          <button onClick={loadPrompts} disabled={isLoading}>
            📋 Load Prompts
          </button>
          <button onClick={() => setMessages([])} disabled={isChatLoading}>
            🗑️ Clear Chat
          </button>
        </div>

        {availablePrompts.length > 0 && (
          <div style={{ marginBottom: "1.5rem" }}>
            <h3>Available Prompts</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {availablePrompts.map((prompt) => (
                <button
                  key={prompt.name}
                  onClick={() => handleUsePrompt(prompt)}
                  disabled={isChatLoading}
                  style={{
                    fontSize: "0.875rem",
                    padding: "0.5rem 1rem"
                  }}
                >
                  {prompt.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div
          style={{
            background: "rgba(15, 23, 42, 0.6)",
            borderRadius: "12px",
            padding: "1.5rem",
            minHeight: "400px",
            maxHeight: "600px",
            overflowY: "auto",
            marginBottom: "1rem",
            border: "1px solid rgba(148, 163, 184, 0.2)"
          }}
        >
          {messages.length === 0 ? (
            <div style={{ textAlign: "center", color: "#64748b", padding: "2rem" }}>
              <p>👋 Start a conversation! Ask me anything or request to use an MCP tool.</p>
              <p style={{ fontSize: "0.875rem", marginTop: "0.5rem" }}>
                The AI can access all tools from the selected MCP server.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                style={{
                  marginBottom: "1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: message.role === "user" ? "flex-end" : "flex-start"
                }}
              >
                <div
                  style={{
                    maxWidth: "80%",
                    padding: "1rem 1.25rem",
                    borderRadius: "16px",
                    background:
                      message.role === "user"
                        ? "linear-gradient(135deg, #3b82f6, #8b5cf6)"
                        : "rgba(30, 41, 59, 0.8)",
                    border:
                      message.role === "user"
                        ? "none"
                        : "1px solid rgba(148, 163, 184, 0.2)",
                    boxShadow:
                      message.role === "user"
                        ? "0 4px 15px rgba(59, 130, 246, 0.3)"
                        : "0 4px 15px rgba(0, 0, 0, 0.2)"
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.5rem",
                      color: message.role === "user" ? "#bfdbfe" : "#94a3b8"
                    }}
                  >
                    {message.role === "user" ? "You" : "AI Assistant"}
                  </div>
                  <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>
                    {message.content}
                  </div>
                </div>
              </div>
            ))
          )}
          {isChatLoading && (
            <div style={{ textAlign: "center", color: "#94a3b8" }}>
              <div className="loading-shimmer" style={{ display: "inline-block", padding: "1rem" }}>
                ⏳ AI is thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Type your message... (Press Enter to send)"
            disabled={isChatLoading}
            style={{ flex: 1 }}
          />
          <button
            onClick={handleSendMessage}
            disabled={isChatLoading || !inputMessage.trim()}
            style={{ minWidth: "120px" }}
          >
            {isChatLoading ? "⏳ Sending..." : "📤 Send"}
          </button>
        </div>
      </section>

      <section className="card">
        <h2>�🚀 Quick Actions</h2>
        <div className="action-grid">
          <button disabled={isLoading} onClick={handleListTools}>
            {isLoading ? "⏳ Running…" : "📋 List Tools"}
          </button>
          <button disabled={isLoading} onClick={handleListResources}>
            {isLoading ? "⏳ Running…" : "📦 List Resources"}
          </button>
          <button disabled={isLoading} onClick={handleListPrompts}>
            {isLoading ? "⏳ Running…" : "💬 List Prompts"}
          </button>
        </div>

        <div className="tool-section">
          <h3>🔧 Call a Tool</h3>
          <label>Tool name</label>
          <input 
            value={toolName} 
            onChange={(event) => setToolName(event.target.value)}
            placeholder="echo"
          />
          <label>Arguments (JSON)</label>
          <textarea
            value={toolArgsText}
            onChange={(event) => setToolArgsText(event.target.value)}
            rows={4}
            placeholder='{"message": "Hello, World!"}'
          />
          <button disabled={isLoading} onClick={handleCallTool}>
            {isLoading ? "⏳ Running…" : "▶️ Call Tool"}
          </button>
        </div>

        <div className="tool-section">
          <h3>📖 Read a Resource</h3>
          <label>Resource URI</label>
          <input
            value={resourceUri}
            onChange={(event) => setResourceUri(event.target.value)}
            placeholder="echo://hello-world"
          />
          <button disabled={isLoading} onClick={handleReadResource}>
            {isLoading ? "⏳ Running…" : "📥 Read Resource"}
          </button>
        </div>

        {actionError && (
          <div className="error-message">{actionError}</div>
        )}
      </section>

      <section className="card">
        <h2>📊 Response</h2>
        {isLoading && (
          <div className="status-badge">
            <span>Processing request...</span>
          </div>
        )}
        {!isLoading && !actionError && result !== "Pick an action to see output here." && (
          <div className="success-message">Response received successfully</div>
        )}
        <pre>{result}</pre>
      </section>

      <footer style={{ 
        textAlign: 'center', 
        padding: '2rem 0', 
        color: '#64748b',
        fontSize: '0.875rem',
        borderTop: '1px solid rgba(148, 163, 184, 0.1)',
        marginTop: '3rem'
      }}>
        <p>Built with Model Context Protocol SDK • Training Edition</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
          🚀 Explore the power of MCP servers with this interactive playground
        </p>
      </footer>
    </main>
  );
}
