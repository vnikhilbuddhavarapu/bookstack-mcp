import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerShelvesResource(
	server: McpServer,
	client: BookStackClient,
) {
	server.resource(
		"bookstack://shelves",
		"bookstack://shelves",
		async (uri) => {
			const logger = new MCPLogger(generateRequestId());
			logger.info("Resource accessed: bookstack://shelves");

			try {
				const result = await client.listShelves(100, 0);

				if (result.data.length === 0) {
					return {
						contents: [
							{
								uri: uri.href,
								mimeType: "text/plain",
								text: "No shelves found.",
							},
						],
					};
				}

				const formatted = result.data
					.map(
						(s) =>
							`- ${s.name} (ID: ${s.id}): ${s.description || "No description"}`,
					)
					.join("\n");

				return {
					contents: [
						{
							uri: uri.href,
							mimeType: "text/plain",
							text: `BookStack Shelves (${result.total} total):\n\n${formatted}`,
						},
					],
				};
			} catch (error) {
				const msg =
					error instanceof Error ? error.message : String(error);
				logger.error("shelves resource failed", { error: msg });
				return {
					contents: [
						{
							uri: uri.href,
							mimeType: "text/plain",
							text: `Error loading shelves: ${msg}`,
						},
					],
				};
			}
		},
	);
}
