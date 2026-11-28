import { describe, expect, it } from "vitest";
import { createServer } from "../src/server";

describe("createServer", () => {
  // The concurrency test only notices a shared server when calls overlap, which
  // a tool as quick as greet doesn't cause. This catches it every time.
  it("builds a new McpServer on every call", () => {
    expect(createServer()).not.toBe(createServer());
  });
});
