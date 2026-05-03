import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerListChaptersTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"list_chapters",
		{
			count: z.number().min(1).max(100).optional().describe("Number of chapters to return (default: 50)"),
			offset: z.number().min(0).optional().describe("Offset for pagination (default: 0)"),
		},
		async ({ count, offset }: { count?: number; offset?: number }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: list_chapters", { count, offset });

			try {
				const result = await client.listChapters(count || 50, offset || 0);

				if (result.data.length === 0) {
					return {
						content: [{ type: "text" as const, text: "No chapters found." }],
					};
				}

				const formatted = result.data
					.map(
						(c) =>
							`ID: ${c.id}\nName: ${c.name}\nBook ID: ${c.book_id}\nDescription: ${c.description || "N/A"}`,
					)
					.join("\n\n");

				return {
					content: [
						{
							type: "text" as const,
							text: `Found ${result.total} chapter(s):\n\n${formatted}`,
						},
					],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("list_chapters failed", { error: msg });
				return {
					content: [{ type: "text" as const, text: `Error listing chapters: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
