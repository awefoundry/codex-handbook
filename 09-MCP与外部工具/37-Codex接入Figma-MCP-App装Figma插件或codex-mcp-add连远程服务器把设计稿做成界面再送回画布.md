---
id: codex-figma-mcp
title: "Codex 接入 Figma MCP：在 App 里装 Figma 插件，或用 codex mcp add 连远程服务器，把设计稿做成界面再送回画布"
seo_title: "Codex 接入 Figma MCP：插件、CLI 与送回画布"
description: "接上 Figma 的 MCP 之后，Codex 可以从选区链接读取设计上下文并生成界面，也可以把正在运行的网页送回 Figma 画布。本文按 OpenAI 开发者博客和 Figma 官方说明，整理 App 插件、CLI 命令，以及远程服务器和桌面服务器怎么选。"
lede: "多数人用远程服务器。App 里装官方 Figma 插件；只用 CLI 时，加上服务器之后还要另行准备 Figma 的 skills。"
url: /guides/codex-figma-mcp
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [App, CLI]
difficulty: 进阶
order: 37
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-07
date_modified: 2026-12-07
verified_on: 2026-12-07
tested_cli_version: 0.174.0
official_ref: https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/
keywords: [Codex Figma MCP, Figma 插件, codex mcp add, get_design_context, generate_figma_design]
related: [mcp-getting-started, codex-skills-install-guide, codex-chajian-rukou-yu-gongzuoliu, macos-install-codex-app]
howto: true
faq:
  - q: 只想从设计稿生成界面，要不要先打开 Figma 桌面端？
    a: 远程服务器不需要 Figma 桌面端。Figma 把 https://mcp.figma.com/mcp 写成推荐路径。桌面服务器才要求桌面端保持开启，地址是 http://127.0.0.1:3845/mcp。
  - q: CLI 执行 codex mcp add figma 之后，Figma 的 skills 会一起装上吗？
    a: 不会。Figma 的 Codex CLI 小节写明这条命令不安装 Figma 的 skills。App 里安装官方 Figma 插件时，插件包含服务器设置和 skills。
  - q: 写到草稿以外的画布，座位有什么要求？
    a: Figma 介绍页写，直接写入画布需要远程服务器，并且要有 Full seat 才能写到草稿以外。把正在运行的界面送回画布用的是另一条能力，新文件建在草稿里，写进已有文件则需要该文件的编辑权限。
  - q: 这篇有没有跑通一次设计到代码？
    a: 没有。没有登录 Figma 或 Codex，没有安装插件，也没有调用 get_design_context 或 generate_figma_design。文中的菜单和命令都来自今天打开的官方页面。
---

# Codex 接入 Figma MCP：在 App 里装 Figma 插件，或用 codex mcp add 连远程服务器，把设计稿做成界面再送回画布

> 本文在线版：[codexguide.io/guides/codex-figma-mcp](https://codexguide.io/guides/codex-figma-mcp)

> 核对依据：2026-12-07 打开的 [Building frontend UIs with Codex and Figma](https://developers.openai.com/blog/building-frontend-uis-with-codex-and-figma)（页面未标注发布日期）、Figma [远程服务器](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/)、[介绍](https://developers.figma.com/docs/figma-mcp-server/)、[Tools and prompts](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/)、[Code to canvas](https://developers.figma.com/docs/figma-mcp-server/code-to-canvas/)、[桌面服务器](https://developers.figma.com/docs/figma-mcp-server/local-server-installation/)、[Rate limits & access](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/) 和 [Figma skills for MCP](https://help.figma.com/hc/en-us/articles/39166810751895)。通用接法对照了 [MCP](https://learn.chatgpt.com/docs/extend/mcp)。同一天在 Linux、Node.js v22.23.5、未登录、独立 `HOME` 上安装了 `@openai/codex@0.174.0`，`codex --version` 为 `codex-cli 0.174.0`，并阅读了 `codex mcp add --help`。没有执行 `codex mcp add`，没有登录 Figma，没有打开 Codex 桌面端，没有新增图片。

这篇文章写给已经能打开 Codex、想按设计稿做界面，或把本地跑起来的页面送回 Figma 的人。Figma 维护这台 MCP 服务器，OpenAI 的开发者博客说明了它和 Codex 怎么配合。通用的 MCP 配置、登录和排障见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)。桌面端怎么安装见 [macOS 安装 Codex App](../01-安装与首次使用/02-macOS安装Codex-App.md)。

## 先说结论

多数情况用远程服务器 `https://mcp.figma.com/mcp`。它不要求打开 Figma 桌面端，Figma 也把它写成功能最全的一条。

- **Codex App**：按 Figma 的 Codex 小节安装官方 Figma 插件。插件带上服务器设置和 Figma 的 skills。
- **Codex CLI**：运行 `codex mcp add figma --url https://mcp.figma.com/mcp`，再按提示登录。这条命令不安装 Figma 的 skills。
- **桌面服务器**：留给组织或企业的特定需要。Figma 桌面端必须开着，地址是 `http://127.0.0.1:3845/mcp`。它不能写入画布，也不能把界面送回 Figma。

没有登录 Figma，下面的步骤都按今天打开的文档整理，不代表这篇已经跑通一次设计到代码。

## 两条方向分别做什么

OpenAI 的博客把 Figma MCP 写成双向的：从画布拿上下文来写代码，也可以把已经跑起来的界面送回画布。博客页面没有发布日期。

**从设计到代码。** 博客写，服务器可以从 Figma Design、Make 和 FigJam 文件取出信息，交给 Codex。做法是在 Figma 里对选中的 frame 右键，选择 “Copy as”，再选择 “Copy link to selection”，把链接放进 Codex，并说明要用现有设计系统组件。博客给出的提示是：

```text
help me implement this Figma design in code, use my existing design system components as much as possible.
```

博客写，这类提示会让代理调用 `get_design_context`。Figma 的工具页把这个工具写成设计到代码的主工具：读取图层或选区的设计上下文，默认输出 React 和 Tailwind，也可以在提示里改成别的框架。同一页写明，用「当前选区」发起提示只在桌面服务器上成立；远程服务器要在提示里放上 frame 或图层的链接。工具页列出的 `get_design_context` 支持文件类型是 Figma Design 和 Figma Make。FigJam 在工具索引里是另一个工具 `get_figjam`。博客说服务器能从 FigJam 取信息，工具页没有把 FigJam 写进 `get_design_context` 的支持类型。本文没有调用这两个工具，不把两页合成同一种行为。

**从代码回到画布。** 博客写，用 `generate_figma_design` 可以把正在运行的界面变成可编辑的 Figma frame。界面可以在本地渲染，也可以放在公开可访问的网页上。Figma 的 [Code to canvas](https://developers.figma.com/docs/figma-mcp-server/code-to-canvas/) 把 Codex by OpenAI 列为支持这项能力的客户端之一，并写明它需要连上远程服务器。介绍页把「写入画布」和「从运行中的界面生成设计」分成两件事：前者用设计系统里的组件和变量去改文件；后者把运行中的界面收成图层，默认不连着你的组件库。

完整工具表在 [Tools and prompts](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/)。本文不抄那张表。工具页写，提示里不必点名工具，代理会自己选；想让结果更稳，用 Figma 的 skills。

## 在 Codex App 里安装 Figma 插件

Figma 的远程安装页把 Codex App 里的插件写成推荐做法。步骤按该页原文：

1. 先安装 Codex App。macOS 的下载和登录见 [macOS 安装 Codex App](../01-安装与首次使用/02-macOS安装Codex-App.md)。
2. 在 Codex App 左上角点击 **Plugins**。
3. 在 Figma 旁边点击 **+**。
4. 点击 **Install Figma**。
5. 出现提示时，点击 **Allow access**，允许 ChatGPT 访问你的 Figma 账号。

回到 Codex 之后，该页写 Figma 插件会显示为已连接。插件目录、`/plugins` 和权限边界见 [Codex 插件入口怎么用](../08-插件工作流/04-Codex插件入口与工作流.md)。本文没有打开插件目录。

同一页开头还有一句：只有 Figma MCP catalog 里列出的客户端可以连接，举例是 VS Code、Cursor 和 Claude Code。这句的例子里没有写出 Codex。同一套文档的介绍页客户端表把 **Codex by OpenAI** 标成同时支持桌面服务器、远程服务器、写入画布（仅远程）和 Codex Skills，远程安装页也有独立的 Codex 小节。本文以这张表和 Codex 小节为准来写安装，不把那句举例读成「Codex 不在支持范围内」。

## 在 CLI 里添加远程服务器

Figma 给 Codex CLI 的命令是：

```bash
codex mcp add figma --url https://mcp.figma.com/mcp
```

该页接着写：出现提示时登录 Figma 并允许访问。准备好之后就可以开始提示。它同时写明，这条路不安装 Figma 的 skills，要另看 [Figma skills for MCP](https://help.figma.com/hc/en-us/articles/39166810751895)。

2026-12-07 在 Linux 上、未登录、`codex-cli 0.174.0` 的 `codex mcp add --help` 里，用法行是 `codex mcp add [OPTIONS] <NAME> (--url <URL> | -- <COMMAND>...)`，并有 `--url <URL>`，说明为 streamable HTTP MCP 服务器的 URL。这只说明这个版本的 CLI 接受 Figma 文档里的参数形状。本文没有执行这条添加命令，没有走出登录，也没有看到 Figma 的授权页。

帮助里还有 `--bearer-token-env-var`。OpenAI 的 [MCP](https://learn.chatgpt.com/docs/extend/mcp) 页在配置示例里出现过：

```toml
[mcp_servers.figma]
url = "https://mcp.figma.com/mcp"
bearer_token_env_var = "FIGMA_OAUTH_TOKEN"
http_headers = { "X-Figma-Region" = "us-east-1" }
```

这是通用 MCP 页上的字段示例。Figma 给 Codex 的安装小节没有要求先设置 `FIGMA_OAUTH_TOKEN` 或 `X-Figma-Region`。本文不把这两个字段写成必做步骤。字段含义、OAuth 和审批见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)。

### Skills 要另外准备

Figma 帮助中心写，skills 是预先写好的说明，用来教代理完成常见任务。通过支持 Figma 插件的客户端安装插件时，skills 会一起带上。没有这种插件时，可以从该页下载 skills，再让代理把文件放到该工具期望的目录。

帮助中心点名的技能包括 `figma-use`（写入 Figma Design 画布）、`figma-use-figjam`、`figma-use-slides`、`figma-code-connect`、`figma-generate-diagram` 等。写入画布时，工具页建议配合 `figma-use`。Codex 里技能的三种安装方式见 [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)。本文没有下载这组技能，也没有把它们放进 `CODEX_HOME`。

## 远程服务器和桌面服务器怎么选

Figma 介绍页的分工：

| | 远程服务器 | 桌面服务器 |
| --- | --- | --- |
| 地址 | `https://mcp.figma.com/mcp` | `http://127.0.0.1:3845/mcp` |
| 要不要开 Figma 桌面端 | 不要 | 要，并且服务器保持开启 |
| Figma 的定位 | 推荐。功能面更宽，适合多数人 | 给组织或企业的特定需要 |
| 写入画布、把界面送回 Figma | 介绍页把这两项放在远程服务器上 | 安装页写明不支持 |
| 座位 | 见下面两节，读和写不是同一条规则 | Dev 或 Full seat，计划为 Professional、Education、Organization、Government 或 Enterprise |

Figma for Government 只支持桌面服务器，不支持远程服务器、写入画布和 `generate_figma_design`。该页还写，政府环境的 MCP 服务目前不在 Figma 的 FedRAMP 审计范围内。

### 读设计的调用额度

[Rate limits & access](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/) 写，额度跟计划和座位有关，每分钟限制另外计算。下面是该页表格的原文范围，Figma 写明额度可能随时改变：

| 座位 | Starter | Professional | Organization | Enterprise |
| --- | --- | --- | --- | --- |
| View、Collab | 每月最多 20 次 | 每月最多 20 次 | 每月最多 20 次 | 每月最多 20 次 |
| Full、Dev | 表内为「—」 | 每天最多 200 次，每分钟 10 次 | 每天最多 200 次，每分钟 15 次 | 每天最多 600 次，每分钟 20 次 |

Education 计划与 Professional 上的 Full、Dev 相同：每天最多 200 次，每分钟 10 次。

这些限制用于从 Figma 读取数据的工具。该页把 `generate_figma_design`、`create_new_file`、`add_code_connect_map` 和 `whoami` 列为豁免。`whoami` 会返回当前登录邮箱、计划和每个计划上的座位。本文没有调用它。

### 写到草稿以外

介绍页写：直接把内容写入 Figma Design、FigJam 和 Figma Slides 的画布，需要远程服务器；要写到草稿以外，还需要 **Full seat**。工具页把通用写入工具标成 `use_figma`，并标为仅远程可用。

这和「把运行中的界面收成图层」不是同一句要求。`generate_figma_design` 在工具页写明仅远程可用，新文件建在团队或组织的草稿里；要加进已有文件，需要该文件的编辑权限。座位决定你能创建或编辑什么。Code to canvas 页把可用计划写成 Starter、Professional、Education、Organization 和 Enterprise，并再次写明需要支持的客户端和远程服务器。

### 桌面服务器在 Codex 里怎么加

只在确实要走桌面服务器时，才做这一段。Figma 的开启步骤是：

1. 打开并更新 Figma 桌面端。
2. 打开一个 Figma Design 文件。
3. 不选中任何对象，用工具栏开关或 Shift D 进入 Dev Mode。
4. 在右侧边栏的 MCP server 一节点击 **Enable desktop MCP server**。

服务器跑在 `http://127.0.0.1:3845/mcp`。Codex 的添加步骤按同一页：

1. 在 Codex 左下角点击 **Settings**，再点击一次 **Settings**。
2. 左侧点击 **MCP servers**。
3. 在服务器列表上方点击 **Add server**。
4. 把服务器类型从 **STDIO** 改成 **Streamable HTTP**。
5. Name 填 `figma-desktop`。
6. URL 填 `http://127.0.0.1:3845/mcp`。
7. 点击 **Save**。

该页写，使用期间 Figma 桌面端要开着，桌面服务器也要开着。本文没有打开 Figma 桌面端，没有保存过这条服务器。

Code to canvas 的排障写：如果客户端里同时有桌面服务器，远程服务器才有的工具可能不会出现，因为两边的工具名相近。它建议远程用 `figma`、桌面用 `figma-desktop`，并在提示里点名远程服务器。本文没有遇到这个情况。

## 从选区写界面，再把运行中的界面送回画布

远程安装页的「取得设计上下文」示例：

1. 在 Figma Design 里右键 frame 或图层，选择 **Copy link to selection**。
2. 把链接贴到 Codex，让它按这个设计来实现。

客户端不会打开这个链接，而是从中取出 MCP 需要的 node ID。这和博客里的 “Copy as” → “Copy link to selection” 用词不完全一样。两页都是 2026-12-07 打开的，本文没有在 Figma 里点过右键菜单，不把它们合并成一套未核对的中文菜单。

把界面送回画布时，Code to canvas 页的提示示例是：

```text
Start a local server for my app and capture the UI in a new Figma file.
```

也可以指定已有文件，或说明要送到剪贴板。该页写，代理会启动服务器、加入捕获所需的脚本并打开浏览器；第一次捕获在窗口打开时自动发生。浏览器工具栏里：

- **Entire screen**：捕获当前整屏。
- **Select element**：捕获某一个元素。
- 收到文件后可以 **Open file**。送到剪贴板时，再把图层粘贴进 Figma 文件。

博客还写了 Codex 会先问新建文件还是用已有文件、文件放在哪个工作区，然后准备捕获并打开新的浏览器会话。捕获结束后，Codex 里会有这份 Figma 文件的 URL。博客列出的工具栏选项同样是 Entire screen、Select element 和 Open file。

这些都是文档里的流程。本文没有本地服务器，没有看到捕获工具栏，也没有拿到 Figma 文件链接。

## 和 MCP 入门、插件、Skills 怎么分工

| 你要做的事 | 看哪里 |
| --- | --- |
| 远程或桌面的 Figma 服务器怎么加到 Codex | 本文 |
| `config.toml`、OAuth、工具审批、超时 | [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md) |
| 插件目录和安装之后的权限 | [Codex 插件入口怎么用](../08-插件工作流/04-Codex插件入口与工作流.md) |
| 把一份 Skill 放进 Codex | [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md) |
| Figma 自己提供哪些技能、下载入口在哪 | [Figma skills for MCP](https://help.figma.com/hc/en-us/articles/39166810751895) |

## 常见问题

**连接时提示文件无权访问。** Rate limits 页写，MCP 只能使用你已经能打开的文件。它建议核对链接是不是 Figma Design、FigJam 或 Figma Make，让代理调用 `whoami` 看当前账号和座位，并确认这个账号属于拥有该文件的计划。本文没有复现这条错误。

**看不到 `generate_figma_design`。** 工具页把它标成仅远程。Code to canvas 的排障把「同时还配置了桌面服务器」写成最常见的原因。桌面服务器安装页写明它不支持把界面送回 Figma。

**提示词里要不要写工具名。** 工具页写不必。远程服务器上，链接仍然要放进提示，因为「当前选区」只属于桌面服务器。

## 参考资料

- [Building frontend UIs with Codex and Figma](https://developers.openai.com/blog/building-frontend-uis-with-codex-and-figma)（2026-12-07 打开，页面未标注发布日期）
- [Set up the remote server (recommended)](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/)
- [Introduction](https://developers.figma.com/docs/figma-mcp-server/)
- [Tools and prompts](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/)
- [Code to canvas](https://developers.figma.com/docs/figma-mcp-server/code-to-canvas/)
- [Set up the desktop server](https://developers.figma.com/docs/figma-mcp-server/local-server-installation/)
- [Rate limits & access](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)
- [Figma skills for MCP](https://help.figma.com/hc/en-us/articles/39166810751895)
- [Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp)
