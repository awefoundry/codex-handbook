---
id: codex-openai-developers-plugin
title: Codex 安装 OpenAI Developers 插件（2026-12 更新）：创建 API Key、把旧应用迁移到 Responses API、排查 API 报错
seo_title: Codex OpenAI Developers 插件：创建 API Key 与排查 API 报错
description: OpenAI Developers 是官方 Codex 插件。本文保留创建 API Key、写入 .env.local 和排查报错的步骤，并按 2026-12 官方页补上迁移到 Responses API 的提示词和检查清单。迁移 Skill 是否包含在安装里，以你的插件版本为准。
lede: 想让 Codex 帮你做一个调用 OpenAI API 的应用，又不想把 API Key 贴进对话，就用这个插件。
url: /guides/codex-openai-developers-plugin
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI, App]
difficulty: 进阶
order: 8
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-29
date_modified: 2026-12-03
verified_on: 2026-12-03
tested_cli_version: 0.165.0
official_ref: https://developers.openai.com/learn/developers-codex-plugin
keywords: [Codex OpenAI Developers 插件, Codex 创建 API Key, OPENAI_API_KEY .env.local, Responses API 迁移, OpenAI API 报错排查]
howto: true
faq:
  - q: 插件创建的 API Key 会出现在对话里吗？
    a: 按插件的设计不会。Key 由 OpenAI Platform 连接器用本机生成的公钥加密后返回，本地脚本解密后直接写进你确认的 env 文件，输出里只有文件路径、变量名和是否覆盖了旧值。用假 Key 实测，脚本输出不含明文。
  - q: 默认写到哪个文件？
    a: 没有更明确的项目约定时，默认写到项目根目录的 .env.local，变量名 OPENAI_API_KEY。写之前会请你确认或修改位置。目标文件如果被 Git 跟踪，插件会先停下来再确认一次。
  - q: 用 API Key 登录的 Codex 能用这个插件吗？
    a: 官方文档写，用 API Key 登录时可以安装和使用支持的 OpenAI 官方插件，但有些插件的连接流程需要 API Key 登录不支持的 OAuth 能力。这个插件要连接 OpenAI Platform 应用，本文没有在 API Key 登录下验证。
  - q: 桌面端确认保存位置时直接被拒绝了怎么办？
    a: 这是已知问题 openai/codex#30978。2026-12-03 用 GitHub API 读到 state 仍是 open，标题是 Codex Desktop auto-declines OpenAI Developers API-key destination elicitation，updated_at 为 2026-12-02T10:52:09Z，closed_at 为空。可以改用 Codex CLI 走同样的流程。
  - q: ChatGPT 订阅送的 API 额度能用在这把 Key 上吗？
    a: 可以用在你应用自己的 API 调用上，前提是这把 Key 属于关联了订阅额度的那个 API 组织。但不能用来支付「用 API Key 登录 Codex」的费用。
  - q: 2026-12 的迁移 Skill 一定已经装在我这边了吗？
    a: 不一定。官方插件页把迁移写在 “when your installation includes the migration skill” 下面。2026-12-03 核对 openai/plugins 的 plugins/openai-developers/skills/ 时，目录里没有迁移 Skill。是否带这份 Skill，以你安装到的插件版本为准。
related: [mcp-getting-started, codex-chatgpt-subscription-api-credits, codex-developers-plugin-showcase-api-credits, codex-chajian-rukou-yu-gongzuoliu, codex-custom-model-provider]
---

# Codex 安装 OpenAI Developers 插件（2026-12 更新）：创建 API Key、把旧应用迁移到 Responses API、排查 API 报错

> 本文在线版：[codexguide.io/guides/codex-openai-developers-plugin](https://codexguide.io/guides/codex-openai-developers-plugin)

> 核对依据：OpenAI 官方插件页 [OpenAI Developers plugin](https://developers.openai.com/learn/developers-codex-plugin)（2026-12-03 再读）、官方文档 [Plugins](https://learn.chatgpt.com/docs/plugins)，迁移指南 [Migrate to the Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses)，以及插件仓库 [openai/plugins · plugins/openai-developers](https://github.com/openai/plugins/tree/main/plugins/openai-developers)。2026-12-03 的 `.codex-plugin/plugin.json` 仍是版本 1.2.3，`license` 字段为 Proprietary。该路径最近一次提交是 `b767f8fa3be1`（2026-11-03T23:23:35Z）。`skills/` 下有 `agents-sdk`、`build-chatgpt-app`、`chatgpt-app-submission`、`openai-api-troubleshooting`、`openai-platform-api-key`，没有迁移 Skill 目录。背景帖是 OpenAI Developers 在 X 的 [status/2128203645791641664](https://x.com/OpenAIDevs/status/2128203645791641664)，`created_at` 为 `2026-12-02T19:04:23.000Z`（北京时间 2026-12-03 03:04）。「本地实测」一节仍是 2026-10-29 的记录：Linux、Node.js 20.19.2、一把假的 Key；当时的 Codex CLI 是 0.165.0，没有登录，也没有桌面 App，所以没有在 `/plugins` 里真实安装。这次没有重跑那些脚本，也没有新增图片。

## 先说结论

2026-12 这次更新补上的是「把已有应用迁到 Responses API」。官方插件页把 **API migration** 写成：当你的安装包含迁移 Skill 时，把现有 LLM 应用和代理迁到 OpenAI，或改进它们的 Responses API 集成；改动要保住行为，并提高性能和效率；按已经说好的改动逐步做，不要求一次重写。页内提示词是 `Migrate this app to use OpenAI Responses API best practices.`

同一天的公开仓库 `plugins/openai-developers/skills/` 里仍然没有这份迁移 Skill 的源码。是否带迁移 Skill，以你安装的插件版本为准。本文不写 Skill 内部的文件名、流程或输出。

X 上的那条帖子只作背景。帖文是：“The easiest way to build with OpenAI APIs is now also the easiest way to migrate to them.” 以及 “The OpenAI Developers plugin for ChatGPT and Codex now has a new skill built in to migrate existing LLM apps to the OpenAI Responses API.” 帖文没有给出仓库路径。公开仓库对不上的部分，以你本机安装结果为准。

创建 API Key、写入 `.env.local` 和排查 API 报错的步骤还在。下面的 0.165.0 与假 Key 记录没有重跑。

## 这篇适合谁

- 想让 Codex 帮你做一个调用 OpenAI API 的应用、脚本或 Agent 的人。
- 不想把 API Key 复制粘贴进对话或终端的人。
- 刚领了 ChatGPT 订阅送的 API 额度，想把它用起来的人（额度规则见[Codex 与 ChatGPT 订阅 API 额度](../10-配置模型与权限安全/16-Codex与ChatGPT订阅API额度-Pro和Business每月额度怎么领能不能用在Codex.md)）。

## 一句话结论

- 在 Codex 里运行 `/plugins`，搜 **OpenAI Developers** 安装，再连接它带的 **OpenAI Platform** 应用。
- 之后让 Codex 做「用 OpenAI API 的东西」时，它会先问你：用现有的 Key，还是新建一把。新建的 Key 加密传到本机，默认写进 `.env.local` 的 `OPENAI_API_KEY`，不在对话里出现。
- API 请求报错时，插件会先分清是网络、认证、额度、限流还是权限问题，再给下一步。

## 插件里有什么

2026-12-03 的官方插件页把内容写成六项：

| 官方页上的项 | 页内说明 |
|---|---|
| OpenAI API Platform | 把 ChatGPT 或 Codex 连到 OpenAI API Platform |
| OpenAI Docs MCP | 在 Claude Code 或 Cursor 里使用当前的 OpenAI 文档 |
| API key setup | 在 Codex 里创建、保存并接上项目 API Key；在 Claude Code 和 Cursor 里则是引导你在本地设置 `OPENAI_API_KEY` |
| Agents SDK | 从一个想法、一个仓库或上一次 Codex 任务，搭建并部署 OpenAI Agents SDK 应用 |
| API migration | 安装里包含迁移 Skill 时，把现有 LLM 应用迁到 OpenAI，或改进 Responses API 集成；逐步改，不要求整页重写 |
| Troubleshooting | 识别常见的 OpenAI API 失败，并指向下一步 |

同一页写：ChatGPT 和 Codex 共用通用插件目录里的这一条。Claude Code 和 Cursor 的适配包带可移植的开发 Skill 和公开的 OpenAI Docs MCP，不带 Codex 专用的 Platform 连接器。在 Codex 里，插件和安装自带的 OpenAI Docs Skill 一起用。

公开仓库同一天能对上的组成，和 2026-10 这篇文章已经写过的一致，版本号仍是 1.2.3：

| 仓库里的组成 | 作用 |
|---|---|
| OpenAI Platform 应用（`.app.json` 的连接器） | 连接 Platform，供创建项目 API Key |
| 本地 MCP（`.mcp.json` 与 `mcp/server.mjs`） | README 写它提供可编辑的本地表单，用来确认 API Key 的保存位置 |
| Skill `openai-platform-api-key` | API Key 的检查、创建和写入 |
| Skill `openai-api-troubleshooting` | 给常见 API 失败分类，并指向下一步 |
| Skill `agents-sdk` | 搭建、运行、部署和评估 Agents SDK 应用 |
| Skill `build-chatgpt-app` | 搭建和排查 ChatGPT Apps SDK 项目 |
| Skill `chatgpt-app-submission` | 生成提交用的 `chatgpt-app-submission.json` |

官方页的六项里有 API migration。`skills/` 目录里没有同名的迁移 Skill。`build-chatgpt-app` 和 `chatgpt-app-submission` 在仓库 README 里，不在那六条列表的标题上。两边都照 2026-12-03 读到的原文保留，不把仓库里没有的目录写成已经发布的源码。

## 步骤 1：安装插件

官方插件页给出的步骤（Codex CLI）：

1. 在项目目录启动 Codex：

   ```bash
   codex
   ```

2. 打开插件浏览器：

   ```text
   /plugins
   ```

3. 搜索 **OpenAI Developers**，打开后选择 `Install plugin`。
4. 如果 Codex 提示连接插件自带的 **OpenAI Platform** 应用，按提示完成连接。插件要靠它来创建项目 API Key。
5. **新开一个对话**再使用插件。

ChatGPT 桌面端的 Codex 也能装：在插件目录里搜 OpenAI Developers。插件入口和权限的通用说明见[Codex 插件入口与工作流](../08-插件工作流/04-Codex插件入口与工作流.md)。

关于登录方式：官方文档写，用 API Key 登录 Codex CLI 或桌面端时，可以安装和管理「支持的」OpenAI 官方插件；有些插件的连接流程需要 API Key 登录不支持的 OAuth 能力，因此不可用。这个插件需要连接 OpenAI Platform 应用，本文没有在 API Key 登录下验证，建议用 ChatGPT 账号登录后安装。

## 步骤 2：让 Codex 创建并写入 API Key

装好以后不需要专门调用。当你让 Codex「做一个用 AI 生成 xx 的小工具」「给这个项目接上 OpenAI API」，或者直接说「帮我建一个 OpenAI API Key」时，`openai-platform-api-key` 这个 Skill 会先介入。按 Skill 的规定，流程是这样的：

**1. 先检查，再问你。** Codex 会检查环境变量和 `.env.local`、`.env` 等文件里有没有可用的 `OPENAI_API_KEY`。检查只看「有没有」，不允许用 `cat .env`、`grep OPENAI_API_KEY .env` 这类会把值打出来的命令。然后它会问你：

- 找到了现成的 Key：用这把，还是新建一把？
- 没找到：要不要安全地新建一把？

在你回答之前，它不会建目录、写代码或让你先手动填 Key。如果你一开始就明确说要新 Key，这一问会跳过。

**2. 选 Key 的名称、组织和项目。** 优先用 OpenAI Platform 连接器提供的选择界面，在里面填 Key 名称、选组织和项目。Codex 不会把本地路径发给这个界面。

**3. 确认保存位置。** 本地 MCP 服务器弹出表单，显示推荐的位置（默认项目根目录的 `.env.local`，变量名 `OPENAI_API_KEY`），你可以改。如果这个工具不可用，Codex 会只问一句：

```text
Save the new key to <path>? Reply yes to continue, another workspace-relative env-file path to change it, or decline.
```

如果你选的文件被 Git 跟踪，Codex 会停下来，再确认一次你确实要把密钥写进这个文件。

**4. 加密创建，本地解密写入。** 本地脚本先生成一对临时密钥，只把**公钥**交给连接器；连接器在 OpenAI Platform 上创建 Key，用公钥加密后返回；本地脚本用私钥解密，直接写进你确认的文件。整个过程中，明文 Key 只在本地脚本的内存里出现。

**5. 验证。** 条件允许时，Codex 会跑一下项目的命令确认能用，但不会去读或显示 Key 的值。

如果连接器还没连上，Codex 会请你在 `/apps` 或 `$` 应用选择器里连接 OpenAI Platform，连好后重试。

## 本地实测：插件脚本到底做了什么

下面的命令和输出是 2026-10-29 的记录，环境是 Linux、Node.js 20.19.2、Codex CLI 0.165.0、未登录。2026-12-03 没有重跑。

当时本机没有登录 Codex，没法走连接器创建真 Key，所以只测插件自带的本地部分：在插件目录跑自带测试，再用一把假的 `sk-proj-` Key 模拟「连接器返回的密文」，交给插件脚本解密写入。

**插件自带测试**（Node.js 20.19.2）：

```bash
node --test plugins/openai-developers/tests/openai-platform-api-key.test.mjs
```

```text
# tests 30
# pass 28
# fail 0
# skipped 2
```

**第一步 `prepare`**：生成临时密钥对，输出只有请求文件路径、私钥文件路径、公钥（`kty`、`n`、`e` 三个字段）和 Key 名称。

```bash
node scripts/openai-platform-api-key.mjs prepare --name "Codex"
```

**第二步 `decrypt`**：写进一个新的 `.env.local`：

```bash
node scripts/openai-platform-api-key.mjs decrypt \
  --private-key "<prepare 返回的私钥路径>" \
  --ciphertext "<密文>" \
  --target /path/to/demo/.env.local \
  --workspace /path/to/demo \
  --env-name OPENAI_API_KEY
```

```json
{
  "target_path": "/path/to/demo/.env.local",
  "env_name": "OPENAI_API_KEY",
  "existed": false,
  "updated_existing": false,
  "wrote_plaintext_to_stdout": false
}
```

实测结果：

| 情况 | 结果 |
|---|---|
| 写入新的 `.env.local` | 成功；文件权限 `600`（只有自己能读写）；输出里没有 Key |
| 目标 `.env` 已有 `FOO=bar` 和旧的 `OPENAI_API_KEY` | 只替换 `OPENAI_API_KEY` 的值，`FOO=bar` 保留；输出 `"existed": true, "updated_existing": true` |
| 目标在工作区外面 | 拒绝：`Target env file must be inside the workspace. Workspace: … Target: …`，退出码 1 |
| 目标是符号链接 | 拒绝：`Refusing to write API key through symlink target: …`，退出码 1 |

另外两点要自己注意：

- **不会自动加 `.gitignore`**。实测写入后，`git status` 里 `.env.local` 显示为未跟踪文件。项目里没有忽略规则的话，自己把 `.env.local` 加进 `.gitignore`，别把 Key 提交上去。
- **临时私钥文件不会自动删**。`decrypt` 之后，`prepare` 生成的私钥文件（在系统临时目录下）还在。这把私钥只对应这一次请求，但用完删掉更稳妥。

## 步骤 3：API 请求报错时

`openai-api-troubleshooting` Skill 在请求已经发出、出错之后介入，按下面的顺序判断：

| 现象 | 判断 | 下一步 |
|---|---|---|
| DNS 错误、连接超时、连接被重置，没有任何 API 响应 | 网络问题，请求没到 OpenAI | 先修网络。在 Codex 沙箱里跑的，Skill 会申请提权只重跑这一个请求 |
| `401`、`invalid_api_key`、没有 `OPENAI_API_KEY` | 没认证 | 交给 API Key Skill 创建或配置 Key |
| `insufficient_quota`、额度用完 | 账单或额度问题，不是临时限流 | 去 [Billing](https://platform.openai.com/settings/organization/billing) 充值；月度花费上限去 [Limits](https://platform.openai.com/settings/organization/limits) 调 |
| `rate_limit_exceeded`，没有额度用完的字样 | 限流 | 降低并发、批量、指数退避，不要去买额度 |
| `403`、`model_not_found`、组织或项目不匹配 | 请求到了，但没权限 | 检查模型、项目、组织和 Key 的范围 |

Skill 特别提醒：`insufficient_quota` 和普通限流都可能是 `429`，要看具体的错误码。用订阅送的 API 额度时，额度用完返回的是 HTTP `429`、错误码 `credit_balance_exhausted`。

## 把现有应用迁移到 Responses API

官方插件页在 “Migrate an existing app” 下写：当迁移 Skill 已安装时，可以试这句提示词：

```text
Migrate this app to use OpenAI Responses API best practices.
```

公开仓库没有这份 Skill 的源码，所以下面不是插件内部步骤，只是建议的使用方式。先确认你安装的版本里确实有迁移 Skill，再把这句交给 Codex。没有这份 Skill 时，不要假设它会按某个未公开的流程改仓库。

建议分成几步，而不是一次说「全部迁完」：

1. 让 Codex 先读代码，列出仍然调用 Chat Completions 的文件和函数，不要立刻改。
2. 让它对照下面的检查清单写出要改的点和顺序。你确认范围之后再改。
3. 一次只改一条调用路径，改完跑这个路径已有的测试。
4. 测试不过就停在这一处，不要带着失败接着改下一条。

检查清单的每一条都能在 [Migrate to the Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses) 里找到原文。2026-12-03 读到的对应关系是：

| 要核对的点 | 迁移指南里的说法 |
|---|---|
| 端点 | 把生成请求从 `post /v1/chat/completions` 改到 `post /v1/responses` |
| 输入 | Chat Completions 用 `messages`。Responses 用 `input`，可以是字符串，或一组 input Item。不用函数、也不用多模态时，纯文本的 message 输入可以沿用 |
| 输出 | 不要再读 `choices[0].message.content`。Responses 返回的是带类型的 `output` 数组。只要最终文本时，用 SDK 的 `output_text`。推理、工具和多模态要按 Item 的 `type` 逐项处理 |
| 状态管理 | 三种常见做法：用 `previous_response_id` 让 OpenAI 保管先前上下文；自己把上一次的 `output` Item 放进下一次的 `input`；需要一份持久会话对象时用 Conversations API |
| `store` | Responses 默认存储。Chat Completions 对新账号默认存储。两边都用 `store: false` 关闭存储 |
| 函数定义 | 请求里的函数配置，以及响应里的函数调用，形状都不同。工具或函数调用是 `function_call` 这种 output Item；结果是带 `call_id` 的 `function_call_output` input Item |
| 常见错误 | 仍去读 `choices[0].message.content`；把每条 `output` 都当成 message；手动续上下文时丢掉 reasoning、函数调用或函数结果；函数结果没有匹配的 `call_id`；在 Responses 请求里继续用 `response_format` 而不是 `text.format`；用旧的 Chat Completions 流式处理去接 Responses 的分类型事件；以为 `previous_response_id` 会让先前上下文不再计输入 token |

指南还写：Chat Completions 仍受支持，可以一次迁一条用户路径。同页建议逐步把各条路径迁到 Responses API，以便用上较新的能力。这是指南自己的建议。自定义网关如果仍只提供 Chat Completions，先看 [自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)，不要假设这份迁移 Skill 会改你的网关配置。

## 已知问题：桌面端确认保存位置被自动拒绝

GitHub issue [openai/codex#30978](https://github.com/openai/codex/issues/30978)：在 macOS 桌面端走这个流程时，插件弹出的「确认保存位置」表单没有显示出来，桌面端直接返回了「拒绝」，插件因此按设计停止创建 Key。报告者的环境是桌面端自带 CLI 0.142.5、插件 1.2.3。这是 2026-10-29 文章里已有的描述。

2026-12-03 用 GitHub API 再次读取：`state` 为 `open`，`closed_at` 为空，`updated_at` 为 `2026-12-02T10:52:09Z`，评论数 4。标题是 “Codex Desktop auto-declines OpenAI Developers API-key destination elicitation”。问题仍开着。本文没有桌面端，没有复现这条拒绝。

遇到同样的情况，可以先在终端里用 Codex CLI 走一遍。

## 在 Claude Code 和 Cursor 里用

官方插件页写：Claude Code 和 Cursor 的适配包含可移植的 Skill 和公开的 OpenAI Docs MCP，没有 Codex 版的 OpenAI Platform 连接器。API Key 部分是引导你在本地设置 `OPENAI_API_KEY`，而不是直接创建。2026-12-03 再读，这段和原来的文章一致，并多了一条 Claude 应用里的安装路径。本文没有在 Claude Code 或 Cursor 里执行这些步骤。

- Claude 应用：打开 Settings，然后 Plugins；右上角 Add，再选 Add Marketplace；在窗口里选 Add from a repository；填入 `https://github.com/openai/openai-developers-for-claude`，不要加 `.git` 后缀；出现 OpenAI Developers 后安装。
- Claude Code：

  ```text
  /plugin marketplace add openai/openai-developers-for-claude
  /plugin install openai-developers@openai-developers
  ```

  然后新开一个会话。
- Cursor：打开 Settings，然后 Plugins；把 `https://github.com/openai/openai-developers-for-cursor` 粘贴进插件搜索框；出现 OpenAI Developers 后安装。

## 下一步

- MCP 的基本概念和权限边界：[Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)
- 插件的安装、调用和权限：[Codex 插件入口与工作流](../08-插件工作流/04-Codex插件入口与工作流.md)
- 网关或自定义供应商仍走自己的基址时：[Codex 自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)
- 订阅送的 API 额度怎么领、能用在哪：[Codex 与 ChatGPT 订阅 API 额度](../10-配置模型与权限安全/16-Codex与ChatGPT订阅API额度-Pro和Business每月额度怎么领能不能用在Codex.md)
- 插件里的 Showcase 标签，以及去 billing 领取 API 额度：[Codex 用 OpenAI Developers 插件 Showcase](./14-Codex-OpenAI-Developers插件Showcase与领取API额度.md)

## 参考资料

- OpenAI 官方插件页：[OpenAI Developers plugin](https://developers.openai.com/learn/developers-codex-plugin)
- 迁移指南：[Migrate to the Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses)
- OpenAI 官方文档：[Plugins](https://learn.chatgpt.com/docs/plugins)
- 插件源码：[openai/plugins · plugins/openai-developers](https://github.com/openai/plugins/tree/main/plugins/openai-developers)
- 背景帖：[OpenAI Developers 于 2026-12-02T19:04:23Z 的帖子](https://x.com/OpenAIDevs/status/2128203645791641664)
- 已知问题：[openai/codex#30978](https://github.com/openai/codex/issues/30978)
