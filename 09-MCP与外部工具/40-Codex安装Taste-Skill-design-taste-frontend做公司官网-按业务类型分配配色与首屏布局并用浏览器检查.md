---
id: codex-taste-skill
title: "Codex 安装 Taste Skill：用 design-taste-frontend 做公司官网，按业务类型分配配色和首屏布局，并用真实浏览器检查页面"
seo_title: "Codex 安装 Taste Skill：design-taste-frontend 做公司官网"
description: "Taste Skill 是第三方开源设计 Skill，让 Codex 做专业公司官网而不是千篇一律的落地页。本文按仓库 README、插件清单和 SKILL.md，说明它需要 Node 22+ 和 Chrome，怎么用插件市场或 npx skills 装进 Codex，生成页面时怎样按业务类型分配配色、字体和首屏，以及浏览器检查和收尾关卡会拦下哪些问题。"
lede: "先装好，确认 Codex 能读到这个 Skill；再看它会怎样决定业务类型、配色和检查流程。它是第三方项目，不是 OpenAI 内置功能。"
url: /guides/codex-taste-skill
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [CLI]
difficulty: 进阶
order: 40
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-13
date_modified: 2026-12-13
verified_on: 2026-12-13
tested_cli_version: 0.177.4
official_ref: https://github.com/Leonxlnx/taste-skill
keywords: [Codex Taste Skill, design-taste-frontend, Codex 前端设计 Skill, codex plugin add taste-skill, 去 AI 模板味]
related: [codex-hallmark-design-skill, codex-skills-install-guide, codex-skillspector-skill-security-scan, codex-ui-ux-pro-max-skill]
howto: true
faq:
  - q: Taste Skill 是 OpenAI 官方的 Skill 吗？
    a: 不是。仓库 Leonxlnx/taste-skill 由 GitHub 用户 leonxlnx 维护，许可证是 MIT。Codex 是 README 写明可以安装的对象之一，另外也支持 Claude Code。
  - q: 装的是哪个版本？
    a: 2026-12-13 在 Codex CLI 0.177.4 上用插件市场安装，插件列表显示 2.5.1，来源是 main 分支。仓库里另有 v2.5.2 到 v2.5.5 等分支，插件市场清单把来源写成 main，所以本文按 2.5.1 写。
  - q: 没有 Chrome 能用吗？
    a: 装可以装上，但页面检查要靠浏览器。README 写明脚本需要 Node 22+ 和已安装的 Chrome、Edge 或 Chromium；浏览器装在非常规位置时，设置 CHROME_PATH。ffmpeg 是可选的。
  - q: 以前装过这个仓库里的其他 Skill 怎么办？
    a: README 说这个仓库现在只保留 design-taste-frontend 一个 Skill。high-end-visual-design 等旧 Skill 移到了 Leonxlnx/taste-skill-classics，imagegen 系列移到了 Leonxlnx/imagegen-skills，安装名没有变。
---

# Codex 安装 Taste Skill：用 design-taste-frontend 做公司官网，按业务类型分配配色和首屏布局，并用真实浏览器检查页面

> 本文在线版：[codexguide.io/guides/codex-taste-skill](https://codexguide.io/guides/codex-taste-skill)

> 核对依据：第三方仓库 [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) 的 README、`CHANGELOG.md`、`.codex-plugin/plugin.json`、`.agents/plugins/marketplace.json`、`install.sh` 和 `skills/taste-skill/SKILL.md`。2026-12-13 通过 GitHub API 查询：128,705 星，许可证 MIT，`pushed_at` 为 `2026-12-11T15:48:29Z`（北京时间 12-11 23:48）。默认分支 main 上 README 和 `plugin.json` 写的版本都是 `tasteskill 2.5.1`，CHANGELOG 里 2.5.1 的日期是 2026-11-07。同一天在 Linux x86_64、Node 24.22.3、Google Chrome 157 的环境里，用独立的 `CODEX_HOME` 和 `codex-cli 0.177.4` 执行了插件市场安装，并用 `npx skills add` 把 Skill 复制进一个测试项目；还在测试项目里手动运行了分配配色的脚本和收尾关卡。没有登录 Codex，没有在 Codex 会话里让它生成页面，没有配图。

Taste Skill 是 **第三方** 维护的前端设计 Skill。README 的说法是：让编码代理做出 `figma.com`、`x.ai` 那种水准的专业公司网站，而不是拼出一个通用的落地页。它把这件事拆成了一套规则和一组 Node 脚本：先判断客户是哪类业务，再按业务类型分配配色、字体和首屏布局，最后在无头浏览器里按多种宽度检查页面。

同类的设计 Skill 站内已经写过 [Hallmark](../07-Skills实战/08-Codex安装Hallmark设计Skill-让页面少点AI模板味.md) 和 [UI UX Pro Max](./28-Codex安装UI-UX-Pro-Max-Skill-按产品类型生成设计系统再写界面.md)。Skill 的通用安装方式见 [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)。

## 先说结论

- **它解决的问题**：公司官网、落地页、产品页看起来像模板或“AI 做的”。Skill 的描述里直接写了这些触发场景，也写了它适用于静态 HTML/CSS，以及已有的 React、Next.js、Vue、Svelte、Astro 或 Tailwind 项目。
- **它的做法**：先按业务类型分类（`software`、`gaming`、`tech`、`product`、`service`、`place`），配色和字体用脚本分配，不让模型凭感觉挑；页面从一套系统样式和 starter 页面开始搭；交付前在真实浏览器里检查。
- **装法**：Codex 可以用插件市场两条命令安装，也可以用 `npx skills add`。本文两种都实际执行过，插件列表显示版本 2.5.1。
- **前提**：脚本需要 Node 22+ 和 Chrome、Edge 或 Chromium。README 写明它不安装别的东西，也不需要 API Key。
- **和 Hallmark、UI UX Pro Max 的分工**：三者都想减少页面的模板味。UI UX Pro Max 先按产品类型检索设计系统；Taste Skill 的特点是按业务类型分配，并带一套会返回 PASS、WARN、FAIL 的浏览器检查和收尾关卡。选哪个看你更需要哪一部分。

## 安装前准备

README 列出的运行条件：

| 项目 | 要求 |
|---|---|
| Node.js | 22 或更高，脚本都是普通的 Node 脚本 |
| 浏览器 | 已安装 Chrome、Edge 或 Chromium；装在非常规位置时设置 `CHROME_PATH` |
| ffmpeg | 可选，用于 `photos.mjs` 输出 WebP 和裁切手机版首屏照片 |
| API Key | 不需要 |
| 许可证 | MIT |

先在终端确认：

```bash
node --version
google-chrome --version   # 或 chromium --version
```

第三方 Skill 会带进脚本和说明文件，装之前可以先用 [SkillSpector](./07-Codex用SkillSpector扫描第三方Skill-提示注入与数据外泄检查.md) 扫一遍。`npx skills` 安装完成后也会提示：先检查 Skill，因为它们以代理的完整权限运行。

## 在 Codex 里安装

### 方式一：插件市场

README 的 “Codex plugin” 一节给出两条命令：

```bash
codex plugin marketplace add Leonxlnx/taste-skill
codex plugin add taste-skill@taste-skill
```

装完以后新开一个 Codex 会话，让 Skill 被加载。

2026-12-13 在 `codex-cli 0.177.4`、独立 `CODEX_HOME` 里执行的结果：

- 第一条输出 `Added marketplace taste-skill from https://github.com/Leonxlnx/taste-skill.git`。
- 第二条输出安装位置，末尾的版本目录是 `2.5.1`。
- `codex plugin list` 显示 `taste-skill@taste-skill  installed, enabled  2.5.1`，来源是 `ref main`。

插件清单 `.codex-plugin/plugin.json` 的 `skills` 字段是 `./skills/`，里面只有 `skills/taste-skill` 一个目录；这个 Skill 的 `name` 是 `design-taste-frontend`，所以在会话里认的是这个名字。

### 方式二：npx skills

README 安装一节的第一条命令：

```bash
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
```

在一个空的测试项目里加上 `-a codex -y` 执行后，安装程序显示 `design-taste-frontend (copied)`，写入 `./.agents/skills/design-taste-frontend`，里面有 `SKILL.md`、`assets`、`library`、`references` 和 `scripts`。项目根目录还多了一个 `skills-lock.json`，记录来源仓库和提交。

这种方式装在当前项目里，适合只想在某个网站项目中使用的情况。Skill 装在哪里、怎么在会话里点名调用，见 [Skills 安装指南](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)。

### 方式三：从克隆目录链接

README 还介绍了仓库里的 `install.sh`：它把 Skill 用符号链接装进代理的 Skill 目录，之后 `git pull` 就能原地更新。给 Codex 用时加 `--codex`：

```bash
git clone https://github.com/Leonxlnx/taste-skill.git
cd taste-skill
./install.sh --codex
```

脚本说明里写，`--codex` 链接到 `~/.codex/skills`；`--list` 列出安装名和目录的对应关系，`--uninstall` 移除指向这个仓库的链接。本文没有执行这种方式。

## 生成页面时它怎么做

`SKILL.md` 第 4 节 “The run” 把一次构建分成几步。下面按它的顺序讲，命令里的 `<skill>` 指 Skill 所在目录。

### 1. 先判断业务类型

`SKILL.md` 写，每次构建都从给客户的业务分类开始，分类写在计划的第一行，并声明在页面上（`<html data-type>` 和几个 `meta`）。

| 客户类型 | 例子 |
|---|---|
| software | App、SaaS、AI、开发者工具、金融科技应用 |
| gaming | 游戏、发布游戏的工作室 |
| tech | 硬件或科技设备，例如无人机、机械臂、键盘 |
| product | 其他实体产品或品牌，例如椅子、自行车、网上卖的咖啡豆 |
| service | 雇人提供服务的，例如诊所、律所、代理公司、工作室 |
| place | 顾客要到现场的，例如咖啡馆、面包店、餐厅、民宿、商店、健身房 |

它还规定：shader 特效、场景、循环动画、深色页面只给 software、gaming、tech 用；其他类型以照片、纯色、文字和真实图标为主。

### 2. 先写文案，再按屏规划

流程要求先用它的文案规则写完全部文案，再把页面规划成一屏一屏的区块：每个区块写清一个想法、配什么图、占一屏还是两屏。`SKILL.md` 的九条“house rules”里包括：首屏只放 hero，桌面 1440×900 下每个区块正好一屏或两屏；左右内容边缘对齐；图片下面不加说明文字。

文案规则也限制了可以假设的内容：除了新起的品牌名（要先搜索并保留结果），不能编造评价、引语、客户或数字。

### 3. 配色、字体和首屏用脚本分配

`SKILL.md` 的原话是 “Deal, never choose by taste”，也就是由脚本分配，而不是模型凭喜好挑。常用命令：

```bash
node <skill>/assets/layout/deal.mjs --type <page type> --has <photo,ui,film,object,setting> --history .taste-skill/layout-history.json
node <skill>/scripts/start.mjs deal --page <kind> --trade <trade> --history .taste-skill/history.json
node <skill>/scripts/start.mjs css --page <kind> --palette <id> --type <id> --radius soft --history .taste-skill/history.json
node <skill>/scripts/moments.mjs pick --page <kind> --count 1|2 --fits section,statement --photo --history .taste-skill/history.json
```

- `deal.mjs` 分配首屏布局。
- `start.mjs deal` 按行业给出三套配色和三组字体配对，规则是取第一个，只有和客户自己的标志或照片冲突时才换下一个。
- 客户有自己的品牌色时，改用 `start.mjs brand`。
- `moments.mjs` 分配页面上的“时刻”，每页一个，长页面两个。

这些命令会记录历史，所以不同页面的分配结果会不一样。

本文在测试项目里手动运行了 `start.mjs deal --page service --trade "law firm"`。输出先提示收尾关卡已在这个目录启动，然后列出三套为律所准备的配色，第一套是 `cool-white-slate`（浅灰底、青绿色强调色）；字体部分列出三组，其中 Hanken Grotesk 标注适合诊所、律所、咨询和代理公司。这只是脚本的一次输出，不代表 Codex 在会话里会按同样顺序执行。

### 4. 从 starter 开始搭

空目录会生成静态页面：把 `<skill>/assets` 复制到项目的 `assets`，从 `assets/starter.html` 开始。已有项目在自己的技术栈里做，组件沿用 starter 的结构和类名，工具包放进项目的公共目录；要求用 Next.js 时做静态导出，在构建后的页面上检查。

## 真实素材和动效边界

- **照片**：README 说要展示真实产品界面和真实照片。CHANGELOG 写，没有客户照片的实体产品、硬件或游戏，用同类物品的授权替代照片来展示，替代照片要在报告里列出。
- **图标**：规则要求用真实的全彩图标，不要自己画一个像某品牌标志的图形。`scripts/icons.mjs` 把图标解析成本地 SVG 文件。
- **署名**：图片下面不加说明，授权署名集中放在页脚一行。
- **动效**：shader 背景、滚动场景和程序生成的 3D 只给 software、tech、gaming 页面，有 WebGL 数量上限，并为手机和“减少动态效果”设置准备了静态回退。咖啡馆、面包店这类页面用照片。
- **禁止项**：`SKILL.md` 的 “Never” 一节列了滚动时逐个淡入的卡片、文字视差、劫持滚动、把图库照片冒充客户的产品或场所、页面自身设计里用紫色或淡紫色、复制参考网站的代码和素材，以及为了通过检查去改工具包文件。

## 浏览器检查与收尾关卡

`SKILL.md` 要求只用 Skill 自带的脚本检查，每个脚本启动一个无头 Chrome，逐个在前台运行。检查脚本会自己通过 http 在本机提供页面，不需要另开服务器。

```bash
node <skill>/scripts/copy-lint.mjs index.html --kind <kind>
node <skill>/scripts/consistency.mjs index.html --widths 1440,1024,820,768,390 --rhythm-widths 1440,820,768,390 --profile <dir> --page <kind> --category "<what is sold>" --primary "<main action>"
node <skill>/assets/layout/check.mjs --url index.html --profile <dir> --sizes 1440x900,1024x768,820x1180,768x1024,390x844 --shots shots/layout
node <skill>/scripts/shoot.mjs --url index.html --w 1440 --out shots/1440.png --profile <dir>
node <skill>/scripts/perf.mjs index.html --profile <dir>
```

README 的工具表写，`consistency.mjs` 在无头 Chrome 里按 1440、1024、820、768、390 渲染页面，对每条规则给出 PASS、WARN 或 FAIL，检查空的视觉区域、损坏的 shader、对比度下降、列没对齐等问题。

收尾关卡是 2.5.1 加入的：

```bash
node <skill>/scripts/gate.mjs --start index.html --kind <kind> --category "<what is sold>" --primary "<main action>"
node <skill>/scripts/gate.mjs index.html
```

它每次在 1440 和 390 运行检查器，在 320 宽度走一遍页面查溢出、重叠和点击区域，并运行文案检查。修完再跑，直到最后一行是 `GATE: PASS` 或 `GATE: OPEN`，最多三轮。认为某条 FAIL 是误报时，要把理由写进 `.taste-skill/waivers.json`，不能靠改检查来通过。

本文把未经修改的 `assets/starter.html` 复制成 `index.html`，在前面那次 `service` 分配之后运行了 `gate.mjs index.html`。关卡在无头 Chrome 里检查，约一分钟后最后一行是 `GATE: FAIL 34 (round 1 of 3)`，列出的问题包括 starter 里的占位链接指向不存在的区块、`<html lang>` 还是占位符、图片没有加载等。这是模板页本来就该被拦下的内容，说明关卡确实会在浏览器里逐项检查；本文没有让 Codex 生成一个完整页面再看它能否通过。

## 改版已有页面和已有项目

- **已有项目**：`SKILL.md` 写，已有项目在自己的技术栈里构建，开发服务器的地址或构建后的页面（例如 `dist/index.html`）可以交给关卡检查。
- **改版**：README 的 “Moved skills” 写，原来的 `redesign-existing-projects` 已经并入 `design-taste-frontend`，它会在改动之前先在真实浏览器里审查已有页面。

## 旧 Skill 去了哪里

README 说这个仓库现在只有 `design-taste-frontend` 一个 Skill，其他的移到了各自的仓库，安装名不变：

| 安装名 | 现在的位置 |
|---|---|
| `high-end-visual-design`、`minimalist-ui`、`industrial-brutalist-ui`、`gpt-taste`、`stitch-design-taste`、`design-taste-frontend-v1`、`design-taste-frontend-v2-experimental` | Leonxlnx/taste-skill-classics |
| `imagegen-frontend-web`、`imagegen-frontend-mobile`、`brandkit`、`image-to-code` | Leonxlnx/imagegen-skills |
| `redesign-existing-projects` | 并入 `design-taste-frontend` |
| `full-output-enforcement` | 已移除，README 推荐改看 Leonxlnx/unlazy |

以前按这些名字写的教程或提示词，如果找不到对应的 Skill，先看这张表。

## 常见问题

**版本为什么是 2.5.1？** 仓库有 `v2.5.2` 到 `v2.5.5` 等分支，但插件市场清单把来源写成 `main`，main 上的 README 和插件清单写的都是 2.5.1，本文实际安装到的也是 2.5.1。分支上的版本以后合进 main 时，以那时的 README 为准。

**装好以后 Codex 会自动按这些规则做页面吗？** 本文只确认了安装结果和脚本能运行，没有登录，也没有在会话里让 Codex 生成页面。会不会加载这个 Skill，取决于任务描述是否匹配它的描述，以及你在会话里怎么要求。

**检查不通过就一定不能交付吗？** `SKILL.md` 写，用户明确要求停下或按现状交付时，运行 `gate.mjs --done "<用户原话>"`，并在报告里列出仍然存在的 FAIL。最终由你决定。

## 相关阅读

- [Codex 安装 Hallmark 设计 Skill](../07-Skills实战/08-Codex安装Hallmark设计Skill-让页面少点AI模板味.md)
- [Codex 安装 UI UX Pro Max Skill](./28-Codex安装UI-UX-Pro-Max-Skill-按产品类型生成设计系统再写界面.md)
- [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)
- [Codex 用 SkillSpector 扫描第三方 Skill](./07-Codex用SkillSpector扫描第三方Skill-提示注入与数据外泄检查.md)

## 参考资料

- [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)
- [taste-skill CHANGELOG](https://github.com/Leonxlnx/taste-skill/blob/main/CHANGELOG.md)
- [skills/taste-skill/SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)
- [vercel-labs/agent-skills（npx skills CLI）](https://github.com/vercel-labs/agent-skills)
