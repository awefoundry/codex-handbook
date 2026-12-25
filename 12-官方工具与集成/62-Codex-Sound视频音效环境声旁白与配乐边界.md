---
id: codex-sound-generation
title: "Codex Sound 怎么用：给视频加音效、环境声和旁白，分清配乐与 MIDI"
seo_title: "Codex Sound 怎么用：视频音效、环境声、旁白与 MIDI 边界"
description: "在 ChatGPT 与 Codex 中按画面事件描述声音，分层调整环境声、音效和旁白；核对套餐、入口与无声原因，区分生成音频和可编辑乐谱。"
lede: "把“什么时候响什么”写清楚，再一次只改一个时间点；先分清这是生成一段新音频，不是导出可编辑的 MIDI 或乐谱。"
url: /guides/codex-sound-generation
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [Chat, App]
difficulty: 基础
order: 62
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-25
date_modified: 2026-12-25
verified_on: 2026-12-25
tested_cli_version: 0.179.0
official_ref: https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex
keywords: [Codex Sound, ChatGPT 音效生成, 视频旁白, 器乐配乐, MIDI, 环境声, Sound System Card, SynthID]
related: [codex-voice-chatgpt-voice, codex-gpt-6-3-astra]
howto: true
faq:
  - q: Sound 在 Codex 的哪些入口能用？
    a: 官方帮助页的写法是在 ChatGPT 或 Codex 里用文字描述想要的声音，没有逐个列出 Codex 桌面端、CLI 或 IDE 扩展的入口；ChatGPT 一侧写明要用 Work 并启用较高推理，Instant 不可用。这条推理档位要求是写给 ChatGPT 的，官方没有要求 Codex CLI 也设成同一档位。2026-12-25 本机 codex-cli 0.179.0 的 codex --help 里没有 sound 子命令。
  - q: 可以让它写一首带歌词、有人声演唱的歌曲吗？
    a: 不行。可以帮助创意项目生成器乐配乐，但不支持独立歌曲、歌词和演唱，也不支持生成某个具体艺人风格的配乐。官方建议改成描述你想要的乐器、情绪和时机。
  - q: 能导出 MIDI、分轨或乐谱吗？
    a: "官方帮助页和 Sound System Card 都没有承诺这些导出。它们只说明按文字提示生成并叠加音效、环境声、器乐配乐与语音，是新的音频。上游 issue #70477 只是用户提交的功能请求（想要可编辑 MIDI 或谱面），属于用户报告，不是官方承诺或已发布的能力。"
  - q: 能把旧录音上传上去降噪、改声，或当参考音频吗？
    a: 不行。Sound 从文字提示生成新音频，不支持音频输入；也不能克隆声音。可以用合成语音生成对白和旁白，但旁白要给它脚本。
  - q: 加了声音，项目播放时还是没有声音怎么办？
    a: 官方 FAQ 的顺序是：先让 ChatGPT 或 Codex 加一个具体的声音，再打开音量播放最新版本。用托管工作区时问管理员是否允许访问。ChatGPT 里还要确认不是在 Instant、并且用的是 Work 与较高推理。
---

# Codex Sound 怎么用：给视频加音效、环境声和旁白，分清配乐与 MIDI

> 核对范围：2026-12-25 打开的 OpenAI 帮助中心《[Generating sound in ChatGPT and Codex](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex)》、ChatGPT Release Notes 的 2026-12-23 条目《[Add sound to your projects in ChatGPT and Codex](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)》、[Sound System Card](https://deploymentsafety.openai.com/sound)，以及上游 issue [#70477](https://github.com/openai/codex/issues/70477)。同日在 macOS 的 `codex-cli 0.179.0` 上只看了 `codex --help`，没有看到 `sound` 子命令。**本文没有可用的 Sound 账号，没有生成、播放或验收任何音频，也没有看到任何客户端的 Sound 界面。**下文的提示词是写法示例，不是已成功的记录；需要实测的部分列在文末。

## 适合谁与一句话结论

这篇写给想在视频、动画或游戏项目里加声音，又不确定 Sound 到底能做什么、不能做什么的人。

一句话结论：**在 ChatGPT 或 Codex 里用文字说清“什么时候、响什么声音”，它可以生成并叠加音效、环境声、器乐配乐和旁白；但这是从文字生成新的音频，不是可编辑的 MIDI、乐谱，也不是声音克隆或旧录音修复工具。**

先把两件事分开：

- **配乐**：官方允许为创意项目生成器乐音乐（instrumental music），由文字描述乐器、情绪与时机。
- **MIDI／乐谱**：是可供继续编辑的音符或谱面数据。Sound 的官方说明里没有出现 MIDI、分轨或乐谱导出，不能把“能生成器乐配乐”理解成“能导出可编辑的 MIDI”。

## 你的入口能用 Sound 吗

官方在几处以不同口径写了可用范围，下面按 2026-12-25 核对的原文归纳：

| 项目 | 官方口径 |
| --- | --- |
| 可用计划 | 所有付费 ChatGPT 计划；Sound System Card 写从 **Go 及以上**开始 |
| 可用位置 | ChatGPT 的网页端与桌面端；Codex。帮助页原文是 “in ChatGPT or Codex” |
| ChatGPT 里的前提 | 用 **Work** 并启用**较高推理**；**Instant 不可用** |
| 用量 | 有用量限制（Usage limits apply） |
| API | 这项 Sound 生成能力目前**不通过 API** 提供 |
| 默认状态 | 对符合条件的用户默认开启；Release Notes 的措辞是逐步向所有付费 ChatGPT 计划推出 |

几个容易看错的地方：

1. **“较高推理”是 ChatGPT 一侧的要求。** 帮助页写的是 “In ChatGPT, use Work with higher reasoning enabled. Sound generation isn’t available in Instant.” 官方没有把这条写进 Codex CLI；也没说 Codex CLI 要设成同一个推理档位。
2. **没有 `codex sound` 这类命令行语法。** 官方从头到尾只说“用文字描述”，没有给出子命令。2026-12-25 在 macOS 上运行的 `codex-cli 0.179.0` 的 `codex --help` 里也没有 `sound` 子命令。这只能说明这一版 CLI 的帮助里没有；不要拿它去猜其他客户端的入口。
3. **页面日期不等于账号开放日期。** Release Notes 写的是逐步推出（rolling out），帮助页写已对符合条件的用户默认开启。如果你的账号看不到，先核对计划、ChatGPT 里是否用了 Work、推理档位是否够，以及是否还在 Instant。
4. **托管工作区可能另有管理限制。** 官方 FAQ 让遇到问题的托管工作区用户向管理员确认访问权限。

## 按画面事件写一张声音表

官方给的入门示例是：

> Add quiet rain throughout the scene and a clap of thunder when the sky lights up.

要调整时：

> Make the rain quieter and delay the thunder by two seconds.

这两句已经把写法讲清楚了：**先说铺满一段时间的环境声，再把一个音效钉在某个画面事件上；改的时候只改一个维度。** Sound System Card 也说，用户需要描述“想听到什么、听起来怎样、每个声音在什么时候发生”。

拿一段 12 秒的假想无声短片做例子（不是实测结果）：

| 时间 | 画面事件 | 声音层 | 想听到什么 |
| --- | --- | --- | --- |
| 全程 0–12 秒 | 雨夜窗外 | 环境声 | 很轻的持续雨声，不盖住旁白 |
| 第 4 秒 | 门被推开 | 音效 | 一声短促的木门吱呀 |
| 第 6–9 秒 | 人物说话 | 旁白 | 一句短台词，用合成语音念出 |

对应的一次性要求可以这样写：

```text
给这段 12 秒的无声短片加声音：全程铺很轻的雨声；第 4 秒门推开时加一声木门吱呀；
第 6 到 9 秒留一句短旁白：“别出声，他还没走。”先不要加音乐。
```

几点写作经验（操作顺序建议，不是官方规则）：

- **时间绑事件，不绑感觉。** 写“天空发亮时打雷”比写“配点紧张的声音”更容易验收，因为你能对着画面数。
- **先环境、再事件、后旁白。** 铺底的声音贯穿全片，事件音只点一下；旁白要有稿子。
- **旁白要给脚本。** Sound System Card 说，这个模型像文本转语音系统一样，设计上负责朗读用户给的稿子，没有稿子时不能可靠地生成语音。要生成对白或旁白，就把台词写出来。
- **想要特定质感，描述乐器、情绪、节奏和时机。** 官方明确不支持模仿某个具体艺人的风格，只能描述这些可执行的属性。

## 一次只改一个时间点并复听

声音生成不是一张可以拖动的时间轴。官方给的调整方式还是用一句话说清楚要改哪里，比如把雨声调轻、把雷声往后移两秒。

建议按下面的节奏来（“我的用法”，不是官方强制流程）：

1. **先播一遍最新版本再下判断。** 官方 FAQ 也把“播放最新版本、打开音量”列为排查无声的第一步。
2. **一次只说一个改动。** 例如 `只把开门声向后移一秒，雨声和旁白的时间保持不变。`
3. **改完立刻播最新版，只核对这一点。** 开门声和画面是否还对得上？旁白有没有被环境声盖住？整体音量是不是反而变小？是不是整段没声音了？
4. **确认这一处对了再提下一个改动。** 一口气改五个地方，出问题时分不清是哪句描述造成的。

要检查的四件事：**同步**（事件音对准画面时刻）、**遮挡**（环境声压不压旁白）、**音量**（整段是否过响或过轻）、**是否静音**（最新版本到底有没有声音）。

## 为什么有画面却没声音

先按官方 FAQ 的顺序查：

1. **先让它加一个具体的声音。** 不是给画面加字幕或写说明，而是明确说“加什么声音、在什么时候”。
2. **播放最新版本，并打开音量。** 旧版本或静音的播放设备都会让人误判。
3. **ChatGPT 里核对入口条件。** 是否在用 Work、是否启用了较高推理、是不是在 Instant（Instant 不可用）。
4. **托管工作区问管理员。** 官方写明，如果用的是 managed workspace，要向管理员确认是否有访问权限。

还有两种不是“故障”的情况：

- **你想编辑或降噪一段旧录音。** 官方明确不支持音频输入，这不是设置问题。
- **你所在的入口本身没有这个能力。** 官方没有逐客户端列出 Codex 桌面端、CLI 或 IDE 扩展的 Sound 入口；看不到时先确认入口，不要先怀疑命令写错。

## 生成音频与 MIDI、克隆、旧录音处理的区别

| 你想做的事 | Sound 能不能做 | 官方依据 |
| --- | --- | --- |
| 为视频、动画、游戏生成音效、环境声、旁白或器乐配乐 | 能 | 帮助页：generate and layer realistic sound effects, ambience, instrumental music, and speech |
| 写一首有歌词、有人声演唱的歌 | 不能 | “Standalone songs, lyrics, and singing aren't supported” |
| 生成某个具体艺人风格的配乐 | 不能 | “You also can’t generate music in the style of a specific artist” |
| 导出可编辑的 MIDI、分轨或乐谱 | 官方没有承诺 | 帮助页与 System Card 都只描述生成并叠加音频，没有提到这类导出 |
| 克隆某个人的声音 | 不能 | 可以用合成语音做对白和旁白，但 “voice cloning isn’t supported” |
| 给旧录音降噪、改声或拿它当参考音频 | 不能 | “Sound generation creates new audio from text prompts and doesn’t support audio inputs” |

还要单独说清社区里常见的一句概括——“Codex 不能做音乐了”。按官方原文，受限制的是 **Sound 这项生成能力**：它只接受文字提示生成新音频，不支持独立歌曲、歌词、演唱、指定艺人风格和声音克隆，也没有承诺 MIDI／乐谱导出。上游 issue [#70477](https://github.com/openai/codex/issues/70477) 只是用户提交的功能请求，不是官方承诺，也不代表官方对其他用途的表态。看到“全面封禁”一类说法时，回到帮助页和 System Card 看它限制的到底是哪一层。

另外两条 System Card 里的说明，不算限制，但对使用有帮助：

- **水印**：每个片段会嵌入 Google DeepMind 的 SynthID 不可感知水印，用于识别音频由这个模型生成。System Card 提醒，很短的片段或与其他声音混在一起时水印更难检测。
- **安全筛查**：请求生成前会筛查输入，交付前会筛查输出，以拦截违规的说话内容、表达方式和音效。

## 需要账号实测的验收清单

本文没有生成、播放或验证任何音频，也没有截图。有权限的维护者可以拿一段**自负版权、无敏感信息的无声短片**按下面步骤实测：

1. 记下片长、开门画面出现的时刻（例如第 4.0 秒）、旁白时间窗和你期望的环境声音量。
2. 在能使用 Sound 的入口发出第一次要求：全程低音量雨声 + 第 4 秒开门声 + 第 6–9 秒一句短旁白。
3. 播放最新版本：核对开门声与画面同步、旁白没被环境声盖住、整体音量是否合适、是不是真的有声音。
4. 只发一句调整要求：“把开门声向后移一秒，其余不动。”复播最新版本，确认开门声确实后移一秒，其余层没有跟着变。
5. ChatGPT 用户另外核对：当前用的是 Work、启用了较高推理，不是 Instant。
6. 托管工作区先向管理员确认是否允许访问。
7. 记录账号计划、入口（ChatGPT 网页／桌面端，或 Codex 的哪个客户端）、日期、两次要求的原文和播放位置。

**待补的真实截图（目前没有）**：只建议补“两次要求”和“播放位置”的脱敏截图；它们能证明你发出了什么要求、在什么位置播放，**不能证明声音质量或同步正确**。声音是否合格仍要靠人工试听并写进记录。不要用生成图冒充产品界面或实操结果。

## 接下来读什么

- [Codex 语音：ChatGPT Voice 指挥任务与语音听写](./23-Codex语音-ChatGPT-Voice指挥任务与语音听写.md)：语音输入、听写与 Sound 生成音频是三件不同的事。
- [Codex 用 GPT-6.3 Astra](../10-配置模型与权限安全/36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)：模型侧理解音频、视频，和这里用文字生成新音频不是同一种能力。
- [Codex 使用 Remotion 和 HyperFrames 制作视频](../13-社区生态与项目评测/08-Codex使用Remotion和HyperFrames制作视频.md)：先有视频画面，再考虑把声音层加进项目。

## 参考资料

- OpenAI 帮助中心：[Generating sound in ChatGPT and Codex](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex)
- OpenAI 帮助中心：[ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)（2026-12-23 条目）
- OpenAI Deployment Safety Hub：[Sound System Card](https://deploymentsafety.openai.com/sound)（页面标注 2026-12-23）
- GitHub issue：[Models generate MIDI, music notation, or compose music at all without using the "sound" plugin](https://github.com/openai/codex/issues/70477)（2026-12-24，用户提交的功能请求，非官方承诺）

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
