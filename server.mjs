#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { version } = require("./package.json");

const testMode = process.env.MCP_TEST_MODE === "true";

const baseUrl = process.env.CLAUDE_MCP_BASE_URL;
const apiKey = process.env.CLAUDE_MCP_API_KEY;
const defaultModel = process.env.CLAUDE_MCP_MODEL || "claude-sonnet-4-5";
const anthropicVersion = process.env.CLAUDE_MCP_ANTHROPIC_VERSION || "2023-06-01";
const timeoutMs = Number.parseInt(process.env.CLAUDE_MCP_TIMEOUT_MS || "60000", 10);

if (String(timeoutMs) !== (process.env.CLAUDE_MCP_TIMEOUT_MS || "60000").trim()) {
  console.error("CLAUDE_MCP_TIMEOUT_MS must be a plain integer (e.g. 60000).");
  process.exit(1);
}

if (!testMode && (!baseUrl || !apiKey)) {
  console.error("Missing CLAUDE_MCP_BASE_URL or CLAUDE_MCP_API_KEY.");
  process.exit(1);
}

if (!Number.isFinite(timeoutMs) || timeoutMs < 1000) {
  console.error("CLAUDE_MCP_TIMEOUT_MS must be an integer >= 1000.");
  process.exit(1);
}

const resolvedMessagesUrl = (() => {
  if (testMode) return "https://test.example.com/messages";
  const trimmed = baseUrl.replace(/\/+$/, "");
  if (trimmed.endsWith("/messages")) {
    return trimmed;
  }
  if (trimmed.endsWith("/v1")) {
    return `${trimmed}/messages`;
  }
  // 非标路径（如 /v2/chat/completions）无法自动补全，发出警告
  if (/\/v\d+\/(?!messages(?:\/|$))/.test(trimmed)) {
    console.error(`[mcp-model-proxy] Warning: CLAUDE_MCP_BASE_URL "${trimmed}" looks like a non-standard path. Appending /v1/messages may produce an incorrect URL. Set the full URL ending with /messages to suppress this warning.`);
  }
  return `${trimmed}/v1/messages`;
})();

const server = new McpServer({
  name: "mcp-model-proxy",
  version
});

server.tool(
  "ask_model",
  "Call a model via the local MCP server. Sends a prompt to an upstream service compatible with the Claude Messages API and returns the text response.",
  {
    prompt: z.string().min(1),
    system: z.string().optional(),
    model: z.string().min(1).optional(),
    maxTokens: z.number().int().min(1).max(65536).optional().default(1024)
  },
  async ({ prompt, system, model, maxTokens }) => {
    // 测试模式返回模拟数据
    if (testMode) {
      const result = {
        model: model || defaultModel,
        stop_reason: "end_turn",
        usage: {
          input_tokens: prompt.length,
          output_tokens: 100
        },
        text: `[TEST MODE] This is a simulated response. Your prompt was: ${prompt.substring(0, 50)}${prompt.length > 50 ? "..." : ""}`
      };
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2)
          }
        ]
      };
    }
    
    const payload = {
      model: model || defaultModel,
      max_tokens: maxTokens,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    };

    if (system) {
      payload.system = system;
    }

    let response;

    try {
      response = await fetch(resolvedMessagesUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": anthropicVersion
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (error) {
      if (error?.name === "TimeoutError") {
        throw new Error(`Request timed out after ${timeoutMs}ms`);
      }
      throw error;
    }

    const bodyText = await response.text();
    let body;

    try {
      body = JSON.parse(bodyText);
    } catch {
      body = { raw: bodyText };
    }

    if (!response.ok || body?.type === "error" || (body?.error && typeof body.error === "object")) {
      const errorMessage =
        body?.error?.message ||
        body?.message ||
        body?.raw ||
        `Upstream request failed with status ${response.status}`;
      throw new Error(errorMessage);
    }

    const text = Array.isArray(body?.content)
      ? body.content
          .filter((item) => item?.type === "text")
          .map((item) => item.text)
          .join("\n")
          .trim()
      : "";

    const result = {
      model: body?.model || payload.model,
      stop_reason: body?.stop_reason || null,
      usage: body?.usage || null,
      text
    };

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("[mcp-model-proxy] MCP server started. Tool: ask_model");
