# MCP Web Demo

A professional, interactive web client for testing and demonstrating Model Context Protocol (MCP) servers. Built with Next.js and featuring a modern glassmorphic UI with smooth animations.

## Features

✨ **Visual Preset Selection** – Click cards to instantly connect to training MCP servers  
🎨 **Modern Glassmorphism UI** – Gradient accents, backdrop blur, smooth transitions  
🔄 **Real-time Feedback** – Loading states, success/error badges, animated responses  
🛠️ **Interactive Tool Testing** – Call tools, read resources, list capabilities  
📱 **Responsive Design** – Works seamlessly on desktop, tablet, and mobile  
🌙 **Dark Theme** – Eye-friendly gradient background with professional styling

## Quick Start

\`\`\`bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
npm run start
\`\`\`

Visit **http://localhost:3000** to launch the playground.

## Preset Servers

The demo includes six pre-configured MCP servers:

| Name | Transport | Port | Description |
|------|-----------|------|-------------|
| **Echo Bot** | stdio | N/A | Node.js server that echoes text back |
| **Markdown Formatter** | stdio | N/A | Converts structured data to Markdown |
| **Todo Tracker** | stdio | N/A | Python FastMCP in-memory task list |
| **Timezone Lookup** | HTTP | 3050 | Fetches current time via worldtimeapi.org |
| **Random Tip Generator** | HTTP | 3051 | Returns productivity tips |
| **Currency Converter** | HTTP | 3052 | Converts between sample FX rates |

### Running HTTP Servers

Before testing HTTP-based presets, start the corresponding server:

\`\`\`bash
# Timezone Lookup
cd ../../node-servers/timezone-lookup
npm run start

# Random Tip Generator
cd ../../python-servers/random-tip-generator
python3 server.py

# Currency Converter
cd ../../python-servers/currency-converter
python3 server.py
\`\`\`

## Usage

1. **Select a Preset** – Click any server card in the grid
2. **Adjust Config** – Modify transport options if needed (stdio args, HTTP headers)
3. **Quick Actions** – List tools, resources, or prompts with one click
4. **Call Tools** – Enter tool name and JSON arguments, then execute
5. **Read Resources** – Provide a resource URI and fetch content
6. **View Response** – Check the animated response panel for results

## Custom Configuration

Select **"Custom Config"** from the preset grid to manually configure your own MCP server connection. Supports both stdio and Streamable HTTP transports.

## Tech Stack

- **Next.js 14** – React framework with App Router
- **TypeScript** – Type-safe development
- **MCP SDK 1.18.2** – Official Model Context Protocol client
- **CSS Animations** – Smooth transitions and glassmorphism effects

## Development

\`\`\`bash
# Watch mode
npm run dev

# Type check
npx tsc --noEmit

# Production build
npm run build
\`\`\`

## Deployment

\`\`\`bash
npm run build
npm run start
\`\`\`

Deploy to Vercel, Netlify, or any Node.js hosting platform.

## GPT-5-Codex Preview

Enable **"GPT-5-Codex (Preview) for all clients"** in your MCP environment to experiment with advanced model completions while testing tools and resources.

---

**Made for MCP Training** • Explore the future of AI context protocols 🚀
