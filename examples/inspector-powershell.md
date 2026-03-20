# MCP Inspector PowerShell 示例

这份示例文件演示如何在 Windows PowerShell 中调用 `mcp-model-proxy`。

## 1. 进入项目目录

```powershell
Set-Location /path/to/mcp-model-proxy
```

## 2. 设置环境变量

```powershell
$env:CLAUDE_MCP_BASE_URL = "https://your-base-url"
$env:CLAUDE_MCP_API_KEY = "your-token"
$env:CLAUDE_MCP_MODEL = "claude-sonnet-4-5"
$env:CLAUDE_MCP_ANTHROPIC_VERSION = "2023-06-01"
```

## 3. 用 Inspector 调用工具

```powershell
npx @modelcontextprotocol/inspector --cli `
  node /path/to/mcp-model-proxy/server.mjs `
  --method tools/call `
  --tool-name ask_model `
  --tool-arg "prompt=介绍一下你自己"
```

## 4. 指定其他问题

```powershell
npx @modelcontextprotocol/inspector --cli `
  node /path/to/mcp-model-proxy/server.mjs `
  --method tools/call `
  --tool-name ask_model `
  --tool-arg "prompt=还能用其他模型吗"
```

## 5. 常见误区

不要直接在 PowerShell 里输入自然语言，比如：

```powershell
你好能用其他模型吗
```

这会被 PowerShell 当成命令，而不是发给 Claude 的 prompt。

正确做法是始终把问题放进：

```text
--tool-arg "prompt=..."
```
