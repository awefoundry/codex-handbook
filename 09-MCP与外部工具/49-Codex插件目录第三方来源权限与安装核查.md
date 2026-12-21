---
id: codex-plugin-directory-source-permissions-check
title: Codex 插件怎么核查？从来源、权限和更新记录评估第三方插件
seo_title: "Codex 插件目录：第三方来源、权限与安装核查"
description: 从 Codex 插件目录发现插件后，继续核查发布者、仓库、许可证、数据与权限边界、安装动作和更新记录，再决定是否在隔离环境采用。
lede: 目录可发现性不是安全审计或对第三方项目的背书；安装前仍要逐项核实。
url: /guides/codex-plugin-directory-source-permissions-check
status: published
section: guides
category: I-mcp-external-tools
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
related: [codex-chajian-rukou-yu-gongzuoliu, codex-plugin-security-hol-guard, codex-skillspector-skill-security-scan]
---

# Codex 插件怎么核查？从来源、权限和更新记录评估第三方插件

## 官方目录提供了什么信息

OpenAI 的插件文档把插件定义为可发现、安装、分享和发布的包；插件可以包含 Skills、MCP server 或两者的组合。按官方[打包说明](https://developers.openai.com/plugins/build/plugins)，生命周期 Hooks 仅适用于手动安装的 Codex 桌面插件。OpenAI 说明 ChatGPT 和 Codex 共用 universal plugin directory，但**共用目录不等于每个插件都是 OpenAI 官方项目，也不等于目录替你做完了代码、依赖和权限审计**。

先把“目录收录”当作发现入口。点进具体项目后，检查它声明了什么功能、支持哪些客户端、需要连接哪些服务，以及是否会执行本地命令。缺字段时不要用名称或图标推断。

## 核对作者、仓库和维护状态

按照这个顺序查：

1. **发布者身份**：作者或组织名称是否能和链接的代码仓库、项目主页互相印证？名称相似不代表同一团队。
2. **源代码**：仓库是否公开？README、manifest 和实际目录结构是否对应目录描述？若仓库不可访问，应视为无法独立核对，不要继续假设它安全。
3. **维护状态**：查看最近提交、Release、Issue 和弃用公告。很久没更新不自动等于恶意，但会增加依赖兼容与漏洞修复的不确定性。
4. **版本可追溯性**：记录目录当前版本、仓库 tag 或 commit。若只能安装浮动的 latest，升级前先确认怎样审查版本变化。

### 静态核查示例：第三方 agent-skills

[Addy Osmani 的 agent-skills](https://github.com/addyosmani/agent-skills/commit/6d9652ef3c1d10676d2bd61284e66c86cd3c6b41) 是第三方项目。这里看的是 2026-12-19（UTC）提交 `6d9652e` 对应的仓库 marketplace，不据此推断它已进入公共目录。两者的分发范围不同，见官方 [Package your plugin](https://developers.openai.com/plugins/build/plugins)。

| 核查项 | 该提交中能确认的内容 |
| --- | --- |
| 版本与内容 | [插件清单](https://raw.githubusercontent.com/addyosmani/agent-skills/6d9652ef3c1d10676d2bd61284e66c86cd3c6b41/.codex-plugin/plugin.json) 标注作者 Addy Osmani、版本 `0.6.20`，Skills 路径为 `./skills/`；[marketplace 清单](https://raw.githubusercontent.com/addyosmani/agent-skills/6d9652ef3c1d10676d2bd61284e66c86cd3c6b41/.agents/plugins/marketplace.json) 的版本一致，来源指向仓库根目录。 |
| 许可 | [LICENSE](https://raw.githubusercontent.com/addyosmani/agent-skills/6d9652ef3c1d10676d2bd61284e66c86cd3c6b41/LICENSE) 是 MIT，与清单声明一致。 |
| 安装与授权 | [作者的 Codex 说明](https://raw.githubusercontent.com/addyosmani/agent-skills/6d9652ef3c1d10676d2bd61284e66c86cd3c6b41/docs/codex-setup.md) 分成登记 marketplace、安装并启用插件两步。清单的 `authentication: ON_INSTALL` 不是实际授权记录，不能据此判断会出现哪些提示。 |

这里的结论只到“版本和来源能相互印证”。本次只做静态审查，未安装或运行该插件，安装前后文件变化及运行时权限请求均未验证，不能填成“无变化”或“无权限”。

## 查看许可证、依赖与安装动作

打开仓库的许可证全文，确认它覆盖的代码、素材和依赖范围；仅在 README 写了“开源”不足以说明许可。检查 manifest、包管理配置和安装说明中的：

- 外部下载与构建脚本；
- install / postinstall 等安装阶段执行项；
- MCP 启动命令、参数、环境变量和网络端点；
- Hooks 会在什么事件点运行、调用什么命令；
- 是否会读写工作区以外的目录，或需要访问敏感数据。

如果插件包含 MCP server，它可能连接第三方 API 并具有写操作。OpenAI 的安全说明强调最小权限、清晰授权、输入校验以及不可逆动作的人类确认。插件自称“只读”，仍要对照实际授权范围。

## 按最小权限安装并验证

官方的[插件测试指南](https://developers.openai.com/plugins/deploy/connect-chatgpt)以本地 marketplace 为例：从 Plugins Directory 安装后，新开启用该插件的会话。对第三方包，先完成上面的审查，再按下列顺序验收。

1. 在不含私密仓库、客户数据或日常凭据的独立测试目录或测试账户里进行。
2. 安装前保存仓库 commit、版本、安装说明和当前 Codex 配置快照。
3. 安装时读清每个权限、账号连接、Hooks 信任或 MCP 授权提示；遇到超出任务需要的权限，先取消并向维护者确认。
4. 例如，给文档审阅类 Skill 一份只有两行内容的测试文件，要求“只列出缺失章节，不要改文件，也不要联网”。如请求写入、登录或外发数据，先拒绝并查明原因。
5. 对照安装前后文件、配置和进程变化。本文没有在隔离环境安装某个具体第三方插件，因此没有宣称已验证任何插件的实际文件变化或运行行为。

测试通过也只证明你测试的版本、系统和任务路径；不证明其余工具、安全边界或未来更新都无风险。若项目没有清楚的卸载方法或无法恢复配置，不要在主力环境试装。

## 升级、卸载和留档

每次升级都重新核对 Release / commit、变更说明、依赖与权限差异；不要默认新版本和旧版本的脚本行为相同。卸载后检查插件配置、缓存或生成文件是否仍留在环境中，并按项目文档清理。不要删除自己或其他应用仍在使用的数据目录。

留一条简短记录即可：来源链接、审查日期、版本或 commit、核对过的权限、测试任务、未验证部分和回退方式。发现不确定项时，结论写“未核实”，而不是用目录收录补齐证据。

## 参考资料

- OpenAI Developers：[Plugins](https://developers.openai.com/plugins) · [Plugin architecture](https://developers.openai.com/plugins/concepts/plugins) · [Security & Privacy](https://developers.openai.com/plugins/guides/security-privacy)
- 站内：[Codex 插件入口与工作流](../08-插件工作流/04-Codex插件入口与工作流.md) · [第三方插件检查工具 HOL Guard](../13-社区生态与项目评测/02-Codex插件安全检查-HOL-Guard.md) · [SkillSpector 扫描第三方 Skill](./07-Codex用SkillSpector扫描第三方Skill-提示注入与数据外泄检查.md)
