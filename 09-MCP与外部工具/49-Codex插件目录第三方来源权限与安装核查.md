---
id: codex-plugin-directory-source-permissions-check
title: Codex 插件怎么核查？从来源、权限和更新记录评估第三方插件
description: 从 Codex 插件目录发现插件后，继续核查发布者、仓库、许可证、数据与权限边界、安装动作和更新记录，再决定是否在隔离环境采用。
lede: 目录可发现性不是安全审计或对第三方项目的背书；安装前仍要逐项核实。
url: /guides/codex-plugin-directory-source-permissions-check
status: draft
section: guides
category: G-mcp-external-tools
topic: MCP 与外部工具
content_type: 指南
source_tag: 社区项目
entry_tags: [插件, 安全]
difficulty: 进阶
order: 49
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-21
date_modified: 2026-12-21
verified_on: 2026-12-21
official_ref: https://developers.openai.com/plugins
keywords: [Codex 插件目录, 第三方插件, 权限, 来源核查, 许可证]
related: [codex-plugin-development-marketplace, codex-plugin-security-hol-guard, codex-skillspector-skill-security-scan]
---

# Codex 插件怎么核查？从来源、权限和更新记录评估第三方插件

> 本文在线版：[codexguide.io/guides/codex-plugin-directory-source-permissions-check](https://codexguide.io/guides/codex-plugin-directory-source-permissions-check)

## 官方目录提供了什么信息

OpenAI 的插件文档把插件定义为可发现、安装、分享和发布的包；插件可以包含 Skills、MCP server、两者组合，也可以带生命周期 Hooks。OpenAI 说明 ChatGPT 和 Codex 共用 universal plugin directory，但**共用目录不等于每个插件都是 OpenAI 官方项目，也不等于目录替你做完了代码、依赖和权限审计**。

先把“目录收录”当作发现入口。点进具体项目后，检查它声明了什么功能、在哪个产品表面运行、需要连接哪些服务，以及是否会执行本地命令。缺字段时不要用名称或图标推断。

## 核对作者、仓库和维护状态

按照这个顺序查：

1. **发布者身份**：作者或组织名称是否能和链接的代码仓库、项目主页互相印证？名称相似不代表同一团队。
2. **源代码**：仓库是否公开？README、manifest 和实际目录结构是否对应目录描述？若仓库不可访问，应视为无法独立核对，不要继续假设它安全。
3. **维护状态**：查看最近提交、Release、Issue 和弃用公告。很久没更新不自动等于恶意，但会增加依赖兼容与漏洞修复的不确定性。
4. **版本可追溯性**：记录目录当前版本、仓库 tag 或 commit。若只能安装浮动的 latest，升级前先确认怎样审查版本变化。

目录介绍页讲的是插件系统本身，不提供一份适用于所有第三方插件的作者可信度结论。本文没有挑选某个目录条目或替任何第三方项目做背书。

## 查看许可证、依赖与安装动作

打开仓库的许可证全文，确认它覆盖的代码、素材和依赖范围；仅在 README 写了“开源”不足以说明许可。检查 manifest、包管理配置和安装说明中的：

- 外部下载与构建脚本；
- install / postinstall 等安装阶段执行项；
- MCP 启动命令、参数、环境变量和网络端点；
- Hooks 会在什么事件点运行、调用什么命令；
- 是否会读写工作区以外的目录，或需要访问敏感数据。

如果插件包含 MCP server，它可能连接第三方 API 并具有写操作。OpenAI 的安全说明强调最小权限、清晰授权、输入校验以及不可逆动作的人类确认。不要把插件文案中“只读”“安全”等自述替代成你自己的权限核验。

## 按最小权限安装并验证

1. 在不含私密仓库、客户数据或日常凭据的独立测试目录或测试账户里进行。
2. 安装前保存仓库 commit、版本、安装说明和当前 Codex 配置快照。
3. 安装时读清每个权限、账号连接、Hooks 信任或 MCP 授权提示；遇到超出任务需要的权限，先取消并向维护者确认。
4. 用无敏感数据的最小任务逐项检查：插件是否按文档触发、是否访问预期服务、是否改动预期文件。
5. 对照安装前后文件、配置和进程变化。本文没有在隔离环境安装某个具体第三方插件，因此没有宣称已验证任何插件的实际文件变化或运行行为。

测试通过也只证明你测试的版本、系统和任务路径；不证明其余工具、安全边界或未来更新都无风险。若项目没有清楚的卸载方法或无法恢复配置，不要在主力环境试装。

## 升级、卸载和留档

每次升级都重新核对 Release / commit、变更说明、依赖与权限差异；不要默认新版本和旧版本的脚本行为相同。卸载后检查插件配置、缓存或生成文件是否仍留在环境中，并按项目文档清理。不要删除自己或其他应用仍在使用的数据目录。

留一条简短记录即可：来源链接、审查日期、版本或 commit、核对过的权限、测试任务、未验证部分和回退方式。发现不确定项时，结论写“未核实”，而不是用目录收录补齐证据。

## 参考资料

- OpenAI Developers：[Plugins](https://developers.openai.com/plugins) · [Plugin architecture](https://developers.openai.com/plugins/concepts/plugins) · [Security & Privacy](https://developers.openai.com/plugins/guides/security-privacy)
- 站内：[Codex 插件开发与 Marketplace](../08-插件工作流/06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md) · [第三方插件安装与 Hook 自查](../10-配置模型与权限安全/22-Codex插件与Hook自查-第三方应用自动安装与信任记录.md) · [SkillSpector 扫描第三方 Skill](./07-Codex用SkillSpector扫描第三方Skill-提示注入与数据外泄检查.md)
