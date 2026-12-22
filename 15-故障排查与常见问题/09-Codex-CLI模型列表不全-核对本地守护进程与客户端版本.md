---
id: codex-cli-model-picker-older-daemon
title: "Codex CLI 模型列表少了一部分？主干预览如何识别旧本地 daemon"
seo_title: "Codex CLI 模型列表少了一部分？检查本地 daemon 版本"
description: "Codex CLI 主干预览会在特定本地 daemon 连接下提示服务端版本较旧、模型列表可能较少。本文按适用条件检查版本提示，不把主干改动误写成稳定版功能。"
lede: "模型列表不全不一定是账号问题；先确认连接的是哪个服务端，以及当前版本是否真的包含这项提示。"
url: /guides/codex-cli-model-picker-older-daemon
status: published
section: guides
category: K-troubleshooting
topic: 故障排查与常见问题
content_type: 排障
source_tag: 官方功能
entry_tags: [CLI, 模型, daemon]
difficulty: 进阶
order: 9
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-22
date_modified: 2026-12-22
verified_on: 2026-12-22
official_ref: https://github.com/openai/codex/pull/69961
keywords: [Codex CLI 模型列表, Older server, 本地 daemon, 模型选择器]
related: [model-reasoning-effort, codex-gpt-6-2-astra-sol, codex-cli-0-173-hook-onfailure-mcp-sharing-daemon-updates]
howto: false
---

# Codex CLI 模型列表少了一部分？主干预览如何识别旧本地 daemon

模型选择器里少了某些选项，先别直接归因于账号资格或模型退役。OpenAI/codex 的 [PR #69961](https://github.com/openai/codex/pull/69961) 在 2026-12-22 00:36:52 UTC 合入主干，针对一种更窄的情况：CLI 连接的**本地 daemon 版本早于 CLI**，而模型选择器可能因此看到较少模型。该 PR 是稳定版 0.179.0 发布后的主干变更；这里说明的是预览实现，不代表已发布 CLI 都有该提示。

## 先区分模型退役与本地目录差异

模型退役是产品侧的可用性变化；旧 daemon 提示则是客户端与本地服务端版本不一致时的诊断线索。提示文字只说旧服务端“可能”列出更少模型，不会证明缺少的某个模型本来就应对当前账号开放。

检查前记下 CLI 版本、选择器中实际显示的模型，以及正在连接的服务端。不要先删除配置、重置线程或改自定义模型提供商地址。

## PR #69961 覆盖哪些条件

这项主干改动会先保留自定义 OpenAI base URL 警告；只有下列条件满足，才考虑显示旧服务端提示：

- 连接类型是本地 daemon，而不是 Cloud、远端 app server 或 embedded server。
- `tui.show_server_version_notice` 已开启（这是 PR 代码里的本地设置项，公开文档是否列出该键，本文没有核对）。
- 选择器不是受限于 `gpt-reserve` 的模式。
- 能读取服务端版本，且版本比较结果确认服务端比客户端旧。

如果 daemon 由 Codex 管理，并且 `daemon_updates` 功能开启，提示还会指向 `/daemon` 更新入口。其他情况下只显示版本差异，不承诺提供更新按钮或修复动作。

## 按连接类型检查

| 当前连接 | 这项 PR 是否适用 |
| --- | --- |
| 本地 daemon，且服务端旧于 CLI | 可能显示旧版本提示 |
| 本地 daemon，版本相同或更高 | 不显示 |
| Cloud 线程 | 不显示这条本地 daemon 提示 |
| 远端 app server | 不显示 |
| embedded server | 不显示 |
| 自定义 OpenAI base URL | 先显示现有地址警告，不用 daemon 提示替代 |

这是根据 PR 的代码和回归测试整理的条件表，不是所有客户端入口的 UI 实测。

## 安全核对，不要盲目更新 daemon

先在你信任的环境里核对 CLI 版本、daemon 版本和连接目标。只有提示明确指向 `/daemon`、服务端确为受管理 daemon 且更新开关开启时，才按客户端实际显示的入口检查更新。不要因为某个外部教程给出命令，就对共享 daemon 或远程服务执行升级。安装与登录状态的分项自检见 [Codex doctor 自检](./04-Codex-doctor自检-安装配置登录与网络排查.md)，升级和重装的边界见 [Codex 更新与卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。

若你使用自定义网关或 `base_url`，优先确认网关是否支持对应模型目录；这类配置下 PR 选择保留原有警告，不用本地 daemon 版本差异解释网关行为。配置字段与覆盖关系见 [Codex 自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)。

## 如何记录并复核

记录：

1. `codex --version` 的输出及安装渠道。
2. 选择器中可见模型和当前线程入口。
3. 本地 daemon 是否存在、版本是否可读，以及版本提示配置。
4. 是否使用了自定义 base URL、受管 daemon 或 `gpt-reserve` 限制。
5. 若提示指向 `/daemon`，记录实际显示的内容；未看到入口就不要推测。

升级前确认自己的客户端是否包含这项主干变更。稳定版 Release 没有列出 PR #69961 时，应把差异报告为“当前安装版本未提供该提示”，而不是报告为模型目录修复失败。

## 适用范围与未验证项

本文核对的是 PR #69961 的源码差异和回归测试；没有构建主干、安装含该改动的版本或连接真实 daemon。PR 的合入时间不等于稳定版发布日期。尚未说明的账号资格、服务端目录刷新和自定义网关行为，均需用对应官方说明或实际环境另行核实。

## 参考资料

- [OpenAI/codex PR #69961：Explain why an older local daemon may show fewer models in the TUI](https://github.com/openai/codex/pull/69961)（2026-12-22 合入主干）
- [Codex 模型选择与推理强度](https://learn.chatgpt.com/docs/models)
- [Codex CLI 0.173.0：Hook、MCP 与 daemon updates](../12-官方工具与集成/42-Codex-CLI-0.173-Hook失败可拦下工具-MCP连接默认共享与管理员禁用守护进程更新.md)
