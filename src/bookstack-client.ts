/**
 * BookStack REST API Client
 * Wraps the BookStack API v1 with typed methods for all content operations.
 * Authentication uses Token-based auth: Authorization: Token <token_id>:<token_secret>
 *
 * API Reference: https://demo.bookstackapp.com/api/docs
 */

import { MCPLogger } from "./shared/utils";

/**
 * Common types for BookStack API responses
 */

export interface BookStackListResponse<T> {
  data: T[];
  total: number;
}

export interface BookListItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  owned_by: number;
  cover: { id: number; name: string; url: string } | null;
}

export interface BookDetail {
  id: number;
  type: string;
  name: string;
  slug: string;
  description: string;
  description_html: string;
  created_at: string;
  updated_at: string;
  created_by: UserRef;
  updated_by: UserRef;
  owned_by: UserRef;
  default_template_id: number | null;
  cover: { id: number; name: string; url: string } | null;
  contents: ContentItem[];
  tags: Tag[];
}

export interface ContentItem {
  id: number;
  name: string;
  slug: string;
  book_id: number;
  priority: number;
  created_at: string;
  updated_at: string;
  url: string;
  type: "chapter" | "page";
  pages?: ContentItem[];
}

export interface ChapterListItem {
  id: number;
  book_id: number;
  name: string;
  slug: string;
  description: string;
  priority: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  owned_by: number;
  book_slug: string;
}

export interface ChapterDetail {
  id: number;
  type: string;
  book_id: number;
  name: string;
  slug: string;
  description: string;
  description_html: string;
  priority: number;
  created_at: string;
  updated_at: string;
  created_by: UserRef;
  updated_by: UserRef;
  owned_by: UserRef;
  default_template_id: number | null;
  book_slug: string;
  pages: PageListItem[];
  tags: Tag[];
}

export interface PageListItem {
  id: number;
  book_id: number;
  chapter_id: number | null;
  name: string;
  slug: string;
  priority: number;
  draft: boolean;
  revision_count: number;
  template: boolean;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  owned_by: number;
  editor: string;
  book_slug: string;
}

export interface PageDetail {
  id: number;
  type: string;
  book_id: number;
  chapter_id: number | null;
  name: string;
  slug: string;
  html: string;
  raw_html: string;
  markdown: string;
  priority: number;
  draft: boolean;
  revision_count: number;
  template: boolean;
  editor: string;
  created_at: string;
  updated_at: string;
  created_by: UserRef;
  updated_by: UserRef;
  owned_by: UserRef;
  tags: Tag[];
}

export interface ShelfListItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  owned_by: number;
  cover: { id: number; name: string; url: string } | null;
}

export interface ShelfDetail {
  id: number;
  type: string;
  name: string;
  slug: string;
  description: string;
  description_html: string;
  created_at: string;
  updated_at: string;
  created_by: UserRef;
  updated_by: UserRef;
  owned_by: UserRef;
  cover: { id: number; name: string; url: string } | null;
  books: BookListItem[];
  tags: Tag[];
}

export interface SearchResult {
  id: number;
  name: string;
  slug: string;
  type: "bookshelf" | "book" | "chapter" | "page";
  url: string;
  book_id?: number;
  chapter_id?: number;
  draft?: boolean;
  template?: boolean;
  created_at: string;
  updated_at: string;
  tags: Tag[];
  book?: { id: number; name: string; slug: string };
  chapter?: { id: number; name: string; slug: string };
  preview_html: { name: string; content: string };
}

export interface UserRef {
  id: number;
  name: string;
  slug: string;
}

export interface Tag {
  name: string;
  value: string;
  order: number;
}

export interface CreatePageParams {
  book_id?: number;
  chapter_id?: number;
  name: string;
  html?: string;
  markdown?: string;
  tags?: { name: string; value: string }[];
}

export interface UpdatePageParams {
  name?: string;
  html?: string;
  markdown?: string;
  book_id?: number;
  chapter_id?: number;
  tags?: { name: string; value: string }[];
}

/**
 * BookStack API Client
 */
export class BookStackClient {
  private baseUrl: string;
  private token: string;
  private logger: MCPLogger;

  constructor(baseUrl: string, token: string, requestId: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.token = token;
    this.logger = new MCPLogger(requestId);
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: Record<string, unknown>,
  ): Promise<T> {
    const url = `${this.baseUrl}/api/${endpoint}`;
    const headers: Record<string, string> = {
      Authorization: `Token ${this.token}`,
      "Content-Type": "application/json",
    };

    const options: RequestInit = { method, headers };
    if (body && (method === "POST" || method === "PUT")) {
      options.body = JSON.stringify(body);
    }

    this.logger.debug("API request", { method, url });

    let response: Response;
    try {
      response = await fetch(url, options);
    } catch (fetchError) {
      const fetchMsg =
        fetchError instanceof Error ? fetchError.message : String(fetchError);
      this.logger.error("API fetch error", { method, url, error: fetchMsg });
      throw new Error(`Failed to connect to BookStack: ${fetchMsg}`);
    }

    if (!response.ok) {
      const errorBody = await response.text();
      let errorMessage: string;
      try {
        const parsed = JSON.parse(errorBody);
        errorMessage = parsed.error?.message || `HTTP ${response.status}`;
      } catch {
        errorMessage = `HTTP ${response.status}: ${errorBody}`;
      }
      this.logger.error("API request failed", {
        method,
        url,
        status: response.status,
        error: errorMessage,
      });
      throw new Error(errorMessage);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json() as Promise<T>;
  }

  // ── Books ──────────────────────────────────────────────────────

  async listBooks(
    count = 50,
    offset = 0,
  ): Promise<BookStackListResponse<BookListItem>> {
    return this.request("GET", `books?count=${count}&offset=${offset}`);
  }

  async getBook(id: number): Promise<BookDetail> {
    return this.request("GET", `books/${id}`);
  }

  async createBook(name: string, description?: string): Promise<BookDetail> {
    const body: Record<string, unknown> = { name };
    if (description) body.description = description;
    return this.request("POST", "books", body);
  }

  // ── Chapters ───────────────────────────────────────────────────

  async listChapters(
    count = 50,
    offset = 0,
  ): Promise<BookStackListResponse<ChapterListItem>> {
    return this.request("GET", `chapters?count=${count}&offset=${offset}`);
  }

  async getChapter(id: number): Promise<ChapterDetail> {
    return this.request("GET", `chapters/${id}`);
  }

  async createChapter(
    bookId: number,
    name: string,
    description?: string,
  ): Promise<ChapterDetail> {
    const body: Record<string, unknown> = { book_id: bookId, name };
    if (description) body.description = description;
    return this.request("POST", "chapters", body);
  }

  // ── Pages ──────────────────────────────────────────────────────

  async listPages(
    count = 50,
    offset = 0,
  ): Promise<BookStackListResponse<PageListItem>> {
    return this.request("GET", `pages?count=${count}&offset=${offset}`);
  }

  async getPage(id: number): Promise<PageDetail> {
    return this.request("GET", `pages/${id}`);
  }

  async createPage(params: CreatePageParams): Promise<PageDetail> {
    return this.request(
      "POST",
      "pages",
      params as unknown as Record<string, unknown>,
    );
  }

  async updatePage(id: number, params: UpdatePageParams): Promise<PageDetail> {
    return this.request(
      "PUT",
      `pages/${id}`,
      params as unknown as Record<string, unknown>,
    );
  }

  async deletePage(id: number): Promise<void> {
    await this.request("DELETE", `pages/${id}`);
  }

  // ── Shelves ────────────────────────────────────────────────────

  async listShelves(
    count = 50,
    offset = 0,
  ): Promise<BookStackListResponse<ShelfListItem>> {
    return this.request("GET", `shelves?count=${count}&offset=${offset}`);
  }

  async getShelf(id: number): Promise<ShelfDetail> {
    return this.request("GET", `shelves/${id}`);
  }

  // ── Search ─────────────────────────────────────────────────────

  async search(
    query: string,
    page = 1,
    count = 20,
  ): Promise<BookStackListResponse<SearchResult>> {
    const encodedQuery = encodeURIComponent(query);
    return this.request(
      "GET",
      `search?query=${encodedQuery}&page=${page}&count=${count}`,
    );
  }
}
