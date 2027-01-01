---
id: codex-batch-image-conversion-skill
title: "用 Codex 和 img-convert Skill 批量转 WebP：先用 dry-run 核对文件清单，再逐张检查尺寸和体积"
seo_title: 用 Codex 批量压缩图片转 WebP：img-convert Skill 实测
description: 用第三方 img-convert 把自有样例批量转为 WebP。本文固定 Skill v1.0.4 的提交与 npm CLI 1.0.4，先核对三张合成图的 dry-run，再检查 JSON、尺寸、alpha、SHA-256 与负压缩；Codex 模型调用仍待维护者实拍。
lede: 批量成功不等于每张都更小。固定版本的三张合成图里，两张明显缩小，一张已经压过的极小 WebP 却从 96 字节涨到 812 字节；逐一检查输出，再决定保留哪份文件。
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
  - q: 为什么不能一边装仓库 main 的 Skill，一边直接运行最新 npm 包？
    a: 2027-01-01 核对时，仓库 main 是 2.0.0／Node >=20.9，SKILL.md 按 v2 写；npm latest 是 1.0.4，JSON 没有 v2 的 index／ok，退出码和无匹配行为也不同。应固定同一版的 Skill 与 CLI；本文固定 v1.0.4 标签提交 fbbd16b0 的 SKILL.md 和 @dutchbase/img-convert@1.0.4。
  - q: 为什么有的图转成 WebP 反而变大了？
    a: 会。固定版本、固定生成器的隔离样例里，96×64 的纯色 WebP 从 96 字节变成 812 字节，reduction 为 -745.8。负值表示变大；比较实际字节后保留较轻的文件。旧记录中的 19.7% 只属于 2026-08-17 的历史样本。
  - q: 装好后哪里能看版本？
    a: 1.0.4 的 img-convert --version 会报未知选项并退出 1，不能拿它验版本；直接回读已安装 package.json 的 version 为 1.0.4，并核对 SKILL.md 的 SHA-256。本文没有全局安装。
  - q: 转完看到 hasAlpha=true，就能说透明度完全保留吗？
    a: 不能。它只说明输出仍有 alpha 通道。本文还在透明分界两侧读了像素：采样位置的 alpha 220／64 保留，但相邻 RGB 值有轻微变化，属于有损重编码；公开图片前仍要目检，并另行检查 EXIF／GPS。
---

# 用 Codex 和 img-convert Skill 批量转 WebP：先用 dry-run 核对文件清单，再逐张检查尺寸和体积

> 本文在线版：[codexguide.io/guides/codex-batch-image-conversion-skill](https://codexguide.io/guides/codex-batch-image-conversion-skill)

> 核对范围：本文使用第三方项目 [dutchbase/img-converter](https://github.com/dutchbase/img-converter)，不是 OpenAI 官方 Skill。2027-01-01 把 Skill 固定到标签 [v1.0.4 的提交 `fbbd16b0`](https://github.com/dutchbase/img-converter/tree/fbbd16b0e92d888d3eabc3dee505de1892079eb0)，并只在临时前缀安装 npm `@dutchbase/img-convert@1.0.4`；两项均为 MIT。仓库同日 `main` 的 `package.json` 已是 2.0.0、Node >=20.9，`SKILL.md` 明写 v2；npm 1.0.4 的安装目录又不含 `SKILL.md`。下面没有混装 `main`，也没有运行 `npx -y` 或修改全局技能目录。

文章配图经常要做同几件事：转成 WebP、控制文件大小、确认原图没被覆盖。这套流程有开源 CLI 和 Skill。本文只验证固定版本的 CLI 对三张自有合成图做了什么，并说明怎样把同一版 Skill 交给 Codex；这不是一次已经完成的 Codex 模型调用记录。

## 先看结论

| 项目 | 固定版本隔离观察 |
| --- | --- |
| 图片数量 | 3 张全部返回成功，失败项 0 |
| 总大小 | 11,652,790 → 2,879,444 字节，约减少 75.3% |
| 单张变化 | 大 PNG 减少 75.1%，透明 PNG 减少 95.9%，极小 WebP 的 `reduction` 为 **−745.8** |
| 尺寸 | 2400×1600、640×480、96×64 都未改变；命令没有传 `--width` |
| 透明度 | 输入、输出仍有 alpha；分界两侧采样仍是 220／64，但 RGB 有小幅有损变化 |
| 原图 | 转换前后逐文件 SHA-256 相同；输出写到独立目录 |

**这部分只证明 npm 1.0.4 CLI 的 dry-run、JSON、文件输出和哈希检查。** 本轮没有向模型发请求，也没有证明 Codex 已触发这个 Skill。真正的 Skill 调用截图仍列在后面的维护者清单里。

## 先把 Skill 和 CLI 固定在同一版

公开源里有两层版本，必须先分开：

| 对象 | 2027-01-01 核对到的内容 | 本文怎么处理 |
| --- | --- | --- |
| Skill 标签 `v1.0.4` | 提交 `fbbd16b0e92d888d3eabc3dee505de1892079eb0`；`SKILL.md` 的 SHA-256 为 `f5ac1c0bb007e163e1b165f6e04e43b82e36d75078127224763f8d30ce9ed2e9`；说明 Node >=18 | 只取这个提交的 `SKILL.md`，不追 `main` |
| npm CLI `@dutchbase/img-convert@1.0.4` | 2026-04-17 发布，MIT，包字段 Node >=18；发布文件清单不含 `SKILL.md` | 临时前缀精确安装 `1.0.4`，回读已安装 `package.json` |
| 仓库 `main` 的 2.0.0 | Node >=20.9；SKILL.md 指导 v2，JSON 含 `index`／`ok`，无匹配可返回退出 2 | 不与 npm 1.0.4 混配，本文不装 |

1.0.4 的包字段写 Node >=18，但解析实装依赖 Sharp 0.34.5 后，它自己的 `engines.node` 是 `^18.17.0 || ^20.3.0 || >=21.0.0`。因此不能保证每个 18.x 小版本都能运行。本轮只测 **Darwin arm64、Node.js 24.21.0、npm 1.0.4、Sharp 0.34.5**。同版 npm 安装时还提示 `glob@10.5.0` 已弃用并提及公开安全问题；这不等于已做安全审计，使用前应自行核对依赖、权限和更新时间。

下面是隔离安装与读取 Skill，不写全局目录。先选一个新建的空临时目录，下面的命令不再用未固定版本的 `npx -y skills ...main`，也不加 `--global`：

```bash
D=/tmp/img-convert-v104-check
mkdir -p "$D/skill-project/.agents/skills/img-convert" "$D/app" "$D/input" "$D/out"
curl -fsSL \
  https://raw.githubusercontent.com/dutchbase/img-converter/fbbd16b0e92d888d3eabc3dee505de1892079eb0/SKILL.md \
  > "$D/skill-project/.agents/skills/img-convert/SKILL.md"
npm install --prefix "$D/app" --ignore-scripts --no-audit --no-fund --save-exact \
  @dutchbase/img-convert@1.0.4
BIN="$D/app/node_modules/.bin/img-convert"
shasum -a 256 "$D/skill-project/.agents/skills/img-convert/SKILL.md"
node -e 'console.log(require(process.argv[1]).version)' \
  "$D/app/node_modules/@dutchbase/img-convert/package.json"
```

应读回 Skill 哈希 `f5ac1c0b…e9ed2e9` 和 CLI 版本 `1.0.4`。`--ignore-scripts` 避免了 npm 生命周期脚本；这只是临时安装，不代表第三方包或全部传递依赖安全。若要在真实 Codex 会话中让 Skill 调用这个临时 CLI，只为该会话把 `"$BIN"` 所在目录放到 `PATH`，不要把本文的 `/tmp` 路径写进用户配置。

用隔离的空白 Codex 配置还能检查“文件被发现”，而不发起模型请求：

```bash
mkdir -p "$D/codex" "$D/home"
printf 'cli_auth_credentials_store = "file"\n' > "$D/codex/config.toml"
(
  cd "$D/skill-project"
  env -u OPENAI_API_KEY -u CODEX_ACCESS_TOKEN HOME="$D/home" CODEX_HOME="$D/codex" \
    codex debug prompt-input 'Use img-convert to inspect a sample.'
)
```

在 Codex CLI 0.179.0 里，返回的 model-visible prompt input 列出了 `img-convert` 名称与说明。这证明固定文件被本地加载器识别；没有向模型发提示、没有触发 Skill 或执行转换，不能拿它当调用成功。

## 合成三张可复用的自有样例

三张图都由下面的脚本在本轮生成，没有使用客户图片、旧截图或历史样本。输入的尺寸、颜色、alpha、压缩参数都固定；在同一平台和同一 Sharp／编码库上可复跑出相同字节。换平台或库版本后仍可复现测试方法，但编码字节不保证一致。

把脚本保存到 `$D/make-samples.cjs`：

```js
const sharp = require(process.argv[2]);
const outDir = process.argv[3];

(async () => {
  const w = 2400, h = 1600, n = w * h * 3;
  const rgb = Buffer.alloc(n);
  let x = 7;
  for (let i = 0; i < n; i++) {
    x = (x * 1664525 + 1013904223) >>> 0;
    rgb[i] = x >>> 24;
  }
  await sharp(rgb, { raw: { width: w, height: h, channels: 3 } })
    .png({ compressionLevel: 6 })
    .toFile(outDir + '/a-large.png');

  const rgba = Buffer.alloc(640 * 480 * 4);
  for (let i = 0; i < rgba.length; i += 4) {
    const p = i / 4;
    rgba[i] = ((p % 640) * 255 / 639) | 0;
    rgba[i + 1] = ((p / 640 | 0) * 255 / 479) | 0;
    rgba[i + 2] = 128;
    rgba[i + 3] = (p % 640) < 400 ? 220 : 64;
  }
  await sharp(rgba, { raw: { width: 640, height: 480, channels: 4 } })
    .png()
    .toFile(outDir + '/b-alpha.png');

  await sharp({
    create: { width: 96, height: 64, channels: 4,
      background: { r: 23, g: 89, b: 177, alpha: 1 } }
  }).webp({ quality: 40 }).toFile(outDir + '/c-already.webp');
})();
```

输入分别是线性同余序列生成的 RGB 噪声大图、左 400 列 alpha 220／右 240 列 alpha 64 的 RGBA 渐变、以及 quality 40 的纯色 WebP。执行：

```bash
node "$D/make-samples.cjs" "$D/app/node_modules/sharp" "$D/input"
shasum -a 256 "$D"/input/* > "$D/before.sha256"
```

本轮三个输入 SHA-256：

- `a-large.png`：`85abde53a9501e1d78b7e149d6812bb143141de95b15c303b3a1a417a4ca8237`
- `b-alpha.png`：`f4407d8653a03b731e89f17aea849b580c523573a1e3f6eaa38fe51440ae47c3`
- `c-already.webp`：`21acd403ef4a90a2f7b2b294c4bf413aa0b909fc40b22a5278b6c3dd8130c9e4`

## 先 dry-run，文件数必须还是 0

输入 glob 整体加引号，让 `img-convert` 收到的是 `"$D/input/*"` 这一个模式，而不是先由 shell 展开。先别传旧流程里的 `--width 1200`，这样本次只看质量 85 的格式转换与体积：

```bash
"$BIN" "$D/input/*" -f webp -q 85 -o "$D/out" --dry-run --json > "$D/dry.json"
find "$D/out" -type f | wc -l
```

1.0.4 返回退出码 0，`dry.json` 是 3 个对象组成的数组；每项有 `input`、绝对 `output`、`inputBytes` 和 `"dryRun": true`，**没有 v2 的 `index` 或 `ok`**。本次顺序是 `c-already.webp`、`b-alpha.png`、`a-large.png`；不要把这一轮观察当成跨平台固定排序承诺。`find` 计数为 0，说明预演没有写输出。若文件数不是 0，先停下，核输出目录是否已有旧文件，不要直接覆盖。

## 再实际转换并保留结果

确认预演后去掉 `--dry-run`：

```bash
"$BIN" "$D/input/*" -f webp -q 85 -o "$D/out" --json > "$D/result.json"
find "$D/out" -type f | wc -l
```

退出码 0，结果数组也是 3 项，输出文件数为 3。每项含输入名、绝对输出、字节数、`reduction`、`width`、`height`、`format`、`quality`；没有 `ok`。这是固定 CLI 的真实 JSON 形状，不是当前 main 的 v2 契约。

| 样例 | 输入 → 输出 | JSON reduction | 尺寸 | 核对 |
| --- | --- | --- | --- | --- |
| 大 PNG | 11,542,076 → 2,874,136 字节 | 75.1 | 2400×1600 → 2400×1600 | 无透明通道 |
| 透明 PNG | 110,618 → 4,496 字节 | 95.9 | 640×480 → 640×480 | 前后 `hasAlpha=true` |
| 极小 WebP | 96 → 812 字节 | **−745.8** | 96×64 → 96×64 | 增长 716 字节 |

总分减少 8,773,346 字节，约 75.3%；负压缩那张仍算“命令成功”，所以必须单独读 `reduction`。本次没有缩宽，三张尺寸都没变；不能把这张表与 2026 年带 `--width 1200` 的旧记录混用。

用下面的命令回读尺寸和哈希，并用同一容器的字节比较确认原图没有被覆盖：

```bash
"$BIN" info "$D/input/b-alpha.png"
"$BIN" info "$D/out/b-alpha.webp"
shasum -a 256 "$D"/input/* > "$D/after.sha256"
cmp "$D/before.sha256" "$D/after.sha256"
shasum -a 256 "$D"/out/*
```

1.0.4 的 `info` 只接一个文件参数；传两个会报参数错误。透明样例的输入、输出都报告 640×480 和 `hasAlpha=true`。本轮还通过 Sharp 读原始像素，分界两侧的结果是：

| 坐标 | 输入 RGBA | 输出 RGBA |
| --- | --- | --- |
| `(399,100)` | `159,53,128,220` | `160,52,127,220` |
| `(400,100)` | `159,53,128,64` | `161,54,129,64` |

因此 alpha 在这两个边界位置仍是 220／64，RGB 却有轻微有损变化；不能写成“透明度完全保留”或“像素无损”。`hasAlpha=true` 只说明通道存在。默认行为会保留图片元数据，发布前若要移除相机／GPS 信息，应先核对副本、按 1.0.4 文档传 `--no-metadata`，再用专门的元数据工具检查 EXIF 与 GPS；不要只看 `hasExif` 一个布尔值。

本轮输出哈希：

- `a-large.webp`：`9a661e82054082655fc3337b9fbc9579d315d4ee1b6cc0fb495b9aa4fceaaf7d`
- `b-alpha.webp`：`c81b1d98627e135b856b43aa20f584fe1f7dfb5d5a67e7b37604aaacc4ecf0b3`
- `c-already.webp`：`393303a2249de6998d8fea26f189bb450b369ba866df35cc8fff02cfa5a0e425`

三张原图的 before／after SHA-256 逐行相同，`cmp` 退出 0。输出哈希则不同，说明文件确实新写了；哈希用于核对这份隔离样本，不能证明画质无损或替你决定哪份可公开。

## 让 Codex 按这一版去做的提示

在已核对固定 Skill 文件、临时 CLI 在 `PATH` 的测试环境里，可以这样请求。它对应本轮实际做过的 CLI 参数，所以没有加旧流程的宽度限制：

```text
使用已固定的 img-convert v1.0.4 Skill。先针对你指定的脱敏样例目录逐张运行 img-convert info，再对指定输入 glob 用 -f webp -q 85、独立输出目录和 --dry-run --json。
汇报 3 个计划输出及输出目录是否为空；确认后再去掉 --dry-run，汇报成功数、失败数、每张输入输出字节、reduction、尺寸和 alpha，标出变大或异常的文件。不要覆盖原图，不读取或上传含隐私的图片。
```

但本轮没有发送这段提示给模型。**当前要保留本作 Skill 实战教程，还缺一次维护者亲自完成的真实 Codex 调用**：在普通授权测试环境用独立合成样例，确认 Codex 选中同名 Skill、按 1.0.4 的 JSON 形状汇报、没有把 `main` 的 v2 字段套在旧包上，并保存脱敏终端及结果。不得用本轮 CLI 输出、旧截图或 AI 生成图冒充。

## 旧流程与历史截图：只保留为 2026-08-17 记录

下面图片都是仓库里原有的真实截图，现只用来追溯旧范围和旧网址合并。它们不是 2027-01-01 的版本证据，也没有证明模型实际调用了固定 Skill。

![GitHub 上的 dutchbase img-converter 公开仓库](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/01-img-converter公开仓库.png)

> 图片来源：[dutchbase/img-converter](https://github.com/dutchbase/img-converter)。这是旧 GitHub 页面截图，不代表当前清单或版本。

![skills 安装器识别出 img-convert](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/02-skills识别img-convert.png)

> 图片来源：CodexGuide 2026-08-17 历史记录。当前流程不用未固定的安装器，图中结果不能证明固定版本。

![仓库中的 img-convert SKILL 内容](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/03-img-convert-SKILL内容.png)

> 图片来源：2026-08-17 的旧 GitHub 页面；它不是本轮固定的 `fbbd16b0` 文件。

![img-convert Skill 定向安装到 Codex](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/04-img-convert安装到Codex.png)

> 图片来源：CodexGuide 2026-08-17 历史记录，不是本轮安装结果。

![CLI 安装结果和关键参数检查](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/05-CLI与参数检查.png)

> 图片来源：CodexGuide 2026-08-17 历史记录；没有用它证明 npm 1.0.4 或 v1.0.4 Skill。

当年的任务是限制 1200px，使用 `--width 1200 --quality 85 --format webp`，输出到单独的 `output` 目录。历史样本共三张公开图片：1800×1200 JPG 缩到 1200×800，560×560 PNG 和 550×368 WebP 保持尺寸；大小从 237,357 到 144,698 字节，约减少 39.0%，其中重新编码的 WebP 增大 19.7%。这是历史核算，输入来源和当时依赖无法完整固定，本轮没有把它们重跑。

![dry-run 列出三张图片且输出目录为空](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/06-dry-run预演结果.png)

> 图片来源：CodexGuide 2026-08-17 历史记录。

![三张图片的批量转换 JSON 结果](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/07-批量转换JSON结果.png)

> 图片来源：CodexGuide 2026-08-17 历史记录；不要拿它的字段证明当前 JSON 契约。

![三组图片转换前后的尺寸和文件体积对比](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/08-转换前后对比.png)

> 图片来源：CodexGuide 2026-08-17 历史记录。

## 维护者还需补的最小证据

CLI 的固定版本实验已经把命令、样例、哈希和结果写在文中；以下实拍不要求重做旧样本，也不要求展示真实账号或密钥：

1. 一份干净的临时目录和固定 `SKILL.md`／npm 1.0.4 版本回读，能看出没有使用 `main`、全局安装或真实用户图片。
2. dry-run 的三项、独立输出目录仍为空；随后实际转换的 JSON、输出文件数、原图哈希不变，以及尺寸、alpha 和变大文件的检查。若保留 96→812，必须用本文同一生成器和已列版本；另一份生成器得到不同字节属于正常观察差异。
3. 一次真实 Codex 会话中的 Skill 调用：展示提示、Codex 选中 `img-convert` 的可见信息、它报告 dry-run／实际转换／逐项结果，并确认符合固定版本的 JSON 字段。截图只保留不含邮箱、工作区、用户路径和私钥的终端区域；不出现模型之外的私人内容。

不能满足第 3 项前，本文只主张“固定版 CLI 已隔离验证、Skill 文件被加载器识别”，不主张“Codex Skill 调用已实测通过”。旧图片保持原位，不作为新证据。

## 完成后检查

- 原图的数量、名称和转换前后的 SHA-256 没变；输出写在独立目录。
- 按固定版本读 JSON：1.0.4 没有 `index`／`ok`，不要把 2.0.0 的约定硬套过来。
- 逐张核对尺寸、体积、alpha 和可视结果；负 `reduction` 的文件保留原图或单独重试。
- 透明通道存在不等于像素无损；JPEG 的输出更不应作为同样的透明度检查。
- 发布前单独检查 EXIF／GPS；默认会保留元数据，需要去除时处理工作副本。
- 动画、HEIC、SVG 等边界不在本次三张样例内；先 `info` 并读固定版本说明，不把未测范围写成保证。

## 常见问题

**为什么不能直接装当前 main 的 SKILL 再运行 npm 1.0.4？** 因为它们已分成 v2 与 1.0.4 两套契约：前者写 `index`／`ok`、无匹配退出 2 和拒绝原位输出，实装 1.0.4 未实现这些。实际 `--version` 还会以“unknown option”退出 1；无匹配是退出 1、stdout 为空、诊断在 stderr。混用后，照着说明解析或判断失败原因会错。

**输出目录能指向原图目录吗？** 1.0.4 文档和旧流程都建议把输出分到新目录；本轮只验证了独立 `out`。若工具或参数让同名输出落到输入路径，先把副本和备份放好，再逐文件检查，不要把“命令退出 0”当作原图保留的证明。

**和 MCP 有什么区别？** 这个第三方项目也提供 MCP 服务，但本文没启动它、没连接客户端、没让模型调用。本文只核对固定 CLI 与只用于加载检查的 Skill 文件。MCP 配置见 [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)。

**想把自己的图片规则做成 Skill？** 见 [从零创建 Codex Skill](./04-从零创建Codex-Skill.md)。

## 参考资料

- [dutchbase/img-converter](https://github.com/dutchbase/img-converter)（第三方项目）
- [固定提交 `fbbd16b0` 的 SKILL.md](https://github.com/dutchbase/img-converter/blob/fbbd16b0e92d888d3eabc3dee505de1892079eb0/SKILL.md)
- [固定提交 `fbbd16b0` 的 package.json](https://github.com/dutchbase/img-converter/blob/fbbd16b0e92d888d3eabc3dee505de1892079eb0/package.json)
- [npm 元数据 @dutchbase/img-convert 1.0.4](https://registry.npmjs.org/@dutchbase%2Fimg-convert/1.0.4)
- [MIT License](https://github.com/dutchbase/img-converter/blob/main/LICENSE)
