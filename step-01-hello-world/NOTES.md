Live MCP URL: https://learn-mcp-step-01.sharoonmasih43.workers.dev/mcp

# Step 01: Notes

A stateless remote MCP server on Cloudflare Workers with two tools and no auth. Anyone who has the URL can call it.

## Tools

| Tool | Input | Result |
| --- | --- | --- |
| `greet` | `name` (required, 1 to 100 characters) | A greeting that says the Stockroom server is reachable |
| `get_time` | `timezone` (IANA name) | The current local and UTC time. With no timezone, or an unknown one, it returns an error that tells the model to ask the user and retry |

## Files

- `src/index.ts`: creates the handler once and exports the Worker.
- `src/server.ts`: the factory that builds a new `McpServer` for every request.
- `src/tools/`: one file per tool.
- `test/`: the two tests.
- `wrangler.jsonc`, `tsconfig.json`, `vitest.config.ts`: Worker, type-check and test settings.

## Run it locally

Run every command from `step-01-hello-world/`.

```powershell
npm ci
```

```powershell
npm run dev
```

The server listens at `http://localhost:8787/mcp`. In a second terminal, start the MCP Inspector and connect to that URL with Streamable HTTP:

```powershell
npx @modelcontextprotocol/inspector@2.17.0
```

## Test it

```powershell
npm test
```

```powershell
npm run typecheck
```

- `test/greet.test.ts` sends 20 concurrent `tools/call` requests to `greet` and checks that each reply has its own name.
- `test/server.test.ts` checks that `createServer()` returns a new server on every call.

## Deploy it

Log in once, then deploy:

```powershell
npx wrangler login
```

```powershell
npm run deploy
```

The Worker is named `learn-mcp-step-01`. The MCP URL is the address Wrangler prints, plus `/mcp`. Opening it in a browser returns 405, which is expected.

## Why the server is built inside the factory

An `McpServer` can be connected to only one request at a time. With one shared server, a request that arrives while another is still running fails with HTTP 500. I tried it: the 20-call test still passed with a shared server because `greet` is so fast that the calls never overlap, and it failed once `greet` waited 20 ms. That is why `test/server.test.ts` exists.

## npm problem on this machine

npm 11.5.2 crashed on a fresh install, and a later `npm install` left out a native package the test runner needs. Use `npm ci` to install. To add a package:

```powershell
npx -y npm@latest install <package>
```

```powershell
npm ci
```
