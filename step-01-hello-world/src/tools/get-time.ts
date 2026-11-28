import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Optional in the schema so that a missing value reaches the handler, which can
// explain how to recover. A Worker cannot know the user's local timezone.
const inputSchema = z.object({
  timezone: z
    .string()
    .trim()
    .max(64)
    .optional()
    .describe(
      "IANA timezone name, for example \"Asia/Karachi\", \"Europe/London\" or \"UTC\". " +
        "If you don't know which one the user means, ask them.",
    ),
});

const outputSchema = z.object({
  timezone: z.string(),
  localTime: z.string().describe("Date and time in that timezone, with its UTC offset"),
  utcTime: z.string().describe("The same instant as an ISO 8601 UTC timestamp"),
});

const HOW_TO_RETRY =
  "Ask the user which timezone they want, then call get_time again with an IANA name such as \"Asia/Karachi\" or \"UTC\".";

function formatInZone(date: Date, timeZone: string): string | undefined {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "longOffset",
    }).format(date);
  } catch (error) {
    // Intl throws RangeError for a timezone it doesn't recognize.
    if (error instanceof RangeError) return undefined;
    throw error;
  }
}

function toolError(message: string) {
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true,
  };
}

export function registerGetTime(server: McpServer): void {
  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Get the current date and time in a given timezone. " +
        "Always pass `timezone`; if the user hasn't said which one, ask them first.",
      inputSchema,
      outputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async ({ timezone }) => {
      if (!timezone) {
        return toolError(`No timezone was given. ${HOW_TO_RETRY}`);
      }

      const now = new Date();
      const localTime = formatInZone(now, timezone);
      if (!localTime) {
        return toolError(`"${timezone}" is not a recognized timezone. ${HOW_TO_RETRY}`);
      }

      const result = { timezone, localTime, utcTime: now.toISOString() };
      return {
        content: [{ type: "text", text: `${localTime} (${timezone})` }],
        structuredContent: result,
      };
    },
  );
}
