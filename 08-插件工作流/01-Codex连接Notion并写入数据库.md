---
id: codex-notion-plugin-workflow-guide
title: "在 Codex 中连接 Notion（2026-12 更新）：先限授权范围、用测试页验证读取，再把调研写入数据库"
seo_title: "在 Codex 中连接 Notion：把调研结果写入数据库"
seo_description: "在 Codex 桌面端安装 Notion 插件，限制授权范围，用测试页面验证读取权限，再把调研整理成的结构化资料写入两个 Notion 数据库。附验收方法，示例只使用测试工作区。"
description: "这篇教程适合已经能在 Codex 桌面端创建任务，并希望把调研结果直接整理到 Notion 的读者。完成后，你会连接 Notion 插件、验证页面读取权限，并把一组结构化资料写入两个数据库。"
lede: "先把授权收在测试页上，读通了再写入。2026-12 核对的是插件入口和 openai/plugins 里的 Notion 包，没有新的界面操作。"
url: /guides/codex-notion-plugin-workflow
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 入门
order: 1
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-08-17
date_modified: 2026-12-03
verified_on: 2026-12-03
official_ref: https://learn.chatgpt.com/docs/plugins
keywords: [Codex Notion 插件, Codex 连接 Notion, Notion 数据库, Codex 插件授权, Codex /plugins]
related: [codex-chajian-rukou-yu-gongzuoliu, codex-plugin-hook-audit, codex-document-delivery-workflow, mcp-getting-started]
howto: true
faq:
  - q: "IDE 里的 Codex 扩展能装 Notion 插件吗？"
    a: "不能。2026-12-03 的官方 Plugins 文档写明 IDE 扩展不支持插件。浏览和安装要用 ChatGPT 桌面端或 Codex CLI。"
  - q: "2026-08 的桌面端截图还是现在的按钮吗？"
    a: "那些图是 2026-08-13 的记录，桌面端 26.803.10989.0。2026-12-03 没有 Notion 账号，也没有打开桌面端，所以没有新的界面文案。操作时以你当前的页面为准。"
  - q: "卸载插件会断开 Notion 吗？"
    a: "官方 Plugins 文档写：卸载移除的是该环境里的插件包。已经单独连上的 MCP 集成会留在 ChatGPT 里，要到那边再断开。本文没有执行卸载。"
  - q: "仓库里的 Notion 插件包含哪几项 Skill？"
    a: "2026-12-03 读到的 plugins/notion/README.md 列出四项：notion-spec-to-implementation、notion-research-documentation、notion-meeting-intelligence、notion-knowledge-capture。plugin.json 的版本是 0.1.7。本文没有调用这些 Skill。"
---

# 在 Codex 中连接 Notion（2026-12 更新）：先限授权范围、用测试页验证读取，再把调研写入数据库

> 本文在线版：[codexguide.io/guides/codex-notion-plugin-workflow](https://codexguide.io/guides/codex-notion-plugin-workflow)

> 核对依据：官方 [Plugins](https://learn.chatgpt.com/docs/plugins)（2026-12-03），以及 [openai/plugins 的 plugins/notion](https://github.com/openai/plugins/tree/main/plugins/notion) 的 README、`.codex-plugin/plugin.json`、`.app.json`、`skills/` 与 `agents/`。`plugin.json` 的 `version` 是 `0.1.7`，`license` 是 MIT，`developerName` 是 Notion。下面的步骤、提示词和 11 张图是 2026-08-13 的桌面端记录，桌面端 `26.803.10989.0`，CLI `0.146.1`。2026-12-03 没有 Notion 账号，没有打开桌面端或 CLI 会话，没有重做授权和写入，没有新增图片。

这篇教程适合已经能在 Codex 桌面端创建任务，并希望把调研结果直接整理到 Notion 的读者。完成后，你会连接 Notion 插件、验证页面读取权限，并把一组结构化资料写入两个数据库。

插件从哪里进、装完为什么要新开对话，见 [Codex 插件入口与工作流](./04-Codex插件入口与工作流.md)。第三方插件和 Hook 装完怎么查，见 [插件与 Hook 自查](../10-配置模型与权限安全/22-Codex插件与Hook自查-第三方应用自动安装与信任记录.md)。

示例只使用测试工作区。不要用客户资料、内部知识库或个人页面做第一次连接测试。

## 本教程环境

以下环境核验于 2026 年 8 月 13 日。Notion 插件运行在 Codex 桌面端的 Plugins 界面中，不要求通过 IDE 或 Codex CLI 操作。

| 项目 | 本教程使用版本 | 获取方式 | 备注 |
|---|---|---|---|
| 操作系统 | Windows 11 专业版 64 位，构建 `26100` | Windows 系统信息 | 本机实测环境 |
| Codex 桌面端 | `26.803.10989.0` | Windows 应用包信息 | 本教程的插件宿主 |
| Notion 插件 | 目录托管版本，界面未展示独立版本号 | Codex Plugins 目录 | 以当前插件详情为准 |
| Notion Connector | Web 托管版本，界面未展示独立版本号 | Notion 授权界面 | 可用权限受工作区设置影响 |
| Codex CLI | `0.146.1` | `codex --version` | 本教程不在 CLI 中执行 |

界面、插件入口和授权范围可能随 Codex、Notion 或工作区策略调整。操作时以当前页面为准。

## 先说结论

这套流程分成四步：安装插件、限制授权范围、用测试页面验证读取、确认字段后再写入数据库。

真正需要谨慎的是授权和写入。第一次连接时只开放测试页面；批量创建或更新内容前，先让 Codex 列出准备执行的操作。

2026-12-03 核对没有改这四步。官方 Plugins 页写的入口是：桌面端和网页打开 Plugins 标签浏览安装；Codex CLI 里运行 `/plugins`；IDE 扩展不能装插件。openai/plugins 里的 Notion 包版本是 0.1.7，README 列出四项 Skill：把规格写成实现计划、把调研收成文档、用工作区上下文准备会议材料、把决定和对话收成知识页。这些是仓库说明，不是这次重新点出来的界面。文中的按钮和截图仍是 2026-08-13 的记录。

![Notion 官方网站](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-01-official-site-gzh.png)

## 1. 安装 Notion 插件

2026-12-03 的官方 Plugins 文档把安装入口写成：在 ChatGPT 桌面端或网页打开 **Plugins** 标签；在 Codex CLI 里输入 `/plugins`，按市场分组查看、安装或卸载，并用空格键开关已安装的插件。IDE 扩展不支持插件。装完后要新开一次对话或 CLI 会话，捆绑的 Skill 才会加载。插件若带 MCP，可能还要额外的连接或登录。

下面的桌面端路径和四张图是 2026-08-13 的记录，不是 2026-12-03 重新打开后的界面文案。

启动 Codex 桌面端，在左侧导航栏打开“插件”。如果没有这个入口，先确认当前版本和工作区支持 Plugins，再检查组织管理员是否限制了插件安装。

![Codex 左侧的插件入口](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-02-plugin-entry-gzh.png)

进入插件目录，在搜索框输入 `Notion`。核对名称和说明后点击安装。

![在插件目录搜索 Notion](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-03-search-install-gzh.png)

安装过程中，Windows 可能询问是否允许网页打开 ChatGPT。确认地址和来源无误后再继续。不希望系统以后自动跳转，就不要勾选“始终允许”。

![Windows 请求返回 ChatGPT](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-04-open-chatgpt-gzh.png)

## 2. 限制 Notion 授权范围

连接窗口会列出 ChatGPT 与 Notion 之间共享的数据。先检查申请的权限，再确认选中的 Notion 工作区。

本教程没有保留工作区选择页，因为原画面包含个人空间名称。制作自己的操作记录时，也应隐藏邮箱、成员名单、内部页面名称和授权令牌。

![Notion 连接前的权限说明](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-05-connection-notice-gzh.png)

建议新建一个只含公开示例内容的测试页面，并只把这个页面开放给连接。等读取和写入都验证完成，再根据实际任务扩大范围。

## 3. 用测试页面验证连接

新建 Codex 任务，在输入框键入 `@notion`，从候选列表中选择 Notion 插件，然后写清楚要读取的测试页面。插件必须加入当前任务，Codex 才能在这轮对话中调用它。

![在任务中调用 Notion 插件](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-06-invoke-plugin-gzh.png)

第一次只做只读验证。可以使用下面的任务描述：

```text
请读取 Notion 中的测试页面“Notion-Codex demo”，只返回页面标题、正文是否为空和当前可见的属性。不要创建、修改或删除任何内容。
```

本次示例返回的页面只有标题，没有正文。这说明连接已经建立，Codex 也能访问指定页面。

![Codex 读取 Notion 测试页面](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-07-read-page-gzh.png)

如果提示找不到页面，先检查页面是否属于已授权工作区、当前账号是否有访问权限，以及授权时是否选中了正确页面。不要为了绕过错误直接开放整个工作区。

## 4. 调研资料并确认字段

连接验证通过后，再提交正式调研任务。本次示例整理主流 AI 图片与视频生成模型，要求优先使用官网、官方文档、公告和定价页，并记录：

- 模型名称、厂商、发布时间和版本。
- 核心参数、可用状态和价格。
- 优点、限制、推荐场景和官方来源。
- 官网没有公开的字段标为“暂未公开”，不补猜测值。

Codex 完成检索后，先在任务中检查结构化结果，不要立刻写入 Notion。截图中的调研基准日是 2026 年 8 月 12 日；模型状态和价格变化较快，复用这套表格时需要重新核对。

![Codex 汇总图片模型调研结果](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-08-research-result-gzh.png)

检查时重点看字段是否一致、每条记录是否有来源、未知信息是否被明确标出。发现无来源的价格或参数，先删除或补证据。

## 5. 写入 Notion 数据库

确认内容后，再让 Codex 创建一个总览页，并把图片模型和视频模型分别放进两个子数据库。总览页保留调研日期、使用说明和数据库入口。

![Codex 创建的 Notion 调研总览页](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-09-overview-page-gzh.png)

图片模型数据库使用厂商、可用状态、计费方式、优势标签、推荐场景和官方来源等字段。标签适合筛选，官方来源用于后续复核。

![写入 Notion 的 AI 图片模型数据库](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-10-image-database-gzh.png)

视频模型数据库沿用同一套字段。图片和视频分开后，各自的版本、状态和价格更容易维护。

![写入 Notion 的 AI 视频模型数据库](../图片素材/08-插件工作流/01-Codex连接Notion并写入数据库/notion-11-video-database-gzh.png)

## 如何验收

写入完成后，不要只看 Codex 的完成提示。回到 Notion 逐项检查：

1. 总览页和两个数据库位于预期的测试页面下。
2. 数据库字段名称、类型和选项一致。
3. 每条记录都有可打开的官方来源，未知字段没有被猜测值填满。
4. 没有覆盖同名页面，也没有修改授权范围之外的内容。
5. 测试结束后，Notion 连接设置中的访问范围仍符合预期。

如果结果不对，先停止后续写入。记录出错的字段或页面，再让 Codex 只修正这一小部分。

## 权限与限制

- 插件能看到什么，取决于 Notion 账号、工作区策略和授权页面范围。
- 批量写入前先要求 Codex 列出目标页面、数据库和字段，不要把确认步骤省掉。
- 价格、地区可用性和 Preview 状态会变化，资料库应保留来源与核验日期。
- 不再使用的测试连接可以撤销；测试页面应与正式知识库分开。
- 本教程只验证了页面读取、页面创建和数据库写入，没有验证团队级权限管理或大批量更新。

## 权限、授权撤销与常见问题

这一节只写 2026-12-03 在官方 Plugins 页和 `plugins/notion` README 里读到的内容。没有 Notion 账号，所以没有新的授权画面，也没有执行断开或卸载。

官方页写：插件能力通过 Codex 宿主运行时，宿主的沙箱和审批策略仍然生效。连到外部服务时，用的是那个服务自己的认证和访问控制。ChatGPT 经 MCP 发送数据时，适用该服务的条款和隐私政策。

**Sign in with ChatGPT** 对包括 Notion 在内的若干插件处于 beta。官方页写：选项出现时，连接过程中可以选择它来创建或关联账号。登录只分享姓名、邮箱和头像（有头像时）。它不因此把你的数据交给插件，也不会自动批准操作。插件申请的权限要另外审查、另外批准。2026-08 的教程没有使用这条登录。连接前的权限说明仍是当时那张截图。

卸载：在支持的插件浏览器里打开插件，有 **Uninstall plugin** 时可以选择它。工作区安装或默认插件可能没有这个操作，由管理员控制。卸载移除的是该 ChatGPT 或 Codex 环境里的插件包。已经单独连上的 MCP 集成会留在 ChatGPT 里，直到你在那边断开。

README 写这个包当前包含的 Skill 是：

- `notion-spec-to-implementation`：把 Notion 规格变成实现计划、任务和进度更新
- `notion-research-documentation`：在 Notion 内容里做调研，并发布结构化简报或报告
- `notion-meeting-intelligence`：用 Notion 上下文准备会议议程和会前材料
- `notion-knowledge-capture`：把对话、决定和笔记收成可留存的 Notion 页面

`plugin.json` 的能力标记是 Interactive、Read、Write。`.app.json` 指向一个 Notion 应用 id。`agents/` 里是 `agents/openai.yaml`。这些字段说明包的组成，不能代替你在授权页上看到的权限列表。第一次连接仍按上文把范围限制在测试页。

MCP 服务器和插件各自怎么配，见 [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)。把结论整理成文档而不是数据库，见 [Codex 文档交付工作流](./02-Codex文档交付工作流.md)。

## 参考资料

- [Plugins](https://learn.chatgpt.com/docs/plugins)
- [openai/plugins · plugins/notion](https://github.com/openai/plugins/tree/main/plugins/notion)
- [Notion 官方网站](https://www.notion.com/)
- 同库：[Codex 插件入口与工作流](./04-Codex插件入口与工作流.md)、[插件与 Hook 自查](../10-配置模型与权限安全/22-Codex插件与Hook自查-第三方应用自动安装与信任记录.md)
