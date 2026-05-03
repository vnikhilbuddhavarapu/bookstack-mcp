import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerGetBookTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"get_book",
		{
			id: z.number().describe("The ID of the book to retrieve"),
		},
		async ({ id }: { id: number }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: get_book", { id });

			try {
				const book = await client.getBook(id);

				const contentsFormatted = book.contents
					.map((item) => {
						if (item.type === "chapter") {
							const pages = item.pages
								? item.pages
										.map((p) => `    - Page: ${p.name} (ID: ${p.id})`)
										.join("\n")
								: "";
							return `  Chapter: ${item.name} (ID: ${item.id})\n${pages}`;
						}
						return `  Page: ${item.name} (ID: ${item.id})`;
					})
					.join("\n");

				const tagsFormatted =
					book.tags.length > 0
						? book.tags.map((t) => `${t.name}: ${t.value}`).join(", ")
						: "None";

				const text = [
					`Book: ${book.name} (ID: ${book.id})`,
					`Slug: ${book.slug}`,
					`Description: ${book.description || "N/A"}`,
					`Created: ${book.created_at}`,
					`Updated: ${book.updated_at}`,
					`Tags: ${tagsFormatted}`,
					`\nContents:\n${contentsFormatted || "  (empty)"}`,
				].join("\n");

				return {
					content: [{ type: "text" as const, text }],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("get_book failed", { id, error: msg });
				return {
					content: [{ type: "text" as const, text: `Error getting book ${id}: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
