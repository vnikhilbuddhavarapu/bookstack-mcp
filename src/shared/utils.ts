/**
 * Shared utilities for BookStack MCP Server
 * Logging, request ID generation, and common helpers
 */

/**
 * Generate unique request ID for tracing
 */
export function generateRequestId(): string {
	return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Structured logger for MCP operations
 */
export class MCPLogger {
	private requestId: string;

	constructor(requestId: string) {
		this.requestId = requestId;
	}

	private log(
		level: string,
		message: string,
		context?: Record<string, unknown>,
	) {
		const logEntry = {
			timestamp: new Date().toISOString(),
			level,
			requestId: this.requestId,
			message,
			...context,
		};
		console.log(JSON.stringify(logEntry));
	}

	info(message: string, context?: Record<string, unknown>) {
		this.log("INFO", message, context);
	}

	warn(message: string, context?: Record<string, unknown>) {
		this.log("WARN", message, context);
	}

	error(message: string, context?: Record<string, unknown>) {
		this.log("ERROR", message, context);
	}

	debug(message: string, context?: Record<string, unknown>) {
		this.log("DEBUG", message, context);
	}
}
