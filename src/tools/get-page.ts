import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerGetPageTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"get_page",
		{
			id: z.number().describe("The ID of the page to retrieve"),
		},
		async ({ id }: { id: number }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: get_page", { id });

			try {
				const page = await client.getPage(id);

				const tagsFormatted =
					page.tags.length > 0
						? page.tags.map((t) => `${t.name}: ${t.value}`).join(", ")
						: "None";

				const content = page.markdown || page.html;

				const text = [
					`Page: ${page.name} (ID: ${page.id})`,
					`Book ID: ${page.book_id}`,
					`Chapter ID: ${page.chapter_id || "N/A"}`,
					`Slug: ${page.slug}`,
					`Editor: ${page.editor}`,
					`Draft: ${page.draft}`,
					`Revisions: ${page.revision_count}`,
					`Created: ${page.created_at}`,
					`Updated: ${page.updated_at}`,
					`Tags: ${tagsFormatted}`,
					`\nContent:\n${content}`,
				].join("\n");

				return {
					content: [{ type: "text" as const, text }],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("get_page failed", { id, error: msg });
				return {
					content: [{ type: "text" as const, text: `Error getting page ${id}: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
