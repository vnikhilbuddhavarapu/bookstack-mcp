import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerDeletePageTool(
  server: McpServer,
  client: BookStackClient,
) {
  server.tool(
    "delete_page",
    {
      id: z
        .number()
        .int()
        .positive()
        .describe(
          "ID of the page to delete (required). Use list_pages or search_content to find valid IDs.",
        ),
      confirm: z
        .boolean()
        .describe(
          "Safety flag - must be explicitly set to true to proceed with deletion",
        ),
    },
    async ({ id, confirm }: { id: number; confirm: boolean }) => {
      const logger = new MCPLogger(generateRequestId());
      logger.info("Tool invoked: delete_page", { id, confirm });

      if (!confirm) {
        return {
          content: [
            {
              type: "text" as const,
              text: "Deletion not confirmed. Set confirm to true to delete the page.",
            },
          ],
        };
      }

      try {
        await client.deletePage(id);

        return {
          content: [
            {
              type: "text" as const,
              text: `Page ${id} deleted successfully.`,
            },
          ],
        };
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        logger.error("delete_page failed", { id, error: msg });
        return {
          content: [
            {
              type: "text" as const,
              text: `Error deleting page ${id}: ${msg}`,
            },
          ],
          isError: true,
        };
      }
    },
  );
}
