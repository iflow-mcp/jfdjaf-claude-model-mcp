# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-03-21

### Added

- Added a local MCP server implementation in `server.mjs`
- Added the `ask_model` MCP tool for forwarding requests to a Claude-compatible upstream
- Added environment-variable based configuration for base URL, API key, default model, and Anthropic version
- Added configurable upstream request timeout via `CLAUDE_MCP_TIMEOUT_MS`
- Added a detailed `README.md` covering architecture, validation, troubleshooting, and publishing guidance
- Added `.env.example` for safe local configuration setup
- Added `examples/mcp-client-config.windows.json` and `examples/mcp-client-config.macos.json` for MCP client registration
- Added `examples/inspector-powershell.md` for PowerShell-based MCP Inspector usage
- Added `.gitignore` rules suitable for public repository publishing
- Added `LICENSE` with MIT terms
- Added stderr startup log output for easier first-run verification

### Notes

- The public repository should include only the reusable project files in `/path/to/mcp-model-proxy/`
- Local machine files, editor user settings, and any file containing real tokens should stay out of version control
