---
id: codex-cli-0180-alpha13-preview-check
title: Codex CLI 0.181.0-alpha.3 预发行版怎么核对：先确认渠道、版本标记与回退条件
seo_title: "Codex CLI 0.181.0-alpha.3 预发行版核对与回退"
description: "Codex CLI 0.181.0-alpha.3 是官方标记的预发行版本，Release 正文没有列出功能变化。本文说明如何区分 alpha 与稳定版、核对安装渠道，并在隔离环境做最小版本检查与回退。"
lede: "先认清预发行标记，再决定是否在可丢弃的隔离环境中试用。"
url: /guides/codex-cli-0180-alpha13-preview-check
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 基础
order: 57
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-21
date_modified: 2026-12-23
verified_on: 2026-12-23
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.181.0-alpha.3
keywords: [Codex CLI, 0.181.0-alpha.3, alpha, 预发行版, 版本核对]
related: [codex-cli-export-transcript, codex-cli-working-row-streaming, codex-doctor]
---

# Codex CLI 0.181.0-alpha.3 预发行版怎么核对：先确认渠道、版本标记与回退条件

本文沿用 2026-12-21《0.180.0-alpha.13》文章的原路径和 URL，把同一页的预发行核验对象更新为 `rust-v0.181.0-alpha.3`。URL 里的旧版本号保持不变，旧文章的内容和结论以当时日期为准。

## 0.181.0-alpha.3 的官方发布事实

OpenAI/codex 的官方 Release 页面把 `rust-v0.181.0-alpha.3` 标为 **Pre-release**。GitHub API 返回的发布时间是 **2026-12-23 00:04:02 UTC（北京时间 08:04:02）**，`prerelease: true`。Release 正文只有一行 `Release 0.181.0-alpha.3`，没有列出新增功能、修复项、破坏性变更或升级说明。

同一天稍晚，GitHub Release 还发布了稳定版 `rust-v0.180.0`：**2026-12-23 01:47:07 UTC**，`prerelease: false`。也就是说，截至本文核对时，官方 Release 里最新的稳定版标签已经是 `0.180.0`，而不是上一版文章在 2026-12-21 写下的 `0.179.0`。预发行标签 `0.181.0-alpha.3` 的版本号虽然更高，但它在 Release 里仍是预发行版；不要把两个标签的先后和数字大小直接当作“稳定版已经包含 alpha 的内容”。

## 预发行版不等于稳定版

版本字符串中的 `alpha` 和 Release 的 `prerelease: true` 都在提醒你：这是预发行构建。它适合明确愿意测试预览构建、能接受行为变化并能回退的人，不应当作普通生产升级建议。

Release 页面上的 `Pre-release` 标记是判断依据；`codex --version` 的版本字符串是另一份依据。两者要一起看。如果日常终端仍显示稳定版，而测试终端显示 `0.181.0-alpha.3`，这符合分开测试的预期。

## Release 没写的内容不要推测

`rust-v0.181.0-alpha.3` 的正文没有 changelog。不能据此说这个版本“修复了”或“新增了”某个功能，也不能仅凭日期把同一天的主干提交归到这个 tag。要判断某个提交是否进版，应核对提交与 tag 的祖先关系或源码，而不是看日历日期。

同理，npm 等分发渠道的 `alpha` 标签、`latest` 标签和 GitHub 的 Release 预发行标记是不同渠道上的发布信息。本文只核对 GitHub Release，没有用 npm 标签来推断这个 alpha 的内容。

## 确认本机版本和安装渠道

在准备测试的终端里，先记录实际调用的可执行文件和版本：

```bash
command -v codex
codex --version
```

PowerShell 可用：

```powershell
Get-Command codex | Select-Object Source
codex --version
```

随后核对自己实际使用的分发渠道和对应发布说明。官方仓库 README 列有 macOS/Linux 安装脚本、Windows 安装脚本、npm 和 Homebrew 等方式；不同渠道的更新节奏可能不完全相同。一个 `codex --version` 输出只能证明当前 shell 实际运行的版本，不能证明它从哪个渠道安装，也不能证明其他终端、IDE 或桌面应用使用同一份 CLI。

## 在隔离环境做最小版本检查

以下是通用的隔离测试建议，**不是本文实测**，也不代表 OpenAI 为这个 alpha 提供了专门的升级或降级命令：

1. **不要覆盖日常安装。** 优先用独立测试设备、容器或单独用户目录；不要在重要工作仓库里第一次验证预发行版。
2. **锁定要验证的版本。** 按你所用渠道的方式指定 `rust-v0.181.0-alpha.3` 对应的包版本；如果渠道尚未提供，就不要从非官方地址安装同名包。
3. **用可丢弃的仓库。** 选一个只有测试文件的 Git 仓库，留好基线提交；不放客户数据、生产凭据或唯一副本。
4. **先做低风险检查。** 记录 `codex --version`，按需查看 `codex --help`；如要在会话里继续，也只用无害示例，不连接生产服务。
5. **记录证据，不补写结果。** 写下操作系统、安装渠道、实际版本、命令和退出码。没有复现的 Release 内容不要扩写成已验证功能。
6. **确认回得去。** 先记下原渠道的稳定版安装方式和当前版本，再决定是否升级；确认测试目录和配置不会被升级过程覆盖。

本文没有安装或运行 `0.181.0-alpha.3`，也没有验证它的任何行为变化；上面只是让你在自己的隔离环境中留下可核对记录的最小清单。

## 回退条件与办法

出现下面任一情况，就应停止把它当日常工具，按原渠道回到已知稳定版：

- 你依赖的脚本、CI 或 IDE 集成在升级后的表现和之前不同；
- 出现 Release 正文没有说明、也没有官方文档可核对的行为；
- 当前安装渠道无法确认装到的确实是你要验证的 tag；
- 测试环境里没有明确的恢复步骤或备份。

回退时按原安装渠道的说明操作，不要把别的渠道的降级命令混用。回到日常环境后重新运行 `codex --version`，确认路径和版本都已恢复；不要继续在工作仓库里试。安装或配置异常时，先按 [Codex Doctor 自检](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md) 做低风险检查，安装与更新的通用步骤见 [Codex 更新与卸载](../01-安装与首次使用/12-Codex更新与卸载.md)。在线版入口：[Codex Doctor 自检](https://codexguide.io/guides/codex-doctor)、[Codex 更新与卸载](https://codexguide.io/guides/codex-geng-xin-yu-xie-zai)。

## 什么时候应等待稳定版

如果你需要稳定行为、可预期的兼容性，或者要把 CLI 用在日常仓库和团队 CI 里，就继续使用稳定渠道。想提前评估 alpha，可以按上面的隔离步骤自行记录结果，但不要把它写成面向所有人的升级建议。

跟踪时看 [OpenAI/codex Releases](https://github.com/openai/codex/releases)：确认标签名、预发行标记、发布时间和具体发布说明；再用 `codex --version` 核对本机实际运行的版本。

## 延伸阅读

- [Codex CLI 的 Working 行](./55-Codex-CLI-Working行区分流式输出计划流与中断状态.md)：对照另一个主干改动，分清源码和发行版。
- [Codex CLI 对话导出](./54-Codex-CLI导出完整对话-export保存复制与分页检查.md)：了解稳定版 CLI 的其他近期工作流。
- [Codex Doctor 自检](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)

## 参考资料

- OpenAI/codex：[rust-v0.181.0-alpha.3](https://github.com/openai/codex/releases/tag/rust-v0.181.0-alpha.3) · [稳定版 rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0)
- OpenAI/codex：[rust-v0.180.0-alpha.13](https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.13)（本页上一版核对对象）
- OpenAI/codex：[README 安装说明](https://github.com/openai/codex)
