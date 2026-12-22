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
topic: 故障排查与恢复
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

这是 `model_popups.rs` 里的 `model_menu_warning_line()`，条件按顺序判断，任何一条不满足都不会走到旧服务端提示：

1. **自定义 OpenAI base URL 优先。** 只当 `model_provider` 是 OpenAI、且 `base_url` 不是默认地址时，先返回红色的 “OpenAI base URL is overridden to …” 警告并结束。其他 provider（例如自定义网关、Azure 一类 `model_providers` 条目）不会触发这条分支，也不该拿它解释网关行为。
2. **连接必须是本地 daemon。** Cloud、远端 app server 或 embedded server 都直接返回，不显示这条提示。
3. **`tui.show_server_version_notice` 必须为真。** 这是官方的 TUI 设置项，Configuration Reference 已列出该键，默认 `true`，说明是“显示连接到的 app-server 版本差异提示”，不影响兼容性错误或版本状态。
4. **选择器不能处于受限的保留模式。** 源码函数是 `restrict_model_picker_to_luna_reserve()`，回归测试里用模型 ID `gpt-reserve`。
5. **服务端版本要能读且能解析。** 版本串必须先带 `v` 前缀，去掉前缀后能按语义化版本解析，否则直接返回。
6. **比较结果必须是 `Older`。** `update_versions.rs` 的 `server_version_notice_kind()` 只有 `Older` 和 `Different` 两种结果，只有前者会显示提示，区别见下一节。

都满足时，提示原文形如：

```text
Older server v0.157.0 may list fewer models than CLI v0.177.3.
```

若 daemon 由 Codex 管理、并且 `daemon_updates` 功能开启，同一行后面会追加 “ To update, see /daemon.”；这串更新指引只在这种情况下出现，其他情况不承诺提供更新入口或修复动作。

### 为什么有时是 `Different` 而不是 `Older`

`Older` 的判定比“版本号小”更窄：服务端版本不能带 build 元数据、不能是 `0.0.0`，并且客户端要真的大于服务端。`update_versions.rs` 把另外两种情形归为 `Different`：

- 本地构建的客户端（版本 `0.0.0`，或带 build 后缀）。
- 预发行客户端与不同发布线的服务端相比（例如 `0.155.0-alpha.23` 对 `0.156.0`）。

`Different` 不会显示这条旧服务端提示。所以自编译版本、或客户端与服务端不在同一条发布线上时，看到的行为可能是“有版本差异但不提示”，这本身不是缺陷。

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

若你在 OpenAI provider 上改了非默认 `base_url`，程序会先显示地址警告，不会给出本地 daemon 版本差异。使用其他 provider 时不走这条分支：那类配置要单独确认网关是否支持对应模型目录，也不能用本页的 daemon 提示解释网关行为。配置字段与覆盖关系见 [Codex 自定义模型提供商](../10-配置模型与权限安全/11-Codex自定义模型提供商-model_providers与openai_base_url.md)。

## 如何记录并复核

记录：

1. `codex --version` 的输出及安装渠道。
2. 选择器中可见模型和当前线程入口。
3. 本地 daemon 是否存在、版本是否可读，以及版本提示配置。
4. 是否使用了自定义 base URL、受管 daemon 或 `gpt-reserve` 限制。
5. 若提示指向 `/daemon`，记录实际显示的内容；未看到入口就不要推测。

升级前确认自己的客户端是否包含这项主干变更，办法是查 tag 的祖先提交里有没有这次改动，而不是只看 Release 说明有没有点名某个 PR。Release 没写到某个 PR，既不能证明这个构建缺少该提交，也不能证明它有；本次没有构建主干，也没有核对任何已发布 tag 是否包含该提交。同样，本地没观察到提示只能说明当前条件下没触发，不能反推提交不在这个构建里。

## 适用范围与未验证项

本文核对的是 PR #69961 的源码差异和回归测试；没有构建主干、安装含该改动的版本或连接真实 daemon。PR 的合入时间不等于稳定版发布日期。尚未说明的账号资格、服务端目录刷新和自定义网关行为，均需用对应官方说明或实际环境另行核实。

## 参考资料

- [OpenAI/codex PR #69961：Explain why an older local daemon may show fewer models in the TUI](https://github.com/openai/codex/pull/69961)（2026-12-22 合入主干；条件取自 `model_popups.rs` 与 `update_versions.rs` 及回归测试）
- [Configuration Reference：`tui.show_server_version_notice`](https://learn.chatgpt.com/docs/config-file/config-reference)（2026-12-22 核对；默认 `true`）
- [Codex 模型选择与推理强度](https://learn.chatgpt.com/docs/models)
- [Codex CLI 0.173.0：Hook、MCP 与 daemon updates](../12-官方工具与集成/42-Codex-CLI-0.173-Hook失败可拦下工具-MCP连接默认共享与管理员禁用守护进程更新.md)
