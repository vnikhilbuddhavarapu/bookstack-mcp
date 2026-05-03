import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerSearchTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"search_content",
		{
			query: z.string().describe("Search query (supports BookStack search syntax)"),
			page: z.number().min(1).optional().describe("Page number for results (default: 1)"),
			count: z.number().min(1).max(100).optional().describe("Results per page (default: 20)"),
		},
		async ({ query, page, count }: { query: string; page?: number; count?: number }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: search_content", { query, page, count });

			try {
				const result = await client.search(query, page || 1, count || 20);

				if (result.data.length === 0) {
					return {
						content: [
							{
								type: "text" as const,
								text: `No results found for: "${query}"`,
							},
						],
					};
				}

				const formatted = result.data
					.map((item) => {
						const location =
							item.book
								? `Book: ${item.book.name}${item.chapter ? ` > Chapter: ${item.chapter.name}` : ""}`
								: "";
						return [
							`[${item.type.toUpperCase()}] ${item.name} (ID: ${item.id})`,
							location ? `  Location: ${location}` : "",
							item.preview_html?.content
								? `  Preview: ${item.preview_html.content.replace(/<[^>]*>/g, "").substring(0, 200)}`
								: "",
						]
							.filter(Boolean)
							.join("\n");
					})
					.join("\n\n");

				return {
					content: [
						{
							type: "text" as const,
							text: `Found ${result.total} result(s) for "${query}":\n\n${formatted}`,
						},
					],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("search_content failed", { query, error: msg });
				return {
					content: [{ type: "text" as const, text: `Error searching: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
