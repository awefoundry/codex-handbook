---
id: import-from-claude-code-cursor
title: 从 Claude Code 或 Cursor 迁移到 Codex：用 /import 导入配置，逐条核对 Claude Code Hooks
seo_title: 从 Claude Code／Cursor 迁移到 Codex：/import 导入配置与对话
description: 用 /import 迁移设置、项目和近期对话。遇到 Hooks 显示已导入但规则没生效时，按事件、匹配器、每条处理命令和信任状态核对。
lede: 先用 /import（或桌面端 Settings → Import）把能搬的搬过来，再按官方清单把权限、MCP、Hooks 和命令模板核对一遍；Claude Code 的 Hooks 还要逐条看转换器有没有把它写进文件。
url: /guides/codex-import-from-claude-code-cursor
status: published
section: guides
category: B-install-login
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 基础
order: 15
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-25
verified_on: 2026-12-25
official_ref: https://learn.chatgpt.com/docs/import
keywords: [Claude Code 迁移 Codex, Codex /import, CLAUDE.md 转 AGENTS.md, Cursor 迁移 Codex, Codex 导入配置, Claude Code Hooks 导入, PreToolUse, hooks.json, if, args]
related: [agents-md, codex-custom-prompts-to-skills, create-codex-skill, mcp-getting-started, hooks-guide]
howto: true
faq:
  - q: 桌面端和 CLI 能从哪些 agent 导入？
    a: 官方写明：ChatGPT 桌面端可从 Claude Code、Claude Cowork、Cursor 导入；Codex CLI 可从 Claude Code 或 Cursor 导入。CLI 对话发现上限是最近 30 天内最多 50 条。
  - q: 连接本地 daemon 或远程服务器时，/import 读哪台机器？
    a: Import 页写，连接到本地 daemon 或远程服务器时，Codex 在那台服务器上查找用户设置和近期对话，也会检查当前项目目录（如果有）。Developer commands 写，Codex 读取并导入运行 daemon 或服务器的那台机器上的文件。任务还在执行时要等任务结束后再开始导入。
  - q: 导入会不会覆盖或删掉我现有的 Codex 配置？
    a: "不能一概说不写入。官方原句 “Importing doesn’t change or delete your existing agent setup” 说的是源侧 agent 的现有设置不改、不删。目标 Codex／ChatGPT 侧会接收你勾选的内容：0.180.0 对已有 config.toml 只补缺失键，不会整份覆盖已有值；目标 hooks.json 已有非空内容时，转换器也不会写入。仍应先备份并比较差异。"
  - q: /import 显示 Hooks 已导入，为什么有的规则没生效？
    a: "0.180.0 的 Claude Code Hooks 转换器只接受 matcher/hooks 组和 command 处理器；处理器带 if、args 等额外字段，或开启了 async，会被跳过且不单独报数。上游 issue #70460 里同一个 PreToolUse 下一条普通、一条带 if，汇总显示 1 imported, 0 failed，但 hooks.json 里只有普通那条。这是上游报告，不是官方已宣布的修复。"
  - q: 导入后的 Hooks 要在哪里确认、启用？
    a: 用户级看 $CODEX_HOME/hooks.json，受信任项目看 .codex/hooks.json。非托管 Hook 要在 /hooks 里按当前定义审阅并信任后才会运行；定义改过也要重新信任。项目级 hook 只在受信任的项目层加载。
  - q: 可以把 if 或 args 删掉让导入成功吗？
    a: "不建议。if 是权限规则条件，用来缩小这条 Hook 的适用范围，删掉可能扩大触发面；args 是参数与执行方式：存在时 Claude Code 把 command 当可执行文件，直接传入 args、不经过 shell，删掉可能丢参数，也会改变命令的解释方式。请按 Codex Hooks 文档重写等效规则，或留在源侧维护；不要只为了通过转换器就删字段。"
---

# 从 Claude Code 或 Cursor 迁移到 Codex：用 /import 导入配置，逐条核对 Claude Code Hooks

> 本文在线版：[codexguide.io/guides/codex-import-from-claude-code-cursor](https://codexguide.io/guides/codex-import-from-claude-code-cursor)

> 核对依据：2026-12-09 打开的 [Import from another agent](https://learn.chatgpt.com/docs/import) 和 [Developer commands](https://learn.chatgpt.com/docs/developer-commands) 的 `/import` 一节，以及 [What’s new](https://learn.chatgpt.com/docs/whats-new) 里标注 2026-08-11 的导入条目（Import 页正文口径一致）。GitHub Release [rust-v0.140.0](https://github.com/openai/codex/releases/tag/rust-v0.140.0) 的 `published_at` 为 `2026-06-15T21:06:37Z`（北京时间 2026-06-16 05:06），发布说明写加入 `/import`，当时面向从 Claude Code 选择性导入。2026-12-25 另外核对了 [Hooks](https://learn.chatgpt.com/docs/hooks) 文档、[issue #70460](https://github.com/openai/codex/issues/70460) 与 [rust-v0.180.0 的 `hooks_cla.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/external-agent-migration/src/hooks_cla.rs)。文中「我的用法」是操作顺序建议，不是官方强制流程。本文没有在本机安装 Claude Code 或 Cursor，没有做端到端导入，也没有执行 `/import` 或给任何 Hook 授信。没有新增图片。

已经在 Claude Code 或 Cursor 里攒了一套项目规则、斜杠命令、MCP 和近期对话时，换到 Codex **不必从零重写**。官方提供统一的导入流：桌面端走 **Settings → Import**，CLI 走 **`/import`**。

这篇讲清三件事：**能搬什么、怎么搬、搬完必须查什么**。其中 Claude Code 的 Hooks 最容易出现“显示导入成功，但有的规则根本没进文件”，后面用单独一节按处理器逐条核对。

## 迁移前先想清楚：哪些值得搬，哪些更适合重写

值得优先勾选的：

- **项目指令**（CLAUDE.md／同类 instruction 文件）→ 导入后落到 `AGENTS.md`，是 Codex 读项目习惯的主入口。
- **MCP 配置**、**Skills**／斜杠命令、**Hooks**——搬过来再按 Codex 语义微调，通常比重配省事。
- **最近仍在跟进的对话**——CLI 有「最近 30 天、最多 50 条」的发现上限；更早的线程不要指望自动带过来。

更适合在 Codex 里重写或后补的：

- 强依赖源 agent **独有工具名／独有审批模型** 的长规则（导入后可能「文件在、行为不对」）。
- **带参数插值、shell 展开、路径占位符** 的命令模板——官方把这类列为导入后必查项。
- 需要 **重新授权** 的插件、marketplace、自定义认证 MCP——导入只会标出「还要 Finish」，不会替你完成登录。

**官方口径要读完整**：Import 文档的“Importing doesn’t change or delete your existing agent setup”说的是**源侧现有 agent 设置不改、不删**。目标 Codex／ChatGPT 侧仍会接收所选内容：0.180.0 的 [`service.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/external-agent-migration/src/service.rs#L602-L655) 会向已有 `config.toml` 合并缺失键，而不是整份覆盖；[`hooks_common.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/external-agent-migration/src/hooks_common.rs#L13-L20) 则在目标 hooks 文件已存在且非空时不写入。动手前先备份目标并比较差异。

**版本线（便于判断客户端够不够新）**：

| 节点 | 内容 |
|---|---|
| Codex CLI **0.140.0**（GitHub `published_at` 为 `2026-06-15T21:06:37Z`，北京时间 2026-06-16 05:06） | 加入 `/import`。该条发布说明写的是从 Claude Code 选择性导入 setup、项目配置和近期对话 |
| **2026-08-11** What’s new | 桌面端可从 Claude Code、Claude Cowork、Cursor 导入，并可在 Settings > Import 开自动同步；CLI 用 `/import` 从 Claude Code 或 Cursor 导入。该条写的是 “into your local session” |

以你当前客户端菜单为准；若没有 Import／`/import`，先升级桌面端或 CLI。

## 能导入什么、导入后放在哪：官方对照表

官方《Import from another agent》对照表如下（Destination 为 Codex／ChatGPT 侧落点）：

| 导入项 | 落点 |
|---|---|
| Instruction files（指令文件） | `AGENTS.md` |
| `settings.json` | `config.toml` |
| Skills | Skills |
| Plugins | Plugins |
| Existing project folders | 使用**同一文件夹**的 Projects |
| Project memories from Claude Code | Memories |
| Chats from the last 30 days | ChatGPT chats（桌面／会话侧） |
| MCP server configuration | Codex MCP configuration |
| Hooks | Codex hooks |
| Slash commands | Skills |
| Subagents | Codex subagents |

补充读法：

1. **指令 → `AGENTS.md`**：用户级与项目级都会被扫描；项目级来自你勾选的仓库／文件夹。
2. **`settings.json` → `config.toml`**：键名与语义不会一一等同，导入后要打开 `~/.codex/config.toml`（及项目级 `.codex/config.toml`）核对权限、模型与 MCP。
3. **斜杠命令 → Skills**：导入后变成 Skill，不是在 Codex 里保留同名 `/foo`。自定义提示词目录里的旧斜杠命令怎么迁，见 [把 prompts 斜杠命令迁移成 Skills](../07-Skills实战/10-Codex自定义提示词已弃用-把prompts斜杠命令迁移成Skills.md)。从零写一条新 Skill，见 [从零创建 Codex Skill](../07-Skills实战/04-从零创建Codex-Skill.md)。
4. **Hooks → Codex hooks**：事件名与信任模型可能不同。导入后按 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md) 在 `/hooks` 里审核。
5. **对话**：文档写「最近 30 天」；CLI 另写明发现上限 **50** 条。超过窗口的历史不会进自动导入。

桌面端可选范围还包括 Claude **Cowork**；CLI 官方步骤只列 **Claude Code** 与 **Cursor**。

## 在 Codex CLI 里用 `/import`

前置：已经安装并登录可用的 Codex CLI。导入读的是磁盘上的用户级和项目级文件，不是云端账号里的一份备份。文件要在 Codex 实际去读的那台机器上。

步骤与 2026-12-09 的 Import 页、Developer commands 一致：

1. 在**空闲**的 Codex CLI 会话里输入 `/import`。Import 页的用词是 idle session。
2. 选择 **Claude Code** 或 **Cursor**。
3. 勾选要导入的 setup、项目文件与近期 chats。
4. 导入结束后，在 Codex 里打开对应项目或配置继续工作。

**CLI 对话上限**：最多导入最近 **30 天**内的 **50** 条 chats。Import 页和 Developer commands 都是这一句。

### 连接本地 daemon 或远程服务器时，读的是哪台机器

2026-12-09 的两页都写了连接状态下的行为，而且都不是「这个命令不出现」：

- Import 页：连接到本地 daemon 或远程服务器时，Codex 在**那台服务器**上查找用户设置和近期对话，也会检查当前项目目录（如果有）。
- Developer commands：连接到本地 daemon 或远程服务器时，Codex 读取并导入**运行 daemon 或服务器的那台机器**上的文件。当前任务结束后，再开始导入。

因此：

- 任务还在跑时，等这一轮结束再输入 `/import`。
- 已经连上本地 daemon 或远程服务器时，可以导入，读到的是那台机器上的 Claude Code 或 Cursor 文件。daemon 就跑在你眼前这台电脑上时，读的就是这台电脑。连的是远程服务器时，服务器上要有那些配置和近期对话。
- 2026-08-11 的 What’s new 仍写 CLI 导入到 “local session”。现行两页在这句话之外，补上了 daemon 和远程服务器读哪台机器。以现行 Import 页和 Developer commands 为准。

**我的用法**：导入前先确认 `CLAUDE.md`、`settings.json`、MCP 配置和近期会话文件在 Codex 正在读的那台机器上。远程机器上没有这份家目录时，先把要导入的项目放到那台机器，再在连到它的会话里运行 `/import`。这是操作顺序建议，不是官方多出来的步骤。

## 在 ChatGPT 桌面端导入

桌面端覆盖面更宽（含 Claude Cowork），并带 **Finish setup** 与可选自动同步。

1. 打开 **Settings → Import**。若还没有独立 Import 分区，到 **General** 里找 **Import other agent setup**。
2. 选 **Import**。
3. 勾选要导入的源 agent（Claude Code／Claude Cowork／Cursor），Continue。
4. 在 **Select items to import** 勾选 Tools & setup、Projects、Chat sessions 等，Continue。
5. 导入完成后，打开已导入的项目或聊天继续。

界面提示会强调：**Your existing agent setup won’t be affected.**

### 自动同步与导入历史

在 **Settings → Import** 可打开 **automatic updates**，让已导入内容与源 agent 保持同步；同一入口可查看 import history。

**我的用法**：刚迁移的一两周可以开同步，核对稳定后若你已在 Codex 侧大改 `AGENTS.md`／Skills，再评估是否关掉，避免源侧旧规则反复盖回来。以你当前设置文案为准。

### 导入机制（桌面端摘要）

官方流程：

1. 检测支持的 setup 与近期工作（用户级文件 + 你选中的项目文件夹）。
2. 导入你勾选的项。
3. **不改动**现有 agent setup。
4. 检查插件／连接是否仍需收尾。
5. 需要时在左下角显示 **status card**，点 **Finish** 按提示补授权或设置。

## 导入后的检查清单：官方五类

官方「What to review after importing」要求在依赖这套配置前至少复查：

1. **导入的 skills 与 agents 里的工具限制／权限**  
   源侧「能自动做」的，在 Codex 可能要审批或根本没有同名工具。打开相关 Skill／subagent 定义，确认工具白名单与审批是否仍合理。

2. **使用自定义认证、headers、环境变量或传输方式的 MCP**  
   往往需要重新登录（`codex mcp login`、桌面端 Authenticate，或补 `env`）。连不上时先看 [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)，不要把密钥贴进对话。

3. **导入后行为可能变化的 Hooks**  
   对照 Codex Hooks：事件、matcher、信任哈希。改过定义要在 `/hooks` 里重新信任；项目级 hooks 还依赖项目是否已信任。Claude Code 的 Hooks 还要先确认转换器有没有把它写进目标文件，见下一节。

4. **需要手动收尾的 Plugins、marketplace 或其他 setup**  
   跟 status card 的 Finish；marketplace 源或插件版本不一致时，按插件文档重装／启用，而不是假定「勾选了就等于可用」。

5. **依赖参数、shell 插值或文件路径占位符的 prompt／命令模板**  
   斜杠命令变成 Skill 后，参数传递方式可能不同。对每条「带 `$…`／路径占位」的模板做一次只读试跑，再用于写操作。

桌面端若弹出 Finish，优先把卡上的项做完，再进入下面的 `AGENTS.md` 润色。

## Claude Code Hooks：导入成功之后，逐条核对处理器

2026-12-25 核对 `rust-v0.180.0` 的 Claude Code Hooks 转换器（`codex-rs/external-agent-migration/src/hooks_cla.rs` 里的 `append_convertible_hook_groups_cla`，约 100–224 行）后，可以确认它只转换一类很窄的写法：事件名在 Codex Hooks 列表里，组里只有 `matcher` 和 `hooks`，处理器 `type` 缺失、不是字符串或等于 `command`（源码把缺失或非字符串的 `type` 默认成 `command`，其他字符串类型才跳过），并且只带少数允许的键。不满足的组或处理器会被跳过，而 `/import` 的汇总仍可能显示成功。

### 导入前怎样记下每条规则

在运行 `/import` 之前，把源侧 `~/.claude/settings.json`（以及 `settings.local.json`）里的每个 Hook 处理器记成一行。按**处理器**记，不要只按事件记：同一个 `PreToolUse` 下，可能只搬过来一部分。

| 要记下的 | 为什么 |
| --- | --- |
| 事件名（如 `PreToolUse`） | 转换器只处理 Codex 也有的 Hook 事件 |
| 组级 `matcher` | 决定这个组匹配哪些工具或事件 |
| 处理器 `type` | 缺失或不是字符串时默认成 `command`；其他字符串类型会跳过 |
| `command` 原文 | 这是要逐条比较的核心 |
| `if` | Claude Code 的权限规则条件，用来缩小触发范围；转换器不识别，所在组或处理器会被跳过 |
| `args` | 参数列表；存在时直接执行可执行文件并传参，不走 shell。转换器不识别，处理器会被跳过 |
| `timeout` / `timeoutSec`、`statusMessage`、`async` | 前两个会转成 `timeout`，`statusMessage` 会保留，`async: true` 会被跳过 |
| 作用域（用户级还是项目 `settings`） | 决定导入后去核对 `$CODEX_HOME/hooks.json` 还是项目 `.codex/hooks.json` |

### `/import` 成功为什么仍要比较文件

官方 Import 页把 Hooks 列为导入项，检查清单里也写了要复核 “Hooks whose behavior may differ after import”。但上游 issue [#70460](https://github.com/openai/codex/issues/70460)（2026-12-24 提交，Linux、`codex-cli 0.180.0`）报告：同一个 `PreToolUse` 下放一条普通命令和一条带 `if` 与 `args` 的命令，`/import` 结束显示：

```text
Import finished: 1 imported, 0 failed.
Results by type:
Hooks: 1 imported, 0 failed
```

而 `~/.codex/hooks.json` 里只有那条普通命令。报告者的分析是：成功数是按事件名（`PreToolUse`）计数的，被跳过的处理器不会出现在失败数里；如果被跳过的恰好是唯一的 Hook，界面会显示 `No compatible setup was found to import.`。

这是上游用户报告加上源码静态核对，不是官方已宣布的修复或承诺。本文核对时，`rust-v0.180.0`、`rust-v0.181.0-alpha.20` 与 2026-12-24 23:44:06 UTC（北京时间 12 月 25 日 07:44:06）的主干提交 `e5704dc1` 这三份 `hooks_cla.rs` 文本相同；这不证明其他版本、Cursor 导入或整条导入流程的行为都相同。

### 0.180.0 转换器逐条接受什么

以下都来自上面的 `append_convertible_hook_groups_cla` 源码：

| 源侧写法（Claude Code 的 `hooks`） | 0.180.0 转换器怎么处理 | 导入后核对什么 |
| --- | --- | --- |
| 组对象里有 `if`，或除 `matcher`、`hooks` 之外还有别的键 | 整组跳过 | 这一组都不在目标文件里 |
| `{"type":"command","command":"..."}` | 转成 Codex 的 command hook；命令会做路径重写 | 目标文件里有没有这条、命令文本对不对 |
| 处理器带 `if`（Claude Code 文档里拦截 `rm -rf` 的示例就用了它） | 跳过该处理器 | 不要删掉条件去让导入“成功”；在 Codex 侧另写等效限制，或改用规则与审批 |
| 处理器带 `args` | 跳过该处理器 | 不要只删掉参数键；在 Codex 侧重建参数与执行方式，核对原意是否保留 |
| `type` 是其他字符串 | 跳过 | 按 Codex Hooks 文档看是否有对应的处理器类型；缺失或非字符串会按 `command` 处理 |
| `async: true` | 跳过（`async: false` 不因此被跳过） | 若原意是后台运行，按 Codex Hooks 文档里的后台 Hook 写法改写 |
| `timeout` 或 `timeoutSec` | 取其中一个写进 Codex 的 `timeout` | Codex 文档里 `timeout` 的单位是秒，核对数值 |
| `statusMessage` | 保留（按路径重写规则处理文案） | 文案里有没有残留旧路径 |
| `command` 缺失、为空或不是字符串 | 跳过 | 回到源侧看清这条原本要做什么 |

转换器对带 matcher 的事件保留 `matcher`，对不带 matcher 的事件不写 matcher。Codex Hooks 的输入输出字段与 Claude Code 也不完全一致，事件与输出格式仍要按 Codex 的 [Hooks 文档](https://learn.chatgpt.com/docs/hooks) 核对。

### 区分未转换、已写入但未信任、已信任但未匹配

“Hooks 没生效”至少有三种状态，处理方式不同：

| 状态 | 怎么认 | 怎么办 |
| --- | --- | --- |
| **没出现在目标文件** | 打开 `$CODEX_HOME/hooks.json`（项目级是 `.codex/hooks.json`），找不到对应事件、matcher 或命令 | 不一定是处理器被跳过：源侧 `disableAllHooks: true` 会让迁移为空；目标文件已存在且非空时，`write_hook_migration` 也不会覆盖或追加。先用全新的空 `CODEX_HOME` 重做对照，再查上表的跳过条件；不要在旧目标上直接下结论 |
| **已写入但未信任** | 目标文件里有，但 Codex 把新加或改过的非托管 Hook 标为待审并跳过 | 在 CLI 里用 `/hooks` 检查来源、审阅并信任当前定义。信任记录跟着定义的哈希走，改过就要重新信任；项目级 `.codex/hooks.json` 只在受信任的项目层加载 |
| **已信任但未匹配** | 已信任，但你的操作没触发它监听的事件，或事件名、matcher 不对 | 对照事件名与 matcher 再触发一次；也检查同一层是不是在 `hooks.json` 和 `config.toml` 里都声明了（两处都会加载，并给出启动警告） |

另外两条来自 Codex Hooks 文档：**同一事件下多个匹配的 command hook 会并发启动**，一个 Hook 拦不住另一个开始；同一个命令在两个文件里为同一事件重复注册时，可能执行两次。

### 用无副作用样例复核后再启用

建议维护者在隔离环境里做（本文没有执行 `/import`，也没有给任何 Hook 授信）：

1. 每个对照各准备一套全新的临时 `HOME`、空 `CODEX_HOME` 和一个空的 Git 仓库，不要把三组都导进同一个已经配置好的目标。
2. 确认每份源侧 `settings.json` 都没有 `disableAllHooks: true`。在各自源文件里放两条同事件的 `PreToolUse` 处理器：一条只有普通的 `echo` 标记，另一条只多一个 `"args": []`；`if` 另起一套全新目标做对照。**只用无害的 `echo`，不跑真实脚本。**
3. 每套各运行 `/import`，只导入 Hooks；先确认 `$CODEX_HOME/hooks.json` 原本为空或缺失，再逐条对照源处理器与目标文件，并记下界面汇总文字。
4. 打开 `/hooks`，看哪些已写入、哪些待审，信任状态如何。
5. 对计划启用的 Hook，先在一个无副作用的操作上确认它的触发与输出，再依赖它做限制。

**不要做的事**：`if` 是过滤条件，删掉可能扩大这条 Hook 的适用面；`args` 是参数与执行形式，存在时 Claude Code 直接执行 `command` 并传入 `args`，不经过 shell，删掉可能丢参数，也可能改变命令的解释方式。两者都可能让转换器接受，却不是等价改写。要的是同等行为和限制，不是“能导入”。Claude Code 的示例和 Codex 的 Hook 写法也不要混着抄。

## 把导入的 AGENTS.md 改成 Codex 写法

导入只解决「文件到位」。`AGENTS.md` 仍可能带有源 agent 的口吻、工具名或审批假设。

**我的用法（非官方清单）**：

1. 打开用户级与项目级 `AGENTS.md`，搜一遍源产品专有名词／工具名；改成 Codex 实际有的能力（读文件、改文件、跑命令、MCP、Skills）。
2. 删掉「必须调用某某源侧 UI 工具」这类在 Codex 无法执行的句子；改成可验收的项目约定（测试命令、目录边界、禁止提交的路径）。
3. 权限相关句子与 `config.toml`、Skill 内工具限制对齐，避免「文档说可以自动写、配置却要每次批准」。
4. 新开一轮短会话，让 Codex **复述**它读到的关键规则，再丢一个**只读**任务（例如总结模块职责、列出测试入口）。规则对得上再做写入类任务。

更系统的写法见 [AGENTS.md 怎么写](../10-配置模型与权限安全/07-AGENTS.md怎么写-项目规则继承关系与验收标准.md)。Skill 侧见 [从零创建 Codex Skill](../07-Skills实战/04-从零创建Codex-Skill.md)。

## 两边并用时怎么维护同一套规则

常见两种姿态：

- **Codex 为主**：以 `AGENTS.md` + `~/.codex/config.toml` 为真源；Claude Code／Cursor 只作对照。桌面端自动同步适合「源侧仍在改、Codex 还在对齐」的过渡期。
- **短期双轨**：共享的是**项目约定**（测试怎么跑、目录边界），不是两套完全镜像的 hooks／斜杠命令。Hooks 与 MCP 认证按各客户端分别维护，避免以为「导入一次就永远两边一致」。

**不要做的事**：把源侧密钥文件提交进 Git；把未复查的 hooks 当成安全边界；连着远程服务器时，却在自己笔记本的家目录里找已经导入的文件。

## 少踩坑

1. **先确认文件在哪台机器上**——空闲会话里可以 `/import`。连着本地 daemon 或远程服务器时，读的是那台机器。任务还在跑就等它结束。
2. **勾选要克制**——先指令 + MCP + 近期对话，Skills／Hooks／插件分批，降低一次排障面。
3. **对话有窗口**——CLI 30 天／50 条；更早的内容请自行归档或在原客户端查阅。
4. **Finish 不是可选装饰**——插件与自定义 MCP 常常卡在授权。
5. **对照表不是行为等价保证**——尤其 Hooks、带插值的命令、工具权限。
6. **升级客户端**——极旧 CLI 可能只有早期 Claude Code 导入能力；Cursor／桌面端能力以 2026-08-11 之后的说明为准。
7. **Hooks 显示导入成功，不等于每条处理器都到了 Codex**——至少对比源侧与目标 `hooks.json`，再确认信任状态。

## 接下来读什么

- [AGENTS.md 怎么写](../10-配置模型与权限安全/07-AGENTS.md怎么写-项目规则继承关系与验收标准.md)：导入来的指令文件怎样改成项目规则和验收标准
- [把 prompts 斜杠命令迁移成 Skills](../07-Skills实战/10-Codex自定义提示词已弃用-把prompts斜杠命令迁移成Skills.md)，以及 [从零创建 Codex Skill](../07-Skills实战/04-从零创建Codex-Skill.md)
- [Codex MCP 入门](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)：导入的 MCP 如何登录和收紧权限
- [Codex MCP 排障](../09-MCP与外部工具/03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)：导入后连不上、没有工具或 OAuth 登录失败时，按现象分层查
- [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)：导入 hooks 后的信任、PreToolUse 和 Stop

## 参考资料

- [Import from another agent](https://learn.chatgpt.com/docs/import)
- [Developer commands · `/import`](https://learn.chatgpt.com/docs/developer-commands)
- [What’s new（2026-08-11 导入与同步）](https://learn.chatgpt.com/docs/whats-new)
- [Codex CLI 0.140.0（首次 `/import`）](https://github.com/openai/codex/releases/tag/rust-v0.140.0)
- [Hooks](https://learn.chatgpt.com/docs/hooks)：Codex 的 Hook 事件、`$CODEX_HOME/hooks.json`、项目 `.codex/hooks.json`、信任与 `/hooks`
- [Claude Code Hooks reference](https://code.claude.com/docs/en/hooks)：`if` 权限规则条件与 `args` 的 exec form 语义
- [openai/codex issue #70460](https://github.com/openai/codex/issues/70460)：`/import` 报告成功但跳过带 `if`／`args` 的 Claude Code Hook 处理器
- [rust-v0.180.0 的 `hooks_cla.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/external-agent-migration/src/hooks_cla.rs)：`append_convertible_hook_groups_cla` 的转换与跳过条件
- [rust-v0.180.0 的 `hooks_common.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/external-agent-migration/src/hooks_common.rs#L13-L20)：迁移为空或目标 hooks 文件不是缺失／空文本时不写入
- [rust-v0.180.0 的 `service.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/external-agent-migration/src/service.rs#L602-L655)：向已有 `config.toml` 合并缺失项

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
