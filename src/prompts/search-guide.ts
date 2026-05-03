import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerSearchGuidePrompt(server: McpServer) {
	server.prompt("search_guide", {}, () => ({
		messages: [
			{
				role: "user" as const,
				content: {
					type: "text" as const,
					text: [
						"BookStack Search Guide",
						"",
						"BookStack supports advanced search syntax:",
						"",
						"Basic search:",
						'  search_content query="your search terms"',
						"",
						"Search operators:",
						"  {in_name:term}     - Search only in names/titles",
						"  {in_body:term}     - Search only in body content",
						"  {in_title:term}    - Same as in_name",
						"  {type:page}        - Filter by type (page, chapter, book, bookshelf)",
						"  {created_by:me}    - Filter by creator",
						"  {updated_by:me}    - Filter by last updater",
						"  {owned_by:me}      - Filter by owner",
						"  {is_restricted}    - Only restricted content",
						"  [tag_name]         - Filter by tag name",
						"  [tag_name=value]   - Filter by tag name and value",
						"",
						"Examples:",
						'  search_content query="security policies"',
						'  search_content query="onboarding {type:page}"',
						'  search_content query="{in_name:API} {type:page}"',
						'  search_content query="[Category=Top Content]"',
						"",
						"Tips:",
						"  - Use get_page to read full content after finding results",
						"  - Use get_book to see the full structure of a book",
						"  - Combine operators for precise filtering",
					].join("\n"),
				},
			},
		],
	}));
}
