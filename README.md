# BookStack MCP Server

A remote [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for [BookStack](https://www.bookstackapp.com/), built on [Cloudflare Workers](https://developers.cloudflare.com/workers/) using the [Agents SDK](https://developers.cloudflare.com/agents/). Provides read and write access to BookStack shelves, books, chapters, and pages through MCP tools, prompts, and resources.

## Deploy to Cloudflare Workers

[![Deploy to Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/vnikhilbuddhavarapu/bookstack-mcp)

After deploying, set your secrets:

```bash
npx wrangler secret put BOOKSTACK_URL
npx wrangler secret put BOOKSTACK_TOKEN
```

Your MCP server will be live at `https://bookstack-mcp.<your-subdomain>.workers.dev/mcp`.

## Prerequisites

- Node.js 18+
- A BookStack instance with API access enabled
- An API token from BookStack (Profile > API Tokens > Create Token)

## Quick Start

### Local Development

1. Clone the repository:

```bash
git clone https://github.com/vnikhilbuddhavarapu/bookstack-mcp.git
cd bookstack-mcp
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:

```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` with your BookStack credentials:

```
BOOKSTACK_URL=https://your-bookstack-instance.com
BOOKSTACK_TOKEN=your-token-id:your-token-secret
```

4. Run the development server:

```bash
npm run dev
```

The MCP server will be available at `http://localhost:8787/mcp`.

5. Test with the MCP Inspector:

```bash
npx @modelcontextprotocol/inspector@latest
```

Enter `http://localhost:8787/mcp` in the inspector to connect and test all tools.

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BOOKSTACK_URL` | Yes | Your BookStack instance URL (e.g., `https://bookstack.example.com`) |
| `BOOKSTACK_TOKEN` | Yes | API token in `token_id:token_secret` format |

### Getting a BookStack API Token

1. Log in to your BookStack instance
2. Go to your profile (click your avatar > Edit Profile)
3. Scroll to **API Tokens**
4. Click **Create Token**, set a name and expiry date
5. Copy the **Token ID** and **Token Secret** in the format `token_id:token_secret`

## Features

### Tools (14 Total)

**Read Operations (9 tools):**

- `list_books` - List all books with pagination
- `get_book` - Get book details including its chapter and page tree
- `list_chapters` - List all chapters with pagination
- `get_chapter` - Get chapter details including its pages
- `list_pages` - List all pages with pagination
- `get_page` - Get full page content (HTML and Markdown)
- `search_content` - Full-text search across all content types (shelves, books, chapters, pages)
- `list_shelves` - List all shelves with pagination
- `get_shelf` - Get shelf details including its books

**Write Operations (5 tools):**

- `create_book` - Create a new book
- `create_chapter` - Create a new chapter in a book
- `create_page` - Create a new page in a book or chapter (Markdown or HTML)
- `update_page` - Update page content, title, or move to a different location
- `delete_page` - Delete a page with confirmation protection

### Prompts (3 Total)

- `search_guide` - Guide to BookStack search syntax and operators
- `new_page_template` - Template for creating well-structured documentation pages
- `documentation_review` - Guide for reviewing and improving documentation quality

### Resources (3 Total)

- `bookstack://books` - Live list of all books in the instance
- `bookstack://shelves` - Live list of all shelves
- `bookstack://recent-pages` - Recently updated pages

## Project Structure

```
src/
  index.ts                  # MCP server entry point and request handler
  bookstack-client.ts       # REST API client for BookStack
  shared/
    utils.ts                # Logger and request ID generation
  tools/
    index.ts                # Tool exports
    list-books.ts
    get-book.ts
    create-book.ts
    list-chapters.ts
    get-chapter.ts
    create-chapter.ts
    list-pages.ts
    get-page.ts
    create-page.ts
    update-page.ts
    delete-page.ts
    search.ts
    list-shelves.ts
    get-shelf.ts
  prompts/
    index.ts                # Prompt exports
    search-guide.ts
    new-page-template.ts
    documentation-review.ts
  resources/
    index.ts                # Resource exports
    books-list.ts
    shelves-list.ts
    recent-pages.ts

wrangler.jsonc              # Cloudflare Workers configuration
worker-configuration.d.ts   # Generated TypeScript types
```

## Usage with MCP Clients

### Cloudflare AI Playground

1. Go to [playground.ai.cloudflare.com](https://playground.ai.cloudflare.com/)
2. Enter your deployed MCP server URL (`https://bookstack-mcp.<your-subdomain>.workers.dev/mcp`)
3. Select **Connect** and start using the tools

### Claude Desktop

Add to your Claude Desktop configuration (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "bookstack": {
      "command": "npx",
      "args": [
        "mcp-remote",
        "https://bookstack-mcp.<your-subdomain>.workers.dev/mcp"
      ]
    }
  }
}
```

### Other MCP Clients

Connect to the MCP endpoint:

```
https://bookstack-mcp.<your-subdomain>.workers.dev/mcp
```

## Security

- Store `BOOKSTACK_TOKEN` as a Cloudflare secret, never commit it to code
- The API token inherits permissions from the BookStack user account it belongs to
- API keys are never logged; only `hasToken: true/false` is tracked
- Deploy with HTTPS only (enforced by Cloudflare Workers)

## Documentation

- [BookStack API Reference](https://demo.bookstackapp.com/api/docs)
- [Cloudflare Agents SDK](https://developers.cloudflare.com/agents/)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Build a Remote MCP Server](https://developers.cloudflare.com/agents/guides/remote-mcp-server/)
- [MCP Tools](https://developers.cloudflare.com/agents/model-context-protocol/tools/)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)

## License

MIT
