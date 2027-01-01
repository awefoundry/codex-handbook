---
id: codex-batch-image-conversion-skill
title: "用 Codex 和 img-convert Skill 批量转 WebP：先用 dry-run 核对文件清单，再逐张检查尺寸和体积"
seo_title: 用 Codex 批量压缩图片转 WebP：img-convert Skill 实测
description: 用第三方 img-convert 把自有样例批量转为 WebP。2027 年隔离实测保留三张合成的原图，先 dry-run 确认输出尚未写入，再核对每张的 JSON、尺寸、透明度、哈希与负压缩率；旧截图只作历史记录。
lede: 批量成功不等于每张都更小。新样例里两张明显缩小，一张已经压过的极小 WebP 却从 96 字节涨到 812 字节；逐一读 JSON，再决定保留哪份文件。
url: /guides/codex-batch-image-conversion-skill
redirect_from: [/cases/img-convert-pi-liang-ya-suo-tu-pian]
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 实战
source_tag: 开源项目
entry_tags: [App, CLI, Skills]
difficulty: 入门
order: 3
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-08-17
date_modified: 2027-01-01
verified_on: 2027-01-01
official_ref: https://github.com/dutchbase/img-converter
keywords: [Codex 图片压缩, Codex WebP, img-convert Skill, Codex 批量转换图片, Codex Skill 实战]
related: [create-codex-skill, mcp-getting-started]
faq:
  - q: Skill 装好了，为什么 Codex 说找不到 img-convert 命令？
    a: Skill 只告诉 Codex 怎么用工具，不会安装工具本身。还要执行 npm install -g @dutchbase/img-convert，然后用 img-convert --help 确认命令可用。
  - q: 为什么有的图转成 WebP 反而变大了？
    a: 会。2027-01-01 的合成小样例中，96×64 的纯色 WebP 从 96 字节变成 812 字节，JSON 的 reduction 为 -745.8。负值表示变大；应比较实际字节并保留较轻的文件。旧记录中的 19.7% 只属于 2026-08-17 的历史样本。
  - q: 会不会把小图放大到 1200px？
    a: 不会。img-convert 默认保持宽高比，也不放大小图。实测里 560×560 的 PNG 和 550×368 的 WebP 都保持原尺寸。
  - q: Windows 下 glob 一张图都匹配不到怎么办？
    a: 把路径里的反斜杠换成正斜杠，并用引号包住整个 glob，例如 "D:/images/original/**/*.{jpg,jpeg,png,webp}"。反斜杠可能被当成转义符。
---

# 用 Codex 和 img-convert Skill 批量转 WebP：先用 dry-run 核对文件清单，再逐张检查尺寸和体积

> 本文在线版：[codexguide.io/guides/codex-batch-image-conversion-skill](https://codexguide.io/guides/codex-batch-image-conversion-skill)

> 核对依据：2027-01-01 从公开 npm 元数据确认软件包 `@dutchbase/img-convert` 为 1.0.4、许可证 MIT、`engines.node` 为 `>=18.0.0`；仓库 `package.json` 与 LICENSE 同口径。隔离环境为 Node.js 24.21.0，临时前缀安装 1.0.4，没有全局安装或改用户配置。下文 2026-08-17 的截图与 39%／+19.7% 是保留的历史证据，不是本次结果；新测试只用当场生成的三张样例。

文章配图经常要做同几件事：限制宽度，转成 WebP，控制文件大小，最后确认原图没被覆盖。这套流程已经有开源工具和 Skill，不必从零写。

本文用 [dutchbase/img-converter](https://github.com/dutchbase/img-converter) 里的 `img-convert` Skill，把一个目录里的图片限制在 1200px 宽，转成质量 85 的 WebP，写到单独的输出目录。

## 先看结论

| 项目 | 结果 |
| --- | --- |
| 图片数量 | 3 张全部返回成功，失败 0 |
| 总大小 | 11,652,790 → 2,879,444 字节，约减少 75.3% |
| 单张变化 | 大幅 PNG 减少 75.1%，带透明 PNG 减少 95.9%，极小 WebP 的 reduction 为 **−745.8** |
| 尺寸 | 2400×1600、640×480、96×64 均未改变；本次没有传 `--width` |
| 透明度 | 带 alpha 的 PNG 转成 WebP 后仍报告 `hasAlpha=true` |
| 原图 | 转换前后逐文件 SHA-256 相同，输出写在独立目录 |

要点：先 dry-run，输出目录和原图分开，处理完逐张看压缩比例。

## 本次隔离实测：先计划，再逐张验收

输入由隔离脚本刚刚合成：一张 2400×1600 的高熵 PNG、一张 640×480 且两侧透明度不同的 PNG，以及一张 96×64 的纯色 WebP。它们是工具行为样例，不是真实客户图片，也不代表普通照片的压缩收益。

先对临时输入目录运行 `<绝对路径>/*`、`-f webp -q 85 -o <独立out> --dry-run --json`。退出码为 0，JSON 列出三张输入；随后检查输出目录，文件数为 **0**。确认后才能去掉 `--dry-run` 执行。实际转换退出码也为 0，结果有三项且没有失败项。

| 样例 | 输入 → 输出 | JSON reduction | 尺寸 | 完整性核对 |
| --- | --- | --- | --- | --- |
| 高熵 PNG | 11,542,076 → 2,874,136 字节 | 75.1 | 2400×1600 → 2400×1600 | 无透明通道；原 SHA-256 不变 |
| 透明 PNG | 110,618 → 4,496 字节 | 95.9 | 640×480 → 640×480 | 转换前后 `hasAlpha=true`；原 SHA-256 不变 |
| 极小 WebP | 96 → 812 字节 | **−745.8** | 96×64 → 96×64 | 增长 716 字节；原 SHA-256 不变 |

原图逐文件哈希在转换前后用 `diff` 比较，退出码 0。输出另取 SHA-256，可确认它确实是新文件。比如高熵 PNG 原图为 `85abde53…ca8237`，输出为 `9a661e82…eaaf7d`；透明 PNG 输出仍带 alpha。这里的哈希用于同一隔离目录的完整性检查，不用于识别图片内容或证明压缩画质无损失。

本次没有执行实际 Codex 模型调用，也没有重装 Skill 或打开桌面端。它验证的是公开 npm 包的 CLI、Skill 文档描述的 JSON／dry-run 契约与三张样例；安装成功、退出码 0 和 negative reduction 都不能代替人工看图或像素级画质验收。

## 这个 Skill 能做什么、来源和许可证

`img-convert` 基于 Sharp，仓库用 MIT 许可证。项目提供命令行工具、Node.js API、MCP 服务和一份 `SKILL.md`。本文只用最简单的组合：Codex 按 Skill 里的规则判断，再调用命令行工具处理本地图片。

按仓库 README 与 SKILL.md（2027-01-01 查看），它能读取 JPEG、PNG、WebP、AVIF、GIF、TIFF、HEIC 和 SVG，能输出 JPEG、PNG、WebP、AVIF、GIF 和 TIFF；还能调整尺寸、压缩质量、旋转、裁边和读取图片信息。批量任务可以传 glob 路径，也可以用 JSON 清单。

![GitHub 上的 dutchbase img-converter 公开仓库](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/01-img-converter公开仓库.png)

> 图片来源：[dutchbase/img-converter](https://github.com/dutchbase/img-converter)。

安装前，先让 `skills` 命令读一遍仓库，确认里面确实有 `img-convert`：

```powershell
npx -y skills add https://github.com/dutchbase/img-converter --list
```

输出里应该有一个叫 `img-convert` 的 Skill。不要只看第三方介绍页就装，仓库里的 [SKILL.md](https://github.com/dutchbase/img-converter/blob/main/SKILL.md) 才是 Codex 实际会读到的内容。

![skills 安装器识别出 img-convert](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/02-skills识别img-convert.png)

> 图片来源：CodexGuide 2026-08-17 历史实测，不是本次结果。

![仓库中的 img-convert SKILL 内容](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/03-img-convert-SKILL内容.png)

> 图片来源：[dutchbase/img-converter SKILL.md](https://github.com/dutchbase/img-converter/blob/main/SKILL.md)。

## 安装 Skill 和命令行工具

先把 Skill 装到 Codex 的全局技能目录：

```powershell
npx -y skills add https://github.com/dutchbase/img-converter `
  --skill img-convert `
  --agent codex `
  --global `
  --yes
```

Skill 只告诉 Codex 怎么用工具，不会自动安装 `img-convert` 命令。还要装仓库发布的 npm 包：

```powershell
npm install -g @dutchbase/img-convert
```

隔离安装 1.0.4 时 npm 提示依赖 `glob@10.5.0` 已弃用；这不代表本次样例转换失败，也不是安全审计通过。用在生产目录或自动化流水线前，应另行检查依赖与更新，并在可恢复的副本上试。

当前 npm 1.0.4 的 `engines.node` 写 `>=18.0.0`；同一版本 SKILL.md 的全局安装注释却写 Node.js `>=20.9`。这是项目文档内的口径差异，本次用 Node.js 24.21.0 没有遇到安装问题。不要只凭 `engines` 断言每个旧 Node 都能运行全部依赖；在生产环境固定并验证自己的 Node 版本。装完检查帮助：

```powershell
node --version
img-convert --help
img-convert info --help
img-convert batch --help
```

![img-convert Skill 定向安装到 Codex](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/04-img-convert安装到Codex.png)

> 图片来源：CodexGuide 2026-08-17 历史实测，不是本次结果。

![CLI 安装结果和关键参数检查](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/05-CLI与参数检查.png)

> 图片来源：CodexGuide 2026-08-17 历史实测，不是本次结果。

## 写清处理规则

当年的参数：

| 项目 | 设置 |
| --- | --- |
| 输入 | 指定目录中的 JPG、JPEG、PNG 和 WebP |
| 输出目录 | 新建的 `output` 目录 |
| 最大宽度 | 1200px |
| 输出格式 | WebP |
| 图片质量 | 85 |
| 原文件 | 保留，不覆盖、不删除 |

`img-convert` 默认保持宽高比，也不放大小图。宽度超过 1200px 的图会等比缩小，不到 1200px 的保持原尺寸。

输出目录一定要和原图目录分开。这样即使参数写错，原文件也还在。

## 先用 dry-run 预演

当年示例假设原图在 `D:\images\original`，先加 `--dry-run` 看看会处理哪些文件：

```powershell
img-convert "D:/images/original/**/*.{jpg,jpeg,png,webp}" `
  --format webp `
  --width 1200 `
  --quality 85 `
  --output "D:\images\output" `
  --dry-run `
  --json
```

glob 路径放在引号里，让 `img-convert` 自己展开文件列表。Windows 下的 glob 要用正斜杠 `/`；反斜杠可能被当成转义符，结果一张图都匹配不到。

预演后核对三件事：文件数量对不对，输出目录对不对，不同格式的同名文件（比如 `a.jpg` 和 `a.png`）会不会写成同一个 `a.webp`。

![dry-run 列出三张图片且输出目录为空](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/06-dry-run预演结果.png)

> 图片来源：CodexGuide 2026-08-17 历史实测，不是本次结果。

## 确认后执行批量转换

预演没问题，去掉 `--dry-run`：

```powershell
img-convert "D:/images/original/**/*.{jpg,jpeg,png,webp}" `
  --format webp `
  --width 1200 `
  --quality 85 `
  --output "D:\images\output" `
  --json
```

`--json` 会返回每张图的输入大小、输出大小、压缩比例、尺寸和保存路径。截图里的 `compact-json.js` 只调整了真实 JSON 的换行，字段和值没改。三张图全部转换成功，失败数为 0。

![三张图片的批量转换 JSON 结果](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/07-批量转换JSON结果.png)

> 图片来源：CodexGuide 2026-08-17 历史实测，不是本次结果。

不同图片要不同尺寸或格式时，可以让 Codex 先生成一个 JSON 清单，再跑批处理：

```powershell
img-convert batch jobs.json --json
```

统一转换用 glob 就够了，不用先做清单。

## 让 Codex 调用 Skill 的提示词

装好后重启 Codex，再发下面这段任务：

```text
使用 img-convert Skill，先检查 D:\images\original 中会被处理的 JPG、JPEG、PNG 和 WebP 图片。
把宽度限制为 1200px，保持比例，不放大小图，统一转成质量 85 的 WebP，输出到 D:\images\output。
保留所有原文件。先 dry-run 并汇报文件数量和命名冲突，确认没有问题后再执行，最后给出处理成功数、失败数和总压缩比例。
```

这段话把检查、预演、执行、汇报写在了一起。Skill 本身也会提醒 Codex 先读陌生图片的信息，特别留意透明通道和动画图片。

## 历史实测记录：2026-08-17 的旧样本

以下文字、表格与截图保留的是 **2026-08-17** 那一次 Windows 环境的历史记录，便于追溯旧图和旧网址合并。它们不是 2027-01-01 的实测数据，不要把 39.0% 或 +19.7% 当作当前工具保证。

测试集是三张公开图片：一张 1800×1200 的 JPG，一张 560×560 的 PNG，一张 550×368 的 WebP。大图等比缩到 1200×800，两张小图保持原尺寸，说明 `--width 1200` 不会放大小图。

| 项目 | 处理前 | 处理后 |
| --- | --- | --- |
| 图片数量 | 3 | 3 |
| 总文件大小 | 237,357 字节 | 144,698 字节 |
| 最大宽度 | 1800px | 1200px |
| 文件格式 | JPG、PNG、WebP | WebP |
| 失败数量 | - | 0 |

总大小减少 92,659 字节，整体压缩率约 39.0%。原图目录没被覆盖，三个 WebP 都写进了独立的 `output` 目录。

但「统一转 WebP」不等于每张都变小：JPG 减少 48.8%，PNG 减少 14.2%，原本就压缩过的 WebP 重新编码后反而**增大 19.7%**。批量任务结束后要专门检查负压缩率，不能只看成功数。变大的那张，可以直接保留原文件，或者降低质量参数单独再跑一次。

![三组图片转换前后的尺寸和文件体积对比](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/08-转换前后对比.png)

> 图片来源：CodexGuide 2026-08-17 历史实测，不是本次结果。

## 完成后检查

- 原图的数量、名称和内容没有变化。
- 输出图片都在单独的目录里。
- 横图和竖图保持原始比例，小于 1200px 的图没有被放大。
- 透明区域没有意外变黑。
- 动画图片没有在你不知情的情况下只剩第一帧。
- 同名输入没有悄悄覆盖同一个 WebP 文件。
- 失败的文件和原因已经单独列出。
- 压缩比例为负的文件已经处理（保留原图或单独重跑）。

## 常见问题

**能不能直接覆盖原图？** 技术上可以把输出目录指向原目录，但不建议。先输出到新目录，检查完再自己替换。

**和用 MCP 有什么区别？** 这个项目也提供 MCP 服务，可以把转换做成 Codex 直接调用的工具，不用拼命令行。本文只用了 Skill 加命令行，配置更少。MCP 怎么接，见 [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)。

**想把自己的图片规则也做成 Skill？** 见 [从零创建 Codex Skill](./04-从零创建Codex-Skill.md)。

## 参考资料

- [dutchbase/img-converter](https://github.com/dutchbase/img-converter)
- [img-convert SKILL.md](https://github.com/dutchbase/img-converter/blob/main/SKILL.md)
- [@dutchbase/img-convert（npm）](https://www.npmjs.com/package/@dutchbase/img-convert)
- [MIT License](https://github.com/dutchbase/img-converter/blob/main/LICENSE)
- [npm 元数据 @dutchbase/img-convert 1.0.4](https://registry.npmjs.org/@dutchbase%2Fimg-convert/1.0.4)
