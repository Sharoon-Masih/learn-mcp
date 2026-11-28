import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const PROTOCOL_VERSION = "2026-07-28";

type GreetReply = {
  id: number;
  result?: { isError?: boolean; structuredContent?: { greeting: string } };
  error?: { code: number; message: string };
};

// A raw 2026-07-28 request: there is no handshake and no session, so each one
// carries everything the server needs.
async function callGreet(id: number, name: string): Promise<GreetReply> {
  const response = await exports.default.fetch("http://localhost/mcp", {
    method: "POST",
    headers: {
      // The handler checks Host, and a request built in a test doesn't get one.
      Host: "localhost",
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": PROTOCOL_VERSION,
      "Mcp-Method": "tools/call",
      "Mcp-Name": "greet",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: {
        name: "greet",
        arguments: { name },
        _meta: {
          "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
          "io.modelcontextprotocol/clientInfo": { name: "vitest", version: "1.0.0" },
          "io.modelcontextprotocol/clientCapabilities": {},
        },
      },
    }),
  });

  const body = await response.text();
  expect(response.status, body).toBe(200);
  return JSON.parse(body) as GreetReply;
}

describe("greet", () => {
  it("gives each of 20 concurrent calls its own name", async () => {
    const names = Array.from({ length: 20 }, (_, index) => `Customer-${index + 1}`);

    const replies = await Promise.all(names.map((name, index) => callGreet(index, name)));

    // Compare the whole greeting: "Customer-1" is also part of "Customer-10".
    expect(
      replies.map((reply) => ({ id: reply.id, greeting: reply.result?.structuredContent?.greeting })),
    ).toEqual(
      names.map((name, index) => ({
        id: index,
        greeting: `Hello, ${name}! Your Stockroom server is reachable.`,
      })),
    );
  });
});
