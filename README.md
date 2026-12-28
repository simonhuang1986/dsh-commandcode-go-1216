# dsh-commandcode-go-1216

Command Code Go API provider for dsh（基于 jiesou/dsh-commandcode-go-provider 的二次开发）。

[English](README.en.md)

> **来源声明**：本项目基于 [jiesou/dsh-commandcode-go-provider](https://github.com/jiesou/dsh-commandcode-go-provider)（MIT License，Copyright (c) 2026 jiesou）二次开发。原项目版权归原作者所有；如本项目内容涉及侵权，请联系 [simonhuang1986](https://github.com/simonhuang1986) 处理。详见 [NOTICE.md](NOTICE.md)。

Command Code 提供的订阅分两种：

1. **Provider API**：提供标准 OpenAI 兼容端点，可以直接接入任何 agent harness，不需要第三方插件。
2. **Go / GOAT / Pro Plan**：调用 Provider API 端点会返回 `403 upgrade_required`，需通过 Command Code 私有 CLI 网关使用。官方 CLI 1.95+ 走 `/v1/generate` 并携带 CLI 身份头；旧网关 `/alpha/generate` 仍可用 `apiMode: legacy` 回退。

本插件针对第二种情况：默认通过 `/v1/generate` 流式接入 DSH 的原生 `LlmAdapter`，让 Go / GOAT / Pro Plan 用户直接在 DSH 中使用订阅的模型。模型列表不写死在代码里，插件在启动时从 `/provider/v1/models?view=client` 拉取实时目录——官方 `command-code` CLI 自己读的同一个 catalog：

- 只保留 `minimumPlan` 为 `individual-go` 且未 `hidden` 的模型，无需维护品牌名单。
- 同一份 catalog 还提供每个模型的输入模态（是否支持图片）与 Reasoning Effort 档位。

## 安装

从 GitHub 安装（当前）：

```sh
dsh plugin --profile web add github:simonhuang1986/dsh-commandcode-go-1216
```

npm 发布后可用包名安装：

```sh
dsh plugin --profile web add dsh-commandcode-go-1216
```

## 安装之后

Command Code 的 API Key 应写入 `~/.dsh/.credentials.yaml`：

```sh
echo 'COMMANDCODE_API_KEY: [your key, be like user_xxxx]' >> ~/.dsh/.credentials.yaml
```

模型列表 **无需任何配置** ，插件在启动时从 `/provider/v1/models?view=client` 同步你的 Go 计划包含的模型，连同每个模型的图片输入与 Reasoning Effort 支持。挂载时上游不可达也不挂——目录暂时为空、不会拖垮插件。装完后在 Web 的 Models 页面选择 Command Code Go provider 及模型即可开始对话。

### 配置项

全部可选，默认即可用：

```yaml
- id: commandcode-go-provider
  name: 'dsh-commandcode-go-1216'
  config:
    apiKeyEnv: COMMANDCODE_API_KEY
    baseURL: https://api.commandcode.ai
    maxTokens: 64000
    defaultContextWindow: 1000000
    maxRequestImageBytes: 2097152
```

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `apiKeyEnv` | `string` | `"COMMANDCODE_API_KEY"` | 读取 API Key 的环境变量名（或 credential ref） |
| `baseURL` | `string` | `"https://api.commandcode.ai"` | Command Code 网关 base URL；`v1` 模式追加 `/v1/generate`，`legacy` 模式追加 `/alpha/generate` |
| `apiMode` | `string` | `"v1"` | 传输模式：`v1` = 官方 CLI 1.95+ 的 `/v1/generate` 与 CLI 身份头；`legacy` = 旧 `/alpha/generate`（回退/对照用） |
| `cliVersion` | `string` | `"1.96.2"` | `v1` 模式的 `x-command-code-version` 头 |
| `cliSurface` | `string` | `"cli"` | `v1` 模式的 `x-cli-surface` 头 |
| `projectSlug` | `string` | 当前目录 basename | `v1` 模式的 `x-project-slug` 头 |
| `tasteLearning` | `boolean` | `false` | `v1` 模式的 `x-taste-learning` 头 |
| `maxTokens` | `number` | `64000` | 单次请求输出 token 上限 |
| `defaultContextWindow` | `number` | `1000000` | 模型无精确 contextWindow 时的兜底值 |
| `maxRequestImageBytes` | `number` | `2097152`（2 MiB） | 单次请求允许内联的 base64 图片字节上限 |
| `accounts` | `object` | `{}` | 多账号字典：每个 key 是一个独立 provider 路由。缺省或空 = 单账号模式，直接使用顶层字段 |
| `http1` | `boolean` | `false` | 用 HTTP/1.1 发网关请求。Node ≥ 26 的 `fetch` 默认协商 HTTP/2 并把请求多路复用到一条连接上，网关边缘（Cloudflare）在高并发下会用 `ENHANCE_YOUR_CALM` 重置流；HTTP/1.1 把同一个限流变成可读的 429 |

### 多账号

`accounts` 字典把同一个 Go 计划的多个账号暴露成多个独立 provider（模型选择器里各占一项，各持各的 API Key）。每个账号字段缺省时回退到顶层同名字段，`displayName` 缺省用账号 key：

```yaml
- id: commandcode-go-provider
  name: 'dsh-commandcode-go-1216'
  config:
    accounts:
      commandcode-1:
        displayName: Command Code Go 1
        apiKeyEnv: COMMANDCODE_API_KEY
      commandcode-2:
        displayName: Command Code Go 2
        apiKeyEnv: COMMANDCODE_API_KEY_2
    baseURL: https://api.commandcode.ai
    retryPolicy:
      mode: always
```

| 账号字段 | 类型 | 缺省 | 说明 |
| --- | --- | --- | --- |
| `displayName` | `string` | 账号 key | 模型选择器里的显示名 |
| `apiKeyEnv` | `string` | 顶层 `apiKeyEnv` | 该账号的 credential ref，在 Web Models 页对应账号卡片里写入 |
| `baseURL` | `string` | 顶层 `baseURL` | 覆盖该账号的网关地址 |
| `maxTokens` | `number` | 顶层 `maxTokens` | 覆盖该账号的输出上限 |
| `defaultContextWindow` | `number` | 顶层 `defaultContextWindow` | 覆盖该账号的兜底容量 |
| `maxRequestImageBytes` | `number` | 顶层 `maxRequestImageBytes` | 覆盖该账号的图片字节上限 |
| `retryPolicy` | `object` | 顶层 `retryPolicy` | 覆盖该账号的重试策略 |

模型目录只扫描一次、所有账号共享；改动设置后下个请求即生效，无需重启。把 `accounts` 清空或删掉即回到单账号模式。

Reasoning effort 不需要配置：档位来自官方 CLI catalog，模型只暴露它真正接受的档位（`low`/`medium`/`high`/`xhigh`/`max`），加一个显式 `Off` 入口。**Default** 表示"不发送 `reasoning_effort`"字段，由上游自行决定深度。**Off** 与 Default 的 wire 形态一致，但显式声明"不推理"的意图。catalog 里档位为空的模型干脆不显示档位选择器。

## 图片

Command Code 的 generate 网关（`v1` 默认 `/v1/generate`，`legacy` 为 `/alpha/generate`）是无状态的：网关不保存图片，也没有上传接口（官方 CLI 同样把整段历史里的图片每轮内联重发一次）。所以本插件按 DSH 的路由标准处理图片：

- 单张图片重编码到 1 MiB 以内（2048×2048 像素总预算）。
- 一轮请求内联的 base64 图片总量超过 `maxRequestImageBytes`（默认 2 MiB）时，不发请求，而是抛出 `IMAGE_OFFLOAD_REQUIRED` 并报出需要 offload 的张数。DSH 会据此把**最旧**的图片记入 `image/offload` 事件并重试；之后每轮都以占位文本代替这些图片的字节，模型仍能从占位文本里读到图片身份和可读路径。
- 已经 offload 的图片不再读取字节、不再编码、不再上传。

两个值都是 base64 口径（约等于原图字节 ×4/3）。默认组合约等于"一张整尺寸图 + 一张半尺寸图"：想更省流量就调小，想给模型更多图就调大。注意 `maxRequestImageBytes` 必须大于单张上限的 base64 长度（1 MiB 图约 1.4 MB），否则一张图也放不下。

## 兼容性

声明在 `package.json` 的 `dsh.compatibility`：DSH `>=0.2.0-rc.2 <0.5.0`，Node.js `^22.19.0 || >=24.0.0`，Profile `web` / `headless`。

本机实测环境：DSH `0.2.2-rc.5`（`/v1/generate` 协议）。DSH `0.4.0-rc.1` 已完成类型检查与 mock 冒烟（`LlmAdapter` / 注册 / 自定义错误码 / 图片请求目标）。`dshReleases` 标注兼容的版本见 `package.json`。

## 来源与版权

- 本项目 fork 自 [jiesou/dsh-commandcode-go-provider](https://github.com/jiesou/dsh-commandcode-go-provider)（MIT License，Copyright (c) 2026 jiesou），在其基础上做了 `/v1/generate` 协议适配等二次开发。
- 上游移植自 [brent-weatherall/opencode-commandcode-provider](https://github.com/brent-weatherall/opencode-commandcode-provider) 到 DSH。
- 动态模型元数据提取来自 <https://api.commandcode.ai/provider/v1/models?view=client>。
- 如本项目内容涉及侵权，请联系 [simonhuang1986](https://github.com/simonhuang1986) 处理。

## License

[MIT](LICENSE)
