---
id: codex-advanced-deployments-gateway
title: "Codex 企业部署怎么选：通过网关还是直连模型提供商，一台试点客户端验证后再用托管配置下发"
seo_title: "Codex 企业部署：网关还是直连，试点后再下发"
description: "企业部署 Codex 要先定客户端怎么登录、模型请求发到公司网关还是直连提供商，以及配置怎么推给团队。本文按 Advanced deployments 整理两条路线、网关认证和兼容要求，以及试点、验证、托管下发的顺序。"
lede: "先选定路线，在一台试点客户端上看到预期的提供商和模型，再把同一套设置下发给团队。"
url: /guides/codex-advanced-deployments-gateway
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 35
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-09
date_modified: 2026-12-09
verified_on: 2026-12-09
models: [gpt-6-sol]
official_ref: https://learn.chatgpt.com/docs/enterprise/self-managed-overview
keywords: [Codex 企业部署, Codex 模型网关, Advanced deployments, Codex 托管配置, Codex gateway OAuth]
related: [codex-custom-model-provider, codex-amazon-bedrock, codex-google-cloud-model-garden, codex-persistent-agent-hardening]
howto: false
faq:
  - q: 网关能通 Chat Completions，是不是就可以接 Codex？
    a: 不可以据此判断。2026-12-09 的 Gateway compatibility 写明，能通 Chat Completions 或 Anthropic Messages 不能证明兼容 Responses。网关要接受 POST /v1/responses，并保留 Codex 使用的请求和响应字段。
  - q: 通过网关 Sign in with ChatGPT，能不能把请求转到 Bedrock 或 Azure？
    a: 不能。Connect to a gateway 写明，经网关的 ChatGPT 登录只支持第一方 OpenAI 推理，网关要把模型请求发到 https://chatgpt.com/backend-api/codex，并带上开发者的 ChatGPT 凭证。Bedrock、Azure OpenAI、Google Cloud 这类第三方要在网关配置提供商自己的 API 凭证。
  - q: 试点时模型回复了 gateway-ok，能不能说明流量已经走网关？
    a: 不能只看回复。Connect to a gateway 的验证节写明，回复本身不能证明是哪条路由处理的。要让管理员在网关记录里核对用户、模型别名和预定的上游。文档还写，不要靠询问模型自己的名字来识别模型。
  - q: 这篇是不是已经接好某一家网关的记录？
    a: 不是。2026-12-09 只阅读了官方企业文档。没有企业网关，没有登录，没有发过模型请求，没有下发托管配置。文中的 gateway.example.com 和 gpt-6-sol 是官方示例，不是本知识库的测量结果。
---

# Codex 企业部署怎么选：通过网关还是直连模型提供商，一台试点客户端验证后再用托管配置下发

> 本文在线版：[codexguide.io/guides/codex-advanced-deployments-gateway](https://codexguide.io/guides/codex-advanced-deployments-gateway)

> 核对依据：2026-12-09 打开的 [Advanced deployments](https://learn.chatgpt.com/docs/enterprise/self-managed-overview)、[Connect to a gateway](https://learn.chatgpt.com/docs/enterprise/connect-to-a-gateway)、[Roll out a gateway](https://learn.chatgpt.com/docs/enterprise/roll-out-a-gateway)、[Gateway compatibility requirements](https://learn.chatgpt.com/docs/enterprise/gateway-compatibility) 和 [Managed configuration](https://learn.chatgpt.com/docs/enterprise/managed-configuration)。没有企业网关，没有登录 Codex，没有从试点机发送提示词，没有把配置下发到其他机器。没有新增图片。官方页上的两张示意图没有下载，下面只用页面给出的图意说明。

这篇文章写给要给团队部署本地 Codex 客户端的管理员。个人用户只是换一个模型或改自己的 `config.toml`，从 [Codex 模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md) 和 [config.toml 配置指南](./04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md) 进入即可。

## 先说结论

Advanced deployments 页把管理员要定的事收成三件：本地客户端怎么登录，模型请求发到哪里，配置怎么推给团队。Codex 跑在每个开发者的工作站上。管理员选择模型端点、开发者能用哪些模型，以及他们怎么认证。

顺序是先选路线，再在一台试点客户端上验证，最后才下发：

1. **通过网关**，或 **直连模型提供商**。两条路的差别是：凭证和请求先到公司网关，还是开发者的机器直接向提供商认证。
2. 在一台试点客户端上配好这条路线。客户端已经有预期的提供商和模型时，直接进入验证。
3. 从试点工作站发一条短提示，确认当前的提供商和模型。网关部署还要在网关记录里看到预期的用户和模型路由。计划支持的每一种客户端都要测。
4. 验证通过之后，用 managed configuration 把设置发给目标开发者。网关路线再按 Roll out a gateway 分发 provider 设置，并核对凭证处理。

`gateway.example.com`、`enterprise-gateway` 和示例里的 `gpt-6-sol` 都是官方文档里的示例值。文档写明：没有自定义 catalog 时，只有管理员确认当前 Codex 版本认识这个模型、并且自带元数据和网关一致，才使用 `gpt-6-sol`。把它换成你们自己的网关地址和模型名。

## 两条路线

官方页用两张示意图分开这两条路。本文没有把图放进来，图意如下。

**通过网关。** 示意图的说明是：开发者机器上的 Codex CLI 或桌面端，用网关地址和一份开发者凭证连到你们的网关；网关再把模型请求转到 OpenAI、Amazon Bedrock 或 Azure OpenAI。

**直连模型提供商。** 示意图的说明是：Codex CLI 或桌面端直接连到 OpenAI、Amazon Bedrock 或 Azure OpenAI。开发者在自己的机器上向提供商认证，客户端把模型请求发到你配置的提供商端点。

选网关的常见原因是请求要经过公司的路由、审计和配额。选直连的条件，官方页写的是开发者从自己的工作站向提供商认证。页面没有写哪一条更快，也没有写费用差。

网关示意图里的上游是 OpenAI、Amazon Bedrock、Azure OpenAI。同一页的正文还把 Google Cloud 列在第三方提供商的例子里。直连表格没有 Google Cloud 这一行。站内的 Vertex AI 接法见后文分工，不要把它补进这张直连表。

## 通过网关

每个客户端配置网关地址。手动配置时，Connect to a gateway 要求向网关团队要这些值：带 API 路径的 HTTPS base URL，例如 `https://gateway.example.com/v1`；模型名和 provider ID；认证方式；OAuth 还要授权 URL、token URL、公开 client ID 和所需 scope；如果网关用 cookie 或自定义头，还要它的名字；以及模型 catalog 的 URL 或本机绝对路径。

开发者向网关认证，官方列了三种：

| 方式 | 文档里的用途 |
| --- | --- |
| native gateway OAuth | 网关接受组织身份提供商签发的访问令牌，例如 Microsoft Entra ID。Codex 处理浏览器登录、加密保存凭证，以及在授权服务器签发刷新令牌时的刷新。网关 OAuth 独立于 ChatGPT 登录。 |
| 限定范围的 API key | 网关在 `Authorization` 头里期望一把 API key。用 `env_key` 指向环境变量，例如 `CODEX_GATEWAY_API_KEY`。密钥放在启动 Codex 的进程环境里，不写进 TOML 或仓库。 |
| credential helper | 组织提供一条取令牌的命令。命令要已经装在机器上，Codex 不负责安装。Roll out a gateway 写明，不要把 `env_key` 和 command-backed auth 配在一起。 |

仅网关认证时，Connect to a gateway 写明：Codex CLI 0.166.0 及以后默认把访问令牌放在 `Authorization: Bearer`。这时要去掉该 provider 的 `http_headers` 或 `env_http_headers` 里的 `Authorization` 项。

官方的最小示例是下面这一段。`model`、`model_provider` 和 `web_search` 要放在第一个 TOML 表之前。写到表头后面的键会变成那张表的字段，Codex 不会把它们读成顶层设置。

```toml
model = "gpt-6-sol"
model_provider = "enterprise-gateway"
web_search = "disabled"

[model_providers.enterprise-gateway]
name = "Organization Gateway"
base_url = "https://gateway.example.com/v1"
wire_api = "responses"
requires_openai_auth = false
```

然后再按网关团队给的方式补上 OAuth 表、`env_key` 或 `auth` 命令。`enterprise-gateway` 是示例 ID，`model_provider` 和对应的表要用同一个 ID。示例把网页搜索关掉，是为了先测通连接；要不要打开，由管理员确认功能是否支持。

字段怎么写、终端里怎么添加供应商，见 [Codex 自定义模型提供商](./11-Codex自定义模型提供商-model_providers与openai_base_url.md)。那篇写 `model_providers`、`openai_base_url`、`env_key` 和 `gateway_oauth` 的入口。和 2026-12-09 的 Connect to a gateway 不一致时，以企业文档为准。本文不重复那张字段表。

### 经网关使用 ChatGPT 登录

开发者也可以 Sign in with ChatGPT，并沿用工作区策略，包括 Agent Security 和适用的用量限制。这条路只支持第一方 OpenAI 推理。网关必须把模型请求发到 `https://chatgpt.com/backend-api/codex`，并带上开发者的 ChatGPT 凭证。

ChatGPT 登录不能和第三方提供商或 OpenAI project API key 一起用。Amazon Bedrock、Azure OpenAI、Google Cloud 这类第三方，要在网关配置该提供商的 API 凭证。

手动改配置时，Connect to a gateway 的顺序是：在现有的 provider 表里把 `requires_openai_auth` 设为 `true`，`base_url` 仍指向网关；去掉 `env_key`、`experimental_bearer_token` 和 provider 的 `auth` 设置，让 ChatGPT 凭证做主认证；网关自己的凭证另走 cookie 或自定义头，把 `Authorization` 留给 ChatGPT 凭证。

同一页给出的请求形状是：`Authorization` 里是 ChatGPT 令牌，有工作区 ID 时带 `ChatGPT-Account-ID`，网关令牌在 cookie 或自定义头里。网关要校验自己的凭证，再从日志中去掉这枚 cookie 或头，并把 `/models` 和 `/responses` 代理到 `https://chatgpt.com/backend-api/codex`。

只有模型提供商的请求走这条网关路由。语音会话是另一条路由。工作区登录、MCP 服务器和插件也可以走别的网络路径。

## 直连模型提供商

直连表格在 Advanced deployments 页上只有三行：

| 提供商 | 官方设置指南 |
| --- | --- |
| OpenAI | [Sign in with ChatGPT](https://learn.chatgpt.com/docs/auth#sign-in-with-chatgpt) 使用订阅，或 [使用 OpenAI API key](https://learn.chatgpt.com/docs/auth#sign-in-with-an-api-key) |
| Amazon Bedrock | [配置 Bedrock](https://learn.chatgpt.com/docs/amazon-bedrock)。AWS GovCloud 用 [GovCloud deployment guide](https://learn.chatgpt.com/docs/enterprise/govcloud-configuration) |
| Azure OpenAI | [配置 Azure 端点和 API key](https://learn.chatgpt.com/docs/config-file/config-advanced#azure-provider-and-per-provider-tuning) |

Bedrock 的区域、Runtime 与 Mantle、凭证向导，见 [Codex 接入 Amazon Bedrock](../12-官方工具与集成/16-Codex接入Amazon-Bedrock-登录向导与配置.md)。本文不重复那篇的功能表。

Google Cloud 出现在网关一节的第三方例子里，没有出现在这张直连表上。终端直连 Vertex AI 的项目、区域和凭证，见 [Codex 接入 Google Cloud Vertex AI](../12-官方工具与集成/13-Codex接入Google-Cloud-Model-Garden.md)。

## 网关要满足的行为

Gateway compatibility 写明，下面这些要求针对的是经网关走 API 或提供商凭证的那条路。第一方 OpenAI 推理另见「经网关 Sign in with ChatGPT」。

网关要保留 Responses API 的行为，包括端点、流式、续接、工具调用、认证、路由和有用的错误。配置里写 `wire_api = "responses"`。base URL 为 `https://gateway.example.com/v1` 时，网关要接受 `POST /v1/responses`，并保留客户端使用的请求和响应字段。

Roll out a gateway 把上线前要核对的行为列成：

- 在 `POST /v1/responses` 接受 Codex 的 Responses API 请求。
- SSE 逐段转发，不把整段回答缓冲完再发，并以 `response.completed` 结束。失败事件也要转发，让客户端能区分失败和卡住。
- 后续轮次保留重放的输入，包括先前的消息、工具调用和工具结果。
- 只有启用了 WebSocket 或 incremental transport 时，才要求保留 `previous_response_id`。无状态的 HTTP Responses 路径可以只靠重放输入。
- 保留函数调用项和对应的 `function_call_output`，包括把调用和结果对上的标识。完整回路是：Codex 收到调用、执行工具、提交结果、收到最终回答。
- 每个面向 Codex 的模型别名路由到预定的上游模型。在网关记录里核对路由，不要靠模型自报名字。
- 用户认证和网关访问上游的身份分开。管理员密钥和上游凭证留在网关上。错误要能区分认证失败、未知模型路由、速率限制和上游失败，不要全部收成一个笼统的 `500`。

健康检查、`/v1/models`、一次 Chat Completions 响应，或一段纯文本回复，都不能用来认定网关合格。兼容页还写：能通 Chat Completions 或 Anthropic Messages，不能证明 Responses 兼容。网关接受了某个请求字段，也不能证明上游模型实现了对应能力。

模型流量的路径是：

```text
Codex client -> LLM gateway -> model provider
```

提示词、源码片段、工具参数和工具结果只要放进模型请求，就可能经过网关。日志、保留、脱敏、访问和导出要按这个路径设置。

这条路径不覆盖 Codex 的全部连接。本地命令在客户端的执行环境里跑。MCP 服务器、插件、浏览器和应用可以有各自的网络路径和凭证。模型提供商的配置不会授予那些权限，也不能代替它们的网络控制。

## 上线：试点，验证，再下发

Advanced deployments 的三步是：

1. **Configure one pilot client。** 按所选路线的设置指南配置一台试点客户端。客户端已经有预期的提供商和模型时，直接验证。
2. **Verify a model request。** 确认当前的提供商和模型，再从试点工作站发一条短提示。Bedrock 要按 Bedrock 文档核对端点、AWS Region 和模型权限。网关要在请求记录里看到预期的用户和模型路由。计划支持的每一种客户端都测。
3. **Distribute the settings。** 对目标开发者应用 managed configuration。网关部署按 Roll out a gateway 分发 provider 设置，并核对凭证处理。

Roll out a gateway 把同一条上线顺序拆成五个检查点：选定模型名并核对路由，选定认证，经网关测试 Codex，分发配置，在开发者机器上再验证。前两步落在总览的「配置一台试点客户端」里，第三步对应「验证一次模型请求」，后两步是下发之后还要在开发者机器上再看一次。

### 试点机上怎么确认

Connect to a gateway 的验证节写：

- CLI 里用 `/status` 看当前模型和提供商。桌面端看选中的模型和配置。
- 文档给出的短提示是 `Reply with exactly: gateway-ok`，预期回复就是 `gateway-ok`。
- 回复对了，仍然要管理员在网关记录里确认用户、模型别名和预定上游。不要让模型自报名字来识别模型。
- ChatGPT 登录的部署要同时确认工作区登录和网关认证。

Roll out a gateway 的测试表还要求记录客户端版本、操作系统、provider ID、模型别名和认证方式，并分别看流式是否逐段到达且以 `response.completed` 结束、只读目录里的本地工具回路、同一线程的后续轮次，以及故意使用无效别名或过期凭证时的错误。本文没有这些环境，没有跑这张表。

组织如果同时提供「提供商凭证」和「ChatGPT 登录」两套部署，文档要求分开测试。改默认提供商之前，还要在每种要支持的客户端上试一条新对话和一条改配置之前的旧对话，并写下用户还能不能查看、继续或分叉。文档写明，不要假设更换默认提供商会迁走对话历史。

### 托管配置下发什么

Managed configuration 让企业管理员为 ChatGPT Work 和 Codex 设置 requirements 和 defaults。Requirements 是用户不能覆盖的约束。Defaults 是起点，用户可以在约束内改。支持范围取决于产品、客户端版本和执行环境。

登录了 ChatGPT 的工作区，从 Admin Console 的 Agent security 配云端策略。用户不用 ChatGPT 登录时，同一页写明：可以从你自己运营的 HTTPS 端点，把 defaults 和 requirements 下发给 Codex CLI 和桌面端。Roll out a gateway 还写了主机级默认文件的位置：macOS 或 Linux 用 `/etc/codex/config.toml`，Windows 把 `config.toml` 放在 `%ProgramData%\OpenAI\Codex\`。用户和 profile 可以覆盖这些默认值。要强制执行的项放在 `requirements.toml`。

网关路线下发的是网关 base URL、provider ID、批准的模型别名和认证设置。OAuth 只作为网关凭证时，分发 provider 表和 `gateway_oauth` 表，保持 `requires_openai_auth = false`，不要带上 `env_key`、`experimental_bearer_token` 和 command-backed 的 `auth` 表。分发的是 OAuth 配置，不是 client secret、网关 API key 或 helper 可执行文件。上游提供商凭证留在网关。

API key 按开发者单独签发，便于归属和吊销。凭证经秘密管理系统或已安装的 helper 送达，不把上游和管理员凭证放到开发者机器上。

`model_catalog_json` 指向本机 JSON。用 `requirements.toml` 强制它时，强制的是路径，文件本身不会跟着下发。Codex 启动前，这个绝对路径上要已经有 catalog。

常驻代理怎样用 `requirements.toml` 收紧权限，见 [Codex 常驻 Agent 怎么上锁](./27-Codex常驻Agent安全加固-照OpenAI的OpenClaw部署配requirements.toml与权限profile.md)。那篇是权限加固示例。本文只排部署路线，不重复那些字段。

## 和已有文章怎么分工

| 你要做的事 | 读哪一篇 |
| --- | --- |
| 决定走网关还是直连，以及先试点再下发 | 本文 |
| 写 `model_providers`、`openai_base_url`、`env_key`，或在终端里添加供应商 | [自定义模型提供商](./11-Codex自定义模型提供商-model_providers与openai_base_url.md) |
| 直连 Amazon Bedrock，含 GovCloud 以外的区域和模型 ID | [接入 Amazon Bedrock](../12-官方工具与集成/16-Codex接入Amazon-Bedrock-登录向导与配置.md) |
| 直连 Google Cloud Vertex AI | [接入 Google Cloud Vertex AI](../12-官方工具与集成/13-Codex接入Google-Cloud-Model-Garden.md) |
| 用 `requirements.toml` 给常驻代理收紧权限 | [常驻 Agent 怎么上锁](./27-Codex常驻Agent安全加固-照OpenAI的OpenClaw部署配requirements.toml与权限profile.md) |

Azure OpenAI 在本知识库没有单独的接法文章。端点和 API key 以上面表格里的官方配置页为准。

## 常见问题

**试点还没做，能不能先把 `base_url` 写进所有人的配置？** 官方顺序是先一台试点客户端，验证模型请求，再下发。Roll out a gateway 还要求分发之后，在开发者机器上再验证一次。

**终端里的登录向导会不会默认出现网关设置？** Connect to a gateway 写明，`codex --enable gateway_setup_wizard` 里的 “Sign in another way > Use a custom provider or gateway” 是可选流程，默认关闭。它出现的条件是：未登录、使用内嵌 app server、默认提供商是 OpenAI、允许 API key 登录，并且没有托管设置或启动参数已经选定提供商。组织已经下发了托管配置时，打开客户端完成交接里的登录即可，不要再加第二套 provider。

**桌面端和 CLI 要不要各测一遍？** 要。总览页写的是测试每一种计划支持的客户端。推广页写的是从每一种要支持的 CLI 或桌面端表面跑检查。只在一台 CLI 上看到 `gateway-ok`，不能代替桌面端的记录。

## 参考资料

- [Advanced deployments](https://learn.chatgpt.com/docs/enterprise/self-managed-overview)
- [Connect to a gateway](https://learn.chatgpt.com/docs/enterprise/connect-to-a-gateway)
- [Roll out a gateway](https://learn.chatgpt.com/docs/enterprise/roll-out-a-gateway)
- [Gateway compatibility requirements](https://learn.chatgpt.com/docs/enterprise/gateway-compatibility)
- [Managed configuration](https://learn.chatgpt.com/docs/enterprise/managed-configuration)
- [Amazon Bedrock](https://learn.chatgpt.com/docs/amazon-bedrock)
- [GovCloud deployment guide](https://learn.chatgpt.com/docs/enterprise/govcloud-configuration)
