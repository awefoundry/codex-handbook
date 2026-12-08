---
id: codex-capture-plugin
title: "Codex 安装 Capture 插件：给 PR 录应用演示视频，或从 Code Review 点 Record a demo"
seo_title: "Codex Capture 插件：给 PR 录演示或点 Record a demo"
description: "Capture 是桌面端插件，用来把应用或项目改动录成短视频或截图，方便审查者看它跑起来什么样。本文按 Code review 与 Plugins 文档整理安装、对话里 @Capture，以及从自己创建的 GitHub PR 点 Record a demo。"
lede: "审查者有时需要看见改动跑起来的样子。Capture 负责这段演示；装插件、写审查意见和批准 PR 仍然是分开的事。"
url: /guides/codex-capture-plugin
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 官方功能
entry_tags: [App]
difficulty: 进阶
order: 38
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-08
date_modified: 2026-12-08
verified_on: 2026-12-08
official_ref: https://learn.chatgpt.com/docs/code-review
keywords: [Codex Capture 插件, Record a demo, PR 演示视频, Code Review Capture, Codex 插件]
related: [codex-code-review-panel, codex-local-code-review, codex-code-review-rules, codex-chajian-rukou-yu-gongzuoliu, codex-github-issue-pr-workflow, codex-capture-reusable-content]
faq:
  - q: IDE 扩展或 Codex CLI 里能安装 Capture 吗？
    a: "Plugins 文档写明 IDE 扩展不支持插件。Capture 的例子写的是在桌面端使用，Code review 里这一节也标在 App 表面。CLI 有通用的 /plugins，本文没有打开它，也不把它写成 Capture 的安装路径。"
  - q: 从 PR 点 Record a demo 之后，视频会自动发到 GitHub 吗？
    a: "文档写的是 Codex 安装 Capture 并新开对话录一份草稿。分享前要自己检查有没有隐私内容。可以请 Codex 把视频或截图加到正在做的 PR；Code Review 里不能编辑带附图的 PR 描述，那种描述要到 GitHub 上改。"
  - q: 这和「任务结束时捕捉可复用素材」是同一件事吗？
    a: "不是。那篇讲的是用 AGENTS.md 和 Stop Hook 留下可复用的素材候选。Capture 是桌面端插件，用来给审查者看应用或项目实际跑起来的短视频或截图。"
  - q: 本文录过演示视频吗？
    a: "没有。2026-12-08 只阅读了官方文档，并用接口读了 OpenAI Developers 的宣布帖正文。没有登录，没有打开桌面端，没有安装插件，没有录屏。"
---

# Codex 安装 Capture 插件：给 PR 录应用演示视频，或从 Code Review 点 Record a demo

> 本文在线版：[codexguide.io/guides/codex-capture-plugin](https://codexguide.io/guides/codex-capture-plugin)

> 核对依据：2026-12-08 打开的 [Code review](https://learn.chatgpt.com/docs/code-review.md) 与 [Plugins](https://learn.chatgpt.com/docs/plugins.md)。Capture 的步骤在 Code review 的 App 表面里；Plugins 示例写 “Use Capture in the desktop app”，并链到该节。安装链接是文档里的 `https://chatgpt.com/plugins/plugin_connector_1p_278dbe8efe8881918f033811c3d6c37f?open_in_app`。同一天未登录打开不带参数的插件页，HTTP 200，HTML 标题是 ChatGPT，没有可读的插件详情，因此不编菜单。OpenAI Developers 帖 [2130036423755780118](https://x.com/OpenAIDevs/status/2130036423755780118) 的时间是协调世界时 2026-12-07 20:27:12（北京时间 2026-12-08 04:27）。帖文只作宣布背景，互动数字不写入正文，帖里的视频没有看。没有登录，没有安装，没有录屏，没有新增图片。

这篇给已经会用 Codex 桌面端、并且要把界面改动交给别人看的人。你要学会的是：Capture 装在哪里、对话里怎么开口、从自己创建的 GitHub PR 怎么起步，以及分享前哪几件事必须人来做。

**一句话**：Capture 用来给审查者看「改动跑起来什么样」。安装和 Record a demo 在桌面端；本地 `/review`、仓库里的审查规则、云端自动审查，各自管别的事。

## Capture 和其他「捕捉」不是一回事

站内另有一篇 [任务结束时捕捉可复用素材](../11-自动化与高级工作流/01-Codex在任务结束时捕捉可复用素材.md)。那篇的网址里也有 capture，讲的是用 `AGENTS.md` 规则和 Stop Hook 留下以后还能用的素材候选。本文不写 Hook，也不写素材库。

OpenAI Developers 在上面那条帖子里介绍 Capture：可以录下应用或项目的实际运行，做成给审查者看的演示。帖文还写了可以编辑素材。Code review 文档的步骤里没有编辑器菜单，本文不把「编辑素材」写成操作。下面只按文档里已经写出的按钮和提示词。

## 官方把 Capture 放在哪

[Plugins](https://learn.chatgpt.com/docs/plugins) 的例子列表有一句：在桌面端使用 Capture，得到代码的可视化演示，并链到 Code review 的 Capture 一节。同一页写明：

- IDE 扩展不支持插件。要浏览和安装 Codex 插件，用 ChatGPT 桌面端或 Codex CLI。
- 标成 Desktop only 的插件必须用 ChatGPT 桌面端安装和使用，手机上没有。文档没有把 Capture 这一条单独标成 Desktop only。本文只采用它写明的那句：在桌面端使用。
- 通用安装是：打开 Plugins 目录，搜索或浏览，打开详情，点加号安装。需要 MCP 连接时再连接。装完新开一条对话再让它使用插件。输入 `@` 可以指定插件或其中的 Skill。

[Code review](https://learn.chatgpt.com/docs/code-review) 把 “Show a visual change with Capture” 放在 **App** 这一面，不在标成 App 与 Web 共用的那一组里。桌面端自带 Code Review，也可以从已安装插件把它固定到侧栏。面板里怎么找 PR、怎么写 Review instructions，见 [Codex App 代码审查面板](../05-Git协作与代码审查/11-Codex-App代码审查面板-个人收件箱-Stack与自定义Review-instructions.md)。本文不重复那一套导航。

## 安装：按文档，不按未登录页面猜菜单

Code review 给出的安装链接是：

[chatgpt.com/plugins/plugin_connector_1p_278dbe8efe8881918f033811c3d6c37f?open_in_app](https://chatgpt.com/plugins/plugin_connector_1p_278dbe8efe8881918f033811c3d6c37f?open_in_app)

2026-12-08 未登录打开去掉查询参数的同一地址，返回的是标题为 ChatGPT 的页面外壳，读不到插件名称、权限或按钮文案。不要根据这个外壳推断菜单。安装步骤以两篇文档为准：

1. 打开 ChatGPT 桌面端里的 Codex，进入 **Plugins**。
2. 找到 Capture，打开详情，选择加号安装。文档没有写 Capture 在安装时一定要再连一个外部账号。通用说明是：只有插件需要 MCP 时才连接；有的安装时就要认证，有的第一次使用才要。
3. 装完按 Plugins 文档新开一条对话。Code review 的示例是在 Codex 对话里用 `@Capture`。

插件入口、卸载和权限边界的总说明在 [Codex 插件入口](../08-插件工作流/04-Codex插件入口与工作流.md)。那篇核对得更早，CLI 的 `codex plugin` 输出也是当时的记录。Capture 本身以今天这两页为准。

本文没有登录，所以没有点过加号，也不能告诉你安装后侧栏会多出哪个图标。

## 两种起步

### 在对话里说明改了什么

Code review 的写法是：在 Codex 对话里描述项目改了什么，并要一段短视频或截图。文档给的例子是：

```text
@Capture Record a short demo of the new filters on the issue board.
Switch from Open to Closed. Let me review the video before posting.
```

这段可以照着改成你的界面：点名要看的页面、要切换的状态，并写明先给你看草稿、先不要发出去。`@Capture` 是在指定这个插件。文档没有写不写 `@` 也一定会选中它。

### 从自己创建的 GitHub PR 点 Record a demo

另一条路限于**你自己创建的** GitHub pull request。打开 **Summary**，如果出现 **Record a demo**，选它。文档写的结果是：Codex 安装 Capture，并新开一条对话来录草稿视频。

按钮写的是 “if it appears”。Summary 上没有这项时，不要在页面上找一个文档没写的替代按钮，改走上面的对话。

## 分享之前人要做的事

文档要求分享前检查视频或截图里有没有不该给别人看的内容。密钥、内部网址、客户数据和未公开账号都算。

如果你正在做一个 pull request，可以请 Codex 把视频或截图加到那个 PR。同一页的后文写明：Code Review **不支持**编辑带有附图的 pull request 描述。要改那种描述，打开 GitHub 上的 PR。在 Summary 或 Changes 里直接发评论，会立刻送到代码托管方，不等 **Submit review**。演示还是草稿时，留在对话里。

## 和审查怎么分工

| 你要做的事 | 用什么 | 本文不展开的部分 |
|---|---|---|
| 给审查者看界面实际跑起来的样子 | 桌面端 Capture | 安装和两种起步见上文 |
| 在审查面板里找 PR、看 diff、写跨仓库的审查说明 | Code Review 面板 | [审查面板](../05-Git协作与代码审查/11-Codex-App代码审查面板-个人收件箱-Stack与自定义Review-instructions.md) |
| 审本机尚未提交的改动、相对基线的分支或某一个 commit | `/review` 或 `codex review` | [本地代码审查](../05-Git协作与代码审查/07-Codex本地代码审查-review命令与codex-review.md) |
| 把仓库里反复出现的约定写成审查规则 | `AGENTS.md` 的 Code Review Rules | [自定义审查规则](../05-Git协作与代码审查/10-Codex-Code-Review自定义规则-把仓库约定写进AGENTS.md并在审查时引用.md) |
| 在 GitHub 上用云任务或 `@codex review` | GitHub 连接 | [从 Issue 到 Pull Request](../08-插件工作流/05-GitHub插件实战-从Issue到PullRequest让Codex跑完整流程.md) |

本地 `/review` 读的是 Git checkout 里的 diff，不代替一段演示视频。Capture 也不代替批准、请求修改或合并。

## 怎么知道这一步做完了

你自己的桌面端里可以这样核对。本文没有登录，下面不是本次的运行记录：

- Plugins 的已安装列表里能看到 Capture。
- 新对话里 `@` 能点到它，或 Record a demo 打开了一条新对话。
- 草稿先给你看过，里面没有密钥和内部数据，然后才决定是否放进 PR。
- 需要改带图的 PR 描述时，是在 GitHub 上改的。

## 常见问题

**Summary 上没有 Record a demo。** 文档把这项写成 “if it appears”，并且限于你创建的 GitHub PR。没有这项时，在 Codex 对话里描述改动，用 `@Capture` 要短视频或截图。

**想在 VS Code 里装。** Plugins 页写明 IDE 扩展不支持插件。用 ChatGPT 桌面端。

**视频里出现了不该出现的画面。** 不要发出去。文档要求分享前检查隐私。草稿留在对话里，改掉提示里的页面或数据后再录。

**和云端自动审查的评论混在一起。** 自动云审查的评论会出现在 GitHub 和 Code Review 里，和你在 PR 对话里另开的审查是分开的。演示视频不代替那些评论。

## 下一步

面板上的收件箱、Stack 和 Review instructions 看 [代码审查面板](../05-Git协作与代码审查/11-Codex-App代码审查面板-个人收件箱-Stack与自定义Review-instructions.md)。只审本地 diff，看 [本地代码审查](../05-Git协作与代码审查/07-Codex本地代码审查-review命令与codex-review.md)。

## 参考资料

- [Code review：Show a visual change with Capture](https://learn.chatgpt.com/docs/code-review)
- [Plugins](https://learn.chatgpt.com/docs/plugins)
- [OpenAI Developers 宣布帖](https://x.com/OpenAIDevs/status/2130036423755780118)（只作背景，帖中视频未观看）
- [Codex App 代码审查面板](../05-Git协作与代码审查/11-Codex-App代码审查面板-个人收件箱-Stack与自定义Review-instructions.md)
- [Codex 插件入口](../08-插件工作流/04-Codex插件入口与工作流.md)
