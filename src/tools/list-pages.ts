import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerListPagesTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"list_pages",
		{
			count: z.number().min(1).max(100).optional().describe("Number of pages to return (default: 50)"),
			offset: z.number().min(0).optional().describe("Offset for pagination (default: 0)"),
		},
		async ({ count, offset }: { count?: number; offset?: number }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: list_pages", { count, offset });

			try {
				const result = await client.listPages(count || 50, offset || 0);

				if (result.data.length === 0) {
					return {
						content: [{ type: "text" as const, text: "No pages found." }],
					};
				}

				const formatted = result.data
					.map(
						(p) =>
							`ID: ${p.id}\nName: ${p.name}\nBook ID: ${p.book_id}\nChapter ID: ${p.chapter_id || "N/A"}\nDraft: ${p.draft}`,
					)
					.join("\n\n");

				return {
					content: [
						{
							type: "text" as const,
							text: `Found ${result.total} page(s):\n\n${formatted}`,
						},
					],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("list_pages failed", { error: msg });
				return {
					content: [{ type: "text" as const, text: `Error listing pages: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
