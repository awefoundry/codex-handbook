---
id: codex-cli-skill-not-triggering
title: "Codex CLI 装了 Skill 却没生效：用 /skills 和点名调用分清没发现、没触发和执行失败"
seo_title: "Codex CLI Skill 不生效：/skills、SKILL.md 与隐式调用排查"
description: "Skill 列不出来、只有点名才用、或者看似调用了却没完成，是三类不同问题。本文按 OpenAI 官方文档和 Codex CLI 0.179.0 的隔离样本，拆开检查启动目录、配置禁用、描述省略、同名技能与执行依赖，并给出显隐对照复测。"
lede: "先别改 Skill 正文。先确认它有没有被发现，再看是模型没有自动选、点名没有带入，还是已经带入却在执行时失败。/skills 是选择器，不是调用日志。"
url: /guides/codex-cli-skill-not-triggering
status: published
section: guides
category: K-troubleshooting
topic: 故障排查与恢复
content_type: 排障
source_tag: 官方功能
entry_tags: [CLI, Skills]
difficulty: 进阶
order: 12
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-30
date_modified: 2026-12-30
verified_on: 2026-12-30
tested_cli_version: 0.179.0
official_ref: https://learn.chatgpt.com/docs/build-skills
keywords: [Codex Skill 不生效, /skills, SKILL.md, allow_implicit_invocation, 同名技能, Codex Skills]
related: [codex-skills-install-guide, create-codex-skill, codex-skill-evals]
howto: true
faq:
  - q: "点了 /skills 里的一个 Skill，就能说明它已经运行了吗？"
    a: "不能。官方文档说，/skills 用来浏览并按名称选中技能，选完后还要发出实际请求。技能上下文被插入、SKILL.md 被读取、模型开始执行、命令成功并产出结果，是不同层次的状态。要看后面的工具记录和实际文件或命令结果。"
  - q: "装了 Skill，但 /skills 里没有，是不是名称写错了？"
    a: "先别怪名称。/skills 是交互选择器；里面没有时，先确认会话从哪个目录启动、技能是否在官方列出的扫描位置、客户端是否相同，以及 config.toml 有没有禁用。官方说的初始列表预算发生在模型看到的提示词那一层，不能拿来解释 /skills 菜单里缺项。"
  - q: "装了 Skill，/skills 能看到，模型却不会自动选，为什么？"
    a: "模型每轮看到的是初始技能列表，不是 /skills 菜单。从 CLI 0.176.0 起，初始列表默认只给名称和位置、不给描述，并受上下文预算约束。省略描述不会删掉名称；omit_skill_descriptions = false 只把描述放回初始列表，不会把名称加回来，也不解决 /skills 菜单缺项。"
  - q: "设置了 allow_implicit_invocation: false 就不能再点名用了吗？"
    a: "不是。官方文档写明 false 只关闭根据请求自动选择，显式用 $skill 仍可调用。本文隔离样本里，设置后该技能从 prompt-input 的自动可用列表消失了；这只能说明它不再出现在自动列表，不能据此说点名也失效。"
  - q: "同名 Skill 会不会自动合并，最后留下哪一份？"
    a: "不会合并。官方文档写明同名技能可以同时出现在选择器里。本文在隔离仓库用用户目录和项目目录各放一份 shared-skill，prompt-input 确实列出两条不同路径。请按路径区分，不要按名称猜哪份生效。"
---

# Codex CLI 装了 Skill 却没生效：用 /skills 和点名调用分清没发现、没触发和执行失败

> 核对依据：2026-12-30 阅读 OpenAI 文档 [Build skills](https://learn.chatgpt.com/docs/build-skills) 与 [Slash commands](https://learn.chatgpt.com/docs/cli/slash-commands)。同日查看一个 Windows 用户报告 [openai/codex #71625](https://github.com/openai/codex/issues/71625)，它说 Skill 没生效时很难分清没找到、没加载还是没有采用。这是单个用户的反馈，不是官方版本公告，也不是普遍故障结论。
>
> 另在 macOS 的隔离 `HOME`、独立 `CODEX_HOME` 和临时 Git 仓库里检查了 `codex-cli 0.179.0` 的发现结果。没有登录，没有向模型发送请求，没有打开 `/skills` 交互菜单，也没有确认某个 Skill 真正执行成功。文中 `tested_cli_version` 只对应这份发现验证。

Skill 是一组按需读取的指令。Codex 先看到可用技能目录，选中后才读 `SKILL.md` 正文。因此「我装了目录」和「它已经按我的意思做事」之间，至少隔着发现、触发和执行三道门。先保留当前目录、客户端、版本和完整提示词，再按下面顺序查。

## 固定启动目录与客户端

先确认你是在哪个客户端、哪个启动目录里看这份 Skill。CLI 和 IDE 会话、桌面端、不同工作区都可能给出不同的可见范围。最省事的对照是：在报错的那个会话或终端里问清当前工作目录，再回到同一位置启动新会话。

官方文档列出的本地和系统扫描位置：

| 位置 | 路径 | 什么时候需要看 |
| --- | --- | --- |
| 当前项目目录 | `$CWD/.agents/skills` | 只给某个模块用的技能 |
| 仓库内上层目录 | 从当前目录到 Git 仓库根之间各级的 `.agents/skills` | 多个子项目共享的技能 |
| 仓库根 | `$REPO_ROOT/.agents/skills` | 供仓库任意子目录使用 |
| 用户目录 | `$HOME/.agents/skills` | 跨仓库使用 |
| 管理员目录 | `/etc/codex/skills` | 机器或容器统一提供 |
| 系统内置 | 客户端自带 | 不随项目目录变化 |

官方还说可以跟随符号链接指向的技能目录。每个技能目录里的 `SKILL.md` 必须有 `name` 和 `description`。如果压缩包解到了上一级，或者把 `SKILL.md` 多套了一层目录，不能凭目录层级就断定会话没发现它；隔离样例里多套一层的目录仍能被列出。先确认真正保存 `SKILL.md` 的位置、是否落在官方扫描范围内，再看当前会话实际列出的结果。

本文的隔离样本从一个 Git 仓库的 `sub/` 启动。根目录的 `root-skill` 和启动目录的 `sub-skill` 都进入了模型可见输入；在根目录之外再启动，当然不能期待同一套项目路径仍然存在。这个结果来自 `codex debug prompt-input`，不是交互菜单。

## 列表缺失查范围和禁用

「列表里没有」要先分清是哪个列表。`/skills` 是交互客户端里给你选技能的选择器；模型每轮开始时看到的是另一份初始技能列表。在 CLI 0.179.0 的快照里，可以用 `codex debug prompt-input` 观察进程准备把哪些条目交给模型，它不是 `/skills` 菜单的截图。`/skills` 里缺条目，查扫描范围和禁用；选择器里有、模型初始列表里没有，才去查描述省略和预算。

`/skills` 选择器里缺条目时按顺序查：

1. **目录和客户端**：是不是在另一个工作树、子目录、IDE 项目或另一台机器上？用户目录的技能会不会没有随仓库带过去？
2. **显式禁用**：官方支持在 `config.toml` 里关闭而不删除。每条只能用一个选择器，`path` 是某个 `SKILL.md` 的绝对路径，`name` 会匹配所有同名技能；多条都匹配时，最后一条生效。

```toml
[[skills.config]]
path = "/path/to/skill/SKILL.md"
enabled = false
```

3. **扫描范围与实际结果**：把技能放在更深的子目录，或者多套一层目录，都不能凭目录层级推断它会不会被发现；判断以当前客户端实际列出的结果和官方扫描范围为准，不要先归到预算。

`/skills` 里有，但模型初始列表里少了描述或条目，再看下面两项：

4. **描述有没有进入初始列表**：从 CLI 0.176.0 起，模型初始列表默认只给名称和位置，不给描述，目的是减少无关描述触发技能。若你的任务只能从描述里看出属于它，给技能换成描述任务的名称，或在请求里显式点名。要让 CLI 把描述放回模型初始列表，可以在配置里加下面的开关，然后重启 Codex：

```toml
[features]
omit_skill_descriptions = false
```

这个开关只把描述放回模型初始列表，不是用来恢复缺失名称或菜单条目的开关；`/skills` 选择器缺项要回去查扫描范围和禁用。

5. **初始列表预算**：官方文档说，初始技能列表默认最多占模型上下文窗口的 2%；如果上下文窗口未知，上限按 8,000 字符算。加回描述也占这份预算。超出时会先缩短描述，还不够会省略部分技能并给出警告。这个限制不作用于选中后读取的 `SKILL.md` 正文。

预算和描述省略都发生在模型初始列表；`/skills` 菜单缺项不能靠这两条解释。名称不容易说明用途时，再考虑改名或显式点名。

## 点名可用但自动不选

「点名能用、我不想每次点名」与「点名也不能用」要分开。

官方把调用分成两类：在 CLI 或 IDE 里输入 `/skills` 选择，或用 `$` 提及技能，属于显式调用；默认情况下，模型可以在 `name` 与任务匹配时自行选择，属于隐式调用。

如果显式点名后有效，但自然语言请求不选它，先查三处：

- **名称和描述是否说清何时用**：从 0.176 起，CLI 的初始列表只带名称和位置。`release` 这种名字不如 `write-release-notes` 能说明任务；描述再清楚，也可能没有进入默认列表。
- **是否关闭了隐式调用**：在技能目录的 `agents/openai.yaml` 里写下面这组嵌套字段，复制时保留缩进：

  ```yaml
  policy:
    allow_implicit_invocation: false
  ```

  如果文件里已经有 `policy:`，把 `allow_implicit_invocation: false` 加在那个已有块下面，不要再写第二个 `policy:`。官方文档写明，这只关闭自动选择，显式 `$skill` 仍然可用。本文隔离样本设置后，模型可见的 `prompt-input` 列表不再包含该条；这是关闭自动采用的一条证据，不是点名执行测试。
- **实际请求有没有给出任务边界**：前面任务很多、当前计划很长时，模型可能顺着上下文继续做，没有把这条请求当成触发该技能的任务。把本轮目标、文件范围、成功标准写清楚，再比较「自然语言一次」和「`$skill` 点名一次」的结果。

还有一步很容易误读：`/skills` 是选择器。按官方 Slash commands 文档，选中后是插入技能上下文，下一步请求才会使用它。它不是执行记录。选完还要发任务，并检查模型是否真的读取指令、调用工具、完成改动。

## 同名与迁移遗留工具

同名不等于覆盖。官方文档写明，两个技能共享同一个 `name` 时不会合并，两者都可以出现在选择器里。你在 `$HOME/.agents/skills` 和项目 `.agents/skills` 各放一份 `shared-skill`，选择器里可能看到两条同名条目，只能靠后面的路径区分。

本文的隔离样本正是如此：一份来自用户目录，一份来自项目目录，两份都被列在 `codex debug prompt-input` 里，各自的描述和路径不同。只改项目那份，不能证明会话用了哪一条；要针对实际列出的条目核对。若确认某份不该使用，优先按绝对路径禁用那一份，而不是用 `name` 把同名技能一并禁用。

从别的工具或旧流程迁移来的名字也可能混在列表里。先记录完整的名称、来源路径和是否由当前会话加载，再决定删除或禁用。不要因为两个名字看起来一样，就认定旧指令已经迁移成功；也不要仅凭 `SKILL.md` 字面在磁盘上存在，就认定当前客户端正在读它。

## 做两轮显隐对照复测

把「模型会不会自己选」和「点名之后能不能做对」拆成两轮，且每轮只改一个变量：

1. **自然语言轮**：只写任务、目标和约束，不出现技能名。例如「按团队发布检查单核对这次变更，列出要补的检查」。记录客户端、工作目录、模型报告看到的技能、有没有读取 `SKILL.md`、调用了哪些工具。
2. **点名轮**：在原任务前加上 `$write-release-notes`（换成你的技能名），其余条件不变。记录是否读到正文、是否执行了它要求的命令，以及最终文件或命令输出。
3. **看作出的结果**：成功不是回复里写了「已按技能处理」，而是目标产出存在且符合检查项。要固定退出码、输出和评分方式，可以参考 [Codex 用 Evals 系统测试 Skill](../07-Skills实战/12-Codex用Evals系统测试Skill-先定义成功标准再用codex-exec-json做确定性检查与量表评分.md)。

这两轮是显隐对照，不是正反例：自然语言轮不点名，观察模型会不会自己选；点名轮只多一个 `$skill`，观察显式调用能不能带对。若要补一个应跳过的反例，可以另开一轮把该技能用 `[[skills.config]]` 禁用，确认它从 `prompt-input` 的初始列表消失；或者把会话换到仓库之外的目录，确认仓库内技能不再出现。反例仍然出现时，先查扫描范围和配置，不要归到模型选择。

| 现象 | 更像哪一层 | 先做什么 |
| --- | --- | --- |
| `/skills` 选择器里没有名称 | 发现 | 核对启动目录、客户端、扫描范围和 `config.toml` 禁用；不要先归到初始列表预算 |
| `/skills` 有，但模型初始列表里没带描述 | 触发 | 改名说清用途、显式点名，或用 `omit_skill_descriptions = false` 把描述放回初始列表 |
| 看不到描述的技能，点名才用 | 触发 | 改名或写清任务，必要时显式点名；检查隐式调用策略 |
| 点选后仍没按技能做 | 带入或执行 | 看后续实际请求、`SKILL.md` 是否被读取、工具是否调用 |
| 技能读到了，但中间命令失败 | 执行 | 看失败的命令和工具依赖，不当作「没发现」处理 |
| 同名条目有两条 | 发现与歧义 | 按路径区分，只禁用不该用的那份 |

官方文档说明，技能可以在可选元数据里声明工具依赖。缺少可用依赖时，应查对应工具是否装好、连接和授权；它不是目录扫描失败的证明。反过来，如果 `SKILL.md` 已经进入对话，改它的 `description` 也不会修复一个已经失败的命令。

本文隔离验证的完整范围是：临时仓库放根、子目录、用户目录样例，以及一个多套一层目录的 `nested-skill`，将 `omit_skill_descriptions = false` 写入隔离配置，从子目录跑 `codex debug prompt-input`；输出包含 `root-skill`、`sub-skill`、两条路径不同的 `shared-skill` 和 `nested-skill`。仅给 `root-skill` 加 `allow_implicit_invocation: false` 后，该条从模型初始列表消失；`shared-skill` 没有改动。没有安装私有技能，没有登录账号做模型调用，也没有把选择结果当作执行结果。完整复测时请把私有技能名和本机用户名遮掉。

## 下一步

先读技能安装和目录结构，再用一份最小样例确认能被当前会话看到：[Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)。如果要自己写描述和触发边界，见 [从零创建 Codex Skill](../07-Skills实战/04-从零创建Codex-Skill.md)。把「自然语言不选、点名才用、点名也做不对」分别记下来，再决定改目录、改配置还是改任务。

## 参考资料

- [Build skills](https://learn.chatgpt.com/docs/build-skills)
- [Slash commands：/skills](https://learn.chatgpt.com/docs/cli/slash-commands#use-skills-with-skills)
- [openai/codex #71625](https://github.com/openai/codex/issues/71625)（2026-12-30 北京时间的单个用户报告，未复现）
