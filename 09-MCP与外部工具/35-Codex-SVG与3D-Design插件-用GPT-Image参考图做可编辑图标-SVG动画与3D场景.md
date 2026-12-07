---
id: codex-svg-3d-design-plugin
title: "Codex SVG & 3D Design 插件怎么用：先让 GPT Image 出参考图，再做可编辑图标、SVG 动画和 3D 场景"
seo_title: "Codex SVG 与 3D Design：参考图、图标、动画和 3D"
description: "SVG & 3D Design 是官方 Codex 插件，引导 GPT-6.2 Astra 先向 GPT Image 要一张适合媒介的参考图，再做成可编辑图标、网页插画、带参数的 SVG 动画或 3D 场景。本文按官方指南说明安装入口和四类做法。插件源码不在公开仓库，本文没有安装。"
lede: "先说清图标会小到什么程度、插画要什么边缘、动画要哪个参数。插件负责把 GPT Image 的参考图收成可以改的文件，源码本身没有公开。"
url: /guides/codex-svg-3d-design-plugin
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 35
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-02
date_modified: 2026-12-02
verified_on: 2026-12-02
official_ref: https://learn.chatgpt.com/guides/svg-3d-design
keywords: [Codex SVG & 3D Design, Codex SVG, Codex 3D 模型, Codex 插件, GPT-6.2 Astra 3D]
related: [codex-chajian-rukou-yu-gongzuoliu, codex-blender-agent-skills, codex-images-2-6]
howto: true
faq:
  - q: "这个插件的 Skill 叫什么、文件放在哪？"
    a: "2026-12-02 用 GitHub API 列出 openai/plugins 仓库 main 分支的 plugins/ 目录，里面没有这个插件。指南只写它会引导 GPT-6.2 Astra 走完参考图到成稿，没有给出 Skill 文件名或命令。本文不编内部结构。"
  - q: "IDE 扩展里能安装吗？"
    a: "不能。Plugins 文档写明 IDE 扩展不支持插件。浏览和安装要走 ChatGPT 桌面端里的 Codex，或 Codex CLI 的 /plugins。"
  - q: "亮色和暗色是两份 SVG 吗？"
    a: "指南写的是同一份 SVG，两套主题换配色。做之前要告诉它图标最小会显示到多小，这个约束会带到 GPT Image 的参考图里。"
  - q: "生成的图可以直接拿去商用吗？"
    a: "本文不下这个结论。个人服务看 OpenAI Terms of Use，企业和 API 看 Services Agreement，适用哪一份以你的账号为准。交付前自己打开对应条款核对。"
---

# Codex SVG & 3D Design 插件怎么用：先让 GPT Image 出参考图，再做可编辑图标、SVG 动画和 3D 场景

> 本文在线版：[codexguide.io/guides/codex-svg-3d-design-plugin](https://codexguide.io/guides/codex-svg-3d-design-plugin)

> 核对依据：OpenAI 指南 [From concept art to editable SVGs and 3D scenes](https://learn.chatgpt.com/guides/svg-3d-design) 与 [Plugins](https://learn.chatgpt.com/docs/plugins)，2026-12-02 阅读。同一天用 GitHub API 列出 [openai/plugins](https://github.com/openai/plugins) 仓库 `plugins/` 目录，没有这个插件的源码。Simon Willison 的原始基准是 [Pelicans on a bicycle](https://simonwillison.net/2024/Oct/25/pelicans-on-a-bicycle/)（2024-10-25）。OpenAI Developers 的帖子正文通过接口读到，发帖时间是协调世界时 2026-12-01 23:32:39（北京时间 2026-12-02 07:32），帖子附有视频，本文没有看视频。没有安装插件，没有打开桌面端，没有登录，没有新增图片。指南里的对比图留在原文，没有下载进本仓库。

已经会在 Codex 里改一个网站或应用、又想要能继续编辑的图标、插画、动画或 3D 场景时，可以看这篇。插件从哪进、装完为什么要新开对话，见 [Codex 插件入口](../08-插件工作流/04-Codex插件入口与工作流.md)。在 Blender 里做建模、绑定和导出是另一条第三方技能路线，见 [Blender Agent Skills](./17-Codex安装Blender-Agent-Skills-建模绑定动画与引擎导出.md)。Codex 里生成 GIF 和 overlay 圈选，见 [Images 2.6](../12-官方工具与集成/19-Codex-Images-2.6-GIF生成与overlay编辑.md)，那是另一项官方能力，不是这篇指南里的 GPT Image 参考图。

## 先说结论

官方指南把 SVG & 3D Design 定义成一个 Codex 插件：它引导 GPT-6.2 Astra 先向 GPT Image 要一张适合当前媒介的参考图，再把这张图当概念图，做成可编辑的应用图标、矢量插画、带参数的 SVG 动画，或更细的 3D 场景。指南的原话是，用很少的方向说明，就能做更完整的素材。

方向要具体到媒介。图标要说最小会显示到多小。网页插画的参考图适合用每块颜色都有清楚边缘的风格。动画要把风速这类值做成 JavaScript 里能设置的参数。3D 里，指南写 GPT-6 Astra 特别擅长建筑；有机形状更依赖参考图，GPT-6.2 Astra 在这个基础上继续做。

2026-12-02 的公开 [plugins 目录](https://github.com/openai/plugins) 里没有这个插件的源码。本文只按指南和 Plugins 文档写能核对的步骤，不写 Skill 名称、目录结构或插件内部命令。

同一天读到的 OpenAI Developers 帖子只作背景：正文是 Craig Dennis（@craigsdennis）演示用这个插件做可编辑插画、交互图形和 3D 模型。帖子附有视频。本文没有看视频，不转述画面里的操作。

## 安装之前（入口与可用性）

Plugins 文档写，插件把能力收成可复用的工作流，可以包含这些部分里的一种或多种：

- Skills：某一类工作的说明。ChatGPT 和 Codex 需要时才加载全文。
- MCP 服务器：连接外部系统和工具，可以带认证，也可以带自定义界面。
- 浏览器扩展：工作流需要的浏览器能力。
- Hooks：在 Codex 运行时的指定生命周期执行命令。文档写，要在运行前审查并信任插件 Hooks。云端编排的 ChatGPT Work 不支持插件 Hooks。

这份清单是插件机制的通用组成。指南没有写 SVG & 3D Design 实际带了哪几样，公开仓库里也没有它的清单。不要把它当成「一定带了 MCP」或「一定带了 Hook」。

文档写明的入口：

| 表面 | 2026-12-02 文档里的说法 |
| --- | --- |
| ChatGPT 网页、桌面、移动端的 Chat 和 Work | 可以使用账号里可用的插件 |
| ChatGPT 桌面端里的 Codex | 可以浏览和安装 |
| Codex CLI | 有插件浏览器，入口是 `/plugins` |
| IDE 扩展 | 不支持插件 |

标成 Desktop only 的插件可以在网页上被发现，安装和使用要打开 ChatGPT 桌面端，移动端没有。指南没有写 SVG & 3D Design 是不是 Desktop only。看到详情页上的标记再决定，本文不替它归类。

用 API Key 登录时，文档写可以在 Codex CLI 和桌面端 Codex 里浏览、安装、管理受支持的 OpenAI 精选插件。有些插件的连接需要 API Key 登录不支持的 OAuth，这些插件不可用。本文没有安装，不知道这个插件走不走那条连接。

ChatGPT 和 Codex 用同一份公开插件目录。目录分页是 OpenAI、你的工作区名称、Personal。已安装的插件在单独的 Installed 一行里看。

## 找到并安装插件

下面的按钮名和命令只来自 Plugins 文档的通用安装说明，不是这个插件专属的界面文案。

在网页或 ChatGPT 桌面端：

1. 打开 Plugins 标签，浏览或搜索，点进详情。
2. 选择加号按钮安装。文档原文是 “Select the plus button to install the plugin.”
3. 如果插件需要 MCP 连接，按提示连接。有的插件在安装时要求认证，有的等到第一次使用。
4. 安装后新开一条对话，再让 ChatGPT 或 Codex 使用这个插件。

在 Codex CLI：

```text
codex
/plugins
```

文档写，CLI 的插件浏览器按市场分组。用市场标签切换来源，打开一条插件看详情，安装或卸载市场条目。对已安装的插件按 Space，可以打开或关掉。安装后要新开一个 CLI 会话，捆绑的 Skills 或工具才会用上。

想指定某一个插件或它带的某个 Skill 时，文档写在提示里输入 `@`。不指定时，直接描述要的结果，让已安装的工具自己被选中。

卸载的通用做法是：从支持的插件浏览器打开它，在有 “Uninstall plugin” 时选择卸载。卸载移除的是这个环境里的插件包。单独连过的 MCP 集成会留在 ChatGPT 里，要到那边断开。工作区安装或默认插件可能没有这条操作，由管理员控制。

本文没有执行安装，也没有打开 `/plugins`。

## 做亮暗两套应用图标

指南用一个蛾类图鉴图标说明应用图标要同时考虑两件事：从高分辨率的应用列表，到主屏幕上的小方块；以及亮色和暗色可能要整套重想配色。

向 Astra 要这个图标时，告诉它图标最小会到多小。指南写，这个约束会带到它向 GPT Image 要的参考图里，并帮助它决定哪些翅膀纹路值得收成曲线。亮色和暗色随后共用同一份 SVG，使用不同的配色。

可以照这个结构写需求，把题材和最小尺寸换成你的：

```text
做一个应用图标的可编辑 SVG。
最小会显示成主屏幕上的小方块，也会用在高分辨率的应用列表里。
亮色和暗色共用这一份 SVG，只换配色。
先向 GPT Image 要一张适合这个尺寸的参考图，再决定哪些细节收成路径。
```

这段是按指南的约束改写的提问示例，不是这次发送过的提示，也不是插件内部的命令。

## 做网页插画

指南写，网页插画难在把画面的丰富程度放进一个你真的愿意发布的文件。向 Astra 要一张潮池 SVG 时，彩色木刻是有用的参考方向：每一块墨色都有边缘，Astra 可以把边缘画成路径。细碎的照片质感要多很多路径才仿得出来。

所以参考图的风格要先选「边缘清不清楚」，再谈好不好看。照片质感不是不能提，指南的对比是它会变成更多路径。

指南里有不用这个 skill 和用了这个 skill 的原始 SVG 对比。页面没有写出 skill 的文件名。对比图留在 [指南原文](https://learn.chatgpt.com/guides/svg-3d-design)，本文不转载。

## 用 JavaScript 参数驱动 SVG 动画

指南把 SVG 的另一个好处写成：它就是数学，可以分层组合形状，再用代码动画化曲线和颜色。

例子是一段会跟着天气变的海面。让 Astra 把风速做成一个可以在 JavaScript 里设置的值。这一个值可以改变浪的高度和速度，并让每一道浪头的泡沫弯曲。日光是另一套控制，用来改配色，海面继续动。

指南配的说明是：一艘渔船穿过暴风；日出之后雨停了，低浪仍让船体和反射的阳光保持运动。这是原文的插图说明，不是本文生成的画面。

交付时至少要能指出哪个变量是风速、哪个是日光，以及改其中一个时另一个还在不在动。指南没有给出变量名或示例脚本，本文也不编。

## 做可编辑 3D 模型和游戏场景

指南写，GPT-6 Astra 能做细致的 3D 模型，尤其是建筑。GPT-6.2 Astra 建立在这个能力上。有机形状更难只用文字说清，这时参考图特别有用。

它举的提示很短：“A miniature woodland just after the rain.” 只把这句话交给 Astra，很多细节要它自己补。把同一句话交给 GPT Image，会得到丰富得多的画面：苔藓在湿石头之间长得很密，并爬进树桩的裂缝。指南的说法是，这张图把这些细节交给 GPT-6.2 Astra，模型再把它做成 3D。

指南还把 Simon Willison 的「pelican riding a bicycle」放进 3D，并排了用这个 skill 和不用这个 skill 的结果。原始基准是 2024 年 10 月他在博客里写的：用提示 `Generate an SVG of a pelican riding a bicycle`，当时跑了 16 个模型。那篇文章的地址是 [simonwillison.net/2024/Oct/25/pelicans-on-a-bicycle](https://simonwillison.net/2024/Oct/25/pelicans-on-a-bicycle/)。指南里的 3D 对比图同样留在原文。

游戏场景从一张概念图开始。指南的例子是山顶上的图形博物馆，观众可以看材料和视觉效果的展品。GPT Image 的第一张概念图同时给出了展厅布局，以及午后的光怎样落在抛光的石地板上。

再往下推一个展品时，想法是玻璃柜里的一座微型火山。单张图只能留下最戏剧的一瞬间。Astra 还要知道过程怎么到达那里，于是让 GPT Image 把喷发想成三个阶段：喷口的第一道闪光，烟柱到最高，最后是火山口里冷却的余烬。指南的插图说明是：博物馆里一座微型火山喷发，广角画面同时留下火山口、升起的灰、基座和整个玻璃柜。

指南结尾的用法是：在你正在做的网站或应用上试。挑一个你希望更有性格的素材，可以是随主题变化的图标，也可以是随滚动移动的插画。告诉 Codex 它放在哪里、在那里要做什么，并给它留出探索美术方向的余地。

在 Blender 里绑定、动画和导出到引擎，仍走 [Blender Agent Skills](./17-Codex安装Blender-Agent-Skills-建模绑定动画与引擎导出.md)。那篇文章写明那是第三方项目，而且没有在 Blender 里复现。不要把这篇指南里的 3D 场景理解成已经进了 Blender。

文字描述的界面动效如果要 Lottie，而不是带参数的 SVG，见 [Text-to-Lottie](../13-社区生态与项目评测/05-Codex使用Text-to-Lottie制作动效.md)。那是第三方 Skill，和这个官方插件不是同一条流程。

## 交付前检查与常见问题

指南没有附一份验收清单。下面只列不依赖插件内部命令、打开文件就能做的检查。

1. 用浏览器直接打开 SVG。看它是路径和形状，还是嵌进去的一张位图。指南要的是可编辑文件；位图嵌在 SVG 里，改配色和改曲线都会停住。
2. 看文件体积，并数路径数量。网页插画一节的对比是：清楚的色块边缘可以收成路径，照片质感会多出很多路径。体积和路径数是这次文件的事实，没有官方给出的合格上限。
3. 图标确认亮色和暗色点的是同一份 SVG，差别在配色。动画确认风速和日光是分开的控制，改日光时运动还在。
4. 3D 或游戏场景对照你给的参考图和阶段图，看建筑、有机形状或三个关键帧有没有被收成可以再改的对象。指南没有规定文件格式，本文也不规定必须是某一种。
5. 素材能不能按你的用途发布，以你账号适用的 OpenAI 条款为准。个人服务见 [Terms of Use](https://openai.com/policies/row-terms-of-use/)（页面写生效日期 2026-01-01）。欧洲经济区、瑞士和英国见 [Europe Terms of Use](https://openai.com/policies/eu-terms-of-use/)。企业和开发者服务见 [Services Agreement](https://openai.com/policies/services-agreement/)。本文不判断某一份产出属于谁。

常见停顿：

- IDE 里找不到插件。文档写 IDE 扩展不支持，换桌面端 Codex 或 CLI。
- 装完当前对话没有变化。文档写捆绑的 Skills 要在新对话或新的 CLI 会话里才可用。带 MCP 的插件可能还要先连接。这个插件是否带 MCP，公开材料没有写。
- 想改插件内部步骤。源码不在 2026-12-02 列出的公开 `plugins/` 目录里，没有文件可对。
- 参考图很好看，文件却不适合上线。回到插画那一节，把参考图的风格收成有边缘的色块，再看路径数量。

## 参考资料

- [From concept art to editable SVGs and 3D scenes](https://learn.chatgpt.com/guides/svg-3d-design)
- [Plugins](https://learn.chatgpt.com/docs/plugins)
- [Pelicans on a bicycle](https://simonwillison.net/2024/Oct/25/pelicans-on-a-bicycle/)
- [OpenAI Developers 的演示帖](https://x.com/OpenAIDevs/status/2127908766104621540)（本文读了正文，没有看视频）
- [openai/plugins 的 plugins 目录](https://github.com/openai/plugins/tree/main/plugins)（2026-12-02 的 API 列表里没有这个插件）
- [Terms of Use](https://openai.com/policies/row-terms-of-use/)、[Europe Terms of Use](https://openai.com/policies/eu-terms-of-use/)、[Services Agreement](https://openai.com/policies/services-agreement/)
