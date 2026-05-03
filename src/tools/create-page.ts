import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerCreatePageTool(
  server: McpServer,
  client: BookStackClient,
) {
  server.tool(
    "create_page",
    {
      name: z
        .string()
        .min(1)
        .max(255)
        .describe("Page title (required). Example: 'Getting Started Guide'"),
      book_id: z
        .number()
        .int()
        .positive()
        .optional()
        .describe(
          "ID of the parent book. Required if chapter_id is not set. Use list_books to find valid IDs.",
        ),
      chapter_id: z
        .number()
        .int()
        .positive()
        .optional()
        .describe(
          "ID of the parent chapter. Required if book_id is not set. Use list_chapters to find valid IDs.",
        ),
      markdown: z
        .string()
        .min(1)
        .optional()
        .describe(
          "Page content in Markdown format (required if html is not set). Preferred over html.",
        ),
      html: z
        .string()
        .min(1)
        .optional()
        .describe(
          "Page content in HTML format. Only use if markdown is not provided.",
        ),
    },
    async ({
      name,
      book_id,
      chapter_id,
      markdown,
      html,
    }: {
      name: string;
      book_id?: number;
      chapter_id?: number;
      markdown?: string;
      html?: string;
    }) => {
      const logger = new MCPLogger(generateRequestId());
      logger.info("Tool invoked: create_page", { name, book_id, chapter_id });

      if (!book_id && !chapter_id) {
        return {
          content: [
            {
              type: "text" as const,
              text: "Error: Either book_id or chapter_id must be provided.",
            },
          ],
          isError: true,
        };
      }

      if (!markdown && !html) {
        return {
          content: [
            {
              type: "text" as const,
              text: "Error: Either markdown or html content must be provided.",
            },
          ],
          isError: true,
        };
      }

      try {
        const page = await client.createPage({
          name,
          book_id,
          chapter_id,
          markdown,
          html,
        });

        return {
          content: [
            {
              type: "text" as const,
              text: `Page created successfully.\nID: ${page.id}\nName: ${page.name}\nBook ID: ${page.book_id}\nChapter ID: ${page.chapter_id || "N/A"}\nSlug: ${page.slug}`,
            },
          ],
        };
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        logger.error("create_page failed", { name, error: msg });
        return {
          content: [
            { type: "text" as const, text: `Error creating page: ${msg}` },
          ],
          isError: true,
        };
      }
    },
  );
}
