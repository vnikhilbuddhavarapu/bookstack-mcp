import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerDocumentationReviewPrompt(server: McpServer) {
	server.prompt(
		"documentation_review",
		{
			page_id: z.string().describe("The ID of the page to review"),
		},
		({ page_id }) => ({
			messages: [
				{
					role: "user" as const,
					content: {
						type: "text" as const,
						text: [
							`Review the documentation page with ID ${page_id}.`,
							"",
							"Steps:",
							`1. Use get_page with id=${page_id} to read the content`,
							"2. Evaluate the page on these criteria:",
							"   - Clarity: Is the content easy to understand?",
							"   - Completeness: Are there missing sections or gaps?",
							"   - Structure: Are headings, lists, and sections well-organized?",
							"   - Accuracy: Does the content appear technically correct?",
							"   - Actionability: Can readers follow the instructions?",
							"3. Provide specific suggestions for improvement",
							"4. If updates are needed, use update_page to apply them",
						].join("\n"),
					},
				},
			],
		}),
	);
}
