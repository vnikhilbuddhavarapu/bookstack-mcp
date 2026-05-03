import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerCreateBookTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"create_book",
		{
			name: z.string().max(255).describe("Name of the book"),
			description: z.string().max(1900).optional().describe("Description of the book"),
		},
		async ({ name, description }: { name: string; description?: string }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: create_book", { name });

			try {
				const book = await client.createBook(name, description);

				return {
					content: [
						{
							type: "text" as const,
							text: `Book created successfully.\nID: ${book.id}\nName: ${book.name}\nSlug: ${book.slug}`,
						},
					],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("create_book failed", { name, error: msg });
				return {
					content: [{ type: "text" as const, text: `Error creating book: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
