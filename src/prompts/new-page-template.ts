import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerNewPageTemplatePrompt(server: McpServer) {
	server.prompt(
		"new_page_template",
		{
			topic: z.string().describe("The topic for the new page"),
			book_id: z.string().optional().describe("Target book ID"),
			chapter_id: z.string().optional().describe("Target chapter ID"),
		},
		({ topic, book_id, chapter_id }) => ({
			messages: [
				{
					role: "user" as const,
					content: {
						type: "text" as const,
						text: [
							`Create a new BookStack page about: ${topic}`,
							"",
							"Use the create_page tool with the following structure:",
							"",
							`  name: A clear, descriptive title about "${topic}"`,
							book_id ? `  book_id: ${book_id}` : "",
							chapter_id ? `  chapter_id: ${chapter_id}` : "",
							"  markdown: Well-structured content with:",
							"    - A brief introduction",
							"    - Clear headings (## for sections)",
							"    - Bullet points for lists",
							"    - Code blocks where appropriate",
							"    - A summary or next steps section",
							"",
							"Before creating, use list_books or list_chapters to find the right location.",
						]
							.filter(Boolean)
							.join("\n"),
					},
				},
			],
		}),
	);
}
