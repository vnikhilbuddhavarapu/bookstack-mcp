import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerRecentPagesResource(
	server: McpServer,
	client: BookStackClient,
) {
	server.resource(
		"bookstack://recent-pages",
		"bookstack://recent-pages",
		async (uri) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Resource accessed: bookstack://recent-pages");

			try {
				const result = await client.listPages(20, 0);

				const sorted = result.data.sort(
					(a, b) =>
						new Date(b.updated_at).getTime() -
						new Date(a.updated_at).getTime(),
				);

				const formatted = sorted
					.map(
						(p) =>
							`- ${p.name} (ID: ${p.id}, Book: ${p.book_id}, Updated: ${p.updated_at})`,
					)
					.join("\n");

				return {
					contents: [
						{
							uri: uri.href,
							mimeType: "text/plain",
							text: `Recently Updated Pages:\n\n${formatted}`,
						},
					],
				};
			} catch (error) {
				const msg =
					error instanceof Error ? error.message : String(error);
				logger.error("recent-pages resource failed", { error: msg });
				return {
					contents: [
						{
							uri: uri.href,
							mimeType: "text/plain",
							text: `Error loading recent pages: ${msg}`,
						},
					],
				};
			}
		},
	);
}
