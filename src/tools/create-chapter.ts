import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { BookStackClient } from "../bookstack-client";
import { generateRequestId, MCPLogger } from "../shared/utils";

export function registerCreateChapterTool(
  server: McpServer,
  client: BookStackClient,
) {
  server.tool(
    "create_chapter",
    {
      book_id: z
        .number()
        .int()
        .positive()
        .describe(
          "ID of the parent book (required). Use list_books to find valid IDs.",
        ),
      name: z
        .string()
        .min(1)
        .max(255)
        .describe("Chapter title (required). Example: 'Installation Guide'"),
      description: z
        .string()
        .max(1900)
        .optional()
        .describe("Short description of the chapter contents"),
    },
    async ({
      book_id,
      name,
      description,
    }: {
      book_id: number;
      name: string;
      description?: string;
    }) => {
      const logger = new MCPLogger(generateRequestId());
      logger.info("Tool invoked: create_chapter", { book_id, name });

      try {
        const chapter = await client.createChapter(book_id, name, description);

        return {
          content: [
            {
              type: "text" as const,
              text: `Chapter created successfully.\nID: ${chapter.id}\nName: ${chapter.name}\nBook ID: ${chapter.book_id}\nSlug: ${chapter.slug}`,
            },
          ],
        };
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        logger.error("create_chapter failed", { book_id, name, error: msg });
        return {
          content: [
            { type: "text" as const, text: `Error creating chapter: ${msg}` },
          ],
          isError: true,
        };
      }
    },
  );
}
