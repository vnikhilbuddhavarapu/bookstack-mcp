import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerBooksResource(
	server: McpServer,
	client: BookStackClient,
) {
	server.resource("bookstack://books", "bookstack://books", async (uri) => {
		const logger = new MCPLogger(generateRequestId());
		logger.info("Resource accessed: bookstack://books");

		try {
			const result = await client.listBooks(100, 0);

			const formatted = result.data
				.map(
					(b) =>
						`- ${b.name} (ID: ${b.id}): ${b.description || "No description"}`,
				)
				.join("\n");

			return {
				contents: [
					{
						uri: uri.href,
						mimeType: "text/plain",
						text: `BookStack Books (${result.total} total):\n\n${formatted}`,
					},
				],
			};
		} catch (error) {
			const msg = error instanceof Error ? error.message : String(error);
			logger.error("books resource failed", { error: msg });
			return {
				contents: [
					{
						uri: uri.href,
						mimeType: "text/plain",
						text: `Error loading books: ${msg}`,
					},
				],
			};
		}
	});
}
