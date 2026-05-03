import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerGetChapterTool(
	server: McpServer,
	client: BookStackClient,
) {
	server.tool(
		"get_chapter",
		{
			id: z.number().describe("The ID of the chapter to retrieve"),
		},
		async ({ id }: { id: number }) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Tool invoked: get_chapter", { id });

			try {
				const chapter = await client.getChapter(id);

				const pagesFormatted =
					chapter.pages.length > 0
						? chapter.pages
								.map((p) => `  - ${p.name} (ID: ${p.id}, Priority: ${p.priority})`)
								.join("\n")
						: "  (no pages)";

				const tagsFormatted =
					chapter.tags.length > 0
						? chapter.tags.map((t) => `${t.name}: ${t.value}`).join(", ")
						: "None";

				const text = [
					`Chapter: ${chapter.name} (ID: ${chapter.id})`,
					`Book ID: ${chapter.book_id}`,
					`Slug: ${chapter.slug}`,
					`Description: ${chapter.description || "N/A"}`,
					`Created: ${chapter.created_at}`,
					`Updated: ${chapter.updated_at}`,
					`Tags: ${tagsFormatted}`,
					`\nPages:\n${pagesFormatted}`,
				].join("\n");

				return {
					content: [{ type: "text" as const, text }],
				};
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error);
				logger.error("get_chapter failed", { id, error: msg });
				return {
					content: [{ type: "text" as const, text: `Error getting chapter ${id}: ${msg}` }],
					isError: true,
				};
			}
		},
	);
}
