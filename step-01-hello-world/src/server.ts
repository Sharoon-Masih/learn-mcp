import { McpServer } from "@modelcontextprotocol/server";
import { registerGetTime } from "./tools/get-time";
import { registerGreet } from "./tools/greet";

// The handler calls this for every request. A fresh server each time means
// concurrent requests never share a connection or each other's data.
export function createServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-01", version: "0.1.0" });

  registerGreet(server);
  registerGetTime(server);

  return server;
}
