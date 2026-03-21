# mcp-model-proxy 使用说明书

## 这东西是干什么的

你有一个 AI 模型的 API（比如 Claude 的中转服务），但你用的编辑器（比如 Claude Code、Cursor）不能直接填 API 地址——它只支持 MCP 协议。

这个工具就是个翻译层：**把你的 API 包装成编辑器能识别的 MCP 工具**。

```
你的编辑器  →→→  mcp-model-proxy  →→→  你的模型 API
```

---

## 第一步：确认你有什么

你需要准备三样东西：

| 需要 | 示例 |
|------|------|
| API 地址 | `https://your-api.com` |
| API Key | `sk-xxxxxxxx` |
| 模型名 | `claude-sonnet-4-5` |

如果你用的是官方 Claude API，这三样都能在 Anthropic Console 找到。

---

## 第二步：安装

确认电脑装了 Node.js 18 或以上版本：

```bash
node -v
```

显示 `v18.x.x` 或更高就行。然后进入项目目录，安装依赖：

```bash
npm install
```

---

## 第三步：告诉它你的 API 信息

**Windows PowerShell：**

```powershell
$env:CLAUDE_MCP_BASE_URL = \"https://你的API地址\"
$env:CLAUDE_MCP_API_KEY  = \"你的Key\"
$env:CLAUDE_MCP_MODEL    = \"claude-sonnet-4-5\"
```

**macOS / Linux：**

```bash
export CLAUDE_MCP_BASE_URL=\"https://你的API地址\"
export CLAUDE_MCP_API_KEY=\"你的Key\"
export CLAUDE_MCP_MODEL=\"claude-sonnet-4-5\"
```

> 这三行只在当前终端窗口有效，关掉就没了。想永久保存，在项目根目录新建一个 `.env` 文件（已在 `.gitignore` 里，不会提交到 GitHub）。

---

## 第四步：验证 API 能不能用

**Windows PowerShell：**

```powershell
curl.exe -sS -X POST \"https://你的API地址/v1/messages\" `
  -H \"x-api-key: 你的Key\" `
  -H \"anthropic-version: 2023-06-01\" `
  -H \"content-type: application/json\" `
  --data-raw '{\"model\":\"claude-sonnet-4-5\",\"max_tokens\":64,\"messages\":[{\"role\":\"user\",\"content\":\"请只回复OK\"}]}'
```

**macOS / Linux：**

```bash
curl -sS -X POST \"https://你的API地址/v1/messages\" \
  -H \"x-api-key: 你的Key\" \
  -H \"anthropic-version: 2023-06-01\" \
  -H \"content-type: application/json\" \
  --data-raw '{\"model\":\"claude-sonnet-4-5\",\"max_tokens\":64,\"messages\":[{\"role\":\"user\",\"content\":\"请只回复OK\"}]}'
```

返回里有 `\"text\": \"OK\"` 就说明 API 没问题。

---

## 第五步：接入编辑器

**Windows（Claude Code）：**

```json
{
  \"mcpServers\": {
    \"mcp-model-proxy\": {
      \"command\": \"cmd\",
      \"args\": [\"/c\", \"node\", \"C:\\你的路径\\mcp-model-proxy\\server.mjs\"],
      \"env\": {
        \"CLAUDE_MCP_BASE_URL\": \"https://你的API地址\",
        \"CLAUDE_MCP_API_KEY\": \"你的Key\",
        \"CLAUDE_MCP_MODEL\": \"claude-sonnet-4-5\"
      }
    }
  }
}
```

**macOS / Linux：**

```json
{
  \"mcpServers\": {
    \"mcp-model-proxy\": {
      \"command\": \"node\",
      \"args\": [\"/你的路径/mcp-model-proxy/server.mjs\"],
      \"env\": {
        \"CLAUDE_MCP_BASE_URL\": \"https://你的API地址\",
        \"CLAUDE_MCP_API_KEY\": \"你的Key\",
        \"CLAUDE_MCP_MODEL\": \"claude-sonnet-4-5\"
      }
    }
  }
}
```

路径写你实际克隆项目的位置。

---

## 第六步：用起来

编辑器重启后，工具列表里会出现 `ask_model`。

| 参数 | 必填 | 说明 |
|------|------|------|
| `prompt` | 是 | 你想问的问题 |
| `system` | 否 | 给模型的角色设定，比如"只用英文回答" |
| `model` | 否 | 临时换个模型，不填用默认的 |
| `maxTokens` | 否 | 最多输出多少字，默认 1024 |

---

## 常见问题

**启动后没反应、也没报错？**  
正常。这个工具不开端口，直接运行 node server.mjs 进程会挂起——它要被编辑器以子进程方式启动才有意义。

**报错 401？**  
API Key 有问题，或者 API 地址需要不同的认证方式。先用第四步的 curl 命令直接打上游确认。

**超时？**  
网络问题或者模型响应慢。在环境变量里加 CLAUDE_MCP_TIMEOUT_MS=120000 把超时改成 120 秒试试。

**在中国大陆用，一直连不上？**  
Node.js 默认不走系统代理。需要在环境变量里加：

```
HTTPS_PROXY=http://127.0.0.1:你的代理端口
```

---

## 注意事项

- API Key 不要提交到 GitHub，放在 MCP 配置里或者本地 .env 文件里
- 这个工具不存储任何数据，你的请求直接转发给上游
- 上游的费用、限制、服务条款由你自己承担
