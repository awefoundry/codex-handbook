---
id: codex-chatcut-video-editing
title: "Codex 连接 ChatCut 剪视频（2026-11 更新）：按仓库当前方式装好 ChatCut Desktop，先粗剪再加字幕，导出前逐项检查"
description: "ChatCut 是第三方 Apache-2.0 项目。按当前 README，在 Codex 里用一行说明安装 ChatCut Desktop，并连上本机 chatcut_desktop。本文保留粗剪、字幕和导出前检查的顺序，并写明桌面版素材留在本地、生成会用额度。没有 ChatCut 账号。"
lede: "先装桌面版并只做粗剪。字幕、生成和导出都排在时间线被人看过之后。Linux 上的远程代理装不了 Desktop。"
url: /guides/codex-chatcut-video-editing
status: published
section: guides
category: I-ecosystem
topic: 社区生态与编辑器接入
content_type: 教程
source_tag: 第三方服务
entry_tags: [App, CLI]
difficulty: 进阶
order: 6
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-12
date_modified: 2026-11-30
verified_on: 2026-11-30
official_ref: https://github.com/ChatCut-Inc/agent-plugin
keywords: [Codex ChatCut, ChatCut 插件, Codex 剪视频, ChatCut MCP]
related: [codex-skills-install-guide, mcp-getting-started]
howto: true
faq:
  - q: "ChatCut 是 OpenAI 官方剪辑功能吗？"
    a: "不是。仓库是 ChatCut-Inc/agent-plugin，许可证 Apache-2.0。Codex 是 README 安装表里的一行。账号、项目和时间线都在 ChatCut 一侧。"
  - q: "在 Linux 上能按 README 装上 ChatCut Desktop 吗？"
    a: "README 写官方安装脚本需要图形桌面，不需要 Node.js 或 npm，因此 Linux 或远程代理不能在那台机器上安装 Desktop。macOS 13 及以上和 Windows 10 及以上（x64）才是脚本写明的系统。"
  - q: "生成配乐或画面会不会直接扣额度？"
    a: "README 写生成使用 ChatCut credits，并且代理在花费之前会先问。本文没有账号，没有看到询问界面，也没有额度数字。不要把「工具说可以生成」当成已经获准扣费。"
  - q: "和用代码做视频是同一条路吗？"
    a: "不是。ChatCut 改的是素材时间线。Remotion 和 HyperFrames 是把视频写成代码再预览。本地 FFmpeg 一类 Skill 是在本机转码或粗切文件，仓库当前的 Desktop 安装并不把这三件事并成一步。"
---

# Codex 连接 ChatCut 剪视频（2026-11 更新）：按仓库当前方式装好 ChatCut Desktop，先粗剪再加字幕，导出前逐项检查

> 本文在线版：[codexguide.io/guides/codex-chatcut-video-editing](https://codexguide.io/guides/codex-chatcut-video-editing)

> 核对依据：第三方仓库 [ChatCut-Inc/agent-plugin](https://github.com/ChatCut-Inc/agent-plugin) 的 README 与 [Apache-2.0 许可证](https://github.com/ChatCut-Inc/agent-plugin/blob/main/LICENSE)。2026-11-30 的 GitHub API：`stargazers_count` 1,102，`forks_count` 90，`license.spdx_id` 为 Apache-2.0，未归档，`pushed_at` 为 `2026-11-18T12:00:53Z`（北京时间 20:00）。[Release v1.11.1](https://github.com/ChatCut-Inc/agent-plugin/releases/tag/v1.11.1) 的 `published_at` 为 `2026-11-05T07:17:27Z`，说明文字写 `codex/` 包版本 1.11.1。同一天打开了 [chatcut.io](https://chatcut.io/)，页面标题为 “ChatCut · AI Video Editor | Edit Videos with Prompts”。没有 ChatCut 账号，没有执行安装脚本，没有登录，没有新增图片。粗剪顺序和示例提示词沿用 2026-10 的原文。

## 先说结论

ChatCut 是给代理用的第三方视频编辑器：MCP 和插件让 Codex 编辑你自己的素材、加字幕、去掉停顿，并导出一条仍可再改的时间线。当前 README 推荐的 Codex 路径是桌面版。你在 Codex 里发送 `Read ChatCut.io/desktop to install ChatCut`，由它安装 ChatCut Desktop、打开登录，并连到本机的 `chatcut_desktop` MCP。README 写 Desktop 上的素材留在本地。

这和另外两条做视频的路不同。

本地 FFmpeg 一类 Skill 在你自己的机器上处理文件，不经过 ChatCut 的时间线和账号。本文不展开那类 Skill 的安装。

[Remotion 和 HyperFrames](./08-Codex使用Remotion和HyperFrames制作视频.md) 把画面写成代码，Codex 改的是项目文件和预览，不是一条已有口播的时间线。几种第三方视频 Skill 的依赖差异，见 [4 个第三方 Skill](./01-Codex视频工作流的4个第三方Skill.md)。

下面仍按「先粗剪、再包装、导出前人工看完」来做。README 还列出生成画面、配音、音乐和动效；那些会使用 ChatCut credits，并且 README 写代理在花费之前会先问。没有看过询问、也没有确认额度之前，不要把生成写进第一次任务。

![ChatCut 的产品主页与 AI 视频编辑入口](../图片素材/13-社区生态与项目评测/06-Codex连接ChatCut剪辑视频/01-ChatCut产品主页.jpg)

![ChatCut 中的视频、字幕和时间线编辑界面](../图片素材/13-社区生态与项目评测/06-Codex连接ChatCut剪辑视频/02-ChatCut视频编辑界面.jpg)

## 安装与登录

开始前，README 的 Requirements 是：一个 ChatCut 账号、带插件能力的 Codex，以及你要编辑的 ChatCut 项目。插件怎么装进 Codex，背景见 [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)。MCP 配置和 `codex mcp login` 的一般步骤，见 [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)。

README 的 Codex 一行是：

```text
Read ChatCut.io/desktop to install ChatCut
```

它的 Desktop setup 写：在 Codex、ChatGPT 桌面应用、Claude Code 或其他本地代理里粘贴这句话。代理会安装 ChatCut Desktop，打开登录，并把自己连到 Desktop 的本地 `chatcut_desktop` MCP 服务器。

也可以自己跑官方安装脚本。README 写它需要图形桌面，不需要 Node.js 或 npm，所以 Linux 或远程代理不能在那台机器上安装 Desktop。

```sh
# macOS 13 or newer (Apple Silicon or Intel)
curl -fsSL https://chatcut.io/install.sh | sh
```

```powershell
# Windows 10 or newer (x64)
irm https://chatcut.io/install.ps1 | iex
```

本文没有 macOS 或 Windows 图形桌面，没有执行这两条，也没有发送那一行安装说明。

若走托管的 ChatCut Web，而不是 Desktop，README 对 Codex CLI 的写法是（桌面应用里要用它自带的 Codex CLI）：

```sh
codex plugin marketplace add https://github.com/ChatCut-Inc/agent-plugin.git --ref main
codex plugin marketplace list   # note the marketplace name
codex plugin add chatcut@<marketplace>
codex mcp login chatcut
```

`<marketplace>` 换成上一条 list 印出的市场名。README 写：Web 项目和素材不会迁到 Desktop；把 Desktop 接到同一个代理，可能替换掉原来的托管连接。其他支持远程 MCP 和 OAuth 的客户端，README 写连接 `https://api.chatcut.io/api/external-mcp/mcp` 并用 ChatCut 账号登录。2026-11-30 对这个地址做了一次未登录的请求，返回 401，响应头带 `WWW-Authenticate: Bearer`。本文没有登录。

可以先让 Codex 说明它将要做什么，再允许安装：

```text
阅读 ChatCut 官方 agent-plugin 仓库的安装说明。
按当前 README，Codex 的桌面路径是发送：Read ChatCut.io/desktop to install ChatCut。
先告诉我将安装 ChatCut Desktop 的哪些部分、会连接哪个本机 MCP、需要哪个账号，不要立即安装。
我确认后再安装与登录，并报告可用工具，不要读取任何项目素材。
```

安装和登录完成后新建一个 Codex 任务。旧任务通常不会动态加载刚加入的工具。新任务中先让 Codex 列出 ChatCut 工具，再创建空白测试项目。

## 先整理素材

正式剪辑前把原始视频、录屏、图片、音频、品牌素材和来源记录分开放置。文件名要能说明内容，避免全部使用相机生成的编号。

![脚本、画面、录音和品牌文件组成的视频策划素材](../图片素材/13-社区生态与项目评测/06-Codex连接ChatCut剪辑视频/03-视频策划素材示意.jpg)

客户未公开素材、内部会议和未授权人物画面不应直接上传。库存素材、音乐和生成内容要保留来源与商用授权记录。

## 第一次只做粗剪

首次任务不要把字幕、音乐、动画和导出一起交给 Codex。先完成转写与内容粗剪。

```text
使用 ChatCut 新建测试项目并导入指定视频。
这是一段中文口播。
删除明确口误、失败重录和无意义重复，压缩超过 1.2 秒的无意义停顿。
保留完整句意、自然呼吸和原本语气。
不要添加字幕、音乐、动画或补充画面，也不要导出。
完成后给出删减清单，并停在时间线供我检查。
```

![Codex 负责理解任务与检查，ChatCut 负责实际时间线操作](../图片素材/13-社区生态与项目评测/06-Codex连接ChatCut剪辑视频/04-Codex连接ChatCut工作流.jpg)

完整播放粗剪，检查语气有没有被截断，句意是否变化，停顿是否过密。确认内容后再进入下一阶段。

## 按阶段完成成片

稳定顺序是素材分析、纸面剪辑、内容粗剪、人工审片、画面包装、字幕与声音、完整质检、导出。后续元素依赖时间点，过早添加会增加返工。

![从素材分析、纸面剪辑到字幕、质检和导出的步骤](../图片素材/13-社区生态与项目评测/06-Codex连接ChatCut剪辑视频/05-从素材到成片的剪辑步骤.jpg)

粗剪锁定后再加录屏和 B-roll。每段画面要对应正在讲的内容，没有真实素材时先报告缺口。不要用无关库存画面，也不要让生成画面冒充真实产品界面。

字幕要基于最终时间线生成。核对人名、品牌名、数字和专有名词，并检查字幕安全区。音乐要低于人声，转场处不能突然中断。

![声音、视频片段和字幕共同组成最终时间线](../图片素材/13-社区生态与项目评测/06-Codex连接ChatCut剪辑视频/06-视频声音与画面素材示意.jpg)

## 导出前检查

工具返回成功，只能证明命令执行，不能证明视频合格。导出前让 Codex 检查时间线，再由人完整看一遍。

![导出前核对字幕、画幅、声音、素材和事实的清单](../图片素材/13-社区生态与项目评测/06-Codex连接ChatCut剪辑视频/07-导出前质量检查清单.jpg)

检查黑帧、空白、素材重叠、音频切口、字幕同步、画面遮挡和音乐音量。竖屏版本还要确认主体没有被裁掉。涉及人物、数字和产品能力的内容应回到来源逐项核对。

确认后再指定分辨率、帧率、编码和文件名。多个平台版本应分别检查构图和字幕安全区，不能只机械裁边。

README 写导出可以是 MP4，以及 MP3、WAV、FLAC、AAC 和 PNG。Premiere Pro 与 DaVinci Resolve 的 XML 也在列表里。剪映专业版、CapCut 草稿、带透明通道的 ProRes 4444、4K、HDR，以及 Markdown、PDF、Word，README 标成需要 Desktop。本文没有导出过这些格式。

![ChatCut 与 Codex 配合完成视频编辑的效果示意](../图片素材/13-社区生态与项目评测/06-Codex连接ChatCut剪辑视频/08-ChatCut与Codex视频编辑效果.jpg)

## 适用范围、隐私与额度

口播清理、字幕、访谈切片和简单产品演示适合先交给 Codex 与 ChatCut 做初版。复杂叙事、精细关键帧、调色和声音设计仍需要人在专业编辑工具中判断。

README 把 Desktop 写成推荐路径，并写你的素材留在本地。托管 Web 是另一条连接：项目不会自动迁到 Desktop，后接上的 Desktop 可能换掉原来的托管连接。官方安装脚本要图形桌面，不要求 Node.js。

生成类能力（文生视频、图像、口播数字人、配音、音乐、音效）使用 ChatCut credits，README 写代理会在花费前询问。页面和仓库都没有在本文核对的段落里给出单价或剩余额度，这里不写数字。语音克隆，README 写需要说话者同意。

库存素材来自 README 点名的 Pexels、Pixabay、Unsplash 和 Freesound 时，仍要自己留授权记录。没有真实画面时，不要用生成结果代替产品界面。

## 参考资料

- [ChatCut 插件仓库](https://github.com/ChatCut-Inc/agent-plugin)
- [Apache-2.0 许可证](https://github.com/ChatCut-Inc/agent-plugin/blob/main/LICENSE)
- [Release v1.11.1](https://github.com/ChatCut-Inc/agent-plugin/releases/tag/v1.11.1)
- [ChatCut 官网](https://chatcut.io/)
- [Codex Plugins](https://learn.chatgpt.com/docs/plugins)
- [Codex MCP](https://learn.chatgpt.com/docs/extend/mcp)
