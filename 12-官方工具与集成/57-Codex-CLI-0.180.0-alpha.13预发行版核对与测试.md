---
id: codex-cli-0180-alpha13-preview-check
title: Codex CLI 0.180.0-alpha.13 是什么版本？先看预发行标记和安装渠道，再决定是否测试
description: Codex CLI 0.180.0-alpha.13 是预发行版本。本文教你核对版本来源、安装渠道、测试环境和回退条件，不把 alpha 当作稳定版升级建议。
lede: 先认清预发行标记，再决定是否在可丢弃的隔离环境中试用。
url: /guides/codex-cli-0180-alpha13-preview-check
status: draft
section: guides
category: J-official-tools
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 基础
order: 57
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-21
date_modified: 2026-12-21
verified_on: 2026-12-21
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.13
keywords: [Codex CLI, 0.180.0-alpha.13, alpha, 预发行版, 版本核对]
related: [codex-cli-export-transcript, codex-cli-working-row-streaming, codex-doctor]
---

# Codex CLI 0.180.0-alpha.13 是什么版本？先看预发行标记和安装渠道，再决定是否测试

> 本文在线版：[codexguide.io/guides/codex-cli-0180-alpha13-preview-check](https://codexguide.io/guides/codex-cli-0180-alpha13-preview-check)

## alpha.13 发布信息与时间

OpenAI/codex 的官方 Release 页面把 `rust-v0.180.0-alpha.13` 标为 **Pre-release**。GitHub Release API 的发布时间是 **2026-12-21 00:37:03 UTC（北京时间 08:37:03）**。同一 API 显示前一个 `rust-v0.180.0-alpha.12` 于 **2026-12-20 22:30:07 UTC（北京时间 2026-12-21 06:30:07）** 发布；两者都是预发行版。

上游仓库在同一天还有独立提交 `f3db171`，提交说明记录 Code Mode 工具目录按 namespace 复用相同说明，并保留冲突、旧 host 与单工具搜索的兼容分支。它是主干改动；**不能据此说 alpha.13 包含了该改动**，除非进一步核对 alpha 标签的提交历史或源码。

## 预发行版不等于稳定版

版本字符串中的 `alpha` 和 Release 的 `prerelease: true` 都是在提醒你：这是预发行构建。它适合明确愿意测试预览构建、能接受行为变化并能回退的人，不应当作普通生产升级建议。

截至 **2026-12-21**，OpenAI/codex Release 页面最近的稳定版标签是 `rust-v0.179.0`（`prerelease: false`）。不要把 alpha.13 的发布时间、主干提交日期或 CLI 安装文档混为一个“稳定版已更新”的信号。

## 确认本机版本和安装渠道

在准备测试的终端里，先记录实际调用的可执行文件与版本：

```bash
command -v codex
codex --version
```

PowerShell 可用：

```powershell
Get-Command codex | Select-Object Source
codex --version
```

随后核对自己实际使用的分发渠道和对应发布说明。官方 CLI 文档列有 macOS/Linux 安装脚本、Windows 安装脚本、npm 和 Homebrew 等方式；不同渠道的更新节奏可能不完全相同。一个 `codex --version` 输出只能证明当前 shell 实际运行的版本，不能证明它从哪个渠道安装，也不能证明尚未运行的终端、IDE 或桌面应用使用同一份 CLI。

## 在隔离环境测试并留好回退路径

1. **不要覆盖日常安装。** 优先用独立测试设备、容器或单独用户目录；不要在重要工作仓库里第一次验证预发行版。
2. **固定输入。** 选一个可丢弃的 Git 仓库，留好基线提交；不放客户数据、生产凭据或唯一副本。
3. **先做低风险检查。** 记录 `codex --version` 和相关命令帮助，再跑一个不触碰外部服务的小任务。
4. **把实际结果和预期分开。** 记录操作系统、安装渠道、版本、退出码和日志；没有复现的发布说明不要扩写成已验证功能。
5. **确保能回退。** 按原渠道说明恢复到已知稳定版；先确认测试目录和配置不会被升级过程覆盖。

本文没有安装或运行 alpha.13，也没有验证 alpha.13 的行为变化。上面的步骤是通用隔离测试建议，不代表 OpenAI 为该 alpha 提供了特定升级或降级命令。

## 等待稳定版时如何跟踪

- 继续看 OpenAI/codex 的 [Releases](https://github.com/openai/codex/releases)，确认标签名称、预发行标记、发布时间和具体发布说明。
- 要判断某个主干改动是否进版，比较提交与 release tag 的祖先关系，而不是只比较日历日期。
- 从稳定渠道升级前，重新运行 `codex --version`，并核对当前机器实际安装渠道的更新文档。

**一句话：** alpha.13 是一个可核对的预发行标签，不等于稳定版升级；先确认渠道，再决定是否在隔离环境测试。

## 延伸阅读

- [Codex CLI 安装与多入口配置](./09-CodexCLI国内使用与多入口配置.md)：按你实际安装渠道核对可执行文件。
- [Codex CLI 对话导出](./54-Codex-CLI导出完整对话-export保存复制与分页检查.md)：了解稳定版 CLI 的其他近期工作流。
- [Codex Doctor 自检](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)：遇到安装或配置异常时先做低风险检查。

## 参考资料

- OpenAI/codex：[rust-v0.180.0-alpha.13](https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.13) · [rust-v0.180.0-alpha.12](https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.12) · [稳定版 rust-v0.179.0](https://github.com/openai/codex/releases/tag/rust-v0.179.0)
- OpenAI/codex：[Deduplicate namespace instructions in Code Mode tool catalogs](https://github.com/openai/codex/commit/f3db17136230eb1613c06906ee78aa6c13619c9f)
- OpenAI Developers：[Codex CLI 安装入口](https://developers.openai.com/codex/cli)
