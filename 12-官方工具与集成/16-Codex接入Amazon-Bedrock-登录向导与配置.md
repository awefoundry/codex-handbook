---
id: codex-amazon-bedrock
title: "Codex 接入 Amazon Bedrock（2026-12 更新）：Runtime 与 Mantle 怎么选、Global／Geo 跨区域推理、Daybreak 模型与 AWS 凭证配置"
seo_title: "Codex 接入 Amazon Bedrock：登录向导、Runtime/Mantle 与凭证配置"
description: "2026-12 的 Bedrock 文档补上 Daybreak Blue 与 Daybreak Red 的 Mantle 模型 ID，并更新了功能表。本文保留 2026-10-24、CLI 0.164.0 的登录向导记录，按 2026-12-02 的文档核对 Runtime、Mantle、凭证和可用功能。"
lede: "新配置仍从 Runtime 起步。Daybreak Blue 和 Daybreak Red 要改走 Mantle，并且只用文档页上的模型 ID，不加 us. 或 global. 前缀。"
url: /guides/codex-amazon-bedrock
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 教程
source_tag: 第三方服务
entry_tags: [App, CLI, IDE]
difficulty: 进阶
order: 16
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-24
date_modified: 2026-12-02
verified_on: 2026-12-02
tested_cli_version: 0.164.0
models: [gpt-6-astra, gpt-6-sol, gpt-6-luna]
official_ref: https://learn.chatgpt.com/docs/amazon-bedrock
keywords: [Codex Amazon Bedrock, amazon-bedrock-runtime, Bedrock Mantle, Daybreak Blue, Daybreak Red, AWS_BEARER_TOKEN_BEDROCK]
related: [config-toml-guide, model-reasoning-effort, codex-daybreak-blue, codex-gpt-6-cyber-daybreak-red, codex-custom-model-provider]
howto: true
faq:
  - q: "用 Bedrock 时还需要 ChatGPT 登录或 OPENAI_API_KEY 吗？"
    a: "不需要。官方文档写明 Bedrock provider 使用 AWS 原生认证，即 Bedrock API Key 或 AWS IAM 凭证，不使用 ChatGPT 登录或 OPENAI_API_KEY。"
  - q: "amazon-bedrock 和 amazon-bedrock-runtime 有什么区别？"
    a: "amazon-bedrock 走 Bedrock Mantle，是同区域推理，文档给出的托管网页搜索配置是 web_search = \"cached\"。amazon-bedrock-runtime 走 Bedrock Runtime，用 Global 或 Geo 跨区域推理，托管网页搜索不可用。文档写新配置用 Runtime；Daybreak Blue 和 Daybreak Red 改走 Mantle。"
  - q: "Daybreak 的模型 ID 要不要加 us. 或 global. 前缀？"
    a: "不要。2026-12-02 的文档页写，这两个模型只支持 amazon-bedrock 的同区域推理，不支持 Runtime，也不支持 Global 或 Geo。Daybreak Blue 用 openai.gpt-daybreak-blue-5.6-sol，Daybreak Red 用 openai.gpt-5.6-cyber，区域是 us-east-2。"
  - q: "Bedrock 下能用 Fast 模式吗？"
    a: "不能。官方文档写明 Fast 模式依赖优先处理，而最初的 Amazon Bedrock 提供只支持按需推理。"
---

# Codex 接入 Amazon Bedrock（2026-12 更新）：Runtime 与 Mantle 怎么选、Global／Geo 跨区域推理、Daybreak 模型与 AWS 凭证配置

> 本文在线版：[codexguide.io/guides/codex-amazon-bedrock](https://codexguide.io/guides/codex-amazon-bedrock)

> 核对依据：OpenAI 文档 [Use ChatGPT Work and Codex with Amazon Bedrock](https://learn.chatgpt.com/docs/amazon-bedrock)，2026-12-02 再次通读。背景页是 OpenAI [OpenAI and AWS expand partnership at re:Invent](https://openai.com/index/openai-aws-reinvent-2026)（页面日期 December 1, 2026）。登录向导的输出仍是 2026-10-24 的记录：Linux 上的 `codex-cli 0.164.0`，独立 `CODEX_HOME`，假的 API Key，只看了登录页、配置写入和 `/status`，没有真实 AWS 账号，也没有发出成功的 Bedrock 请求。2026-12-02 另在 Linux、Node.js v22.23.4、独立 `HOME` 与 `CODEX_HOME`、未登录的环境里安装了 `@openai/codex@0.172.0`，`codex --version` 为 `codex-cli 0.172.0`。这次只跑了 `codex login status` 和 `codex login --help`，没有重跑向导，没有打开交互登录菜单，没有发模型请求，没有新增图片。

如果你的公司把模型访问统一放在 AWS 上，或者希望用 AWS 账号的权限和账单来管 Codex 的用量，可以让 Codex 直接调用 Amazon Bedrock 上的 OpenAI 模型。

这时请求不经过 OpenAI 托管的 Responses API：本地的 Codex 把请求发给 Bedrock，由 Bedrock 提供兼容 OpenAI 的 Responses API。认证也走 AWS：用 Bedrock API Key 或 AWS IAM 凭证，不用 ChatGPT 登录，也不用 `OPENAI_API_KEY`。

如果你的公司已经有模型网关，官方建议按 [Connect to a gateway without ChatGPT sign-in](https://learn.chatgpt.com/docs/enterprise/connect-to-a-gateway) 接网关。那条路径用组织自己的身份提供方做网关 OAuth，由网关管理 Bedrock 凭证。部署说明在 [Roll out a gateway](https://learn.chatgpt.com/docs/enterprise/roll-out-a-gateway)。

通过 AWS Marketplace 购买的 ChatGPT Enterprise 是另一项产品。那一项的驻留要求见帮助中心的 [data residency and inference residency](https://help.openai.com/en/articles/9903489-data-residency-and-inference-residency-for-chatgpt)。本文只写 Bedrock 客户端配置。

自定义 `model_providers` 和 `openai_base_url` 是第三条路，见 [自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)。Bedrock 用的是内置 provider 名，不是自己写一个 base URL。

## 先说结论：2026-12 这次更新了什么

2026-12-02 打开的文档，和 2026-10-24 那版相比，配置上要记住四件事：

1. 新配置仍然用 Bedrock Runtime，也就是 `amazon-bedrock-runtime`。需要托管网页搜索时改用 Mantle。
2. Daybreak Blue 和 Daybreak Red 不走这条新配置默认。获批客户通过 Mantle 在 `us-east-2` 使用，provider 是 `amazon-bedrock`。
3. 文档页上的模型 ID 是 Daybreak Blue `openai.gpt-daybreak-blue-5.6-sol`、Daybreak Red `openai.gpt-5.6-cyber`。在 Bedrock 上这些 ID 默认启用 Daybreak 行为，不需要再设一个 Daybreak 开关。不要加 `us.` 或 `global.` 前缀，它们不支持 Runtime，也不支持 Global／Geo 跨区域推理。
4. 功能表比旧文更长。Appshots、内置浏览器预览与评论、本地环境与可重复操作、Codex Security 插件与本地扫描都标为可用；Computer History 和 Daybreak Defense Factory 标为不可用。下面按当天的表重写。

官网 2026-12-01（页面日期 December 1, 2026）的 re:Invent 新闻写到 “use Codex on Amazon Bedrock”。同一篇写，符合条件的 AWS 客户可以通过 Daybreak Red 使用 GPT‑6 Cyber，通过 Daybreak Blue 使用 GPT‑6 Sol 和 GPT‑6 Luna，并称 GPT‑6.2 Cyber 即将在 Bedrock 上线。这些名字和文档页的模型 ID 不是同一套写法。官网新闻与文档页写法不同，本文按 2026-12-02 文档页的模型 ID。本文不判断哪一种写法会在什么时候变成控制台里的名字。

新闻里的 Amazon Bedrock Managed Agents 与 Codex 的客户端配置没有直接关系，这里不展开。

托管环境里的 Daybreak 申请、开关和边界见 [Daybreak Blue](../10-配置模型与权限安全/10-Codex-Daybreak-Blue申请开启与排障.md) 和 [GPT-6 Cyber 与 Daybreak Red](../10-配置模型与权限安全/24-Codex用GPT-6-Cyber与Daybreak-Red-准入与边界.md)。那两篇讲的是 OpenAI 托管入口。Bedrock 文档写，模型 ID 本身就会启用 Daybreak 行为。

## 0.164.0 的变化：登录页默认出现 Bedrock

这一节是 2026-10-24 的记录，命令输出没有在 2026-12-02 重跑。

Codex CLI 0.164.0 把 Bedrock 登录向导（`bedrock_setup_wizard`）转为稳定功能并默认开启（[#56033](https://github.com/openai/codex/pull/56033)）。在没有登录过的环境里运行 `codex`，当时登录页出现第 4 个选项：

```text
  1. Sign in with ChatGPT
  2. Sign in with Device Code
  3. Provide your own API key
  4. Use Amazon Bedrock
     Connect using your AWS credentials
```

（前三项的说明文字这里省略了。）

不需要这个选项时，可以在 `config.toml` 里关掉：

```toml
[features]
bedrock_setup_wizard = false
```

另一个相关改动是 [#56023](https://github.com/openai/codex/pull/56023)：向导检测到 AWS profile 或环境变量里的凭证时，手动输入 Bedrock API Key 的入口会收进 “Other AWS sign-in methods”；没检测到凭证时，API Key 入口直接显示。

### 2026-10-24 的实测：向导做了什么

**没有任何 AWS 凭证时**，选 Use Amazon Bedrock 后，向导依次问 AWS profile 名称和 Region：

```text
Enter the name of your AWS profile.
Enter the AWS Region to use with Amazon Bedrock.
```

填了一个本机不存在的 profile，向导报错，没有写入配置：

```text
Unable to set up Amazon Bedrock: account/bedrock/setup failed: failed to load credentials for AWS profile `codex-bedrock`: …
```

**设置了 `AWS_BEARER_TOKEN_BEDROCK` 和 `AWS_REGION=us-east-2` 后**（Key 是随便填的），向导完成配置，`config.toml` 里写入了：

```toml
model_provider = "amazon-bedrock"

[model_providers.amazon-bedrock.aws]
region = "us-east-2"
```

注意这里写的是 `amazon-bedrock`，也就是下文的 **Mantle**，而官方文档建议新配置用 **Runtime**（`amazon-bedrock-runtime`）。用向导完成后，请按下一节决定要不要改 provider。Daybreak 模型是例外，文档要求它们留在 Mantle。

启动时还看到一行提示：`Running without the shared background server: Bedrock sign-in requires embedded mode.` 字面意思是 Bedrock 登录需要嵌入模式，所以那次没有使用共享的后台服务。当时没有发现它影响 `/status` 和配置显示，但没有真实 AWS 账号，未验证对实际请求的影响。

### 2026-12-02 复看了哪些命令

同一天在未登录环境里，`codex login status` 打印 `Not logged in`，退出码 1。`codex login --help` 的子命令只有 `status` 和 `help`，选项里有 `--with-api-key`、`--with-access-token` 和 `--device-auth`。帮助文本没有列出 Amazon Bedrock 子命令。

随后尝试运行交互式 `codex`。这个环境的 `CODEX_HOME` 在 `/tmp` 下，程序先打印拒绝在临时目录创建 PATH 别名的警告，然后停在终端查询上，没有画出登录菜单。因此 0.164.0 那四行菜单没有在 0.172.0 上重新看到。上面的四行仍然只代表 2026-10-24。

`tested_cli_version` 保持 0.164.0，因为向导输出是那一版的记录。0.172.0 只覆盖了本节这一小段。

## Runtime 和 Mantle 怎么选

Bedrock 上有两个端点，对应 Codex 里两个内置 provider：

| | Bedrock Runtime | Bedrock Mantle |
| --- | --- | --- |
| `model_provider` | `amazon-bedrock-runtime` | `amazon-bedrock` |
| 推理方式 | Global 或 Geo 跨区域推理（CRIS） | 同区域推理 |
| 端点 | `https://bedrock-runtime.{region}.amazonaws.com/openai/v1` | `https://bedrock-mantle.{region}.api.aws/openai/v1` |
| 托管网页搜索 | 不可用。文档示例写 `web_search = "disabled"` | 文档示例写 `web_search = "cached"` |
| 模型写法 | 推理配置文件 ID，如 `global.openai.gpt-6-sol` | 模型 ID，如 `openai.gpt-6-sol` |
| 文档给的选择 | 新配置用这个。Daybreak Blue / Red 除外 | 需要托管网页搜索，或使用 Daybreak 模型时用 |

Global CRIS 可以把请求路由到全球受支持的商业 AWS 区域。Geo CRIS 把请求留在该配置文件对应的地理范围内。两条都使用上面的 Runtime 端点地址。文档写，选择路由范围时要同时满足 AWS 权限和数据驻留要求。

Runtime 配置：

```toml
model_provider = "amazon-bedrock-runtime"
web_search = "disabled"
```

Mantle 上如果要托管网页搜索：

```toml
model_provider = "amazon-bedrock"
web_search = "cached"
```

ChatGPT 桌面端、Codex CLI、IDE 扩展和 SDK 读取同一套本地配置，所以在 `~/.codex/config.toml` 里改一次就行。

### 选模型

`model` 可以不写。内置 provider 有自己的模型目录，选择器会列出当前端点支持的模型。切换端点时，provider 和显式写的 `model` 要一起改。模型或配置文件必须在你的 AWS 区域里可用，并且你的 AWS 身份有权访问。

2026-12-02 文档列出的 ID 是：

| 模型 | Runtime Global CRIS | Runtime 美国 Geo CRIS | Mantle |
| --- | --- | --- | --- |
| GPT-6 Astra | `global.openai.gpt-6-astra` | `us.openai.gpt-6-astra` | `openai.gpt-6-astra` |
| GPT-6 Sol | `global.openai.gpt-6-sol` | `us.openai.gpt-6-sol` | `openai.gpt-6-sol` |
| GPT-6 Luna | `global.openai.gpt-6-luna` | `us.openai.gpt-6-luna` | `openai.gpt-6-luna` |

文档还写了这几条：

- Codex 内置的 Runtime 模型选择器会列出美国 Geo 和 Global 两种。
- GPT-6 Sol 和 Luna 可以通过 Mantle 在 `us-east-1`（弗吉尼亚北部）使用。文档同时写，模型可用性随 AWS 区域变化，其他组合以 AWS 的 [Regional availability by models](https://docs.aws.amazon.com/bedrock/latest/userguide/models-region-compatibility.html#model-regions-openai) 为准。2026-10-24 的旧文写成「只在 `us-east-1` 可用」，这比 2026-12-02 文档的句子更窄，这里改回文档的说法。
- GPT-6 Astra 的区域见 AWS 的 [GPT-6 Astra 模型页](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-openai-gpt-6-astra.html)。
- 通过 Runtime 使用 GPT-6 Sol 时，还需要账号默认 project 上的 `bedrock:InvokeModel`。见 AWS 的 [GPT-6 Sol 说明](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-openai-gpt-6-sol.html)。
- Global 与 Geo 的配置文件 ID 和区域，文档指向 AWS 的 [Supported Regions and models for inference profiles](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-support.html)。

Global CRIS 的 Astra 示例，文档原文是：

```toml
model_provider = "amazon-bedrock-runtime"
model = "global.openai.gpt-6-astra"
```

**2026-10-24 的实测和当时文档对不上的地方**：0.164.0 在不写 `model` 时，`/status` 显示的默认模型是 GPT-6.1 Sol（Mantle 下为 `openai.gpt-6.1-sol`，Runtime 下为 `global.openai.gpt-6.1-sol`）。这个 ID 不在上表里，2026-12-02 的文档页也没有列出它。当时没有真实 AWS 账号，无法确认它能否调用。2026-12-02 没有重跑 `/status`，没有新的默认模型记录。要锁定路由时，在 `config.toml` 里写上表中的 ID，或在选择器里选一个你的账号确认可用的模型。

## Daybreak Blue 与 Daybreak Red

这一节只按 2026-12-02 的 Bedrock 文档写。官网新闻里的「GPT‑6 Cyber / GPT‑6 Sol / GPT‑6 Luna」和「GPT‑6.2 Cyber 即将上线」见文首，不写进下面的配置。

文档写，获批客户可以通过 Mantle 在 `us-east-2`（俄亥俄）使用：

- Daybreak Blue：`openai.gpt-daybreak-blue-5.6-sol`
- Daybreak Red：`openai.gpt-5.6-cyber`

文档的注记是：在 [OpenAI 托管服务](https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access-for-cyber-overview) 上，Daybreak 可以和模型分开选择。在 Bedrock 上，上面的模型 ID 默认启用 Daybreak 行为，没有额外的 Daybreak 设置。

这些模型只支持通过 `amazon-bedrock` 做同区域推理。它们不支持 Runtime，也不支持 Geo 和 Global 跨区域推理。使用上面的 ID，不要加 `us.` 或 `global.` 前缀。AWS 模型卡：[Daybreak Blue](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-openai-gpt-daybreak-blue-56-sol.html)、[Daybreak Red](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-openai-gpt-56-cyber.html)。

申请走企业 [Daybreak 申请表](https://openai.com/form/enterprise-trusted-access-for-cyber/) ，或找 OpenAI 客户团队。批准之后，再和 AWS 客户团队在 Amazon Bedrock 上开通。

开通后，文档给的 Daybreak Blue 配置是：

```toml
model_provider = "amazon-bedrock"
model = "openai.gpt-daybreak-blue-5.6-sol"

[model_providers.amazon-bedrock.aws]
region = "us-east-2"
```

获批的 Daybreak Red 访问 GPT-5.6 Cyber 时，把模型 ID 换成 `openai.gpt-5.6-cyber`，provider 和 Region 保持不变。AWS 认证仍按下一节配置，然后用 `/status` 核对 provider 和模型。

本文没有 Daybreak 资格，没有 AWS 账号，没有写入这段配置，也没有发过请求。

## 认证：API Key 还是 AWS SDK 凭证

开始之前，文档要求你已经有：要用的 AWS 账号凭证、Amazon Bedrock 里受支持的 OpenAI 模型、该模型可用的 AWS 区域，以及调用所选模型或推理配置文件的 AWS 权限。

Codex 按这个顺序查找凭证：

1. Bedrock API Key；
2. AWS SDK 凭证链。

### 方式一：Bedrock API Key

用 API Key 时必须同时指定 Region。文档示例：

```shell
export AWS_BEARER_TOKEN_BEDROCK="<your-bedrock-api-key>"
export AWS_REGION=us-east-2
```

Windows PowerShell：

```powershell
$env:AWS_BEARER_TOKEN_BEDROCK = "<your-bedrock-api-key>"
$env:AWS_REGION = "us-east-2"
```

### 方式二：AWS SDK 凭证

公司用 AWS SDK 凭证链管理 Bedrock 访问时用这种方式。文档列出的来源：

| 来源 | 怎么配 |
| --- | --- |
| 共享配置文件 | `aws configure` |
| 访问密钥环境变量 | `AWS_ACCESS_KEY_ID`、`AWS_SECRET_ACCESS_KEY`；临时凭证再加 `AWS_SESSION_TOKEN` |
| 控制台登录凭证 | `aws login` |
| SSO 或命名 profile | `aws sso login --profile codex-bedrock`，再 `export AWS_PROFILE=codex-bedrock` |
| 联合身份（企业 SSO / OIDC） | 在 AWS profile 里配置 `credential_process`。浏览器登录、换 token、缓存和刷新都放在这个辅助程序里，由 AWS SDK 解析 |

API Key 排在前面。如果环境里残留了一个过期或不该用的 `AWS_BEARER_TOKEN_BEDROCK`，它会先被选中。文档的排查清单把这一项单独列出。想用 profile 时，先确认这个变量不是过期或误设的 Key。

### 桌面端和 IDE 扩展：写进 .env

桌面端和 IDE 扩展不一定继承终端里的环境变量。把需要的变量写进 `~/.codex/.env`（Windows 默认是 `%USERPROFILE%\.codex\.env`），然后重启应用或扩展。文档示例：

```shell
export AWS_BEARER_TOKEN_BEDROCK="<your-bedrock-api-key>"
export AWS_REGION=us-east-2
```

`.env` 里是明文密钥，不要提交到任何仓库，也不要放进项目目录。

2026-12-02 的文档还写了 CLI 向导的两条入口，本文没有在 0.172.0 上重新走通，只抄文档：

- 第一次设置，或 CLI 会话处于登出状态：启动 `codex`，在登录界面选择 Use Amazon Bedrock；再选择检测到的 AWS profile 或凭证，或选择一种凭证方式。如果 Codex 没有找到凭证，文档列出的选择是 AWS profile、AWS access keys、Environment variables 或 Bedrock API key。选环境变量时，先在 shell 里设好，再重启 Codex。
- 另一条文档路径是：在 Sign in another way 里选择 Use Amazon Bedrock；在 Set up Amazon Bedrock 里打开 Choose sign-in method，选择 AWS profile、AWS access keys 或 Bedrock API key。AWS profile 要填写 profile 名称和 AWS Region，然后选择 Continue。

组织如果已经提供配置文件，文档写按手动配置做。新开一个任务再验证。

## 怎么确认请求真的走了 Bedrock

1. CLI 里运行 `/status`，看 model provider。Mantle 显示 `amazon-bedrock`，Runtime 显示 `amazon-bedrock-runtime`。2026-10-24 的 Mantle 记录是：

   ```text
   Model provider:      amazon-bedrock
   ```

2. 桌面端：重启后选择 Work 或 Codex，新建任务。IDE 扩展：重启后新建会话。
3. 确认所选模型在配置的 AWS 区域里可用，并且当前 AWS 身份有权访问。
4. 在新任务里发一句：

   ```text
   Reply with exactly: bedrock-ok
   ```

   文档写期望得到 `bedrock-ok`。它同时提醒，只看回复不能判断走的是哪条路由，要在客户端里确认 provider 和模型。

团队推广前，文档建议用一个可丢弃的目录、只读权限，跑一个无害的本地工具任务和一次追问。2026-10-24 和 2026-12-02 都没有真实 AWS 账号，没有做这最后一步。

## 哪些功能可用、受限、不可用

这一节按 2026-12-02 文档里的 “Detailed feature availability” 重写。旧文标题是「哪些功能在 Bedrock 下不能用」，漏了后来表上的几行，这里改成可用、受限、不可用三类。

文档正文还有三句总述：这套配置支持本地的 ChatGPT Work 和 Codex 工作流。托管的网页版 ChatGPT Work、Codex cloud，以及依赖 OpenAI 托管云服务或云端发现的功能，目前不可用。Runtime 上没有托管网页搜索，需要时用 Mantle。Codex Security CLI 使用自己的 provider 配置，要按它的 [Amazon Bedrock 设置](https://learn.chatgpt.com/docs/security/cli/reference) 单独配，不读上面的客户端设置。Fast 模式不可用，因为 Fast 使用优先处理，而最初的 Amazon Bedrock 提供只支持按需推理。

功能表下面有两条脚注。星号写：标了星号的功能目前只在部分区域可用，要看各功能自己的文档。我读到的表数据没有把星号标到某一行上，所以下面不替任何功能加星号。剑号写在 Plugins 上：不需要 ChatGPT 认证的本地插件包和 OpenAI 精选插件可用，其中包括 Codex Security。需要 ChatGPT 认证、连接器或云端共享的插件不可用。

**可用**

- 入口：ChatGPT 桌面端里的 ChatGPT Work 或 Codex、Codex CLI、IDE 扩展、Codex SDK、`codex exec` 和可脚本化的工作流。Codex Security CLI 在表上是可用，同时要按上一节单独配 provider。
- 模型：通过 Bedrock 调用受支持的 OpenAI 模型。
- 本地：Codex Security 插件与本地扫描、本地 `/review`、审批的 Auto-review、沙箱和权限、项目级和独立的定时任务、worktree 和内置 Git 工具、本地环境与可重复操作、Appshots。
- 浏览器和远程：内置浏览器预览与评论、SSH 远程连接。
- 扩展：`AGENTS.md`、Skills、MCP、Subagents 和自定义 agent。
- 管理：`requirements.toml` 托管配置。表上还有一项 “No training on API or business data by default”，链到 [openai.com/business-data](https://openai.com/business-data/)。

**受限**

- Plugins：见上面的剑号，不是所有插件都能用。
- Memories。
- Computer Use、浏览器里的 Computer Use、用 ChatGPT 控制 Chrome。这三项在表上都是 limited。我读到的条目没有再写一句限制内容，具体以各功能自己的文档为准。

**不可用**

- 模型侧：Fast 模式、图像生成和编辑、语音听写、Runtime 上的托管网页搜索。
- 入口和云：网页版 ChatGPT Work、Codex cloud、Codex cloud chats、Sites、手机远程控制、GitHub 代码审查和自动 PR 审查、Slack 云集成、Linear 云集成。
- 扩展：插件共享、Connectors、Computer History。
- 管理：SAML SSO、MFA 和工作区用户管理；云端托管的配置策略；ChatGPT 工作区 RBAC 和自定义角色；SCIM、EKM 和域名验证；企业保留期和驻留控制；分析面板、Analytics API、Compliance API 和审计日志；已连接 GitHub 仓库的 Daybreak Defense Factory。

2026-10-24 的旧文没有写出 Appshots、内置浏览器预览与评论、本地环境与可重复操作、Codex Security 插件与本地扫描、Computer History 和 Daybreak Defense Factory。这些行以这一节为准。旧文把 Codex Security CLI 放在功能表外面单独说明，这和文档正文仍然一致；表上它的格子是可用。

## 排查清单

设置失败时，按官方清单逐项检查：

- 模型 ID 和支持列表完全一致；
- provider 和端点对应：Runtime 用 `amazon-bedrock-runtime`，Mantle 用 `amazon-bedrock`；
- Region 里有这个模型；
- API Key 或 AWS 凭证有效、没过期；
- AWS 身份有调用该模型的权限；
- `AWS_BEARER_TOKEN_BEDROCK` 不是过期或误设的 Key；
- 桌面端和 IDE：变量写在 `~/.codex/.env` 里，并且重启过。

用 profile 认证时，可以先确认 AWS 身份：

```shell
aws sts get-caller-identity --profile codex-bedrock
```

把 `codex-bedrock` 换成你的 profile 名；用默认凭证链时去掉 `--profile`。这条命令只能确认当前身份，不能确认有没有调用 Bedrock 模型的权限。`AWS_BEARER_TOKEN_BEDROCK` 要另外看，避免一个误设的 API Key 走了另一条认证路径。

**找谁支持**：Codex 客户端的安装、配置、本地 CLI、桌面端、IDE 扩展和本地产品体验找 OpenAI Support。AWS 凭证、IAM 权限、模型访问、配额、账单、区域可用性、Bedrock 请求失败、AWS 服务日志或 Bedrock 服务行为，找客户的 AWS 管理员或 AWS Support。

## 相关阅读

- [Codex config.toml 配置指南](../10-配置模型与权限安全/04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)：provider、`-c` 临时覆盖和配置层级。
- [自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)：网关或自建端点，不是 Bedrock 内置 provider。
- [Daybreak Blue](../10-配置模型与权限安全/10-Codex-Daybreak-Blue申请开启与排障.md) 和 [GPT-6 Cyber 与 Daybreak Red](../10-配置模型与权限安全/24-Codex用GPT-6-Cyber与Daybreak-Red-准入与边界.md)：OpenAI 托管入口。Bedrock 上的模型 ID 以本文文档页为准。
- [Codex 模型和推理强度怎么选](../10-配置模型与权限安全/01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)
- [App、CLI、IDE 和 Cloud 怎么选](../00-从这里开始/05-App-CLI-IDE和Cloud怎么选.md)：Bedrock 下 Cloud 不可用，先确认入口。

## 参考资料

- [Use ChatGPT Work and Codex with Amazon Bedrock](https://learn.chatgpt.com/docs/amazon-bedrock)
- [OpenAI and AWS expand partnership at re:Invent](https://openai.com/index/openai-aws-reinvent-2026)（页面日期 December 1, 2026）
- [Codex CLI 0.164.0 发布说明](https://github.com/openai/codex/releases/tag/rust-v0.164.0)
- [#56033 Enable the Bedrock setup wizard by default](https://github.com/openai/codex/pull/56033)
- [#56023 Group Bedrock API key entry with other AWS sign-in methods](https://github.com/openai/codex/pull/56023)
- [AWS：Regional availability by models](https://docs.aws.amazon.com/bedrock/latest/userguide/models-region-compatibility.html#model-regions-openai)
- [AWS：Daybreak Blue 模型卡](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-openai-gpt-daybreak-blue-56-sol.html)
- [AWS：Daybreak Red 模型卡](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-openai-gpt-56-cyber.html)
