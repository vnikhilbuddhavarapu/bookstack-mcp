import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerGetShelfTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"get_shelf",
		{
			id: z.number().describe("The ID of the shelf to retrieve"),
		},
		async ({ id }: { id: number }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: get_shelf", { id });

			try {
				const shelf = await client.getShelf(id);

				const booksFormatted =
					shelf.books.length > 0
						? shelf.books
								.map((b) => `  - ${b.name} (ID: ${b.id})`)
								.join("\n")
						: "  (no books)";

				const tagsFormatted =
					shelf.tags.length > 0
						? shelf.tags.map((t) => `${t.name}: ${t.value}`).join(", ")
						: "None";

				const text = [
					`Shelf: ${shelf.name} (ID: ${shelf.id})`,
					`Slug: ${shelf.slug}`,
					`Description: ${shelf.description || "N/A"}`,
					`Created: ${shelf.created_at}`,
					`Updated: ${shelf.updated_at}`,
					`Tags: ${tagsFormatted}`,
					`\nBooks:\n${booksFormatted}`,
				].join("\n");

				return {
					content: [{ type: "text" as const, text }],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("get_shelf failed", { id, error: msg });
				return {
					content: [{ type: "text" as const, text: `Error getting shelf ${id}: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
