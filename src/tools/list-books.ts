import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerListBooksTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"list_books",
		{
			count: z.number().min(1).max(100).optional().describe("Number of books to return (default: 50)"),
			offset: z.number().min(0).optional().describe("Offset for pagination (default: 0)"),
		},
		async ({ count, offset }: { count?: number; offset?: number }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: list_books", { count, offset });

			try {
				const result = await client.listBooks(count || 50, offset || 0);

				if (result.data.length === 0) {
					return {
						content: [{ type: "text" as const, text: "No books found." }],
					};
				}

				const formatted = result.data
					.map(
						(b) =>
							`ID: ${b.id}\nName: ${b.name}\nSlug: ${b.slug}\nDescription: ${b.description || "N/A"}`,
					)
					.join("\n\n");

				return {
					content: [
						{
							type: "text" as const,
							text: `Found ${result.total} book(s):\n\n${formatted}`,
						},
					],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("list_books failed", { error: msg });
				return {
					content: [{ type: "text" as const, text: `Error listing books: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
