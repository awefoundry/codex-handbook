---
id: codex-content-production-workflow
title: "Codex 内容生产工作流：先建工作目录、交事实表再写稿，逐轮审校，并把发布数据带回下一轮选题"
description: "把教程、博客或系列内容拆成工作目录、事实表、正文、分轮审校和发布后复盘。本文说明哪些步骤交给 Codex，哪些数字必须回到来源，以及插件和 Skill 分别放在哪一步。提示词是示例。"
lede: "先让 Codex 交出可以核对的事实表，再写正文。一轮只改一类问题，发布数据回到下一轮选题，不回到已经写死的句子里。"
url: /guides/codex-content-production-workflow
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI, IDE]
difficulty: 进阶
order: 3
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-08-20
date_modified: 2026-12-04
verified_on: 2026-12-04
official_ref: https://learn.chatgpt.com/docs/plugins
keywords: [Codex 内容生产, Codex 写文章工作流, Codex 调研事实表, Codex 文档交付, Codex 内容审校]
related: [codex-document-delivery-workflow, codex-browser-login-state, create-codex-skill, codex-chajian-rukou-yu-gongzuoliu]
howto: true
faq:
  - q: 能不能让 Codex 一次写完调研、正文、改写和复盘？
    a: 不适合。本文把事实表、正文和审校分成不同轮。材料不够时缩短文章或列出缺口。把所有要求放进一次提示，容易修好一处又改坏另一处。
  - q: 插件和 Skill 该放在哪一步？
    a: Build skills 写 Skill 是一套可复用的任务说明。Plugins 写插件用来分发 Skill，并可以带上 MCP、浏览器扩展和 Hook。重复的审校清单放进 Skill；要连外部资料库或浏览器时再装插件。IDE 扩展不能装插件。
  - q: 生成的图能当作产品界面吗？
    a: 不能。Image generation 页写的是界面素材、横幅和插图，不是产品截图。界面以官方页面上的图或打码后的真实操作图为准。
  - q: 发布数据能不能直接写成「这篇因此更受欢迎」？
    a: 不能。不同平台的阅读量、播放量和收藏率口径不同。复盘只比较已经定义的指标，不把相关写成因果。
---

# Codex 内容生产工作流：先建工作目录、交事实表再写稿，逐轮审校，并把发布数据带回下一轮选题

> 本文在线版：[codexguide.io/guides/codex-content-production-workflow](https://codexguide.io/guides/codex-content-production-workflow)

> 核对依据：2026-12-04 打开的 [Plugins](https://learn.chatgpt.com/docs/plugins)、[Build skills](https://learn.chatgpt.com/docs/build-skills)、[Prompting](https://learn.chatgpt.com/docs/prompting)、[Browser](https://learn.chatgpt.com/docs/browser)、[Work with files](https://learn.chatgpt.com/docs/artifacts-viewer)、[Image generation](https://learn.chatgpt.com/docs/image-generation)。没有登录，没有安装新插件，没有新增图片。文中的目录和提示词是本知识库写的示例，不是官方原文。

这篇文章写给要连续更新教程、博客或系列内容的人，也写给同一选题会经过调研、写稿和复盘的小团队。目标是让每一轮都能指出 Codex 读了哪个文件、哪句话对应哪条来源。

## 先说结论

适合交给 Codex 的内容任务，是材料已经在一个目录里、结果可以逐条核对的那些：

- 把官方页面和已有笔记收成一张事实表，每条带链接和日期。
- 只根据这张表写一版正文，缺材料就缩短，不另找“常识”填长度。
- 按轮修改：先事实，再结构，再语气，最后查链接。
- 把发布后的表格整理成下一轮选题要问的问题，而不是直接改已发布句子的因果。

不适合一次交给它的，是口径还没定的商业承诺、没有来源的价格和版本，以及要用生成图冒充产品界面的步骤。Plugins 页写插件会连接外部服务；连上之前先决定哪些材料可以离开仓库。

文件类交付的预览和批注见 [Codex 生成文档、表格、幻灯片和 PDF](./02-Codex文档交付工作流.md)。浏览器登录态见 [Codex 浏览器操作与登录态功能](../12-官方工具与集成/02-Codex浏览器操作与登录态功能.md)。

## 建内容工作目录

在聊天里直接要一整篇文章，后面很难核对来源，也很难只重做其中一轮。先建一个小目录，让每一轮有固定的读写位置。

```text
content-project/
  brief.md
  research.md
  sources.md
  draft.md
  assets/
  review.md
```

| 文件 | 谁来写第一稿 | 这一轮不做什么 |
|---|---|---|
| `brief.md` | 人写读者、主题、交付格式和不能写的内容 | 不把正文草稿放进来 |
| `research.md` | Codex 列事实、缺口和互相冲突的说法 | 不写成可以发布的段落 |
| `sources.md` | Codex 记录链接、发布日期和访问日期 | 不把转述当成来源 |
| `draft.md` | 人确认事实表之后，Codex 只根据表来写 | 不引入表里没有的数字 |
| `review.md` | 每一轮审校的结论，以及发布后的复盘 | 不覆盖上一轮的问题清单 |

`assets/` 只放已经决定可以使用的图。真实界面图要先去掉账号、对话和带用户名的路径。

本知识库写的示例，用来生成这个目录的说明，而不是生成文章：

```text
在当前目录建立 brief.md、research.md、sources.md、draft.md、review.md 和 assets/。
brief.md 留下读者、主题、交付格式、禁止出现的内容这四个标题。
其他文件只写一句「本轮尚未开始」。不要搜索，不要写正文。
```

## 调研：先交事实表

Prompting 页写：可以附上文档、表格、演示文稿或 PDF，让 ChatGPT 摘要、比较或改写；任务依赖画面时再附截图，并指出要看的区域；答案依赖当前信息时使用网页搜索，并要求给出来源。Browser 页写：桌面端的内置浏览器使用单独的配置文件，不会自动带上你平时浏览器里的标签页和登录态；需要平时那个配置文件时，改用浏览器扩展。

因此调研先分成两条，不要混成“帮我查一下”：

1. 打开公开的官方页面，记下地址和访问日期。
2. 已经下载的 PDF 或表格放进目录，让它摘数据时带上页码或单元格位置。

团队知识库里已经整理过的选题，可以按 [在 Codex 中连接 Notion](./01-Codex连接Notion并写入数据库.md) 的范围去查。那篇讲的是写入数据库的插件流程，本文不重复安装。

本知识库写的示例：

```text
只阅读我给出的链接和 materials/ 目录。
把可以核对的事实写入 research.md：一句话结论、能证明它的原文位置、访问日期。
链接和发布日期写入 sources.md。
两份来源不一致时，两句都留下，不要选一个看起来更合理的。
不要写 draft.md。
```

交表之后人做的检查：

- 随机打开三条链接，看标题和数字是否还在。
- 价格、开放范围和软件版本单列，定稿前再访问一次。
- 只有社交平台转述、没有官方页面的句子，不进入 `draft.md`。

## 写作：只用事实表里的材料

`draft.md` 的边界要写在提示里：保留哪些事实、哪些数字不能改、未知的部分怎么标记。材料不够时，让它缩短或列出缺口。

需要 Word、表格或 PDF 时，Work with files 写：先给源数据、文件类型、结构和怎样算核对通过；桌面端可以在对话旁边预览文档、演示文稿、表格和 PDF，CLI 没有这套预览。只发 Markdown 时，继续改 `draft.md` 即可。无论哪一种，都留一份还能继续改的源文件。具体的 `$documents`、`$spreadsheets` 和演示文稿用法见 [文档交付一文](./02-Codex文档交付工作流.md)，那里按官方用例核对过名称。

本知识库写的示例：

```text
只使用 research.md 和 sources.md。
把 draft.md 写成给「第一次配置 CI 的后端工程师」的说明。
文中每个数字后面用括号注明它在 sources.md 里的编号。
表里没有的步骤写成「材料不足」，不要用通用建议补上。
```

写完先看三件事：编号能不能点回 `sources.md`，有没有出现表外的版本号，标题是否承诺了正文没有的结果。

交稿前再对一遍这张清单，每一项都能指到文件才算过：

- `brief.md` 里的读者和禁止事项，在 `draft.md` 里没有被写反。
- `sources.md` 的每一条都有链接或文件位置，以及访问日期。
- 正文里的版本号、价格和开放范围都能回到 `research.md` 的同一行。
- 缺口写成「材料不足」，没有用泛泛的步骤补长度。
- `review.md` 留下了本轮改过什么、没改什么。

## 审校：一轮只改一类问题

一轮只处理一个问题。先事实和结构，再标题、段落和语气，最后链接和格式。一次提示里把这些都塞进去，常见结果是事实改对了，邻段又被润色改掉。

| 轮次 | 只看什么 | 怎样算过 |
|---|---|---|
| 1 | 事实是否都在 `research.md` | 删掉或标出对不上的句子 |
| 2 | 标题和段落是否回答 `brief.md` 里的读者 | 不改数字 |
| 3 | 语气是否像说明，而不是悬念 | 不改结构和来源 |
| 4 | 链接能否打开，图是否真实、是否已打码 | 不改句子 |

本知识库写的示例，只用于第 1 轮：

```text
对照 research.md 检查 draft.md。
列出对不上的句子，并直接在 draft.md 里删掉或改成表里的表述。
不要调整标题，不要改语气。
把这一轮的删除记入 review.md。
```

## 图片与复用

Image generation 页写：可以让 ChatGPT 生成或修改界面素材、横幅、背景和插图，并可以附一张参考图。它没有把这些图定义成产品界面的证据。

内容工作里按这个界限分：

- 产品功能：用官方页面上的图，或你自己操作后打码的截图，并在旁边写来源页面。
- 概念说明：可以用生成图表示流程，图注写明它不是界面。
- 同一选题的幻灯片、轮播或视频脚本：重新安排信息密度，不把长文原样贴进画面。

生成图的做法、预览和批注以 [文档交付一文](./02-Codex文档交付工作流.md) 和 Image generation 页为准。本文不新增图片。

## 发布后复盘

平台导出的表可以交给表格流程检查。Work with files 要求先说明源数据、结构和验收标准。复盘时先处理缺失值、重复行和明显异常，再按主题和形式比较。

阅读量、播放量、完播率和收藏率回答的不是同一个问题，也不能把相关写成因果。结论写回 `review.md` 或下一轮的 `brief.md`，供选题使用，不回头改已经发布的版本，除非事实本身错了。

本知识库写的示例：

```text
读取 exports/last-90-days.csv。
先列出缺失值、重复记录和异常值。
再按主题比较你表头里已经有的指标。
标出「高点击、低完播」和「低点击、高收藏」的行。
不要解释原因。把要在下一轮 brief.md 里追问的问题写入 review.md。
```

## 插件和 Skill 各放在哪一步

Build skills 写：Skill 是一个带 `SKILL.md` 的目录，里面是任务说明、可选脚本和参考资料。Codex 先看到名称和描述，决定要用时才读全文。在 CLI 或 IDE 扩展里用 `/skills` 或 `$` 点名；描述写清楚，才会在任务匹配时被选中。反复出现的审校清单、事实表格式，适合做成 Skill。创建和禁用见 [从零创建 Codex Skill](../07-Skills实战/04-从零创建Codex-Skill.md)。

Plugins 写：插件把能力打包成可复用流程，里面可以有 Skill、MCP 服务器、浏览器扩展和 Hook。ChatGPT 和 Codex 用同一个公开插件目录。桌面端和网页在 Plugins 标签页安装；CLI 用 `/plugins`，装完要新开一次会话。IDE 扩展不能装插件。标成 Desktop only 的插件必须在 ChatGPT 桌面端安装。插件 Hook 在云端编排的 ChatGPT Work 里不可用。

对应到上面的目录：

| 步骤 | 用 Skill 还是插件 | 原因 |
|---|---|---|
| 事实表和分轮审校 | Skill | 只约束读哪些文件、交付什么，不需要外部账号 |
| 打开官方网页并记录地址 | 浏览器，或带浏览器能力的插件 | Browser 页写内置浏览器不共享平时的登录态 |
| 查询团队已有的选题库 | 带 MCP 的插件 | Plugins 页写 MCP 用来连接外部系统；先看权限 |
| 把定稿做成文档或表格 | 文档类 Skill 或插件 | 以 Work with files 和文档交付一文里的入口为准 |

安装前看插件详情里的来源、连接器和它会把数据发到哪里。未公开的客户材料、账号凭据不要放进会上传的目录。任务结束后检查授权是否还需要留着。入口和权限边界的操作见 [Codex 插件入口怎么用](./04-Codex插件入口与工作流.md)。

## 常见问题与下一步

第一次可以不装插件，只做这五步：

1. 在 `brief.md` 写读者、交付格式和不能出现的内容。
2. 让 Codex 只写 `research.md` 和 `sources.md`。
3. 你抽查来源之后，再生成 `draft.md`。
4. 按事实、结构、语气、链接分四轮，每轮更新 `review.md`。
5. 发布后把导出表的问题写进下一轮 `brief.md`。

这五步稳定之后，再加一个 Skill 记住审校顺序。真的需要外部选题库或浏览器登录态时，再加一个插件，并写明它解决哪一步、结果看哪个文件。

## 参考资料

- [Plugins](https://learn.chatgpt.com/docs/plugins)
- [Build skills](https://learn.chatgpt.com/docs/build-skills)
- [Prompting](https://learn.chatgpt.com/docs/prompting)
- [Browser](https://learn.chatgpt.com/docs/browser)
- [Work with files](https://learn.chatgpt.com/docs/artifacts-viewer)
- [Image generation](https://learn.chatgpt.com/docs/image-generation)
