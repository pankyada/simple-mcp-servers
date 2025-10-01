# MCP Chat Playground

An interactive AI chat application powered by MCP (Model Context Protocol) servers. Chat with AI that can dynamically use tools and prompts from connected MCP servers in real-time.

## ✨ Features

- 💬 **Streaming Chat Interface** – Beautiful chat UI with real-time AI responses
- 🔧 **Dynamic Tool Access** – AI automatically discovers and uses MCP server tools
- 📝 **Prompt Integration** – Browse and apply server-defined conversation prompts
- 🎨 **Professional Design** – Glassmorphism UI with smooth animations
- 🔌 **Dual Transport Support** – Connect via stdio (local processes) or HTTP (remote servers)
- 🤖 **OpenAI/LangChain** – Powered by ChatOpenAI with LangChain tool integration

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your OpenAI credentials:

```env
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini
```

### 3. Start Development Server

```bash
npm run dev
```

Visit **http://localhost:3000** 🎉

## 📖 How to Use

### Connect to an MCP Server

The app includes six preset server configurations:

| Server | Type | Features |
|--------|------|----------|
| **Echo Bot** | stdio | Echo tool + Greeting/Story prompts |
| **Markdown Formatter** | stdio | Text formatting tools |
| **Timezone Lookup** | HTTP (3050) | World time API integration |
| **Todo Tracker** | stdio | Task management + Productivity prompts |
| **Random Tip Generator** | HTTP (3051) | Productivity tips |
| **Currency Converter** | HTTP (3052) | Currency exchange |

1. Click a preset server card
2. Click **"Connect to Server"**
3. Wait for the green "Connected" status badge

### Chat with AI

Once connected:

1. Type your message in the chat input
2. Press **Enter** or click **"Send"**
3. AI responds and can automatically invoke MCP tools
4. Tool executions happen seamlessly in the background

**Example Interactions:**

**With Echo Bot:**
```
You: "Echo hello world"
AI: [Uses echo tool] "hello world"

You: "Use the greeting prompt"
AI: [Applies greeting prompt] "Hello there! Welcome! 👋..."
```

**With Todo Tracker:**
```
You: "Add three tasks: buy milk, call dentist, finish report"
AI: [Calls add_task 3 times] "I've added all three tasks to your list!"

You: "Use the productivity summary prompt"
AI: [Analyzes todo list] "You have 3 pending tasks. Here's my analysis..."
```

### Load and Use Prompts

1. Click **"Load Prompts"** button
2. Available prompts appear as clickable buttons
3. Click any prompt to apply it to the conversation
4. AI receives the prompt template and responds

**Example Prompts:**
- **greeting** (Echo Bot) – Friendly welcome message
- **creative-story** (Echo Bot) – Generate a short story
- **organize-tasks-prompt** (Todo Tracker) – Task prioritization advice
- **productivity-summary-prompt** (Todo Tracker) – Todo list analysis

## 🏗️ Architecture

### Tech Stack

- **Next.js 14.2** – React framework with App Router
- **TypeScript** – Type-safe development
- **LangChain 0.3** – AI agent framework
- **@langchain/openai** – OpenAI chat models
- **Vercel AI SDK** – Streaming text responses
- **MCP SDK 1.18.2** – Model Context Protocol client
- **Zod** – Schema validation

### How It Works

```
User Message → /api/chat
              ↓
        Connect to MCP Server
              ↓
        List Available Tools
              ↓
        Convert to LangChain Tools
              ↓
        ChatOpenAI.stream(tools)
              ↓
        AI decides to call tool(s)
              ↓
        Execute via MCP client
              ↓
        Stream response to UI
```

### API Routes

- **POST /api/chat** – Main chat endpoint with streaming + tool execution
- **POST /api/mcp** – Original tool/resource testing API (legacy)
- **POST /api/prompts** – Fetch available prompts from MCP server

## 🛠️ Development

### Build for Production

```bash
npm run build
npm run start
```

### Type Checking

```bash
npx tsc --noEmit
```

### Start HTTP Servers (for testing)

Before using HTTP-based presets, start the servers:

```bash
# Timezone Lookup
cd ../../node-servers/timezone-lookup && npm start

# Random Tip Generator
cd ../../python-servers/random-tip-generator && python3 server.py

# Currency Converter
cd ../../python-servers/currency-converter && python3 server.py
```

## 🐛 Troubleshooting

### "Method not found" error when loading prompts

**Cause**: The connected server doesn't implement `listPrompts()`

**Solution**: Use servers that support prompts:
- Echo Bot (Node.js)
- Todo Tracker (Python)

### Tools not executing

**Causes**:
- HTTP server not running
- Incorrect stdio command/args
- Server not connected

**Solutions**:
- Check green "Connected" badge appears
- Verify HTTP servers are running on correct ports
- For stdio, ensure command paths are correct
- Check browser console for errors

### Streaming issues

**Causes**:
- Invalid OpenAI API key
- Incorrect OPENAI_BASE_URL
- Rate limiting

**Solutions**:
- Verify `.env.local` credentials
- Check API key is active
- Try a different model (set OPENAI_MODEL)

### Chat UI not updating

**Cause**: React state not refreshing

**Solution**: 
- Clear browser cache
- Restart dev server
- Check browser console for errors

## 📚 Learn More

- [Model Context Protocol Docs](https://modelcontextprotocol.io)
- [LangChain Documentation](https://js.langchain.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [OpenAI API Reference](https://platform.openai.com/docs)

## 🎓 Training Purpose

This application demonstrates:
- MCP server integration patterns
- AI agent tool calling with LangChain
- Streaming chat responses
- Dynamic prompt loading
- stdio vs HTTP transport differences
- Real-world MCP client implementation

**Part of the Simple MCP Servers Training Repository** 🚀

---

Made with ❤️ for learning Model Context Protocol
