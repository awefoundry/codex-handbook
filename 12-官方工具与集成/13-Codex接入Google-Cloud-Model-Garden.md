---
id: codex-google-cloud-model-garden
title: "Codex 接入 Google Cloud Vertex AI：终端登录现在默认给出引导设置，按官方专页完成项目、区域和凭证"
seo_title: "Codex 接入 Google Cloud Vertex AI：引导设置、项目与凭证"
description: "从 CLI 0.167.0 或桌面端 26.1103.32239 起，可按官方专页把 Codex 接到 Google Cloud Vertex AI。0.174.0 起终端登录默认给出引导。本文说明如何申请 private preview、填写项目和默认区域 global，以及手写 gcp provider。"
lede: "OpenAI 模型在 Google Cloud 上仍是 private preview。先申请访问，再用官方引导填项目、区域和凭证。"
url: /guides/codex-google-cloud-model-garden
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI, App]
difficulty: 进阶
order: 13
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-23
date_modified: 2026-12-05
verified_on: 2026-12-05
models: [gpt-6.2-astra, gpt-6.2-sol, gpt-6-luna, gpt-6.1-sol, gpt-6.1-terra, gpt-6-astra]
official_ref: https://learn.chatgpt.com/docs/enterprise/connect-to-vertex-ai
keywords: [Codex Vertex AI, Codex Google Cloud, model_provider gcp, Codex 登录引导设置, Codex Model Garden]
related: [codex-amazon-bedrock, codex-custom-model-provider, deng-lu-codex, codex-cli-0-174-cloud-from-terminal-status-reasoning]
howto: true
faq:
  - q: 现在还要先申请，才能在 Google Cloud 上用 OpenAI 模型吗？
    a: 要。官方专页和 OpenAI on Google Cloud 都写明这是 private preview。专页给出的申请入口是 https://openai.com/form/openai-on-google-cloud/ 。提交表单不等于项目里已经能调用模型。
  - q: 最低要用哪个版本？
    a: 官方专页写 Codex CLI 0.167.0 或更高，或者 Codex 桌面端 26.1103.32239 或更高。0.174.0 的更新日志另写：终端登录现在默认提供 Google Cloud Vertex AI 和自定义网关的引导设置。
  - q: 已经登录，或者登录选项里看不到 Google Cloud，怎么办？
    a: 官方专页写：先在运行 Codex 的机器上完成认证，再按该页手写 model_provider = "gcp"。然后新开一次 CLI 会话或桌面端任务，并验证一次模型请求。
  - q: location 不填会怎样？
    a: 引导里直接回车，CLI 使用 global。桌面端把 Location 留空也是 global。官方专页写，默认的 global 可以在多个区域处理请求。有驻留要求时，先向管理员确认要用哪个受支持的 location。
---

# Codex 接入 Google Cloud Vertex AI：终端登录现在默认给出引导设置，按官方专页完成项目、区域和凭证

> 本文在线版：[codexguide.io/guides/codex-google-cloud-model-garden](https://codexguide.io/guides/codex-google-cloud-model-garden)

> 核对依据：2026-12-05 打开的官方专页 [Connect Codex to Google Cloud Vertex AI](https://learn.chatgpt.com/docs/enterprise/connect-to-vertex-ai)（地址后加 `.md` 返回 200），以及 [OpenAI on Google Cloud](https://developers.openai.com/api/docs/guides/google-cloud)。0.174.0 那一句以当天的 [更新日志](https://learn.chatgpt.com/docs/changelog) 和 [rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0) 为准。本文没有 Google Cloud 项目，没有安装 gcloud，没有走登录引导，没有发过模型请求。2026-10-28、Codex CLI 0.165.0 的报错留在文末，标明是当时的记录，不是现行步骤。

## 先说结论

要把 Codex 接到 Google Cloud 上的 OpenAI 模型，按现在的官方专页做，不要再按 2026-10-28 那篇里的报错往下配。

- **阶段**：OpenAI 模型在 Google Cloud 上是 private preview。先 [申请访问](https://openai.com/form/openai-on-google-cloud/)。
- **版本**：Codex CLI 0.167.0 或更高，或 Codex 桌面端 26.1103.32239 或更高。
- **0.174.0**：终端登录现在默认提供 Google Cloud Vertex AI 和自定义网关的引导设置。自定义网关不在这篇展开。
- **要准备的**：管理员给出的项目 ID、模型名和 Vertex AI location。默认 location 是 `global`。
- **凭证**：本机 `gcloud auth application-default login`，或管理员提供的 ADC 文件。
- **验证**：新开会话，用 `/model` 选管理员已启用的模型，让它回一句短问候。

0.174.0 只说明引导会出现。项目、区域和凭证的字段，以官方专页为准。该版发布说明里的其他变化见 [Codex CLI 0.174.0](./43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)。

## 开始之前

官方专页写：向管理员要项目 ID、模型名，以及要给 Codex 用的 Vertex AI location。你的用户或服务账号需要有权限在那个项目里调用模型。开通账单和启用模型，专页指向 [OpenAI on Google Cloud](https://developers.openai.com/api/docs/guides/google-cloud) 的前置条件。

那一页写，管理员需要先做这些事：

- 为项目开通账单，安排项目审批，并和账单管理员一起接受 Marketplace 的私有报价。
- 启用 Vertex AI API（`aiplatform.googleapis.com`），在 Model Garden 里启用模型并接受模型条款。
- 如果组织策略限制模型访问，在策略里允许该模型。
- 给发起请求的用户或服务账号调用权限，页面举例是 `roles/aiplatform.user`。

项目准备好之后，再向管理员要项目 ID。

默认 location 是 `global`。官方专页写：使用这个默认值时，Google Cloud 可以在不止一个区域处理模型请求。组织要求区域处理时，发请求之前先和管理员确认要用哪个受支持的 location。

## 在本机准备凭证

在运行 Codex 的机器上安装 Google Cloud CLI。本地开发时，官方专页给的命令是：

```sh
gcloud auth application-default login
```

管理员已经给了 ADC 文件时，跳过这次交互式登录，在后面的设置里使用那个文件。Codex 用下面这条命令取访问令牌：

```sh
gcloud auth application-default print-access-token
```

这是专页的原文，不是本文跑出来的输出。本文的机器上没有 gcloud。

## CLI 引导

官方专页要求 Codex CLI 0.167.0 或更高。步骤是：

1. 运行 `codex`。选择 **Sign in another way**，然后选择 **Use Google Cloud Vertex AI**。
2. 输入管理员给的 Google Cloud 项目 ID。
3. 输入 Vertex AI location，或直接按 Enter 使用 `global`。
4. 输入凭证 JSON 的绝对路径，或按 Enter 使用这台电脑上的 ADC。Codex 会先检查自己能否拿到令牌，再保存设置。
5. 按下一节验证一次模型请求。

专页上有这两步的官方截图，图在专页里，本文不另存。登录入口的其他选项见 [登录 Codex](../01-安装与首次使用/07-登录Codex.md)。

0.174.0 的更新日志写，终端登录现在**默认**提供这条引导，以及自定义网关的引导。本文没有登录，没有看到这个菜单是不是已经出现在第一屏。

## 桌面端引导

官方专页要求 Codex 桌面端 26.1103.32239 或更高。选项文案和 CLI 不一样：

1. 在 **Sign in another way** 里选择 **Use Google Cloud**。
2. 在 **Set up Google Cloud** 里输入管理员给的 **Project ID**。
3. 输入 **Location**，或留空以使用 `global`。
4. 在 **Credential file** 里输入凭证 JSON 的绝对路径，或选 **Browse…**。留空则使用这台电脑上的 ADC。
5. 选择 **Continue**，然后验证一次模型请求。

本文没有桌面端，没有走过这个窗口。字段以专页正文和专页上的截图为准。

## 已经登录，或看不到 Google Cloud 选项

官方专页把这种情况写成一条总说明：如果已经登录 Codex，或者登录选项里看不到 Google Cloud，先完成本机认证，再手动配置 provider。然后新开一次 CLI 会话或桌面端任务，并验证模型请求。

在 `~/.codex/config.toml` 里，把 `model_provider` 设为 `"gcp"`，并且写在任何表头之前。项目 ID 和 location 写在 `[model_providers.gcp]` 下。专页的示例是：

```toml
model_provider = "gcp"

[model_providers.gcp]
project_id = "my-project"
location = "global"
```

使用 ADC 文件时，在 `[model_providers.gcp]` 下加：

```toml
credential_file = "/absolute/path/to/credentials.json"
```

Codex 会为认证命令设置 `GOOGLE_APPLICATION_CREDENTIALS`。

可以不写 `project_id`，只要在运行 Codex 的机器上设置了 `GOOGLE_CLOUD_PROJECT`。不写 `location` 时，Codex 使用已设置的 `GOOGLE_CLOUD_LOCATION`，否则使用 `global`。

示例里的 `my-project` 和路径来自专页原文，不是本文的项目。

## 怎么验证

1. 用 `codex` 新开一次会话并输入 `/model`，或在桌面端新开一个任务并打开模型选择器。
2. 选择管理员已经为这个项目启用的模型，让它回一句短问候。收到回复，说明 Codex 能完成认证并调用该模型。

[OpenAI on Google Cloud](https://developers.openai.com/api/docs/guides/google-cloud) 列出的模型 id 是：

| 模型 | 模型 id |
|---|---|
| GPT-6.2 Astra | `gpt-6.2-astra` |
| GPT-6.2 Sol | `gpt-6.2-sol` |
| GPT-6 Luna | `gpt-6-luna` |
| GPT-6.1 Sol | `gpt-6.1-sol` |
| GPT-6.1 Terra | `gpt-6.1-terra` |
| GPT-6 Astra | `gpt-6-astra` |

这是该页写的「当前可用」列表，不是本文在 Codex 里看到的菜单。项目里实际启用了哪些，以管理员和 `/model` 为准。

同一页写：用量记在 Google Cloud 账号上；模型跑在 Google Cloud 的安全边界内；访问由 Google Cloud IAM 管理。提示和回复不会用来训练 OpenAI 模型。默认保留最多 30 天。需要 Zero Data Retention 时，在接入过程中联系 OpenAI 或 Google Cloud 代表，并等到对方确认支持。请求里设置 `store: false` 不会打开 ZDR。

该页的 Feature availability 把推理摘要标成 Google Cloud 一侧可用，把托管网页搜索、托管代码执行、图像生成、Realtime WebSocket 和后台请求标成不可用。完整对照以该表为准。本文没有发请求，没有核对这些能力在 Codex 会话里的开关状态。

## 失败时先查什么

官方专页只写了两条失败分支。

凭证校验失败时：确认运行 Codex 的机器能执行 `gcloud`，并且在你指定了凭证文件时能读到那个文件。要用本机用户凭证重新登录，在那台机器上再跑 `gcloud auth application-default login`。

认证成功但模型请求失败时：核对项目 ID 和 location 是否与模型部署一致。请管理员确认你的用户或组能访问该项目，并且运行 Codex 的账号能调用模型。

本文没有 Google Cloud 项目，没有复测过这些失败，也没有新的报错原文。

## 和 Amazon Bedrock、自定义网关怎么区分

| | Google Cloud Vertex AI | Amazon Bedrock | 自定义网关 |
|---|---|---|---|
| 现行依据 | 官方专页，`model_provider = "gcp"` | [接入 Amazon Bedrock](./16-Codex接入Amazon-Bedrock-登录向导与配置.md) | [自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md) |
| 0.174.0 的登录引导 | 终端登录默认提供 | 这篇不写 | 终端登录默认提供。兼容的 HTTPS 网关可以用 `/models` 填充模型选择器 |
| 本文是否展开步骤 | 按专页写了项目、location 和凭证 | 不展开 | 不展开 |

Bedrock 的 Runtime、Mantle、API Key 和 AWS 凭证，以那篇文章和它引用的官方页为准。自定义网关的字段不要抄进 `gcp` 这一节。

## 2026-10-28 的记录，不要当成现行步骤

这一节是旧文留下的命令输出，环境是 Linux、`codex-cli 0.165.0`、没有 GCP 项目、也没有 gcloud。2026-12-05 没有在 0.174.0 上重跑。官方专页已经改成引导设置，以及上面的 `project_id`、`location`、`credential_file`。下面这些句子只说明当时那台机器看到了什么。

没设项目 ID 时的原文：

```text
ERROR: Missing environment variable: `GOOGLE_CLOUD_PROJECT`. Set GOOGLE_CLOUD_PROJECT to your Google Cloud project ID, or configure model_providers.gcp.base_url.
```

没装 gcloud，或凭证不可用时的原文：

```text
ERROR codex_login::auth::manager: Failed to resolve external auth: provider auth command `gcloud` failed to start: No such file or directory (os error 2)
ERROR: Google Cloud credentials are unavailable or expired. Run `gcloud auth application-default login` to reauthenticate.
```

区域含空格时的原文：

```text
ERROR: GOOGLE_CLOUD_LOCATION must contain only ASCII letters, digits, and hyphens
```

给内置 gcp 写了当时不接受的字段时的原文：

```text
Error: model_providers.gcp only supports changing `base_url`, `auth`, and `http_headers`; other non-default provider fields are not supported
```

最后这一条和现行专页冲突。专页现在要求写 `project_id` 和 `location`，使用 ADC 文件时还要写 `credential_file`。不要用 0.165.0 的这句报错来决定现在能不能写这些字段。

当时 `codex debug models` 在 `model_provider = "gcp"` 下只列出 `gpt-6-astra`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-luna`。现行模型列表以 [OpenAI on Google Cloud](https://developers.openai.com/api/docs/guides/google-cloud) 为准，上面的表已经按 2026-12-05 的页面改过。

## 参考资料

- [Connect Codex to Google Cloud Vertex AI](https://learn.chatgpt.com/docs/enterprise/connect-to-vertex-ai)
- [OpenAI on Google Cloud](https://developers.openai.com/api/docs/guides/google-cloud)
- [申请访问 OpenAI on Google Cloud](https://openai.com/form/openai-on-google-cloud/)
- [ChatGPT 与 Codex 更新日志](https://learn.chatgpt.com/docs/changelog)（2026-12-04，Codex CLI 0.174.0）
- [GitHub Release rust-v0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0)
