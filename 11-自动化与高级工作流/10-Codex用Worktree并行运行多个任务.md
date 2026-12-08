---
id: worktree-parallel-chats
title: "Codex Worktree 教程：用 Git worktree 并行跑多个任务，并把结果交回本地（Handoff）"
seo_title: Codex Worktree：并行任务、Handoff 与 .worktreeinclude
description: "在同一个 Git 仓库里用 Worktree 并行开多条 Codex 聊天，需要时再 Hand off 回 Local。本文按现行 Worktrees 文档说明桌面端步骤、手机端控制已连接电脑、Git 仓库定时任务的后台 worktree，以及 .worktreeinclude。"
lede: "Local 是前台，Worktree 是后台。仓库留在电脑或远程开发环境上；手机只控制已经连上的那台电脑。"
url: /guides/codex-worktree-parallel-chats
status: published
section: guides
category: H-automation
topic: 自动化与多任务协作
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 7
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-08
verified_on: 2026-12-08
official_ref: https://learn.chatgpt.com/docs/environments/git-worktrees
keywords: [Codex worktree, Git worktree 并行, Handoff, .worktreeinclude, Codex 定时任务 worktree]
related: [cli-manage-multiple-sessions, codex-automations-scheduled-tasks, codex-remote-control-mac, desktop-crashpad-disk-space, codex-desktop-task-workflow]
howto: true
faq:
  - q: 手机上会在本机跑一份 worktree 吗？
    a: "不会。Worktrees 文档写明 worktree 不在手机本地运行。ChatGPT 手机端控制的是已连接电脑上的 Codex，仓库和 worktree 留在那台电脑或它使用的远程开发环境里。"
  - q: 现在还能从项目菜单新建永久 worktree 吗？
    a: "不能。文档写较早版本里建过的永久 worktree 仍然可用，并且不受自动清理。已经不能再从项目菜单创建永久 worktree。"
  - q: 定时任务一定跑在 worktree 里吗？
    a: "Git 仓库里的 scheduled tasks 可以跑在专用后台 worktree，以免和手头工作冲突。没有版本控制的项目则直接在项目目录里跑。"
  - q: Handoff 会把 .gitignore 里的文件一起带走吗？
    a: "默认不会。要在创建本地托管 worktree 时拷贝被忽略的文件，把路径或 .gitignore 风格的模式写进仓库根的 .worktreeinclude。被忽略的 AGENTS.override.md 会自动拷贝，不必写入该文件。"
---

# Codex Worktree 教程：用 Git worktree 并行跑多个任务，并把结果交回本地（Handoff）

> 本文在线版：[codexguide.io/guides/codex-worktree-parallel-chats](https://codexguide.io/guides/codex-worktree-parallel-chats)

> 核对依据：2026-12-08 打开的 [Worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees.md) 和 [Developer commands](https://learn.chatgpt.com/docs/developer-commands.md)。同一天在 Ubuntu 24.04.5、未登录、`codex-cli 0.174.0` 上阅读了 `codex exec --help`。其中 `--worktree` 的说明是 “Run the session in a new managed Git worktree”，下一行是 “Persists even with --ephemeral. Does not override an explicitly untrusted project”。Developer commands 页则写不要把 `--worktree` 和 `resume`、`review`、`--ephemeral`、`--ignore-user-config` 一起用。两处不一致，本文并列写出，没有实际组合运行。没有登录桌面端，没有创建 worktree，没有新增图片。2026-10-22 稿里「可以从项目菜单新建永久 worktree」已与现行文档不符，本文改掉。

你已经在 Local 里改到一半，又想让 Codex 另开一条线。Worktree 给同一 Git 项目再准备一份 checkout，让多条聊天并行，而不去改你正在用的那份目录。

**一句话**：仓库、worktree 和命令留在持有项目的电脑或远程开发环境上。桌面端可以直接做；手机端 Codex 用来在已连接的电脑上启动、引导、批准和审查这些 worktree 聊天。需要时再用 Handoff 在 Local 和 Worktree 之间移动这条聊天。

这和跨设备交接不是同一个按钮流程。手机怎么配对、SSH 和跨设备 Handoff 见 [Codex 远程连接](../12-官方工具与集成/01-Codex远程控制另一台Mac.md)。目录里的 `12/07` 已合并到那篇，正文不再链到跳转页。

## 三个词

| 词 | 文档里的含义 |
|---|---|
| **Local** | 你创建的那份仓库。桌面端里有时就叫 Local |
| **Worktree** | 在 ChatGPT 桌面端里，从这份 Local 创建的 Git worktree |
| **Handoff** | 把一条聊天在 Local 和 Worktree 之间移动。Codex 处理为此需要的 Git 操作 |

每个 worktree 有自己的文件副本，共享同一套 `.git` 元数据，所以才能并行处在不同分支或游离 HEAD 上。

**前提**：项目必须是 Git 仓库。Worktree 底层就是 Git worktree。

**不在手机上跑。** 文档写明 worktree 不在手机本地运行。手机上的 ChatGPT 控制已连接电脑上的 Codex；下面的桌面端步骤发生在那台电脑上。若那台电脑使用远程开发环境，仓库和 worktree 留在那个环境里。

## 什么时候用 Worktree

文档给出的理由可以记成三条：

1. 和 Codex 并行工作，而不打乱当前的 Local。
2. 你盯着前台时，把后台工作排进去。
3. 准备好之后，再把聊天移回 Local，在日常环境里查看、测试或协作。

Git 仓库里的 **scheduled tasks** 可以跑在专用后台 worktree 上，以免和手头工作冲突。没有版本控制的项目，定时任务直接在项目目录里跑，不会另给一份 worktree。定时任务怎么创建，见 [Codex 定时任务](../12-官方工具与集成/06-Codex-Automations定时任务.md)。那篇的核对更早；「Git 仓库可以跑在专用后台 worktree、非 Git 项目直接在项目目录跑」以今天的 Worktrees 页为准。

只读、并且你确认它不会写文件时，不一定要开 worktree。一旦可能改文件，隔离更稳。这是使用上的判断，不是文档里的开关名称。

多条 CLI 会话的命名、恢复和 fork，见 [Codex CLI 管理多条任务线](./03-CodexCLI管理多条任务线.md)。会话管的是上下文，worktree 管的是另一份目录。

## 桌面端：从零开一条 Worktree 聊天

项目必须在 Git 仓库里。文档步骤是：

1. 在新聊天视图里，composer 下方选择 **Worktree**。可选一个 local environment，让这份 worktree 跑 setup 脚本。脚本和集成终端的差别写在 [桌面端任务工作流](../12-官方工具与集成/08-Codex桌面端任务工作流.md) 的「集成终端和 Actions」。那一节核对得更早；今天的 Worktrees 页只写「可选 local environment 来跑 setup 脚本」，没有再列脚本文件名。
2. 在 composer 下方选择起始分支。可以是 `main` / `master`、功能分支，或带有未暂存本地改动的当前分支。
3. 提交提示词。Codex 按所选分支创建 Git worktree。默认是 **detached HEAD**。起始提交是所选分支的 `HEAD`。若选了带本地改动的分支，Codex 也会把未提交改动应用到新 worktree。
4. 之后可以继续留在 worktree 上，或把聊天 Hand off 到 Local。

托管 worktree 默认在 `$CODEX_HOME/worktrees`。要换位置：打开 **Settings** > **Worktrees**，修改 **Worktree root**。

## 留在 Worktree，或 Hand off 回 Local

可以把 Local 当成前台，Worktree 当成后台。Git 同一时刻只允许一个 checkout 占用同一分支。分支已经在 worktree 上 checkout 时，不能同时在 Local 再 checkout 它，反过来也一样。Handoff 负责安全地做这套切换。

### 一直留在 worktree

适合依赖和工具已经能在这份目录里跑（例如 local environment 的 setup 脚本装好了），你可以直接在这里验证。

1. 用聊天标题栏的 **Create branch here**，把 worktree 从 detached HEAD 收成一个分支。
2. 在这份目录里提交、推到远程、在 GitHub 上开 pull request。
3. 用标题栏的 **Open** 在 IDE 里打开该目录，或使用集成终端。

一旦在 worktree 上 checkout 了某分支，Local 和其他 worktree 就不能再 checkout 同一分支。

### Hand off 到 Local

适合要在日常 IDE 里读改动、只能起一份开发服务器，或验证环境只配在 Local。

在聊天标题栏选 **Hand off**，移到 Local。Codex 处理把聊天安全迁到 Local checkout 所需的 Git 步骤。

反方向也可以。人已经在 Local，想把前台腾出来时，用 Hand off 把聊天移到 worktree，让 Codex 在后台继续，你回到 Local 做别的事。

每条聊天会一直关联同一个 worktree。之后再 Hand off 回 worktree，Codex 回到那同一个后台环境，而不是另建一个。

因为 Handoff 走 Git 操作，`.gitignore` 里的文件不会跟着走，除非创建本地托管 worktree 时用 `.worktreeinclude` 把它们拷过去。

## `.worktreeinclude`

本地托管 worktree 从 Git checkout 开始，已跟踪文件本来就在。仓库忽略、但新目录需要的文件，写在仓库根的 `.worktreeinclude` 里。列出被忽略的路径，或 `.gitignore` 风格的模式。文档示例是：

```text
# .worktreeinclude
.env
.env.local
config/secrets.json
```

文档的约束是：

- 只拷贝被忽略、并且匹配这份列表的文件。其他 Git 未跟踪的本地文件不会一起拷。
- 不要把已跟踪文件写进去。
- 跳过源端符号链接，也不覆盖新 checkout 里已经存在的文件。
- 被忽略的 `AGENTS.override.md` 会自动拷进本地托管 worktree，不必写进 `.worktreeinclude`。
- 这套拷贝适用于 ChatGPT 桌面端的本地托管 worktree。不适用于远程 worktree，也不适用于你自己在命令行用 `git worktree add` 建的目录。

## 托管 worktree 和清理

默认聊天使用 Codex 托管的 worktree。文档说它们应当轻量、可丢弃，通常一条聊天对应一个；以后 Hand off 回去，仍回到它。

较早版本创建的**永久** worktree 仍然可用，并且不受自动清理。**已经不能再从项目菜单创建永久 worktree。** 2026-10-22 稿里「在侧栏项目的 ⋯ 菜单新建永久 worktree」与今天的文档不符，不要再按那一步操作。

每个 worktree 都有自己的文件、依赖和构建缓存。桌面端默认保留最近 **15** 个 Codex 托管 worktree。可以在设置里改这个上限，或关掉自动删除、改由自己管理磁盘。

不会被自动删除的托管 worktree：

- 有一条钉住的聊天还绑着它
- 聊天仍在进行中

会被自动删除的情况：

- 你归档了关联聊天
- 为了留在你配置的数量上限内，需要删掉更旧的托管 worktree

删除之前，Codex 会先保存一份工作快照。之后再打开这条聊天，会看到恢复选项。聊天可以仍留在历史里，即使目录已经删了。

磁盘被 worktree 或崩溃转储占满时，见 [桌面端占满磁盘](../15-故障排查与常见问题/02-Codex桌面端占满磁盘-Crashpad崩溃转储排查与清理.md)。清理前先分开「可自动回收的托管 worktree」和「仍受保护的永久 worktree、钉住或进行中的聊天」。

## 分支已经被占用

假设在 worktree 上用 Create branch here 建了 `feature/a`，再在 Local 执行 `git checkout feature/a`。文档给出的报错是：

```text
fatal: 'feature/a' is already used by worktree at '<WORKTREE_PATH>'
```

要在 Local 继续同一条线，用 Hand off 移到 Local，而不是两边同时 checkout 这个分支。若必须留在 worktree，先让 worktree 改到别的分支，释放 `feature/a`，再在 Local 切换。

文档解释这是 Git 的规则：一个分支是单一的可变引用，不能同时成为两份工作树的当前检出。其他 worktree 仍可以在 detached HEAD 或另一条分支上指向相同的提交。

## CLI 里的托管 worktree

桌面端的 Hand off、Create branch here 和 Settings > Worktrees 以 Worktrees 页为准。CLI 是另一条入口。2026-12-08 的 Developer commands 写明：

- 在本地 Git 仓库里输入 `/worktree`。选择新开一条聊天，或把当前对话继续到新的 worktree。也可以 Browse worktrees，查看已有 worktree 和所属聊天。需要本地 worktree 支持；任务进行中不可用。
- `codex exec --worktree` 和 `codex exec fork <SESSION_ID> --worktree` 会在新的托管 Git worktree 里跑。文档写 `--worktree` 要求本地执行，并且不要和 `resume`、`review`、`--ephemeral`、`--ignore-user-config` 组合。
- `codex fork --worktree` 需要明确的会话 ID 和本地执行，不支持 `--last`，也不打开会话选择器。`codex resume` 接受模型和沙箱覆盖，但不接受 `--worktree`。
- 输入 `/fork` 时，如果 Codex 给出 checkout 选择，可以选当前目录或一个新 worktree。

同一天在未登录的 `codex-cli 0.174.0` 上，`codex exec --help` 对 `--worktree` 的原文是：

```text
Run the session in a new managed Git worktree
Persists even with --ephemeral. Does not override an explicitly untrusted project
```

帮助文本写它可以和 `--ephemeral` 并存，文档页写不要这样组合。本文没有执行带 `--worktree` 的命令，也不判断哪一句会在运行时生效。以你本机 `codex exec --help` 和当前文档页一起看；没有跑通之前，不要在脚本里假设组合是安全的。

在 macOS 或 Windows 上，Developer commands 写可以输入 `/app`，把当前 CLI 会话打开到 ChatGPT 桌面端。应用没安装或没在运行时，Codex 会提示安装或启动。本文没有执行 `/app`。需要图形化的 Hand off 时，以桌面端文档为准。

## 一条可以照着检查的清单

下面是工作流建议，不是官方的必做步骤，也不是这次跑出来的结果：

1. 主线留在 Local。会写文件的并行任务开 Worktree。
2. 新目录需要被忽略的环境文件时，在仓库根维护 `.worktreeinclude`。
3. 能在 worktree 里验证，就 Create branch here，再推送和开 PR。必须用日常环境验证，就 Hand off 到 Local。
4. 在 Settings > Worktrees 看上限和根目录。归档长期不用的聊天，让托管 worktree 按规则回收。
5. 不要再找项目菜单里的「新建永久 worktree」。旧版本留下的永久 worktree 仍受保护。

## 小结

- Worktree 是同一仓库的另一份 Git checkout，用来并行聊天，同时保护 Local。
- 手机不在本地跑 worktree。它控制已连接电脑上的聊天；仓库留在那台电脑或远程开发环境。
- Git 仓库的定时任务可以跑在专用后台 worktree。非 Git 项目直接在项目目录跑。
- Handoff 在 Local 和 Worktree 之间搬这条聊天，并处理「一个分支不能两处 checkout」。
- `.worktreeinclude` 只拷贝被忽略且匹配的文件。被忽略的 `AGENTS.override.md` 会自动拷贝。
- 默认保留最近 15 个托管 worktree。钉住、进行中，以及旧版留下的永久 worktree 不受自动删除。不能再从项目菜单新建永久 worktree。

## 参考资料

- [Worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees)
- [Developer commands：`/worktree` 与 `--worktree`](https://learn.chatgpt.com/docs/developer-commands)
- [Codex 定时任务](../12-官方工具与集成/06-Codex-Automations定时任务.md)
- [Codex 远程连接](../12-官方工具与集成/01-Codex远程控制另一台Mac.md)
- [Codex CLI 管理多条任务线](./03-CodexCLI管理多条任务线.md)
- [Codex 桌面端占满磁盘](../15-故障排查与常见问题/02-Codex桌面端占满磁盘-Crashpad崩溃转储排查与清理.md)
