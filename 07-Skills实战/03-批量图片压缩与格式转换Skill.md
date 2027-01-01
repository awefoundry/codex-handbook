---
id: codex-batch-image-conversion-skill
title: "用 Codex 和 img-convert Skill 批量转 WebP：先用 dry-run 核对文件清单，再逐张检查尺寸和体积"
seo_title: 用 Codex 批量压缩图片转 WebP：img-convert Skill 实测
description: 用第三方 img-convert 把自有样例批量转为 WebP。本文固定 v1.0.4 的 Skill 文件与 npm 包 1.0.4，先用 dry-run 检查计划输出是否重复、大小写等价或已存在，写入前重新预演并复核，再实转并核对 JSON、尺寸、alpha、SHA-256 与负压缩；Codex 模型调用仍待维护者实拍。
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
tested_cli_version: 0.179.0
official_ref: https://github.com/dutchbase/img-converter
keywords: [Codex 图片压缩, Codex WebP, img-convert Skill, Codex 批量转换图片, Codex Skill 实战]
related: [create-codex-skill, mcp-getting-started]
faq:
  - q: 为什么不能一边装仓库 main 的 Skill，一边直接运行最新 npm 包？
    a: 2027-01-01 核对时，仓库 main 是 2.0.0／Node >=20.9，SKILL.md 按 v2 写；npm latest 是 1.0.4。1.0.4 的普通 glob 匹配两项及以上是数组，只匹配一项和单文件都是一个对象；普通 glob／单文件结果没有 v2 的 index／ok，无匹配时退出 1 且 stdout 为空；batch 子命令的数组项才有 index。应固定同一版的 Skill 与 CLI；本文固定 v1.0.4 标签提交 fbbd16b0 的 SKILL.md 和 npm 包 @dutchbase/img-convert@1.0.4。
  - q: 为什么有的图转成 WebP 反而变大了？
    a: 会。固定版本、固定生成器的隔离样例里，96×64 的纯色 WebP 从 96 字节变成 812 字节，reduction 为 -745.8。负值表示变大；比较实际字节后保留较轻的文件。旧记录中的 19.7% 只属于 2026-08-17 的历史样本。
  - q: 装好后哪里能看版本？
    a: 1.0.4 的 img-convert --version 会报未知选项并退出 1，不能拿它验版本；直接回读已安装 package.json 的 version 为 1.0.4，并核对 SKILL.md 的 SHA-256。本文没有全局安装。
  - q: 转完看到 hasAlpha=true，就能说透明度完全保留吗？
    a: 不能。它只说明输出仍有 alpha 通道。本文还在透明分界两侧读了像素：采样位置的 alpha 220／64 保留，但相邻 RGB 值有轻微变化，属于有损重编码；公开图片前仍要目检，并另行检查 EXIF／GPS。
  - q: 同一目录里有 x.png 和 x.webp，一起转成 WebP 会得到两张图吗？
    a: 不会。1.0.4 的 dry-run 会把两项的 output 都写成同一个 x.webp 且不报冲突；真去实转也是退出 0、两项都报成功，但目录最后只剩其中一张。大小写不敏感的卷上，x.webp 与 X.webp 这类只差大小写的基名也会落到同一个文件。实转前必须检查 output 是否重复（含仅大小写或规范化后等价的路径）、是否已经存在；有就先停下，改名或分到不同目录，也不要在转换期间改动输入、输出目录。
---

# 用 Codex 和 img-convert Skill 批量转 WebP：先用 dry-run 核对文件清单，再逐张检查尺寸和体积

> 本文在线版：[codexguide.io/guides/codex-batch-image-conversion-skill](https://codexguide.io/guides/codex-batch-image-conversion-skill)

> 核对范围：本文使用第三方项目 [dutchbase/img-converter](https://github.com/dutchbase/img-converter)，不是 OpenAI 官方 Skill。2027-01-01 把 Skill 固定到标签 [v1.0.4 的提交 `fbbd16b0`](https://github.com/dutchbase/img-converter/tree/fbbd16b0e92d888d3eabc3dee505de1892079eb0)，并只在临时前缀安装 npm 包 `@dutchbase/img-convert@1.0.4`；两项均为 MIT。仓库同日 `main` 的 `package.json` 已是 2.0.0、Node >=20.9，`SKILL.md` 明写 v2；1.0.4 的安装目录不含 `SKILL.md`。下面没有混装 `main`，也没有运行 `npx -y` 或修改全局技能目录。Codex CLI 0.179.0 只用于确认临时目录里的固定 `SKILL.md` 被本地加载器列为可用，没有发模型请求。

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
| 输出冲突 | 实转前要查 dry-run 结果里的 `output` 路径：同名不同后缀的 `x.png` 与 `x.webp` 都指向 `x.webp`，只差大小写的 `x.webp` 与 `X.webp` 在大小写不敏感卷上也会落到同一文件，工具都不拦截；已有目标文件也不会被预演标出 |

**这部分只证明 npm 1.0.4 CLI 的 dry-run、JSON、文件输出和哈希检查。** 本轮没有向模型发请求，也没有证明 Codex 已触发这个 Skill。真正的 Skill 调用截图仍列在后面的维护者清单里。

## 先把 Skill 和 CLI 固定在同一版

公开源里有两层版本，必须先分开：

| 对象 | 2027-01-01 核对到的内容 | 本文怎么处理 |
| --- | --- | --- |
| Skill 标签 `v1.0.4` | 提交 `fbbd16b0e92d888d3eabc3dee505de1892079eb0`；`SKILL.md` 的 SHA-256 为 `f5ac1c0bb007e163e1b165f6e04e43b82e36d75078127224763f8d30ce9ed2e9`；说明 Node >=18 | 只取这个提交的 `SKILL.md`，不追 `main` |
| npm CLI `@dutchbase/img-convert@1.0.4` | 2026-04-17 发布，MIT，包字段 Node >=18；发布文件清单不含 `SKILL.md` | 临时前缀精确安装 `1.0.4`，回读已安装 `package.json` |
| 仓库 `main` 的 2.0.0 | Node >=20.9；SKILL.md 指导 v2，JSON 含 `index`／`ok`，无匹配可返回退出 2 | 不与 npm 1.0.4 混配，本文不装 |

1.0.4 是 **npm 包的版本**，不是 npm 这个工具的版本。这个包的字段写 Node >=18，但解析实装依赖 Sharp 0.34.5 后，Sharp 自己的 `engines.node` 是 `^18.17.0 || ^20.3.0 || >=21.0.0`。因此不能保证每个 18.x 小版本都能运行。本轮只测 **Darwin arm64、Node.js 24.21.0、npm 11.19.0、@dutchbase/img-convert 1.0.4、Sharp 0.34.5（内置 libvips 8.17.3、webp 1.6.0）**。同版安装时 npm 还提示 `glob@10.5.0` 已弃用并提及公开安全问题；这不等于已做安全审计，使用前应自行核对依赖、权限和更新时间。

下面是隔离安装与读取 Skill，不写全局目录。不要手工 `mkdir` 一个重复使用的固定路径，而是用 `mktemp -d` 新建一次性目录，并从这一步起就把 `HOME`、npm 缓存指到里面，同时把 npm 的 userconfig 指到新建空文件；下面的命令不再用未固定版本的 `npx -y skills ...main`，也不加 `--global`。在同一个一次性终端里逐行执行，让后面的代码块继续使用这里的 `D`；`export HOME` 只在这个测试终端生效，别写进日常 shell 配置。**下载、哈希校验、版本组合或安装任一步失败就停，不要换另一套安装硬跑后面的转换。**

```bash
D="$(mktemp -d /tmp/img-convert-v104.XXXXXX)" ||
  { echo "mktemp 失败，停止"; exit 1; }
export HOME="$D/home" npm_config_cache="$D/cache" npm_config_userconfig="$D/npmrc"
mkdir -p "$HOME" "$npm_config_cache" "$D/codex" \
  "$D/skill-project/.agents/skills/img-convert" "$D/app" "$D/input" "$D/out"
: > "$npm_config_userconfig"
curl -fsSL \
  https://raw.githubusercontent.com/dutchbase/img-converter/fbbd16b0e92d888d3eabc3dee505de1892079eb0/SKILL.md \
  > "$D/skill-project/.agents/skills/img-convert/SKILL.md"
SKILL_SHA=$(shasum -a 256 "$D/skill-project/.agents/skills/img-convert/SKILL.md" | awk '{print $1}')
test "$SKILL_SHA" = "f5ac1c0bb007e163e1b165f6e04e43b82e36d75078127224763f8d30ce9ed2e9" ||
  { echo "SKILL.md 哈希不一致，停止"; exit 1; }
npm install --prefix "$D/app" --ignore-scripts --no-audit --no-fund --save-exact \
  @dutchbase/img-convert@1.0.4 ||
  { echo "npm 安装失败，停止"; exit 1; }
BIN="$D/app/node_modules/.bin/img-convert"
node -e '
const root = process.argv[1];
const pkg = require(root + "/node_modules/@dutchbase/img-convert/package.json");
const sharp = require(root + "/node_modules/sharp");
const got = {
  imgConvert: pkg.version,
  sharp: require(root + "/node_modules/sharp/package.json").version,
  vips: sharp.versions.vips,
  webp: sharp.versions.webp
};
const expected = { imgConvert: "1.0.4", sharp: "0.34.5", vips: "8.17.3", webp: "1.6.0" };
if (Object.keys(expected).some(k => got[k] !== expected[k])) {
  console.error("版本组合与本轮不同，先停下核对：", got);
  process.exit(1);
}
console.log("版本回读通过：", got);
' "$D/app" || exit 1
```

Skill 文件哈希要和上面写死的 64 位值逐字一致；最后一段应输出 `版本回读通过`，其中 img-convert／Sharp／libvips／webp 分别为 `1.0.4`／`0.34.5`／`8.17.3`／`1.6.0`。任一项不同，脚本会退出 1，先停下去核平台和依赖，不要把别的组合套用进本轮数据。`--ignore-scripts` 避免了 npm 生命周期脚本；这只是临时安装，不代表第三方包或全部传递依赖安全。若要在真实 Codex 会话中让 Skill 调用这个临时 CLI，只为该会话把 `"$BIN"` 所在目录放到 `PATH`，不要把本文的 `/tmp` 路径写进用户配置。

用隔离的空白 Codex 配置还能检查“文件被发现”，而不发起模型请求：

```bash
mkdir -p "$D/codex" "$D/home" "$D/xdg-config" "$D/xdg-cache"
printf 'cli_auth_credentials_store = "file"\n' > "$D/codex/config.toml"
(
  cd "$D/skill-project"
  env -u OPENAI_API_KEY -u CODEX_ACCESS_TOKEN HOME="$D/home" CODEX_HOME="$D/codex" \
    XDG_CONFIG_HOME="$D/xdg-config" XDG_CACHE_HOME="$D/xdg-cache" \
    codex debug prompt-input 'Use img-convert to inspect a sample.'
)
```

在 Codex CLI 0.179.0 里，返回的 model-visible prompt input 在项目根 `r1` 下只新增 `- img-convert: (file: r1/img-convert/SKILL.md)`；这一条只有名称和路径，没有带出描述文字。Available skills 里还会列出新建 CODEX_HOME 自带的内置条目，不要把它们算成本项目的 img-convert。这证明固定文件被本地加载器列为可用技能；没有向模型发提示、没有触发 Skill 或执行转换，不能拿它当调用成功。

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

## 先 dry-run，再把重复、等价和已存在的目标挡在实转前

输入 glob 整体加引号，让 `img-convert` 收到的是 `"$D/input/*"` 这一个模式，而不是先由 shell 展开。先别传旧流程里的 `--width 1200`，这样本次只看质量 85 的格式转换与体积。下面继续在同一个一次性测试终端中执行；非零退出、输出目录已有条目或后面的预检失败，都要停住，不能继续实转。

```bash
"$BIN" "$D/input/*" -f webp -q 85 -o "$D/out" --dry-run --json \
  > "$D/dry.json" 2> "$D/dry.err"
DRY_STATUS=$?
echo "dry-run exit=$DRY_STATUS"
wc -c "$D/dry.json" "$D/dry.err"
test "$DRY_STATUS" -eq 0 || exit "$DRY_STATUS"
test "$(find "$D/out" -mindepth 1 | wc -l | tr -d ' ')" -eq 0 ||
  { echo "输出目录已有条目，停在预演阶段"; exit 1; }
```

本轮退出码为 0，`dry.err` 为 0 字节，`dry.json` 是 3 个对象组成的数组（glob 只匹配一项时是单个对象，见后面的 JSON 形状）；每项有 `input`、绝对 `output`、`inputBytes` 和 `"dryRun": true`，**没有 2.0.0 的 `index` 或 `ok`**。本次顺序是 `c-already.webp`、`b-alpha.png`、`a-large.png`；不要把这一轮观察当成跨平台固定排序承诺。`find` 计数为 0，说明预演没有写输出。若命令非零退出，先看 `dry.err`，不要把空 stdout 硬解析成 JSON。

**退出码 0、数组有三项、输出目录为空，还不足以实转。** 1.0.4 不会替你拒绝两个输入映射到同一个输出，也不会在 dry-run 中把已有目标标出来。把下面的检查存成 `$D/preflight.cjs`：它只接受非空数组（本文这种多项 glob 的 dry-run 结果），把每个 `output` 解析成绝对路径后按「NFC 归一化再转小写」的键比较，拒绝重复键，也拒绝 `fs.existsSync` 为真或所在目录已有同键条目的输出。这个比较比文件系统更保守：即使卷区分大小写，也照样拒绝只差大小写的计划。

```js
const fs = require("fs");
const path = require("path");
const planned = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
if (!Array.isArray(planned) || planned.length === 0) {
  console.error("预检失败：预期非空的 glob 结果数组（只匹配一项或单文件时 1.0.4 返回对象，不适用本检查）");
  process.exit(1);
}
// 只比名字：NFC 归一后转小写，保守地把大小写不同的同名路径当作同一目标。
const key = p => path.resolve(p).normalize("NFC").toLowerCase();
const outputs = planned.map(item => path.resolve(item.output));
const seen = new Set();
const duplicates = [];
for (const p of outputs) {
  const k = key(p);
  if (seen.has(k)) duplicates.push(p);
  else seen.add(k);
}
const existing = outputs.filter(p => {
  if (fs.existsSync(p)) return true;
  const dir = path.dirname(p);
  let names = [];
  try { names = fs.readdirSync(dir); } catch { return false; }
  return names.some(name => key(path.join(dir, name)) === key(p));
});
if (duplicates.length || existing.length) {
  console.error("预检失败：计划输出重复（含仅大小写或规范化后等价的路径）或已存在，停止实转", { duplicates, existing });
  process.exit(1);
}
console.log(`预检通过：${outputs.length} 个计划输出路径按归一化小写比较均唯一，且当前不存在`);
```

```bash
node "$D/preflight.cjs" "$D/dry.json" ||
  { echo "预检未通过，停止；改名或分目录后再重新 dry-run"; exit 1; }
```

本轮输出 `预检通过：3 个计划输出路径按归一化小写比较均唯一，且当前不存在`。这个检查为什么不能省？几组边界实验：

- **同名异后缀**：此前在一个空隔离目录里，把三张合成图里的 `a-large.png` 和 `c-already.webp` 分别复制成 `x.png` 与 `x.webp`。1.0.4 的 dry-run 仍退出 0，两项的 `output` 都写成同一个 `x.webp`，没有警告；那一次在空目录实转也退出 0、结果列两项且各有输出字节，目录最后却只有 1 个文件。这里复现的是输出相互覆盖，不是原图损坏。**不要再向冲突目录实转**；本轮只用标记确认新版预检会因重复而退出 1，写入块到不了实转那一步。
- **只差大小写**：在大小写不敏感的临时卷上把样例改成 `x.png` 与 `X.webp` 时，dry-run 给出的两个 `output` 字符串分别是 `x.webp` 与 `X.webp`，看似不重复，实际是同一个文件；旧的「把字符串放进 Set」比较会放行，这版预检把路径按 NFC 归一化再转小写后比较，会因等价而拒绝。本轮只实测了大小写这一种，Unicode 规范化等价属于同一种保守比较，没有另造样例。这个比较不看卷的设置，在区分大小写的卷上同样拒绝；碰到这类基名先改名或分目录。
- **已有目标**：预放 12 字节的 `a-large.webp` 哨兵时，dry-run 仍把它列为计划输出且不警告；预检会因目标已存在而退出 1。本轮没有向该已有目录实转，哨兵哈希未变。
- **确认之后又变了**：第一次预检通过并确认计划之后，如果往输入目录新增一个 `a-large.webp`（或别的图片），重新预演会从 3 项变成 4 项，其中两项指向同一个 `a-large.webp`；往输出目录放哨兵同样会让计划落空。只看第一次的 `dry.json` 发现不了这些变化，所以下面的写入块自己在写入前重新预演、比对已确认计划、确认输出目录仍为空并再次预检。

这些演练只走到预检或比对为止（用是否出现标记文件确认没有到达写入命令），没有向冲突目录或已有目标实转。预检脚本只处理多项 glob 的数组，只匹配一项的 glob 是对象、会被它当作类型不符安全拒绝，下文单独说明。

## 人工确认计划后，在同一个写入块里重新预演再实转

写文件前，先把上一步的 `dry.json` 看一遍：必须是三项、路径都在 `$D/out` 下面、没有重复，且预检刚刚通过。**确认无误后**，把它留作「已确认计划」：

```bash
cp "$D/dry.json" "$D/dry.confirmed.json"
```

然后按下面这一整块执行：它会先**重新预演**（`dry2.json`），确认退出码为 0、stdout 非空、输出目录仍然为空（连隐藏条目也没有）、新计划与已确认计划逐字节相同，再对新计划跑一次失败即停的预检。任何一步不满足就 `exit 1`，**不会走到真正的转换命令**。只有全部通过才去掉 `--dry-run` 写入，并把标准输出和标准错误分开留档：

```bash
"$BIN" "$D/input/*" -f webp -q 85 -o "$D/out" --dry-run --json \
  > "$D/dry2.json" 2> "$D/dry2.err"
DRY2_STATUS=$?
test "$DRY2_STATUS" -eq 0 || { echo "写入前重新预演失败，停止"; exit 1; }
test -s "$D/dry2.json" || { echo "写入前重新预演没有 stdout，停止"; exit 1; }
test "$(find "$D/out" -mindepth 1 | wc -l | tr -d ' ')" -eq 0 ||
  { echo "输出目录在确认后不再为空，停止"; exit 1; }
cmp -s "$D/dry2.json" "$D/dry.confirmed.json" ||
  { echo "重新预演的计划与已确认计划不一致，先人工查看 dry2.json 并重新确认，停止"; exit 1; }
node "$D/preflight.cjs" "$D/dry2.json" ||
  { echo "对重新预演的预检未通过，停止"; exit 1; }
"$BIN" "$D/input/*" -f webp -q 85 -o "$D/out" --json \
  > "$D/result.json" 2> "$D/result.err"
RESULT_STATUS=$?
echo "actual exit=$RESULT_STATUS"
test "$RESULT_STATUS" -eq 0 || exit "$RESULT_STATUS"
```

几句限定：

- 这一步防的是「确认之后、写入之前」输入或输出目录发生变化。只看第一次的 `dry.json` 发现不了新增文件；重新预演后 `cmp` 不同就停。`dry2.json` 变了要先人工查看，再决定重新 `cp` 成新的 `dry.confirmed.json` 还是退出——重新确认由你来做，脚本不会自动放行。
- 确认之后输出目录被放了文件时，`find` 那行会直接退出；不会先写入再靠后置检查发现。
- 这不是文件系统锁：脚本只在检查的那一刻读目录，只适用于**本文这种由你独占、没有并发改动的本地样例**。运行这一块期间不要新增、删除、改名输入或输出目录，也不要同时跑别的转换。`cp` 只是把你看过的那份计划固化为比对基准，不等于替你确认过。
- 即使全部通过，写入之后仍必须逐项核对（下一段）；后置检查只能发现不一致，不能挽回已经被覆盖的文件。

本轮实转退出 0、`result.err` 为 0 字节。接着不能只数一行“3”，还要核对计划、结果和磁盘上的文件是否一一对应。把下面存成 `$D/postcheck.cjs` 并运行；它会确认结果和重新预演的计划（`dry2.json`，与已确认计划一致）都是同一批输入／输出、输出不重复且都在 `$D/out`，再比较结果中的唯一输出集合与实际顶层文件集合。失败时不要向同一目录重跑，先按失败清单查冲突或缺失文件。

```js
const fs = require("fs");
const path = require("path");
const [planFile, resultFile, outDir] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
const result = JSON.parse(fs.readFileSync(resultFile, "utf8"));
if (!Array.isArray(plan) || !Array.isArray(result) || plan.length === 0) {
  console.error("后置检查失败：预期非空的计划与结果数组");
  process.exit(1);
}
const out = path.resolve(outDir);
const entries = fs.readdirSync(out, { withFileTypes: true });
const files = entries.filter(e => e.isFile()).map(e => path.resolve(out, e.name)).sort();
const otherEntries = entries.filter(e => !e.isFile()).map(e => e.name);
const outputs = result.map(item => path.resolve(item.output));
const uniqueOutputs = [...new Set(outputs)].sort();
const planKeys = plan.map(item => JSON.stringify([path.resolve(item.output), item.input])).sort();
const resultKeys = result.map(item => JSON.stringify([path.resolve(item.output), item.input])).sort();
const outside = outputs.filter(p => path.dirname(p) !== out);
if (otherEntries.length || outside.length || result.length !== plan.length ||
    uniqueOutputs.length !== outputs.length ||
    JSON.stringify(uniqueOutputs) !== JSON.stringify(files) ||
    JSON.stringify(planKeys) !== JSON.stringify(resultKeys)) {
  console.error("后置检查失败：核对计划、结果和实际文件", {
    planned: plan.length, result: result.length, files: files.length, otherEntries, outside
  });
  process.exit(1);
}
console.log(`后置检查通过：${result.length} 项结果与计划、实际文件逐项一致`);
```

```bash
node "$D/postcheck.cjs" "$D/dry2.json" "$D/result.json" "$D/out" ||
  { echo "实转后的逐项检查失败，停止并查冲突或缺失文件"; exit 1; }
```

正常三图应输出 `后置检查通过：3 项结果与计划、实际文件逐项一致`。把它用在重名实验那次实转留下的输出目录（2 项结果、1 个实际文件）上，它会因数量对不上而退出 1；所以“结果数组有两项、两项都写成功”也不能替代这项检查。

本轮 `result.json` 是 3 项数组。每项含输入名、绝对输出、字节数、`reduction`、`width`、`height`、`format`、`quality`；glob 结果里没有 `ok`。这是固定 1.0.4 CLI 的 JSON 形状，不是当前 main 的 2.0.0 契约。

| 样例 | 输入 → 输出 | JSON reduction | 尺寸 | 核对 |
| --- | --- | --- | --- | --- |
| 大 PNG | 11,542,076 → 2,874,136 字节 | 75.1 | 2400×1600 → 2400×1600 | 无透明通道 |
| 透明 PNG | 110,618 → 4,496 字节 | 95.9 | 640×480 → 640×480 | 前后 `hasAlpha=true` |
| 极小 WebP | 96 → 812 字节 | **−745.8** | 96×64 → 96×64 | 增长 716 字节 |

总大小减少 8,773,346 字节，约 75.3%；负压缩那张仍算“命令成功”，所以必须单独读 `reduction`。本次没有缩宽，三张尺寸都没变；不能把这张表与 2026 年带 `--width 1200` 的旧记录混用。

用下面的命令回读尺寸和哈希，并用同一容器的字节比较确认原图没有被覆盖：

```bash
"$BIN" info "$D/input/b-alpha.png"
"$BIN" info "$D/out/b-alpha.webp"
shasum -a 256 "$D"/input/* > "$D/after.sha256"
cmp "$D/before.sha256" "$D/after.sha256"
shasum -a 256 "$D"/out/*
```

1.0.4 的 `info` 只接一个文件参数；传两个会报参数错误。透明样例的输入、输出都报告 640×480 和 `hasAlpha=true`。本轮还用同一 Sharp 抽取 `(left: 399, top: 100, width: 2, height: 1)` 的原始 RGBA 两像素，既不是凭 `hasAlpha` 推断，也没有扫描整图：

```bash
node -e '
const sharp = require(process.argv[1]);
const path = require("path");
Promise.all(process.argv.slice(2).map(async file => {
  const { data, info } = await sharp(file)
    .extract({ left: 399, top: 100, width: 2, height: 1 })
    .raw().toBuffer({ resolveWithObject: true });
  console.log(path.basename(file), info.channels, [...data]);
})).catch(err => { console.error(err); process.exit(1); });
' "$D/app/node_modules/sharp" "$D/input/b-alpha.png" "$D/out/b-alpha.webp"
```

分界两侧的结果是：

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

### 三种调用的 JSON 形状与失败信号

固定 1.0.4 时，`--json` 的外形随输入方式变化，不能只记一句“1.0.4 没有 index”：

- **glob，匹配两项及以上**：本文的 `"$BIN" "$D/input/*" ... --json` 匹配三张，返回数组。dry-run 的每项有 `input`／`output`／`inputBytes`／`dryRun`；实转的每项有转换结果和指标。本地这两种形态都没有 `index`、`ok`。
- **glob，只匹配一项**：像 `"$BIN" "$D/input/a-*.png" ... --dry-run --json` 这样是 glob、但只匹配一张时，1.0.4 返回的是**一个对象**，不是数组（本轮实测）。直接给单个文件路径也是一个对象。本文的 `preflight.cjs` 与 `postcheck.cjs` 只接受非空数组，因此只适用于本文的多项 glob 样本；拿单项结果去跑会以「预期非空的 glob 结果数组」安全停下，不把它算作可用的单项流程。单项时请自己读对象里的 `output` 并人工核对。
- **batch**：`img-convert batch jobs.json --json` 返回数组，实测项里有 `"index": 0`，再带输入输出、字节、`reduction`、尺寸、格式和质量。manifest 每项的 `input` 与 `format` 必填，`output` 可省并由工具推导；本地样例显式给出了输入和输出路径，另设 `"format": "webp"`、`"quality": 85`。故意省掉 `format` 时退出 1，stderr 报 `manifest item [0] missing required "format" field`，没有输出文件；补齐后才成功。batch 的 `index` 属于 batch，不要搬到普通 glob 或单文件结果上。

再看错误通道。本轮 `img-convert --version` 退出 1，stderr 是 `unknown option '--version'`；因此版本要从安装的 `package.json` 和 Skill 哈希回读。用 `"$D/input/*.jpg"` 做无匹配试跑时，退出 1，stdout **0 字节**，stderr 有两行 `Warning: no files matched ...` 和 `Error: no input files found`，输出目录仍无文件。这里不报固定字节数，因为警告里的临时路径长度会变。空 stdout 不能交给 `JSON.parse`，应把诊断显示给用户。

固定版随附 Skill 的 Exit Codes 还说明，部分文件转换失败时可能以退出码 1 结束但 stdout 仍有 JSON 结果数组；本轮的无匹配和缺 `format` 实验不属于这一形态。因此也不要把所有退出 1 粗暴写成“没有 JSON”。可靠顺序是：记退出码，读 stderr，检查 stdout 是否非空；只有非空时才按 glob（多项数组或单匹配对象）、单文件对象、batch 数组各自的外形解析，再核 schema 和每个路径。上面的后置检查只用于退出 0 且预检通过的这批 glob 输出。

## 让 Codex 按这一版去做的提示

在已核对固定 Skill 文件、临时 CLI 在 `PATH` 的测试环境里，可以这样请求。它对应本轮实际做过的 CLI 参数，所以没有加旧流程的宽度限制：

```text
使用已固定的 img-convert v1.0.4 Skill。先针对你指定的脱敏样例目录逐张运行 img-convert info，再对指定输入 glob 用 -f webp -q 85、独立输出目录和 --dry-run --json。
汇报计划输出和输出目录是否为空，并逐项检查 output：任意两个路径重复，或把大小写、Unicode 归一化后等价的路径，或任一目标已经存在，就立即停止并说明冲突，先让我改名或分目录；不要覆盖。只有我明确确认这份计划之后才继续。
继续时不要直接实转：在同一个连续步骤里重新运行一次 --dry-run --json，核对退出码为 0、stdout 非空、输出目录仍为空、新计划与已确认计划完全一致，再对新计划做同样的重复／等价／已存在预检；任何一项失败或计划有任何变化都停下，把新计划给我重看，不要写入。
全部通过才去掉 --dry-run，并立刻记下退出码和 stderr。注意 1.0.4 的普通 glob 匹配两项及以上是数组，只匹配一项和单文件都是对象，batch 才有 index；先核退出码、stderr 和 stdout 是否非空再按形状读取。实转后逐项确认每个 output 确实存在，再核对计划项数、结果项数和实际文件数一致。汇报每张输入输出字节、reduction、尺寸和 alpha，标出变大或异常的文件。不要覆盖原图，不读取或上传含隐私的图片；期间不要改动输入目录或输出目录。
```

但本轮没有发送这段提示给模型。**当前要保留本作 Skill 实战教程，还缺一次维护者亲自完成的真实 Codex 调用**：在普通授权测试环境用独立合成样例，确认 Codex 选中同名 Skill、在实转前拦住重复、大小写等价或已有的计划输出以及确认后的计划变化、按 1.0.4 的 JSON 形状汇报，并在实转后逐项核实文件，也没有把 `main` 的 v2 字段套在旧包上；保存脱敏终端及结果。不得用本轮 CLI 输出、旧截图或 AI 生成图冒充。

## 旧流程与历史截图：只保留为 2026-08-17 记录

下面保留七张仓库原有的历史截图，现只用来追溯旧范围和旧网址合并。它们不是 2027-01-01 的版本证据，也没有证明模型实际调用了固定 Skill。原目录的 `05-CLI与参数检查.png` 顶部含未脱敏的第三方联系邮箱，已从本文撤下图片引用和链接；原文件不改、不删，待维护者裁遮脱敏后再决定是否引用，不生成替代截图。

![GitHub 上的 dutchbase img-converter 公开仓库](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/01-img-converter公开仓库.png)

> 图片来源：[dutchbase/img-converter](https://github.com/dutchbase/img-converter)。这是旧 GitHub 页面截图，不代表当前清单或版本。

![skills 安装器识别出 img-convert](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/02-skills识别img-convert.png)

> 图片来源：CodexGuide 2026-08-17 历史记录。当前流程不用未固定的安装器，图中结果不能证明固定版本。

![仓库中的 img-convert SKILL 内容](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/03-img-convert-SKILL内容.png)

> 图片来源：2026-08-17 的旧 [dutchbase/img-converter](https://github.com/dutchbase/img-converter) GitHub 页面；它不是本轮固定的 `fbbd16b0` 文件。

![img-convert Skill 定向安装到 Codex](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/04-img-convert安装到Codex.png)

> 图片来源：CodexGuide 2026-08-17 历史记录，不是本轮安装结果。

当年的任务是限制 1200px，使用 `--width 1200 --quality 85 --format webp`，输出到单独的 `output` 目录。历史记录里的三张图片中，1800×1200 JPG 缩到 1200×800，560×560 PNG 和 550×368 WebP 保持尺寸；三者分别从 199,788、7,249、30,320 字节变成 102,198、6,218、36,282 字节。合计 237,357→144,698 字节，约减少 39.0%，其中重新编码的 WebP 增大 19.7%。这是旧记录的核算，三张输入来源和当时依赖无法完整固定，本轮没有把它们重跑，也没有把旧数字并入上面的新样例。

![dry-run 列出三张图片且输出目录为空](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/06-dry-run预演结果.png)

> 图片来源：CodexGuide 2026-08-17 历史记录。

![三张图片的批量转换 JSON 结果](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/07-批量转换JSON结果.png)

> 图片来源：CodexGuide 2026-08-17 历史记录；不要拿它的字段证明当前 JSON 契约。

![三组历史图片转换前后的尺寸和文件体积对比](../图片素材/07-Skills实战/03-批量图片压缩与格式转换Skill/08-转换前后对比.png)

> 图片来源：CodexGuide 2026-08-17 历史记录。这是旧结果的对照图，不是本轮生成的前后对比，也不是模型调用的证明。

## 维护者还需补的最小证据

CLI 的固定版本实验已经把命令、样例、哈希和结果写在文中；以下实拍不要求重做旧样本，也不要求展示真实账号或密钥：

1. 一份干净的临时目录和固定 `SKILL.md`／npm 1.0.4 版本回读，能看出没有使用 `main`、全局安装或真实用户图片。
2. dry-run 的三项、独立输出目录仍为空和预检通过；最好再留一张合成冲突（同名或只差大小写）被预检拒绝的画面，说明此时没有实转。确认计划、执行写入块后再拍实际转换的 JSON、后置检查、输出文件数、原图哈希不变，以及尺寸、alpha 和变大文件的检查。若保留 96→812，必须用本文同一生成器和已列版本；另一份生成器得到不同字节属于正常观察差异。
3. 一次真实 Codex 会话中的 Skill 调用：展示提示、Codex 选中 `img-convert` 的可见信息、它报告 dry-run、预检结果、实际转换和逐项文件存在性，并确认符合固定版本的 JSON 字段。截图只保留不含邮箱、工作区、用户路径和私钥的终端区域；不出现模型之外的私人内容。

不能满足第 3 项前，本文只主张“固定版 CLI 已隔离验证、Skill 文件被加载器识别”，不主张“Codex Skill 调用已实测通过”。旧图片保持原位，不作为新证据；05 在裁遮前不重新引用。

## 完成后检查

- 原图的数量、名称和转换前后的 SHA-256 没变；输出写在独立目录。
- 实转前，dry-run 的每个 `output` 已检查：不重复（含仅大小写或规范化后等价的路径）、不指向已存在文件；预检失败就改名或分目录。真正写入的那一块会先重新预演、核对新计划与已确认计划一致、确认输出目录仍为空并再次预检，任何一步失败就停；计划变了要人工重看再确认。实转后，计划数、结果数、实际文件数一致，且每一项输入／输出与计划对应。
- 按调用方式和固定版本读 JSON：1.0.4 的普通 glob 匹配两项及以上是数组、只匹配一项和单文件是一个对象（都没有 `index`／`ok`），batch 是带 `index` 的数组；先核对退出码、stderr 和 stdout 是否非空，不要空解析，也不要套用 2.0.0 的约定。
- 逐张核对尺寸、体积、alpha 和可视结果；负 `reduction` 的文件保留原图或单独重试。
- 透明通道存在不等于像素无损；JPEG 的输出更不应作为同样的透明度检查。
- 发布前单独检查 EXIF／GPS；默认会保留元数据，需要去除时处理工作副本。
- 动画、HEIC、SVG 等边界不在本次三张样例内；先 `info` 并读固定版本说明，不把未测范围写成保证。

## 常见问题

**为什么不能直接装当前 main 的 SKILL 再运行 npm 1.0.4？** 因为它们已分成 v2 与 1.0.4 两套契约：仓库 main 的 v2 说明写普通 glob 的 `index`／`ok`、无匹配退出 2 和拒绝原位输出；实装的 npm 1.0.4 普通 glob 结果没有 `index`／`ok`（只有 `batch` 子命令的数组项有 `index`），无匹配退出 1、stdout 为空、诊断在 stderr，也不拒绝把两个输入映射到同一个 `output`。实际 `--version` 还会以“unknown option”退出 1。混用后，照着说明解析或判断失败原因会错。

**为什么 dry-run 通过了，写入前还要重新预演？** 因为确认之后输入或输出目录还可能变：新增一张图可能让两个输入指向同一个输出，放一个同名文件会让目标已经存在。写入块会重新预演、和已确认计划逐字节比对、确认输出目录仍为空并再做一次预检，任何一项不通过就停。它只比对路径名字，不做文件系统锁，依赖你在写入期间独占这个输入目录和输出目录。

**输出目录能指向原图目录吗？** 不建议。1.0.4 文档和旧流程都把输出分到新目录，本轮也只验证了独立 `out`。若输出路径与现有输入同名，上面的预检会因目标已存在而退出 1；先改名或分目录重新预演。不要绕过检查，也不要把“命令退出 0”当作原图未被覆盖的证明。

**和 MCP 有什么区别？** 这个第三方项目也提供 MCP 服务，但本文没启动它、没连接客户端、没让模型调用。本文只核对固定 CLI 与只用于加载检查的 Skill 文件。MCP 配置见 [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)。

**想把自己的图片规则做成 Skill？** 见 [从零创建 Codex Skill](./04-从零创建Codex-Skill.md)。

## 参考资料

- [dutchbase/img-converter](https://github.com/dutchbase/img-converter)（第三方项目）
- [固定提交 `fbbd16b0` 的 SKILL.md](https://github.com/dutchbase/img-converter/blob/fbbd16b0e92d888d3eabc3dee505de1892079eb0/SKILL.md)
- [固定提交 `fbbd16b0` 的 package.json](https://github.com/dutchbase/img-converter/blob/fbbd16b0e92d888d3eabc3dee505de1892079eb0/package.json)
- [npm 元数据 @dutchbase/img-convert 1.0.4](https://registry.npmjs.org/@dutchbase%2Fimg-convert/1.0.4)
- [MIT License](https://github.com/dutchbase/img-converter/blob/main/LICENSE)
