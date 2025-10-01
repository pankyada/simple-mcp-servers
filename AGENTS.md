# MCP Server Quickstart (Training Edition)

1. **Prep the workspace**
	- Install the required runtime (Node.js ≥ 18 or Python ≥ 3.11).
	- Create an isolated environment (`nvm use` / `python -m venv .venv`) so trainees can reset easily.

2. **Organize and bootstrap projects**
	- Create top-level `node-servers/` and `python-servers/` directories so trainees can pick their preferred stack.
	- Inside each, add one subfolder per MCP exercise (e.g., `node-servers/vector-search/`, `python-servers/sql-runner/`) and keep naming consistent across cohorts.
	- In each Node subfolder, initialize a fresh package manifest (`npm init -y`) and install the MCP SDK (`npm install @modelcontextprotocol/sdk`).
	- In each Python subfolder, upgrade build tooling (`python -m pip install --upgrade pip setuptools`) and install the MCP SDK (`pip install model-context-protocol`).
	 - Aim for a predictable tree:

		 ```
		 simple-mcp-servers/
			 node-servers/
				 echo-bot/
				 markdown-formatter/
				 timezone-lookup/
			 python-servers/
				 todo-tracker/
				 random-tip-generator/
				 currency-converter/
			 clients/
				 mcp-web-demo/
		 ```

3. **Wire up the server skeleton**
	- Create an entry file (for example `server.ts` or `server.py`) that instantiates an MCP `Tool` server and exposes at least one sample resource/tool.
	- Keep handlers tiny; route business logic to separate modules so trainees can iterate quickly.

4. **Expose capabilities**
	- Define tools, prompts, and resources in configuration (e.g., `mcp.config.json`) with clear names and input/output schemas.
	- Enable the optional preview feature **“GPT-5-Codex (Preview) for all clients”** in your config or admin console before launches so trainees can experiment with advanced completions.

5. **Validate locally**
	- Run the server (`node server.js`, `tsx server.ts`, or `python server.py`) and connect using an MCP-compatible client.
	- Exercise each tool plus the GPT-5-Codex preview path; capture sample requests/responses for trainees.

6. **Package for the cohort**
	- Add a `README` with setup, run, and troubleshooting notes.
	- Commit a reset script (e.g., `npm run reset` or `make clean`) so learners can return to a pristine state after each exercise.

7. **Train and iterate**
	- Distribute the repo (or template) to trainees, run a live walkthrough, then hand off guided practice tasks.
	- Collect feedback on tooling friction and refine the template between cohorts.

> Tip: Pair every code lab with a deploy checklist (lint, tests, config validation) to help trainees build production habits early.
