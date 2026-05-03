import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { McpAgent } from "agents/mcp";
import { BookStackClient } from "./bookstack-client";
import { generateRequestId, MCPLogger } from "./shared/utils";

import {
  registerListBooksTool,
  registerGetBookTool,
  registerCreateBookTool,
  registerListChaptersTool,
  registerGetChapterTool,
  registerCreateChapterTool,
  registerListPagesTool,
  registerGetPageTool,
  registerCreatePageTool,
  registerUpdatePageTool,
  registerDeletePageTool,
  registerSearchTool,
  registerListShelvesTool,
  registerGetShelfTool,
} from "./tools";

import {
  registerSearchGuidePrompt,
  registerNewPageTemplatePrompt,
  registerDocumentationReviewPrompt,
} from "./prompts";

import {
  registerBooksResource,
  registerShelvesResource,
  registerRecentPagesResource,
} from "./resources";

export class BookStackMCP extends McpAgent<
  Env,
  Record<string, never>,
  Record<string, never>
> {
  server = new McpServer({
    name: "BookStack MCP",
    version: "1.0.0",
  });

  async init() {
    const requestId = generateRequestId();
    const logger = new MCPLogger(requestId);

    const bookstackUrl = this.env.BOOKSTACK_URL;
    const bookstackToken = this.env.BOOKSTACK_TOKEN;

    if (!bookstackUrl || !bookstackToken) {
      logger.error("Missing required environment variables", {
        hasUrl: !!bookstackUrl,
        hasToken: !!bookstackToken,
      });
      throw new Error(
        "Missing required environment variables: BOOKSTACK_URL and BOOKSTACK_TOKEN must be set",
      );
    }

    logger.info("Initializing BookStack MCP", {
      bookstackUrl,
      hasToken: true,
    });

    const client = new BookStackClient(bookstackUrl, bookstackToken, requestId);

    logger.debug("Registering tools...");
    registerListBooksTool(this.server, client);
    registerGetBookTool(this.server, client);
    registerCreateBookTool(this.server, client);
    registerListChaptersTool(this.server, client);
    registerGetChapterTool(this.server, client);
    registerCreateChapterTool(this.server, client);
    registerListPagesTool(this.server, client);
    registerGetPageTool(this.server, client);
    registerCreatePageTool(this.server, client);
    registerUpdatePageTool(this.server, client);
    registerDeletePageTool(this.server, client);
    registerSearchTool(this.server, client);
    registerListShelvesTool(this.server, client);
    registerGetShelfTool(this.server, client);

    logger.debug("Registering prompts...");
    registerSearchGuidePrompt(this.server);
    registerNewPageTemplatePrompt(this.server);
    registerDocumentationReviewPrompt(this.server);

    logger.debug("Registering resources...");
    registerBooksResource(this.server, client);
    registerShelvesResource(this.server, client);
    registerRecentPagesResource(this.server, client);

    logger.info("BookStack MCP initialization complete", {
      toolsRegistered: 14,
      promptsRegistered: 3,
      resourcesRegistered: 3,
    });
  }
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const requestId = generateRequestId();

    const logger = {
      info: (msg: string, ctx: Record<string, unknown>) =>
        console.log(
          JSON.stringify({
            timestamp: new Date().toISOString(),
            level: "INFO",
            requestId,
            message: msg,
            ...ctx,
          }),
        ),
    };

    logger.info("Request received", {
      pathname: url.pathname,
      method: request.method,
    });

    if (url.pathname === "/mcp") {
      return BookStackMCP.serve("/mcp").fetch(request, env, ctx);
    }

    return new Response("Not found", { status: 404 });
  },
};
