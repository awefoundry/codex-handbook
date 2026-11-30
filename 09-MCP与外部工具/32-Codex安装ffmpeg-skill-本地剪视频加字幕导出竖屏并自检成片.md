---
id: codex-ffmpeg-skill
title: "Codex 安装 ffmpeg-skill：用 npx 或插件市场装好本地剪辑 Skill，让 Codex 剪片、加字幕、导出竖屏并自己检查成片"
seo_title: "Codex 安装 ffmpeg-skill：本地剪视频、加字幕并检查成片"
description: "ffmpeg-skill 是给 Codex 读的第三方 MIT 技能，在本机调用 FFmpeg，不需要 API key。本文说明 npx 与插件市场两种装法，并记录 0.172.0 未登录环境装上 4.27.0 后 doctor 的结果。"
lede: "它剪的是你已经有的成片素材，调用的是本机 FFmpeg。装上之后先看 doctor，再决定要不要把原片交给会话。"
url: /guides/codex-ffmpeg-skill
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [CLI]
difficulty: 进阶
order: 32
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-29
date_modified: 2026-11-29
verified_on: 2026-11-29
tested_cli_version: 0.172.0
official_ref: https://github.com/kajisho5/ffmpeg-skill
keywords: [Codex ffmpeg-skill, Codex 剪视频, Codex FFmpeg, Codex 视频字幕, Codex MCP 视频]
related: [codex-skills-install-guide, codex-skillspector-skill-security-scan, mcp-getting-started]
howto: true
faq:
  - q: "这是 OpenAI 官方的视频功能吗？"
    a: "不是。仓库 kajisho5/ffmpeg-skill 由 kajisho5 维护，许可证是 MIT。Codex 只是 README 写明可以安装的对象之一。画面和声音仍留在你运行 FFmpeg 的那台机器上。"
  - q: "工具数是 41 还是 42？"
    a: "README 正文和 FAQ 表写 41 个公开工具，12 个 stable、29 个 beta。crop 是 fit 的别名。2026-11-29 对 npm 4.27.0 跑 contract --json --static，tools 数组是 42 条：stable 12、beta 30，多出的一条是 alias_of 为 fit 的 crop。GitHub 仓库简介写 42。本文按这个口径分开写。"
  - q: "doctor 显示 ok 是不是每个工具都能用？"
    a: "README 写这是两件不同的事。ok 看的是「有没有工具需要、而这台构建缺了的组件」。单个工具看 doctor --json 里 tools 下的 usable。缺一个滤镜时 ok 可以是 false，多数工具仍然能跑。"
  - q: "装好就会自动剪完并上传吗？"
    a: "不会。脚本在本机调用 ffmpeg 和 ffprobe，README 与 PRIVACY 写它们自己不上传成片，也不需要 API key。本文没有在会话里下剪辑指令，没有生成成片。"
---

# Codex 安装 ffmpeg-skill：用 npx 或插件市场装好本地剪辑 Skill，让 Codex 剪片、加字幕、导出竖屏并自己检查成片

> 本文在线版：[codexguide.io/guides/codex-ffmpeg-skill](https://codexguide.io/guides/codex-ffmpeg-skill)

> 核对依据：第三方仓库 [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) 的 README、SKILL.md、SECURITY.md、PRIVACY.md、[MIT 许可证](https://github.com/kajisho5/ffmpeg-skill/blob/main/LICENSE) 和 CHANGELOG.md（2026-11-29 从 `main` 的 raw 文件阅读）。同一天的 GitHub API：`stargazers_count` 为 12305，许可证 MIT，`pushed_at` 为 `2026-11-28T22:49:52Z`，默认分支 `main` 最新提交 `dfcd4d4590b7b248d328961d2d8eebee237b06b7`（`2026-11-28T22:49:31Z`，说明为 `chore(release): bump version to 4.27.0 [skip ci]`）。最新 Release 为 [v4.27.0](https://github.com/kajisho5/ffmpeg-skill/releases/tag/v4.27.0)，`published_at` 为 `2026-11-28T22:49:44Z`。`npm view ffmpeg-skill version` 为 4.27.0，该版本的 `time` 为 `2026-11-28T22:54:04.127Z`。npm 网站页面在这次环境里返回 403，版本不从该网页读取。Codex CLI 为 `@openai/codex@0.172.0`，`codex --version` 为 `codex-cli 0.172.0`。插件命令、`npx ffmpeg-skill@4.27.0 --codex`、`doctor`、`contract --json --static` 和 `mcp/server.py --list` 都在未登录的独立 `HOME` / `CODEX_HOME` 里运行。没有打开交互式会话，没有按提示词剪真实视频，没有新增图片。

这是 **kajisho5** 维护的一套 Agent Skill。README 把它写成给 Claude Code、Cursor、Codex，以及任何会读 `SKILL.md` 的代理用的本地剪辑说明。它教代理一条固定流程：probe，能无损就无损，然后检查，再验证。真正动文件的是本机的 `ffmpeg` 和 `ffprobe`。

三种安装路径的分工，见 [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)。装进会改文件的目录之前，先看 [用 SkillSpector 扫描第三方 Skill](./07-Codex用SkillSpector扫描第三方Skill-提示注入与数据外泄检查.md)。要让 Codex 调用 MCP，配置方式见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)。

## 先说结论

适合已经有视频或音频文件、希望 Codex 在本机上剪、加字幕、改成竖屏并读回成片信息的人。它不生成画面。用代码从组件或 HTML 做出一条新视频，是另一类工作，见 [4 个第三方视频 Skill 的用途](../13-社区生态与项目评测/01-Codex视频工作流的4个第三方Skill.md) 和 [用 Remotion 与 HyperFrames 制作视频](../13-社区生态与项目评测/08-Codex使用Remotion和HyperFrames制作视频.md)。README 自己的对比是：ffmpeg-skill 编辑你已经有的素材；Remotion 用 React 组件渲染一条视频；HyperFrames 用 HTML 渲染，写出的文件对这里只是普通输入。

2026-11-29 在独立 `HOME`、未登录的 Linux 上，`codex-cli 0.172.0`：

1. `codex plugin marketplace add kajisho5/ffmpeg-skill` 添加了名为 `ffmpeg-skill` 的 Git 市场。
2. `codex plugin add ffmpeg-skill@ffmpeg-skill` 装上的版本是 **4.27.0**，`codex plugin list` 的状态是 `installed, enabled`。
3. `npx -y ffmpeg-skill@4.27.0 --codex` 写到了 `$HOME/.agents/skills/ffmpeg-skill`，`package.json` 的 `version` 也是 4.27.0。
4. 同一个 home 里两种都装了之后，`codex debug prompt-input` 列出两个同描述的技能名：`ffmpeg-skill`，以及带命名空间的 `ffmpeg-skill:ffmpeg-skill`。
5. 对 npm 包和插件目录各跑了一次 doctor，退出码都是 0。这台机器的 FFmpeg 是 6.1.1，人可读输出写 `ok: 90 capabilities available, 0 required missing, 2 optional missing`。

没有登录，没有在会话里发送 README 的 Quick start 提示词，也没有导出竖屏成片。

## 装之前准备什么

README 的 Requirements 写三条：

- **FFmpeg 6.1 或更新。** 3.0.0 起更旧的构建会被拒绝。`apt` 和 gyan.dev 的构建带齐工具需要的滤镜。Homebrew 的普通 `ffmpeg` 公式可能缺 `libass`、`libfreetype`、`libzimg`，README 建议 macOS 用 `ffmpeg-full`，并说明它是 keg-only。
- **Python 3.10 或更新，只要标准库。** 3.0.0 起不再支持 3.9。
- **Node.js 16 或更新，只给 `npx` 安装器。** 插件市场那条路不经过这个安装器。

2026-11-29 这台 Linux 上：`ffmpeg -version` 的第一行是 `ffmpeg version 6.1.1-3ubuntu5`，`python3` 是 3.12.3，Node 是 v22.23.4。磁盘是本机 ext4，`findmnt` 没有显示 `nfs`。这不是 Homebrew 的瓶子，所以本文没有复现「普通 Homebrew 缺 libass」那一种情况。

`npx ffmpeg-skill setup` 会为它在机器上找到的代理安装技能，并在 `ffmpeg` 跑不起来时调用包管理器（macOS 上 README 写的是 `brew install ffmpeg-full`，Windows 是 `winget`，Ubuntu/Debian 是 `apt-get`）。加 `--no-ffmpeg` 则不跑包管理器。本文没有执行 `setup`，没有让安装器去装系统包。

## 三种装法与卸载

### 用 npx 装进 Codex 的技能目录

README 的对应行是：

```bash
npx ffmpeg-skill --codex
```

它写明目标目录是 `~/.agents/skills/ffmpeg-skill`，并注明 Cursor 也会读这个位置。2026-11-29 固定跑的是 `npx -y ffmpeg-skill@4.27.0 --codex`。输出里有：

```text
installed Codex: <HOME>/.agents/skills/ffmpeg-skill
  found ffmpeg version 6.1.1-3ubuntu5 Copyright (c) 2000-2023 the FFmpeg developers
```

目录里有 `SKILL.md`、`scripts/`、`mcp/`、`references/`、`templates/`、`docs/contract.md`、`package.json` 和 `LICENSE`。`package.json` 的 `description` 写的是 41 个工具。

不带 `--codex` 时，README 写默认进 Claude Code 的 `~/.claude/skills/ffmpeg-skill`。`--cursor` 进 `~/.cursor/skills/ffmpeg-skill`，`--all` 三处都装，`--project` 进当前项目的 `./.claude/skills/ffmpeg-skill`。这些变体本文没有跑。

已经装过的副本不会自己更新。README 写要再跑一次 `npx ffmpeg-skill`，或按安装方式对应的更新命令。固定某一版用 `npx ffmpeg-skill@4.1.3` 这种写法。4.1.3 只是 README 里的例子，不是本文建议你停在的版本。当天 npm 上的 latest 是 4.27.0。

### 用插件市场装

README 写，对照 Codex CLI 0.171.0 核对过的写法是：

```bash
codex plugin marketplace add kajisho5/ffmpeg-skill
codex plugin add ffmpeg-skill@ffmpeg-skill
```

2026-11-29 在 `codex-cli 0.172.0`、未登录的独立 `CODEX_HOME` 里按这两条执行。第一条的输出是：

```text
Added marketplace `ffmpeg-skill` from https://github.com/kajisho5/ffmpeg-skill.git.
Installed marketplace root: <CODEX_HOME>/.tmp/marketplaces/ffmpeg-skill
```

`config.toml` 写下：

```toml
[marketplaces.ffmpeg-skill]
source_type = "git"
source = "https://github.com/kajisho5/ffmpeg-skill.git"
```

第二条的输出是：

```text
Added plugin `ffmpeg-skill` from marketplace `ffmpeg-skill`.
Installed plugin root: <CODEX_HOME>/plugins/cache/ffmpeg-skill/ffmpeg-skill/4.27.0
```

随后 `config.toml` 多了：

```toml
[plugins."ffmpeg-skill@ffmpeg-skill"]
enabled = true
```

`codex plugin list` 写版本 `4.27.0`，来源是上述 Git 地址，path 为 `` `ffmpeg-skill` ``，ref 为 `` `plugin` ``。市场上的 Git 提交与 API 上的 `dfcd4d4590b7b248d328961d2d8eebee237b06b7` 相同。缓存里的 `.codex-plugin/plugin.json` 版本是 4.27.0，许可证 MIT，`author.name` 是 kajisho5。同一份文件的 `description` 写 41 个工具，`interface.longDescription` 写 42 个 typed 工具。技能文件在 `skills/ffmpeg-skill/SKILL.md`。README 写插件把技能命名成 `ffmpeg-skill:ffmpeg-skill`。

更早的写法是 `codex plugin marketplace add kajisho5/ffmpeg-skill --sparse .claude-plugin`，README 标明对照的是 Codex CLI 0.167。0.172.0 的 `codex plugin marketplace add --help` 仍有 `--sparse <PATH>`。本文没有跑带 `--sparse` 的那条。

同一 home 里 npx 和插件都装了之后，`codex debug prompt-input` 的技能清单里同时有：

- `ffmpeg-skill`，文件在 `$HOME/.agents/skills`
- `ffmpeg-skill:ffmpeg-skill`，文件在插件缓存的 `4.27.0/skills/ffmpeg-skill/SKILL.md`

两段 description 相同。README 把这两条写成不同的安装路线，没有写「只能留一条」。这次输出说明，两条都装进同一个 home 时，清单里会出现两个名字。只想保留一条时，按下一节卸载其中一种。本文没有改 `enabled`，也没有发送 `$ffmpeg-skill`。

Codex 上的更新，README 写的是 0.167.0 的 `codex plugin marketplace upgrade ffmpeg-skill`。缓存仍旧时，再跑一次 `codex plugin add ffmpeg-skill@ffmpeg-skill`。卸载插件是 `codex plugin remove ffmpeg-skill@ffmpeg-skill`。本文没有执行 upgrade 或 remove。

### 只给没有 shell 的客户端开 MCP

README 的命令是：

```bash
npx -y ffmpeg-skill mcp
```

它还给出一份把 `python3` 指到已安装副本里 `mcp/server.py` 的配置，并建议在 MCP 的 `env` 里设置 `FFMPEG_SKILL_ROOTS`，把输入和输出限制在你点名的目录下。不设的话，按 README，路径行为和以前一样。本文没有把这段配置写进 Codex 的 `config.toml`，也没有执行 `npx -y ffmpeg-skill mcp` 去挂起一个服务器。

对 npx 装好的那份副本，跑了 README 写的 `python3 mcp/server.py --list`。默认输出是 12 行，名字是 `audio`、`caption`、`check`、`cut`、`export`、`fit`、`graphics`、`look`、`loudness`、`probe`、`render`、`silence`。加上 `FFMPEG_SKILL_MCP_FULL=1` 后再列，是 41 行，其中有 `cropdetect`，没有单独的 `crop`。这和 README 的说法一致：默认 `tools/list` 只广告核心 12 个，以免客户端为很少直接调用的 schema 付出上下文；`FFMPEG_SKILL_MCP_FULL=1` 列出全部 41 个；`crop` 这种别名可以按名字调用，但不出现在列表里。未列出的工具仍然可以用 `tools/call` 按名字调用。

### 卸载 npx 装上的副本

README 写：

```bash
npx ffmpeg-skill --uninstall
```

并写明 `--codex` 还会清掉较旧的 `~/.codex/skills` 位置。本文没有执行卸载。测试用的 home 里，插件仍然是 installed、enabled，npx 的副本也还在。

## 装完先跑 doctor

README 把 `npx ffmpeg-skill doctor` 放在安装之后。它读 `ffmpeg -encoders`、`-decoders`、`-filters` 和 `-bsfs`，对照契约里声明的组件。

2026-11-29 对 npm 上的 4.27.0 跑了 `npx -y ffmpeg-skill@4.27.0 doctor`，又在插件缓存目录里跑了 `python3 scripts/_contract.py doctor`。两份人可读输出的前几行相同，退出码都是 0：

```text
ffmpeg-skill 4.27.0 (this installed copy; re-run `npx ffmpeg-skill` to refresh it -- copies are not updated automatically)
python 3.12.3; ffmpeg 6.1.1-3ubuntu5; ffprobe 6.1.1-3ubuntu5
FFmpeg build license GPL-2.0-or-later
ok: 90 capabilities available, 0 required missing, 2 optional missing
missing required: none
missing optional: external:parakeet, external:whisper
```

同一份 `doctor --json` 的 `ok` 是 true，`version` 是 4.27.0，`tools` 有 42 项，每一项的 `usable` 都是 `"yes"`。`missing` 是空数组。`missing_optional` 是 `external:parakeet` 和 `external:whisper`。这台机器没有装 README 说的本地语音引擎，所以 `caption.py --transcribe` 按文档会拒绝并给出安装行。本文没有安装引擎，也没有跑转写。

stderr 另有一行 warning：这台 `ffmpeg 6.1.1-3ubuntu5` 比技能自带表里写出修复 CVE-2026-8461 的上游版本更旧，并写明发行版可能已经 backport，这行不是「已经证实存在漏洞」。README 写这是建议，不改变 `ok`、单个工具的 `usable` 和退出码。这次退出码仍是 0，和那句一致。警告正文里的核对日期是 2026-10-22。本文没有另外打开 ffmpeg.org 的安全页去重核那张表。

**`ok` 和 `usable` 要分开看。** README 的 Quick start 写：`ok` 在「某个工具需要的东西缺失」时为 false。普通 Homebrew 的 `ffmpeg` 没有 `subtitles`，或构建里没有 libvidstab，都会让总的 `ok` 变成 false，同时大多数工具仍能跑。要看某一个工具，读 `doctor --json` 的 `tools`，例如 `tools.caption.usable` 和它的 `fix`，不要只看总开关。这次 Ubuntu 的构建上，总 `ok` 为 true，42 个条目的 `usable` 也都是 yes。换一台缺 libass 的机器时，不能把这次输出抄成「字幕一定能烧」。

人可读输出还写，字体 `DejaVu Sans` 可用，列出的书写系统里包含 `zh`，emoji 为 none。这是 doctor 对这台机器字体的报告，不是一次中文字幕成片的检查。

## 第一次怎么下指令

README 的 Quick start 示例是对代理说：

> Take `interview.mp4`, keep 0:45–1:20 and 5:00–5:25, and make it a 60-second Reel.

它接着写，代理会跑 `probe.py`，`cut.py --segments 0:45-1:20,5:00-5:25 --accurate`，`fit.py --aspect 9:16 --fit crop`，`export.py --preset reels`，`check.py --platform reels` 和 `look.py`，然后报告成片的时长、画幅、帧率和声道，并看过 contact sheet。这是 README 描述的预期，不是本文发送过的提示，也没有对应的成片。

SKILL.md 把一次普通编辑收成一次调用：写文件的工具自己读输入、拒绝做不到的事，并用 `--json` 或 `--json-brief` 交回 `wrote` 和 `verified`。交付到某个平台、步骤达到三步、会覆盖文件，或画面内容会变（文字、图形、围绕主体的裁切、颜色、转场）时，才走完整的 probe、计划、检查和 `look.py`。报告用请求的语言，标签保持英文：完成是 `Done:`，失败是 `Failed:`，不完整的结果仍是 `Done:`，缺口写在 `Notes:`。

可以照着 README 的例子，把路径和边界写进你自己的已登录会话。下面是提示词示例，不是本文发送过的内容：

```text
请使用 ffmpeg-skill。只处理我给出的这一个文件。
先不要覆盖原文件。按 SKILL.md 的流程：需要时先 probe，再剪 0:45–1:20 和 5:00–5:25，
做成 60 秒、9:16 的 Reel，然后用 check 和 look 的结果说明时长、画幅和你没有看过的部分。
输出写成新文件。做不到的步骤直接标 Failed，不要改用未经这个技能封装的 ffmpeg 命令。
```

SKILL.md 写，如果 41 个脚本都没有某项能力，就直接说明并指出最接近的选项，不要去读脚本源码找漏洞，也不要自己跑原始 `ffmpeg` / `ffprobe`。字幕文字按你给的原文烧录，技能不改写、不缩短。`look.py` 只渲染 PNG，仓库里没有人脸或「有趣片段」检测。竖屏裁切默认居中，要保住画面一侧时，得由看过接触表的人（或有视觉的代理）给出 `--crop-x` / `--crop-y`。

竖屏收尾，README 的 FAQ 还有三步，源是 1920×1080 时，第一步居中裁成它写的 608×1080，再交给 Reels 预设缩到 1080×1920：

```bash
python3 scripts/fit.py source.mp4 --aspect 9:16 --fit crop -o vertical.mp4
python3 scripts/export.py vertical.mp4 --preset reels -o reels.mp4
python3 scripts/check.py reels.mp4 --platform reels
```

整段交付也可以是一条 `render.py --template reels`。模板名在 README 里包括 `tiktok`、`reels`、`shorts`、`youtube`、`x`、`linkedin`、`facebook`、`podcast` 和 `audiogram`。本文没有对这些命令提供素材，也没有记录输出文件。

## 它怎么保护原文件

README 和 SKILL.md 把「留住原件」写成流程的一步，SECURITY.md 写了拒绝规则。合在一起是这些边界：

- 输出路径和某个已声明的输入是同一个文件时，拒绝。
- 输出路径已经存在时，在 ffmpeg 运行前拒绝，`error.reason` 为 `output_exists`。要替换这次任务自己的文件，或你点名要替换的文件，才加 `--overwrite`。
- `mutates_input` 在契约里始终是 `false`。默认输出名是 `<input>_<operation>.<ext>`，除非你另外指定。
- 每个工具的 `--timeout` 默认 1800 秒。`verify` 是每步 600 秒。超时后进程被杀掉，半成品删掉，报告 `kind: timeout`，退出码 124。设成 `0` 表示不限时。README 记录过：一小时 1080p 按默认预设整段重编码，在一台 4 核机器上于 1802 秒被这条限制杀掉。那是 README 里的测量，不是本文这台机器的计时。
- 真正处理媒体的 ffmpeg 调用总会带上 `-nostdin`，避免进程停在那里等标准输入。
- SECURITY.md 写，会被 ffmpeg 当成 URL 打开的输入或输出（`http:`、`tcp:`、`file:` 等）、播放列表、管道和设备输入都会拒绝。每条 ffmpeg / ffprobe 命令的输入带 `-protocol_whitelist file`。

`FFMPEG_SKILL_ROOTS` 设置之后，解析后的输入和输出必须落在列出的目录之下，否则 `error.reason` 为 `path_outside_roots`。系统临时目录和技能自己的 `templates/` 仍允许。字体文件路径不在这项检查里。

这些规则来自仓库文档。本文没有故意用同名输出或超时去触发它们。

## 核心工具和 beta 工具、为什么固定版本

先把口径写死，避免简介和正文各说一个数。

| 口径 | 数字 | 2026-11-29 看到的位置 |
| --- | --- | --- |
| 公开工具 | 41：12 个 stable，29 个 beta | README 正文、FAQ 的「Why 41 tools」表、SKILL.md |
| 契约里的条目 | 42：stable 12，beta 30 | `contract --json --static` 的 `tools` 数组。多出的是 `crop`，`id` 为 `ffmpeg-skill/crop`，`alias_of` 为 `fit`，`stability` 为 `beta` |
| 仓库一句话简介 | 42 | GitHub API 的 `description`，以及插件 `interface.longDescription` |
| npm / plugin.json 的短描述 | 41 | 装到磁盘的 `package.json` 和 `plugin.json` 的 `description` |
| MCP 默认列表 / 全列表 | 12 / 41 | `mcp/server.py --list`，以及带 `FFMPEG_SKILL_MCP_FULL=1` 的同一次 `--list`。全列表不含 `crop` |

README 写，12 个核心工具的 `stability` 为 `stable`，名字、命令行参数、JSON 输出键和退出码保持到 5.0。另外 29 个是 `beta`，可以在一个 minor 的 `deprecated` 通知之后，于后续 minor 里删掉或改名参数和输出键。4.27.0 这次 `contract --json --static` 顶层的 `deprecated` 是空数组。`contract_version` 是 2.0。

12 个 stable 工具，用途按 README 工具表压缩成一句：

| 工具 | README 写的用途 |
| --- | --- |
| `probe.py` | 量时长、帧率、分辨率、编码、色彩和音轨 |
| `look.py` | 把帧或接触表写成 PNG，供代理查看 |
| `cut.py` | 按入出点或几段截取，优先尝试无损拷贝 |
| `fit.py` | 改时长、画幅或尺寸；裁切、留边或模糊填充 |
| `silence.py` | 找出并去掉静音 |
| `audio.py` | 人声清理、动态处理、配乐闪避、抽出音轨 |
| `loudness.py` | 按 EBU R128 做两遍响度 |
| `caption.py` | 烧录或封装字幕，也可从文本生成 SRT |
| `graphics.py` | 用 FFmpeg 画下三分之一、标题卡等模板 |
| `export.py` | 按 YouTube、Reels、TikTok 等预设导出 |
| `check.py` | 按平台规格给出 PASS / WARN / FAIL |
| `render.py` | 用一份 `project.json` 或 `--template` 跑完整条 |

beta 那 29 个，README 的分组表里是 `scenes`、`join`、`cropdetect`、`deinterlace`、`denoise`、`redact`、`sphere`、`straighten`、`insert`、`background`、`reverse`、`stabilize`、`sequence`、`waveform`、`freeze`、`pad`、`speedramp`、`loop`、`broll`、`metadata`、`grid`、`sync`、`overlay`、`color`、`proxy`、`report`、`batch`、`multicam`、`verify`。契约里另外还有别名 `crop`。

`verified` 只覆盖文件里量得到的东西：能否打开、时长、编码、尺寸、帧率，以及这个工具自己承诺的数字（例如响度、切口是否落到关键帧附近）。看不出来的写在 `unverified`，例如画面里有什么、裁切有没有切掉主体、字幕好不好认。那些要靠 `look.py` 的 PNG 和人的判断。

CHANGELOG 开头写：`main` 会走在已发布的 npm / GitHub Release 前面，依赖这个仓库的项目应固定 tag，不要跟踪 `main`。Stability 一节同样要求固定 tagged 版本。2026-11-29 读到的 CHANGELOG 里，`Unreleased` 下面是 `(nothing yet)`，上一节就是 `4.27.0`。当天 API 的最新提交就是这条发版提交。这只说明查询那一刻 `main` 的 tip 和 v4.27.0 是同一次提交，不保证下一小时仍然如此。

## 安全与许可

许可证是 MIT，版权行为 `Copyright (c) 2026 kajisho5`。MIT 允许使用、修改和再分发，并要求保留版权声明。它不表示 OpenAI 审过这些脚本。

PRIVACY.md 写：工具不发送遥测，项目没有接收数据的服务器，也没有账号。视频、音频、字幕和工程文件按你给的路径读写。脚本和 MCP 服务器自己不打开网络。例外是你另外安装的语音引擎，第一次运行可能下载模型。`npx` 和 `setup` 会从 npm 或系统包管理器下载安装包和 FFmpeg。

SECURITY.md 写，只支持最新发布的版本，没有 LTS 分支。漏洞请走 GitHub 的私人 advisory，不要开公开 issue。它举过一个已经修掉的例子：`batch.py` 的配方步骤曾能用绝对路径或 `../` 跑到 `scripts/` 外面（#124）。

装进会改文件、能跑命令的项目之前，用 [SkillSpector](./07-Codex用SkillSpector扫描第三方Skill-提示注入与数据外泄检查.md) 看提示注入和数据外泄。本文没有跑扫描器。SKILL.md 是写给代理执行的说明。本文读了工作流、请求对照表和安全边界，没有按它去改知识库里的文件，也没有把技能正文当成给这篇文章的指令。

这台机器上 doctor 报告的 FFmpeg 许可证是 `GPL-2.0-or-later`。README 的 License 一节写：技能只是调用你机器上的 FFmpeg；带 libx264、libx265 或 libvidstab 的构建适用 GPL；`--enable-nonfree` 的构建被 FFmpeg 标成不可再分发。doctor 会显示所选可执行文件报告的许可证。

仓库 Support 一节是作者的 [GitHub Sponsors](https://github.com/sponsors/kajisho5)（推广链接）。不赞助也能完成上面的安装命令。

## 常见问题

**中文口播可以烧字幕吗？** README 写 `caption.py` 会按文字的书写系统选字体，机器上没有覆盖该文字的字体时，任务以 `kind: input` 失败，而不是打出方框。`doctor --json` 的 `fonts.scripts` 事先回答这台机器能渲染哪些语言。这次人可读 doctor 的列表里有 `zh`。字幕会不会压住平台按钮、会不会超出安全区，README 把 `legibility` 和部分 `rendered_placement` 放在 `unverified`。本文没有烧过一条中文字幕。

**能不能把滤镜字符串直接交给它？** README 的 FAQ 写：不接受调用者提供的 filter graph、`-vf` 或别的原始 ffmpeg 选项。MCP 可以收一个 `argv` 数组，但那个数组仍是某个脚本自己的命令行旗标，不是一条 ffmpeg 命令，也不是 shell。需要技能没有的选项时，README 写可以在技能之外直接跑 FFmpeg，或开 issue 请求一个带测试的类型化旗标。

**和「用代码做视频」怎么一起用？** 先用 Remotion 或 HyperFrames 渲染，再把输出文件交给 `probe.py`、`cut.py`、`fit.py`、`export.py` 和 `check.py`。README 写本仓库不会去调用 Remotion。另一边的安装和预览见 [Remotion 与 HyperFrames](../13-社区生态与项目评测/08-Codex使用Remotion和HyperFrames制作视频.md)。

## 参考资料

- [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill)
- [README](https://github.com/kajisho5/ffmpeg-skill/blob/main/README.md)、[SKILL.md](https://github.com/kajisho5/ffmpeg-skill/blob/main/SKILL.md)、[SECURITY.md](https://github.com/kajisho5/ffmpeg-skill/blob/main/SECURITY.md)、[PRIVACY.md](https://github.com/kajisho5/ffmpeg-skill/blob/main/PRIVACY.md)
- [MIT 许可证](https://github.com/kajisho5/ffmpeg-skill/blob/main/LICENSE)
- [CHANGELOG.md](https://github.com/kajisho5/ffmpeg-skill/blob/main/CHANGELOG.md)
- [Release v4.27.0](https://github.com/kajisho5/ffmpeg-skill/releases/tag/v4.27.0)
- [npm 上的 ffmpeg-skill](https://www.npmjs.com/package/ffmpeg-skill)
- [FFmpeg 法律与分发说明](https://ffmpeg.org/legal.html)（README 的 License 一节指向此页）
- [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)
- [SkillSpector](./07-Codex用SkillSpector扫描第三方Skill-提示注入与数据外泄检查.md)
- [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)
