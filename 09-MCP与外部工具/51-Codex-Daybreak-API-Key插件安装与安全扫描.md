---
id: codex-daybreak-api-key-plugin
title: "Codex Daybreak API Key 插件更新了什么：分清仓库合并、目录可用性与授权边界"
seo_title: "Codex Daybreak API Key 插件：仓库合并、目录状态与授权边界"
description: "OpenAI 官方插件仓库 PR #505 已把 API-key 版 Daybreak（defense-factory 0.1.97）更新到 Codex Security 0.16.0。本文区分仓库合并、插件目录可安装状态与 Daybreak Blue 授权，并说明发布前怎么核对来源、清单和本地扫描边界。"
lede: "PR 合并只说明仓库里的代码合了进去；线上目录是否已同步、客户端里能否看到并安装，是另外两件事。"
url: /guides/codex-daybreak-api-key-plugin
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 参考
source_tag: 官方功能
entry_tags: [插件, API Key, Daybreak]
difficulty: 进阶
order: 51
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-23
date_modified: 2026-12-23
verified_on: 2026-12-23
official_ref: https://github.com/openai/plugins/pull/505
keywords: [Codex Daybreak, API Key, defense-factory, openai/plugins, Codex Security 0.16.0, 插件目录]
related: [codex-security-cli, codex-security-plugin, codex-daybreak-blue, codex-plugin-directory-source-permissions-check]
howto: false
faq:
  - q: PR #505 合并后，我现在就能在 Codex 里装到吗？
    a: 不能仅凭 PR 合并下结论。合并只能证明 openai/plugins 仓库的代码进去了；截至 2026-12-23 核对，线上目录有没有同步、你的客户端是否显示这一条，本文都没有确认。PR 作者也明确写从已发布目录安装仍未测试。
  - q: API-key 版 Daybreak 和 Daybreak Blue 是同一个授权吗？
    a: 不是。API-key 插件是客户端里的本地工具；能不能用模型或获得更少拒绝，要看 API 组织是否获批、是否给具体非默认项目启用了 Daybreak Blue，以及模型本身是否支持。登录时用了 API key 不等于自动获得 Blue。
  - q: PR #506 里的 MCP App 能用了吗？
    a: 不能这么说。PR #506 在 2026-12-23 核对时仍是 open、未合并，标题是“stage a read-only MCP App for saved results”。它没有进入已合并的 #505。
  - q: 一定要装插件才能用 Codex Security 吗？
    a: 不一定要。终端和 CI 可以用 Codex Security CLI；需要本地安全扫描的官方入口见 06 目录的教程。API-key 插件是另一个分发形态，更新节奏和可用性要分别核对。
---

# Codex Daybreak API Key 插件更新了什么：分清仓库合并、目录可用性与授权边界

> 核对范围：2026-12-23 查阅了 openai/plugins 的 PR #505、PR #506、`defense-factory` 插件清单和 MCP 配置，以及仓库里的两个市场文件。**本文没有在客户端登录，没有实际安装或运行插件，也没有确认线上插件目录的同步状态**；下文说“已合并”只指 GitHub 上的 PR 状态。

OpenAI/plugins 的 [PR #505](https://github.com/openai/plugins/pull/505) 标题是 “Update Daybreak for API-key users to Codex Security 0.16.0”，由 `mluck-openai` 在 2026-12-22 18:41:47 UTC 创建，**2026-12-22 21:11:30 UTC（北京时间 12-23 05:11:30）合并**，状态为 closed / merged，共改动 35 个文件（+672 / -46），head 分支为 `mluck/daybreak-api-sdk-0.16.0`。它更新的是给 API-key 用户使用的 Daybreak 插件（仓库里的插件名是 `defense-factory`），不是给 ChatGPT 登录路径的 Daybreak 授权。

同一时期还有一个 [PR #506](https://github.com/openai/plugins/pull/506)，标题为 “feat(daybreak): stage a read-only MCP App for saved results”。截至 2026-12-23 核对时它仍是 open、未合并，不能描述成已上线。本文的结论只来自已合并的 #505 和它触及的仓库文件。

## 先分清四件事：仓库合并、目录条目、实际安装、授权

| 问题 | 2026-12-23 的核对结果 |
| --- | --- |
| PR 合并了吗？ | #505 已合并，时间见上；#506 仍 open |
| 仓库里的 API-key 市场有它吗？ | 有。`.agents/plugins/api_marketplace.json` 的 `openai-api-curated` 列出了 `defense-factory` |
| 默认市场有它吗？ | 截至核对时，`.agents/plugins/marketplace.json` 的 `openai-curated` 有 `codex-security`，没有 `defense-factory` |
| 线上目录同步了吗？客户端能装到吗？ | **未确认**。本文没有登录客户端，也没有查看你的目录页面 |
| 安装后能扫描吗？ | **未实测**。PR 作者明确写 live model execution 和从已发布目录安装仍未测试 |
| 用了 API key 就有 Daybreak Blue 吗？ | 不是。授权、项目启用和模型访问是另一套条件 |

“仓库里的市场文件有条目”只能说明该文件在核对时写了什么，不能证明某个线上目录已经同步，更不能保证你的账号、客户端和套餐能看到或安装它。

## PR #505 合并了什么

按 PR 描述，这次更新包含：

- 把 API-key 版 Daybreak（`defense-factory` 0.1.97）更新到 Codex Security 0.16.0。
- multi-pass fix Skill 的所有角色默认使用 `gpt-6-sol`。可以为整次运行指定模型，也可以分别给 solver、reviewer 和 judge 指定；角色专属选择优先。
- API-key 版保留本地 server、24 个已启用工具和 22 个 Skill；跳过 ChatGPT grant checks，不包含 hosted app 和云端工作流。
- 带入 diff 扫描的 base-commit 策略处理，以及新的 `optimize-container` 语法；容器用户需要把 CLI 升到 0.16.0。

这些是 **PR 作者的描述**，不是本文验证过的运行结果。PR 里的 “24 个工具”和 “22 个 Skill” 也不是你装上后一定得到的数量：它们要在你的客户端、版本和账号条件里实际核对。

PR 自己的验证部分写得很具体：核对了 npm archive 的 SHA-512 摘要和 commit；把 212 个安装文件与暂存的插件做对比，检查了 138 个本地链接；用本地 API-key catalog 副本和一个合成 key 安装，确认 22 个 Skill 与 24 个工具能注册，包括与独立的 Codex Security 并存；加载了两种客户端界面和两种 shell 组合下的 17 个 runtime topic；在一个一次性仓库里解析策略文件；`git diff --check` 通过。同一段最后一句是：**live model execution 和从已发布目录安装仍未测试。**

Codex Security 0.16.0 本身的容器优化命令、`SECURITY.md` 凭据告警和 patch 模型变化，见 [Codex Security CLI 上手](https://codexguide.io/guides/codex-security-cli)。

## 官方插件目录同步了吗

这是本文最关键、也最容易写错的一项。2026-12-23 查阅 openai/plugins 仓库时：

- [.agents/plugins/marketplace.json](https://github.com/openai/plugins/blob/main/.agents/plugins/marketplace.json)（name 为 `openai-curated`）的插件列表里有 `codex-security`，没有 `defense-factory`。
- [.agents/plugins/api_marketplace.json](https://github.com/openai/plugins/blob/main/.agents/plugins/api_marketplace.json)（name 为 `openai-api-curated`）里有一条 `defense-factory`：source 是本地路径 `./plugins/defense-factory`，policy 为 `installation: AVAILABLE`、`authentication: ON_USE`、`products: ["CODEX"]`，category 为 `Security`。

这两个文件都在官方仓库里，但本文没有打开真实的 Codex 客户端，也没有看到一个已同步的线上目录，所以不能替读者下结论说“现在所有用户都能在插件目录里搜到并安装”。如果你的客户端能看到条目，它至少应该显示为 `defense-factory`（界面名称可能是 Daybreak）并落在 API-key 相关的目录；如果看不到，就按“目录状态未确认”处理，不要去找第三方镜像或同名包。

## 插件清单和 MCP 配置里能看到什么

截至核对时，[defense-factory 的 plugin.json](https://github.com/openai/plugins/blob/main/plugins/defense-factory/.codex-plugin/plugin.json) 写着：

| 字段 | 值 |
| --- | --- |
| `name` | `defense-factory` |
| `version` | `0.1.97` |
| `author.name` | `OpenAI` |
| `repository` | `https://github.com/openai/codex-security` |
| `license` | `Apache-2.0` |
| `skills` | `./skills/` |
| `mcpServers` | `./.mcp.json` |
| `interface.displayName` | `Daybreak` |
| `interface.category` | `Security` |
| `interface.capabilities` | `Interactive`、`Read`、`Write` |
| `interface.screenshots` | 空数组 |

对应的 [.mcp.json](https://github.com/openai/plugins/blob/main/plugins/defense-factory/.mcp.json) 里声明了一个名为 `daybreak-api-local` 的本地 stdio server：命令是 `./scripts/launch_codex_security_mcp`，参数 `--stdio`，工作目录为 `.`。它的 `env_vars` 列表包含 `CODEX_HOME`、`OPENAI_API_KEY`，以及多个其他模型提供商的凭据变量和 `CODEX_SECURITY_*` 配置变量。

这些字段说明清单声明了什么，不等于运行时权限已经过审。`Interactive`、`Read`、`Write` 表示插件会在本地会话里读取信息并可能写入；`env_vars` 里出现多个 provider 的凭据变量，也意味着安装前值得先想清楚它会被放进哪个账号环境和哪个工作目录。清单的 `screenshots` 是空的，本文没有配图，也不拿生成图片充当产品界面。

## API Key 登录不等于 Daybreak Blue 授权

API-key 插件解决的是“在 Codex 里用本地工具跑 Daybreak 工作流”这一层，它不自动给你模型访问或 Trusted Access。按 OpenAI Help Center 现行说明：

- Daybreak Blue 和 Daybreak Red 都需要审批。个人可以申请 Blue，但个人批准只包含用获批的 ChatGPT 账号登录，**不包含 API 访问，也不包含通过 API key 登录 Codex 的访问**。
- 企业或组织从 Blue 开始，由 ChatGPT workspace owner 或 API organization owner 申请。通过 API 使用 Blue，要用获批 API 组织里、已启用 Daybreak Blue 的**非默认项目**的 API key。
- 选择模型或选择 Daybreak 层级不会授予模型访问。审批、项目启用、请求开关和模型本身的支持情况要分别核对。

PR 说 API-key 版插件跳过 ChatGPT grant checks，那说的是插件自己的运行路径，不等于绕过 Daybreak 的组织审批、项目启用或模型访问限制。完整的 Blue 申请和排障见 [Codex Daybreak Blue 怎么用](https://codexguide.io/guides/codex-daybreak-blue)。

## 安装前怎么核对来源、清单和权限

如果你在自己的客户端里确实看到这条官方目录项，可以先按下面几项核对，再决定是否安装：

1. **来源**：条目是否来自官方 openai/plugins 仓库的 API-key 市场（`openai-api-curated`）或其官方同步结果；插件目录路径是否为 `plugins/defense-factory`。不要从个人镜像、论坛附件或同名压缩包安装。
2. **清单**：核对 `name` 为 `defense-factory`、`version` 为 `0.1.97`、作者 OpenAI、仓库指向 openai/codex-security、许可证 Apache-2.0。如果版本或作者对不上，先停下来问清楚。
3. **权限**：看客户端展示的权限和配置是否与清单一致；清单声明会把列出的环境变量交给本地 MCP server，不要把装有生产密钥的环境直接交给它。
4. **账号和项目**：确认你要用的是获批的 API 组织、已启用 Daybreak Blue 的非默认项目 key；不要用个人 ChatGPT 账号的 Blue 批准来推断 API 也能用。
5. **CLI 版本**：PR 说容器用户需要 Codex Security CLI 0.16.0。官方 CLI 的版本、命令和允许的语法以 CLI Release 与文档为准，不要只看插件 PR。
6. **目录状态**：如果客户端没有条目或版本不一致，把它当作“还没有确认可安装”，继续用官方独立 CLI，或等官方仓库和客户端明确更新。

## 在隔离环境核对版本

下面只是建议，**本文没有做这些安装**：

- 用独立的操作系统用户、容器或独立 `HOME` / `CODEX_HOME`，不要覆盖日常使用的 Codex 安装。
- 用一次性 Git 仓库，不放客户数据、真实密钥或唯一副本；如果必须用 API key，优先用低权限测试项目的 key。
- 安装前记录客户端版本、你看到的目录来源、插件包名和版本。
- 如果装上，核对插件版本是否为 `0.1.97`，客户端里是否出现对应工具和 Skill。PR 作者报告了 22 个 Skill、24 个工具和 17 个 runtime topic；这些是他们的验证条件，不是你的安装必然结果。
- 记录实际发生的命令、版本、返回信息和错误，不要用预期替代实际结果。没有看到模型请求发生，就不能声称扫描或修复成功。

## 本地扫描与结果验收的边界

即使插件装好，也不能把“安装成功”当成“扫描已经可用”或“扫描结果准确”。PR #505 明确把 live model execution 列为未测；这意味着它没有替你的账号、模型访问、项目配置或网络环境验证过真实调用。

如果要在授权环境里试用：

- 先确认仓库和代码归你所有或已获明确授权，并遵循组织的数据与留存政策。
- 扫描前看 `SECURITY.md` 和项目的扫描范围设置；diff 扫描现在会带入 base commit 的策略处理，但具体策略行为以 Codex Security 0.16.0 文档为准。
- 扫描输出可能包含源码片段、路径和凭据线索。不要把包含秘密的原始输出贴到公开 Issue、聊天或文档里。
- 不要用合成结果、PR 自测或别人的报告来证明你所在环境的检出率或修复效果。

需要不依赖插件的官方入口时，可以先用独立的 [Codex Security CLI](https://codexguide.io/guides/codex-security-cli)；在 Codex 里交互式处理发现的入口见 [Codex Security 插件](https://codexguide.io/guides/codex-security-plugin)。两者与 API-key 版 `defense-factory` 的目录和分发节奏不同，要分别核对版本。

## 暂时看不到、升级失败或想回退时怎么办

- **客户端里没有条目**：目前不能确认线上目录已同步。继续使用现有官方渠道，关注 openai/plugins 和 Codex Security 的 Release；不要从非官方地址安装同名插件。
- **版本不是 0.1.97 或来源对不上**：不要安装；先确认目录和清单。
- **装后出现异常**：按客户端提供的方式停用或卸载该插件，确认对应的本地 MCP server 不再启动；如果担心凭据暴露，先按组织流程轮换相关 key，再排查日志。日志里不要包含密钥或客户数据。
- **容器场景**：按 PR 的描述，先把 Codex Security CLI 升到 0.16.0，再核对 `optimize-container` 的新语法；旧参数会以退出码 2 退出，但不要在正式容器里直接试旧命令。
- **想回退**：本文没有查到官方为这个插件提供专门的回退命令；以客户端实际提供的卸载、禁用和版本管理方式为准，不要混用其他渠道的安装包。

## 常见问题

### PR 合并了，为什么还说要等？

GitHub 上的 PR 合并只说明代码进入 openai/plugins 仓库。线上目录、客户端缓存、套餐与账号条件、灰度范围都可能让条目在你这里出现得更晚或根本不出现。本文只核对了仓库文件，没有核对线上目录，所以必须区分这两种状态。

### 这是不是官方插件？

就仓库和清单看，它在 openai/plugins 的 `plugins/defense-factory` 路径下，manifest 作者为 OpenAI，仓库指向 openai/codex-security。它属于 OpenAI 的官方仓库内容；但官方仓库有插件条目仍不等于每个客户端都已同步、可安装或已通过你的权限检查。

### 和 ChatGPT 登录使用的 Daybreak 是同一套吗？

不是完全同一套。API-key 版是给 API-key 登录路径准备的本地插件；通过 ChatGPT 登录 Codex 的 Daybreak Blue 有自己的审批、工作区角色和 App 开关。两条路径的授权要分别确认。

### PR #506 是什么，为什么这里不写它能做什么？

#506 是另一个仍在 open 的 PR，主题是为已保存结果准备只读 MCP App。它没有合并，本文不能把其中的功能写成已发布，也不把它和 #505 混在一起。

## 相关阅读

- [Codex Security CLI 上手](../06-测试调试与质量保障/02-Codex-Security-CLI本地扫描仓库漏洞.md)
- [Codex Security 插件教程](./20-Codex-Security插件-Security工作台扫描本地仓库与修复验证.md)
- [Codex 插件目录第三方来源、权限与安装核查](./49-Codex插件目录第三方来源权限与安装核查.md)
- [Codex Daybreak Blue 怎么用](../10-配置模型与权限安全/10-Codex-Daybreak-Blue申请开启与排障.md)
- [Codex 安装 Stack Overflow for Agents 插件：用 API Key 市场里的 SOFA](./39-Codex安装Stack-Overflow-for-Agents插件-搜索可信技术知识与Playbook并按规则贡献经验.md)（另一个 API-key 市场插件的核对示例）

## 参考资料

- openai/plugins：[PR #505](https://github.com/openai/plugins/pull/505) · [PR #506](https://github.com/openai/plugins/pull/506)
- openai/codex-security：[npm-v0.16.0 Release](https://github.com/openai/codex-security/releases/tag/npm-v0.16.0) · [同版本 CLI 文档](https://github.com/openai/codex-security/blob/npm-v0.16.0/sdk/typescript/docs/cli.md)
- openai/plugins：[defense-factory plugin.json](https://github.com/openai/plugins/blob/main/plugins/defense-factory/.codex-plugin/plugin.json) · [.mcp.json](https://github.com/openai/plugins/blob/main/plugins/defense-factory/.mcp.json)
- openai/plugins：[.agents/plugins/api_marketplace.json](https://github.com/openai/plugins/blob/main/.agents/plugins/api_marketplace.json) · [.agents/plugins/marketplace.json](https://github.com/openai/plugins/blob/main/.agents/plugins/marketplace.json)
- OpenAI Help Center：[OpenAI Daybreak - Trusted Access for Cyber overview](https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access-for-cyber-overview)
