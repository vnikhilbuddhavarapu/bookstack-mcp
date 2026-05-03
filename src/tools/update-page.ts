import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerUpdatePageTool(
  server: McpServer,
  client: BookStackClient,
) {
  server.tool(
    "update_page",
    {
      id: z
        .number()
        .int()
        .positive()
        .describe(
          "ID of the page to update (required). Use list_pages or search_content to find valid IDs.",
        ),
      name: z
        .string()
        .min(1)
        .max(255)
        .optional()
        .describe("New title for the page"),
      markdown: z
        .string()
        .min(1)
        .optional()
        .describe("Updated content in Markdown format. Preferred over html."),
      html: z
        .string()
        .min(1)
        .optional()
        .describe("Updated content in HTML format"),
      book_id: z
        .number()
        .int()
        .positive()
        .optional()
        .describe(
          "Move page to a different book by providing the target book ID",
        ),
      chapter_id: z
        .number()
        .int()
        .positive()
        .optional()
        .describe(
          "Move page to a different chapter by providing the target chapter ID",
        ),
    },
    async ({
      id,
      name,
      markdown,
      html,
      book_id,
      chapter_id,
    }: {
      id: number;
      name?: string;
      markdown?: string;
      html?: string;
      book_id?: number;
      chapter_id?: number;
    }) => {
      const logger = new MCPLogger(generateRequestId());
      logger.info("Tool invoked: update_page", { id, name });

      try {
        const page = await client.updatePage(id, {
          name,
          markdown,
          html,
          book_id,
          chapter_id,
        });

        return {
          content: [
            {
              type: "text" as const,
              text: `Page updated successfully.\nID: ${page.id}\nName: ${page.name}\nRevisions: ${page.revision_count}`,
            },
          ],
        };
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        logger.error("update_page failed", { id, error: msg });
        return {
          content: [
            {
              type: "text" as const,
              text: `Error updating page ${id}: ${msg}`,
            },
          ],
          isError: true,
        };
      }
    },
  );
}
