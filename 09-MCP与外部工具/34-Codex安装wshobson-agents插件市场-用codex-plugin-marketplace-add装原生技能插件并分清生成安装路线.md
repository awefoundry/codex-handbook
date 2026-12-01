---
id: codex-wshobson-agents-marketplace
title: "Codex 安装 wshobson/agents 插件市场：用 codex plugin marketplace add 装好原生技能插件，分清原生安装和生成安装两条路线"
seo_title: "Codex 安装 wshobson/agents：原生技能与生成路线"
description: "wshobson/agents 是跨多个编程工具共用的 MIT 插件目录，不是 OpenAI 官方功能。本文说明 Codex 原生市场只收录带 SKILL.md 的本地插件，并记录 2026-12-01 在未登录 Linux 上装上 python-development 1.2.4 的命令输出。"
lede: "先加市场，再装带技能的插件。只有 agent 或命令、没有 SKILL.md 的插件不在 Codex 原生清单里，那条路要另外生成。"
url: /guides/codex-wshobson-agents-marketplace
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [CLI]
difficulty: 进阶
order: 34
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-01
date_modified: 2026-12-01
verified_on: 2026-12-01
tested_cli_version: 0.172.0
official_ref: https://github.com/wshobson/agents
keywords: [Codex wshobson agents, codex plugin marketplace add, Codex 插件市场, python-development 插件, Codex 技能插件]
related: [codex-skills-install-guide, plugin-development-marketplace, codex-compound-engineering-plugin]
howto: true
faq:
  - q: "这是 OpenAI 官方插件市场吗？"
    a: "不是。仓库是 wshobson/agents，许可证 MIT，版权声明为 Seth Hobson。Codex CLI 是 README 列出的宿主之一。原生市场在 Codex 里的名字是 claude-code-workflows。"
  - q: "codex plugin add 会把 93 个插件都装上吗？"
    a: "不会。2026-12-01 的检出里，Claude 源市场清单是 93 条，Codex 原生清单是其中 52 个带 skills/<name>/SKILL.md 的本地插件。这次只安装了 python-development@claude-code-workflows 1.2.4。"
  - q: "装上之后 agent 的 Markdown 会出现在提示词里吗？"
    a: "这次没有。未登录的 codex debug prompt-input 列出了该插件的 16 个技能，名称前缀是 python-development:。输出里没有 fastapi-pro、django-pro 或 python-pro。原生安装也没有在 CODEX_HOME 下创建 agents 或 skills 目录。"
  - q: "Verified 是这份免费目录的一部分吗？"
    a: "README 写它是另一个付费产品，由仓库维护者创办的 Major7 Apps 销售。免费目录仍是 MIT。本文不放购买链接，也不评价付费层的效果。"
---

# Codex 安装 wshobson/agents 插件市场：用 codex plugin marketplace add 装好原生技能插件，分清原生安装和生成安装两条路线

> 本文在线版：[codexguide.io/guides/codex-wshobson-agents-marketplace](https://codexguide.io/guides/codex-wshobson-agents-marketplace)

> 核对依据：第三方仓库 [wshobson/agents](https://github.com/wshobson/agents) 提交 `c96b5f6552dba32e4492307493ee613581430715` 的 README、[docs/harnesses.md](https://github.com/wshobson/agents/blob/c96b5f6552dba32e4492307493ee613581430715/docs/harnesses.md)、[docs/round-trip-results.md](https://github.com/wshobson/agents/blob/c96b5f6552dba32e4492307493ee613581430715/docs/round-trip-results.md) 的 Codex 部分，以及 [MIT 许可证](https://github.com/wshobson/agents/blob/c96b5f6552dba32e4492307493ee613581430715/LICENSE)。2026-12-01 的 GitHub API：`stargazers_count` 43,088，`license.spdx_id` 为 MIT，未归档，`pushed_at` 为 `2026-11-30T01:08:36Z`（北京时间 2026-11-30 09:08）。默认分支 `main` 最新提交就是上面的 SHA，提交者时间 `2026-11-24T14:32:25Z`，说明为 `docs: link Verified scorecards and waitlist from the README (#843)`。`pushed_at` 晚于这条提交。releases API 返回空列表。同一天 `npm view @openai/codex version` 为 `0.172.0`。命令在 Linux x86_64、Node.js v22.23.4、独立的 `HOME` 与 `CODEX_HOME`、未登录环境里运行。`codex --version` 为 `codex-cli 0.172.0`。没有打开交互式会话去调用技能，没有跑 `make generate`，没有执行 `gh skill install` 或 `npx skills add`，没有新增图片。

技能文件怎么放、三种安装方式怎么选，见 [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)。自己打包插件并用 marketplace 分发，见 [Codex 插件开发入门](../08-插件工作流/06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md)。另一套用 `codex plugin marketplace add` 装工程技能的例子，见 [Compound Engineering 插件](./31-Codex安装Compound-Engineering插件-装好38个Skills走完头脑风暴计划实现审查与沉淀.md)。

## 先说结论

[wshobson/agents](https://github.com/wshobson/agents) 是一份用 Markdown 写一次、再适配到多个编程工具的插件目录。README 列出的宿主是 Claude Code、OpenAI Codex CLI、Cursor、OpenCode、Antigravity CLI、GitHub Copilot 和 Pi。它不是 OpenAI 维护的官方市场。

README 写目录含 **93** 个插件，其中 **91** 个本地插件和 **2** 个外部条目；本地源有 **199** 个 agent、**185** 个技能、**103** 条命令。这些数字以 2026-12-01 读到的 README 为准。同一提交的 `docs/round-trip-results.md` 把 `gh skill install . --from-local` 的期望写成 **183** 个源技能。两处数字都留在原文里，本文没有逐个文件重数去裁定哪一个「才对」。

Codex 有两条路线：

| 路线 | 命令从哪来 | 装进去的是什么 |
| --- | --- | --- |
| 原生安装 | `codex plugin marketplace add wshobson/agents`，再 `codex plugin add <插件>@claude-code-workflows` | 原生注册表里的本地插件。注册表只含带 `skills/<name>/SKILL.md` 的插件 |
| 生成安装 | 克隆仓库后 `make generate HARNESS=codex`，再把生成的技能和 TOML agent 链到 `~/.codex/` | 适配器产出的 `.codex/skills/` 与 `.codex/agents/`。仅含 agent 或命令的插件走这条 |

2026-12-01 只跑了原生安装。生成安装按仓库文档写，没有在本机执行 `make`。

## 装之前准备什么

README 的 Codex 小节要求一台装有当前 Codex CLI 的终端。这次用的是 npm 上的 `@openai/codex@0.172.0`。`codex --version` 先打印一行警告：因为 `CODEX_HOME` 在 `/tmp` 下，它拒绝在临时目录里创建 PATH 别名，然后仍打印 `codex-cli 0.172.0`。没有登录。

同一天 `codex plugin --help` 列出的子命令是 `add`、`list`、`marketplace`、`remove`。`codex plugin marketplace add --help` 写明来源可以是本地路径、`owner/repo[@ref]`、HTTPS 或 SSH Git URL。`codex plugin add --help` 写明选择器是 `PLUGIN@MARKETPLACE`，或插件名加上 `--marketplace`。

仓库许可证是 MIT，版权行为 `Copyright (c) 2024 Seth Hobson`。Claude 源市场 `.claude-plugin/marketplace.json` 的 `owner.name` 也是 Seth Hobson，`metadata.version` 是 `1.7.1`。这是市场清单的版本。下面装到的 `python-development` 插件自己的版本是 `1.2.4`，两个数字不要合成一个。

## 加市场并装第一个插件

README 的 Codex CLI 命令是：

```bash
codex plugin marketplace add wshobson/agents
codex plugin add python-development@claude-code-workflows
```

2026-12-01 在独立 `CODEX_HOME` 里，第一条的输出是：

```text
Added marketplace `claude-code-workflows` from https://github.com/wshobson/agents.git.
Installed marketplace root: <CODEX_HOME>/.tmp/marketplaces/claude-code-workflows
```

市场名是 `claude-code-workflows`，不是 `wshobson/agents`。检出的 HEAD 与 API 上的默认分支最新提交相同，都是 `c96b5f6552dba32e4492307493ee613581430715`。

写入 `$CODEX_HOME/config.toml` 的是：

```toml
[marketplaces.claude-code-workflows]
source_type = "git"
source = "https://github.com/wshobson/agents.git"
```

第二条的输出是：

```text
Added plugin `python-development` from marketplace `claude-code-workflows`.
Installed plugin root: <CODEX_HOME>/plugins/cache/claude-code-workflows/python-development/1.2.4
```

随后 `config.toml` 多了：

```toml
[plugins."python-development@claude-code-workflows"]
enabled = true
```

`.codex-plugin/plugin.json` 写着 `version` 为 `1.2.4`，`skills` 为 `./skills/`，`license` 为 `MIT`，`keywords` 是 16 个技能目录名。缓存目录和源目录各有 38 个文件，相对路径一致，没有多出来的生成文件。缓存里有 `agents/`、`commands/`、`skills/`。`CODEX_HOME` 根下没有 `skills/`，也没有 `agents/`。

这个插件的源目录是 3 个 agent（`django-pro.md`、`fastapi-pro.md`、`python-pro.md`）、16 个技能目录、1 条命令（`python-scaffold.md`）。和 README 里「three agents, sixteen skills, and a scaffolding command」一致。

同一环境下、插件仍启用时，`codex debug prompt-input` 的 JSON 里能找到这 16 个技能，名称形如 `python-development:python-testing-patterns`。没有找到 `fastapi-pro`、`django-pro`、`python-pro`。这次没有把 JSON 里的工具说明当成「技能已经在对话里跑过」。

## 原生安装能装什么、不能装什么

harnesses.md 的 Native install 写：原生注册表只包括带 `skills/<name>/SKILL.md` 源文件的本地插件；只有 agent 或只有命令的插件走生成路线。

2026-12-01 对这次检出的核对：

| 位置 | 数量 |
| --- | --- |
| `.claude-plugin/marketplace.json` 的 `plugins` | 93 |
| 其中 `source` 为 `git-subdir` 的外部条目 | 2（`pensyve`、`deja-vu`） |
| `plugins/` 下的本地插件目录 | 91 |
| 至少有一个 `skills/<name>/SKILL.md` 的本地插件 | 52 |
| `.agents/plugins/marketplace.json` 的 `plugins` | 52，与上一行的名字集合相同 |
| `codex plugin list` 数到的插件行 | 52 |

没有 `SKILL.md` 的 39 个本地插件不在这份 Codex 注册表里。对其中一个试装：

```text
codex plugin add tdd-workflows@claude-code-workflows
```

退出码 1，输出是：

```text
Error: plugin `tdd-workflows` was not found in marketplace `claude-code-workflows`
```

所以「仓库里有这个插件目录」和「`codex plugin add` 找得到它」是两件事。要装只有 agent 或命令的插件，用下一节之外的生成路线。

原生清单暴露的是 `plugins/<name>/skills/` 里的源技能。harnesses.md 写：技能正文超过 8 KB 时，Codex 会在加载时截断；生成出来的副本会把超长正文拆进参考文件。这次原生安装把源目录原样复制进缓存，没有在 `~/.codex/agents/` 放 TOML。

## 8 KB 技能正文上限

README 的 Codex 小节写：原生安装读的是原始技能正文；生成副本会把超长正文拆成参考文件，以符合 8 KB 预算。harnesses.md 的能力矩阵把 Codex 的 Skill body hard cap 写成 **8 KB**，降级表写超过 8 KB 的技能正文会拆进 `references/details.md`。

这次装到的 `python-development` 里，16 个 `SKILL.md` 都没有超过 8192 字节。最大的是 `skills/python-anti-patterns/SKILL.md`，8161 字节。部分技能在源目录里已经带有 `references/`，例如 `python-design-patterns/references/details.md` 为 10996 字节。这些参考文件随原生安装一起复制，不是这次 `codex plugin add` 新拆出来的。

没有启动 Codex 会话，因此没有观察到「加载时被截断」的界面或日志。8 KB 上限按仓库文档记录。生成路线会把超长正文拆开，见下一节；那一步没有在本机跑过。

## 生成安装

harnesses.md 写生成的 Codex 树在 `.codex/skills/` 和 `.codex/agents/`，并且被 gitignore。需要时在仓库根执行：

```bash
make generate HARNESS=codex
```

`docs/round-trip-results.md` 的 Codex 部分接着写：

```bash
mkdir -p ~/.codex/skills ~/.codex/agents
ln -sf /path/to/claude-agents/.codex/skills/* ~/.codex/skills/
ln -sf /path/to/claude-agents/.codex/agents/* ~/.codex/agents/
```

文档示例里的目录名写成 `claude-agents`。README 的克隆示例是 `gh repo clone wshobson/agents ~/agents`。链到本机时，把示例路径换成你实际克隆的位置。Codex 读取 `CODEX_HOME`；未设置时，用户目录是 `~/.codex/`。

同一节写 `AGENTS.md` 会在从仓库根运行 `codex` 时被自动读取，并给出 `codex doctor | head -40`。更深的检查是交互会话里用 `/skills`，再点名一个生成的技能。文档写这一步要交互使用。本文没有克隆后执行 `make`，没有做符号链接，也没有开交互会话。

适配器表里还有模型别名的映射。同一份 harnesses.md 把 agent 的 `model: opus` 和 `model: fable` 写成映射到 `gpt-5.5`。这是该仓库矩阵里的写法。本文没有拿这张表去对 Codex 当前可选的模型列表，也不把表里的模型名当成安装插件之后就会切换的默认模型。

## 只想装一个技能

README 的 Skills only 写：用 GitHub CLI 的 `gh skill`，或 `npx skills`，可以只装一个技能，不带上插件的 agent、命令或 hooks。示例是：

```bash
gh skill install wshobson/agents python-testing-patterns
npx skills add wshobson/agents --skill python-testing-patterns
```

`gh skill` 需要 GitHub CLI 2.90 或更新。`npx` 那条需要 Node.js 和 npm。harnesses.md 补充：两个安装器都把技能装在**裸技能名**下；`gh skill` 列表里的 `<plugin>/` 前缀只是显示。选择器用 `python-testing-patterns`，或完整的 `plugins/...` 路径。`python-development/python-testing-patterns` 不是有效选择器。

同一节写：仓库如果发布了 Release，`gh skill` 会装最新 Release；没有 Release 时才跟踪 `main`。该仓库写明自己不发布 Release，因此安装跟踪 `main`。2026-12-01 的 releases API 返回空列表，和这句话一致。一旦以后发布了 Release，`gh skill` 会停在那个 tag，直到下一个 Release。这是文档里的行为说明，不是对未来版本的预测。

本机 `gh version` 是 `2.103.0`（2026-10-21），满足 2.90 的下限。没有执行 `gh skill install`，也没有执行 `npx skills add`。

## 怎么挑插件、怎么卸载，以及付费 Verified 与免费目录的边界

README 的 Quick start 用四行举例，完整名单指向 `docs/plugins.md`：

| 插件 | README 写的用途 |
| --- | --- |
| `python-development` | Python、Django、FastAPI、测试和打包 |
| `javascript-typescript` | JavaScript 和 TypeScript 开发与项目搭建 |
| `developer-essentials` | 代码审查、调试、Git 和测试模式 |
| `security-scanning` | 安全审查、依赖检查和代码扫描 |

原生路线只能从上面那种「注册表里有」的插件里选。`codex plugin list` 会打印当前市场里每一行的安装状态。2026-12-01 加完市场、只装了 `python-development` 时，这一行是 `installed, enabled`，版本 `1.2.4`，其余行为 `not installed`。

卸载这条已安装的插件：

```bash
codex plugin remove python-development@claude-code-workflows
```

同一天的输出是下面这一行，退出码 0：

```text
Removed plugin `python-development` from marketplace `claude-code-workflows`.
```

之后 `codex plugin list` 里它变成 `not installed`。`codex plugin marketplace list` 仍显示 `claude-code-workflows`。`config.toml` 里还留着市场来源，插件的 `enabled` 段没有了。`marketplace remove` 出现在 `codex plugin marketplace --help` 里。这次没有执行它，所以市场源还在。

README 开头有一段 Verified：由仓库维护者创办的 Major7 Apps 销售的付费层，和这份继续更新的免费目录分开。免费目录的许可证仍是 MIT。本文不放购买或候补链接，也不把付费层的分数写成使用免费插件的依据。

## 常见问题

**市场加好了，`plugin add` 说找不到名字。** 先看 `codex plugin list` 里的市场名是不是 `claude-code-workflows`，以及这个插件是否出现在那 52 行里。目录在 `plugins/` 下、但没有 `skills/<name>/SKILL.md` 的，原生命令会报 not found。那是生成路线的对象。

**装完希望子代理文件出现在 `~/.codex/agents/`。** 原生安装这次没有创建这个目录。TOML agent 在 harnesses.md 和 round-trip 文档的生成路线里。生成步骤本文没有跑。

**技能正文很长，会不会被截断。** 仓库写 Codex 的上限是 8 KB，超长正文在加载时截断，生成副本会拆参考文件。这次 `python-development` 的 `SKILL.md` 都没有超过 8192 字节，也没有在会话里加载，所以没有截断样本。

**和 Compound Engineering 怎么分。** 那是另一个仓库、另一套技能名。两边都可以用 `codex plugin marketplace add`，市场名和插件名不要混用。

## 参考资料

- [wshobson/agents](https://github.com/wshobson/agents)
- [docs/harnesses.md](https://github.com/wshobson/agents/blob/c96b5f6552dba32e4492307493ee613581430715/docs/harnesses.md)（提交 `c96b5f6552dba32e4492307493ee613581430715`）
- [docs/round-trip-results.md](https://github.com/wshobson/agents/blob/c96b5f6552dba32e4492307493ee613581430715/docs/round-trip-results.md)
- [LICENSE](https://github.com/wshobson/agents/blob/c96b5f6552dba32e4492307493ee613581430715/LICENSE)
- [Developer commands：codex plugin](https://learn.chatgpt.com/docs/developer-commands)
