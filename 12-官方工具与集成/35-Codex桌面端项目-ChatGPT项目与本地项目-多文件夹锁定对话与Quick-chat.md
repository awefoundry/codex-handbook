---
id: codex-desktop-projects
title: "Codex 桌面端项目怎么用：同名项目核对主文件夹，侧栏找不到对话时先查什么"
seo_title: "Codex 桌面端项目：ChatGPT 项目、本地文件夹与 Quick chat"
description: "桌面端里名字相同的两个项目，不一定连着同一个文件夹。本文按 2026-12-26 的 Projects 文档说明怎么用 Edit project 和 Make primary 核对主文件夹，多目录时 Git 默认目录与 AGENTS.md、skills、config.toml 的自动发现，侧栏找不到对话时按对话类型、Chats 过滤器和归档逐项排查，并说明 Work Cloud 跨设备访问本地文件需要满足的条件。"
lede: "名字相同的两个项目，可能连着不同机器、不同文件夹。先看主文件夹，再找对话。"
url: /guides/codex-desktop-projects
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [Chat, App, CLI, IDE]
difficulty: 基础
order: 35
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-25
date_modified: 2026-12-26
verified_on: 2026-12-26
official_ref: https://learn.chatgpt.com/docs/projects
keywords: [Codex 项目, Codex Projects, Codex 本地项目, Codex 桌面端项目文件夹, ChatGPT Instant, Codex 已归档对话, Codex 主文件夹]
related: [da-kai-di-yi-ge-ben-di-xiang-mu, codex-remote-control-mac]
howto: true
faq:
  - q: "两个项目都叫 website，怎么知道哪个连着我要的文件夹？"
    a: "打开项目菜单里的 Edit project，看它挂的是哪个路径、哪台机器、哪个文件夹是主文件夹。菜单不保证一定显示完整路径；只能看到文件夹名时，先只读确认这个项目的目录来源，再决定要不要改。项目名只是显示名，不是身份。"
  - q: "一个项目挂了多个文件夹，AGENTS.md 以哪个为准？"
    a: "以主文件夹为准。Codex 默认从主文件夹开始 Git 操作，也从那里自动发现 AGENTS.md、skills 和 config.toml；次要文件夹仍然可读可写，但不会自动发现这些项目文件。"
  - q: "侧栏里找不到刚聊过的对话，是不是丢了？"
    a: "先别下这个结论。在 ChatGPT → New chat → Instant 里开的普通 ChatGPT 对话本来就不在 Codex 侧栏；对话也可能在另一个项目里。若侧栏只显示部分对话，按 Troubleshooting 的说明在 Chats 旁打开过滤器并选 Chronological；仍找不到再查 Settings > Archived chats。Codex 对话不支持锁定，不用往「被锁」上想。"
  - q: "锁定对话之后，它还在原来的项目里吗？"
    a: "锁定只适用于符合条件的云端 ChatGPT 对话；所有 Codex 对话（包括云端 Codex 对话）以及本地 Work 对话都不支持锁定。对能被锁定的对话，官方写明锁定会把它移出项目，因此不再使用项目说明、项目文件和记忆；Unlock chat 恢复的是普通历史。"
  - q: "对话同步到另一台设备了，那台设备能直接读我的本地文件夹吗？"
    a: "聊天同步不等于上传目录，但跨设备使用源文件不需要在第二台设备再放一份副本。条件仅限 ChatGPT Work Cloud：工作区开启 Allow local computer access，在持有文件的源电脑桌面端新建云任务并选择已批准文件夹，源电脑保持在线且应用打开，然后在另一台设备用同一账号、同一工作区续接。Work Local 和本地 Codex 不适用。"
  - q: "可以删掉项目或者改数据库来修吗？"
    a: "不要。删项目、重建同名项目或手改本地数据库会改变关联信息，让问题更难核对，也不一定恢复什么。先按本文的只读步骤确认项目、主文件夹和归档状态。"
---

# Codex 桌面端项目怎么用：同名项目核对主文件夹，侧栏找不到对话时先查什么

> 本文在线版：[codexguide.io/guides/codex-desktop-projects](https://codexguide.io/guides/codex-desktop-projects)

> 核对依据：2026-12-26 的官方文档 [Projects and chats](https://learn.chatgpt.com/docs/projects)、[Use ChatGPT for Work](https://learn.chatgpt.com/docs/use-chatgpt-for-work)、[Troubleshooting](https://learn.chatgpt.com/docs/reference/troubleshooting)、[Using locked chats in ChatGPT](https://help.openai.com/en/articles/20001411-using-locked-chats-in-chatgpt)，以及 openai/codex 仓库里两份不同用户提交的个案：[#70774](https://github.com/openai/codex/issues/70774) 和 [#70776](https://github.com/openai/codex/issues/70776)。本文没有打开或安装 ChatGPT 桌面应用，没有点过下面提到的任何菜单，也没有复现这两份报告；菜单名用文档里的英文原文。两个 issue 是不同用户的个案，不能合并成同一个原因，也不代表一定会恢复。

这篇写给两类人：桌面端里有两个同名项目、不确定对话到底落在哪个文件夹的人；以及侧栏里找不到对话，想先自查一下再决定要不要重装或重建的人。

先给三句话结论：

- **同名不等于同一个项目。** 用项目菜单里的 **Edit project** 看它连着哪些文件夹、哪一个是主文件夹，而不是看项目名。菜单不一定显示完整路径，拿不准就先只读确认。
- **主文件夹决定默认起点。** 新对话从主文件夹开始；Git 操作默认以它作为工作起点，`AGENTS.md`、skills、`config.toml` 的自动发现也以主文件夹为准。次要文件夹仍然可以读写，但不会自动发现这些项目文件。
- **找不到对话，先分类型。** 在 ChatGPT 里用 **ChatGPT → New chat → Instant** 开的普通对话本来就不在 Codex 侧栏；其余的先查是不是在别的项目里、侧栏 Chats 过滤器是否只显示了部分状态，或者对话是不是被归档到 **Settings > Archived chats**。锁定不适用于 Codex 对话。

## 项目与 ChatGPT 对话（Instant）

桌面端的 **Projects** 视图里同时放着两类项目：

| 类型 | 它是什么 | 能不能直接访问本机文件夹 |
| --- | --- | --- |
| ChatGPT 项目 | 把相关的对话、项目文件、说明和来源放在一起，跨对话共享 | 不能。要用的材料需要上传或连接 |
| 本地项目 | 把对话连到电脑上的一个或多个文件夹，例如一组源码或一个代码库 | 能。文档写 ChatGPT 可以读和改挂上的每个文件夹 |

除了 Codex 对话，ChatGPT 里也有普通对话。按当前的 Projects 文档，在 ChatGPT 里开一条普通对话的路径是 **ChatGPT → New chat → Instant**；如果你要的是编程任务，选 **Codex**。普通 ChatGPT 对话不会出现在 Codex 侧栏里——Codex 侧栏放的是 Codex 对话和项目。所以如果你在 Instant 里问过一个问题，再去 Codex 侧栏找，是找不到的，应该回到 ChatGPT 一侧找。

旧教程里出现过 Quick chat 的独立入口和快捷键，当前的 Projects 文档没有列出它们；按上面这条路径走，不要照着旧教程找入口。本文没有桌面应用，也没有点过这些菜单。

不管用哪种方式开始，都建议一个明确的结果开一条单独的对话，项目只负责把相关工作放在一起。

## 同名项目：先核机器路径和主文件夹

项目列表里最容易误会的场面是这样的（文件夹名是示意）：

- 本机有一个项目叫 `website`，连着 `~/code/website`。
- 另一个项目也叫 `website`，它连着的是另一台机器上的 `~/work/website`，或者本机另一个目录。

侧栏里只显示项目名时，很容易点进错的那个。文档给的核对路径是项目菜单里的 **Edit project**：

1. 打开项目的菜单，选择 **Edit project**。
2. 看它列出的文件夹。核对路径，而不只是最后的文件夹名。**菜单不保证一定把完整路径显示出来**；如果只看到文件夹名，先只读确认这个项目是从哪个目录来的（例如对照当初添加它时的路径），确认之前不要改任何东西。
3. 看哪一个文件夹是主文件夹。要改默认目录，指向那个文件夹，再选择 **Make primary**。
4. 确认这个项目是在本机，还是远程或跨设备的项目。文档写远程项目目前只支持一个文件夹。

**新对话默认从主文件夹开始。** 如果只读确认之后，你只是想让正确的文件夹成为默认起点、同时项目里也能访问它，可以用 **Edit project** 里的 **Add folder** 把正确的文件夹加进来，再把它设为 **Make primary**。但要注意：**Add folder 只是扩大这个项目可访问的目录范围，不会把已有的错误目录移走**；如果原来挂着的目录本来就不该被这个项目访问，光加文件夹解决不了。别靠删项目或改数据库来“修”，先按只读步骤把情况记清楚。

如果对话本来就开在错的项目里，先看它当时能访问哪些文件夹和来源，再决定换项目重开一条，还是把需要的文件夹加到当前项目里。

## 多目录、Git 和规则发现

一个本地项目可以挂多个文件夹：在 **Edit project** 里选 **Add folder**。这适合相关材料本来就不在一个地方的情况，比如一个应用和它的文档，或一个网站和它的后端。不相关的工作，或者每个对话只应该碰到仓库一部分时，拆成不同项目更清楚。**多文件夹只适用于本地项目**：文档写远程项目目前只支持一个文件夹；给本地项目加文件夹也只是扩大它可访问的范围，不会拿掉原来的目录。

挂多个文件夹之后，记住“主文件夹”这件事的后果：

- **Git 操作默认以主文件夹为起点。** Codex 用主文件夹作为 Git 操作的默认目录。
- **规则和配置也以主文件夹为准。** Codex 在主文件夹里自动发现 `AGENTS.md`、skills 和 `config.toml`。次要文件夹仍然可以搜索、阅读和编辑，但 Codex 不会从次要文件夹自动发现这些项目文件。
- 所以，如果你把某个仓库放在次要位置，又指望它的 `AGENTS.md` 或项目级 `config.toml` 自动生效，往往不会生效。要么把它设成主文件夹，要么把它作为单独的项目打开，要么把通用规则写进主文件夹里的规则文件。
- 审查窗可以显示挂在同一项目上的多个仓库的改动；Pull request 和 worktree 操作针对主仓库。在 worktree 里开始的对话，其他文件夹仍然挂着。
- 项目和 worktree 只是把工作组织开。本地命令能读什么、改什么、能不能访问网络，仍然由沙箱决定，不会因为它们挂在同一个项目里就放宽。

顺带分清入口：**CLI** 把启动它的目录当作这次对话的项目，也可以用 `--cd`（`-C`）指定，没有 Projects 视图；**IDE 扩展**把当前打开的文件夹或工作区根当作本地项目，也没有桌面端或网页那份 Projects 视图。桌面端的 **Add folder** 和 CLI 的 `--add-dir` 不是同一个东西，不要把前者的主文件夹规则套到后者。

## 侧栏找不到对话：搜索、归档与对话类型

按这个顺序查，基本不用先动任何东西：

1. **它是普通 ChatGPT 对话吗？** 在 ChatGPT 里用 **ChatGPT → New chat → Instant** 开的普通对话，不属于 Codex 侧栏，去 ChatGPT 一侧找。要在 Codex 侧栏里看到对话，编程任务请选 **Codex**。
2. **它在别的项目里吗，或者侧栏只显示了一部分？** 在侧栏打开 **Search chats**，用记得的原话或分支名搜；在 Projects 视图里也可以搜索项目。按 [Troubleshooting](https://learn.chatgpt.com/docs/reference/troubleshooting) 的说明，侧栏如果只显示部分对话，选择 **Chats** 旁的过滤器图标，再选 **Chronological**；如果仍然看不到，再查归档。Search chats 没有默认快捷键，可以在 **Settings > Keyboard Shortcuts** 里指定。
3. **它被归档了吗？** 桌面端恢复已归档对话的路径是 **Settings > Archived chats**。归档只是把对话收起来，不代表删除。
4. **它会不会是被锁定了？** 锁定只适用于**符合条件的云端 ChatGPT 对话**，被锁定的对话会进 **Projects > Locked chats**，输入账户 PIN 临时查看。**所有 Codex 对话（包括云端 Codex 对话）以及本地 Work 对话都不支持锁定**，所以这些对话找不到时不用往锁定上查。
5. **是不是在另一个账号、工作区或设备上？** 本地对话和它绑定的文件夹，未必在另一台设备上以同名项目出现；对话能在另一台设备看到，也不代表那台设备能直接读本地文件夹（跨设备继续的做法见下一节）。
6. 到这一步还找不到，再把完整情况记录下来：用的哪个入口、大概时间、项目名和路径、有没有归档过、是不是跨设备。不要急着删项目或改数据库。

关于锁定再补两句：按帮助中心 [Using locked chats in ChatGPT](https://help.openai.com/en/articles/20001411-using-locked-chats-in-chatgpt) 的说明，锁定只适用于符合条件的云端 ChatGPT 对话，**所有 Codex 对话（包括云端的）以及本地 Work 对话都不支持**；对能被锁定的 ChatGPT 对话，锁定后它会移出项目，不再使用项目说明、项目文件和记忆，**Unlock chat** 恢复的是普通历史。忘记 PIN 时，重置 PIN 会永久删除由该 PIN 保护的锁定对话和内容，所以别拿锁定当“试一试”的操作。

如果你在社区里搜到 openai/codex 的 [#70774](https://github.com/openai/codex/issues/70774) 和 [#70776](https://github.com/openai/codex/issues/70776)，要知道它们是**不同用户、不同场景的个案**：#70774 说的是 Windows 上嵌套目录在侧栏里缺失的现象，#70776 说的是跨机器出现同名项目、清理之后聊天与项目关联脱离。两者的场景和现象不同，不能合并成同一个根因，也没有给出通用的恢复承诺。它们只能说明有人遇到过类似困扰，不能当作“删掉项目就能修好”的依据。也别手动改本地数据库或索引：那会改变你自己的状态，后续更难核对。

## 跨设备访问：Work Cloud 使用源电脑文件的条件

两台设备上都登录同一个账号、都能看到同名项目时，最容易产生一个误解：以为对话同步了，文件也就跟着过去了。这里要把 **ChatGPT Work Cloud** 与本地任务分开。

按 [Use ChatGPT for Work](https://learn.chatgpt.com/docs/use-chatgpt-for-work) 的当前说明，跨设备继续时使用源电脑上的文件，需要同时满足这些条件：

1. **使用的是 ChatGPT Work Cloud。** 工作区管理员要在 Work Cloud 下开启 **Allow local computer access**；只有这个允许，还不够，还要在源电脑上明确选择 ChatGPT 可以使用的文件夹。
2. **在持有文件的源电脑桌面端新建云任务。** 在这台电脑的桌面应用里开始一条新的云任务，选择已批准的文件夹。不是让另一台设备去打开一份旧本地目录。
3. **源电脑在线，桌面应用保持打开。** ChatGPT 使用这些文件期间，电脑要在线、应用要开着；任务在运行时也要保持这条连接。
4. **到另一台设备续接。** 用同一个 ChatGPT 账号、同一个工作区登录，继续这条云端任务。聊天同步不会把整个本地文件夹上传到第二台电脑，但也不需要在那里复制一份目录。

**这不适用于 Work Local 或本地 Codex。** 只启用 Work Local 时，任务留在源电脑上；本地 Codex 对话也不会因为聊天可见就自动获得另一台设备上的本地文件访问。不要把 Work Cloud 的源电脑连接条件套到这两种任务上。

如果你需要的是从另一台设备控制自己的电脑上跑的 Codex，那是另一套机制，做法和边界见 [Codex 远程连接怎么保持安全？Mac、Windows、手机配对与 SSH 项目核对](./01-Codex远程控制另一台Mac.md)。

## 怎样确认没有用错项目

1. **看路径和主文件夹。** 打开 **Edit project**，确认连的是这台机器上的这个目录，并知道哪个是主文件夹；菜单没有显示完整路径时，先只读确认，不要凭文件夹名猜。
2. **看新对话的起点。** 新对话默认从主文件夹开始；如果你的工作依赖另一个目录里的规则，先把它设为 **Make primary**。
3. **看规则在哪被读到。** `AGENTS.md`、skills、`config.toml` 只在主文件夹自动发现；可以问一句“你现在读到了哪些规则文件、路径是什么”，确认不是凭印象。
4. **找不到对话时按类型查。** 普通 ChatGPT 对话（Instant）、别的项目、**Chats** 旁边的过滤器及 **Chronological**、**Settings > Archived chats**，逐项排除；Codex 对话和本地 Work 对话不支持锁定，不用查锁定。
5. **跨设备前先确认。** 只有 ChatGPT Work Cloud 在工作区开启 **Allow local computer access** 后，才可在持有文件的源电脑桌面端新建云任务并选择批准文件夹；源电脑要保持在线、应用打开，再由另一台设备用同一账号和同一工作区续接。Work Local 和本地 Codex 不适用。
6. **不动破坏性的东西。** 不删项目，不重建同名项目，不改本地数据库或索引。

第一次把练习目录交给 Codex，可以按 [第 3 课：Codex 打开第一个本地项目](../01-安装与首次使用/08-打开第一个本地项目.md) 的步骤，从正确的目录开始。

## 参考资料

- OpenAI 文档：[Projects and chats](https://learn.chatgpt.com/docs/projects)
- OpenAI 文档：[Use ChatGPT for Work](https://learn.chatgpt.com/docs/use-chatgpt-for-work)
- OpenAI 文档：[Troubleshooting](https://learn.chatgpt.com/docs/reference/troubleshooting)
- OpenAI 帮助中心：[Using locked chats in ChatGPT](https://help.openai.com/en/articles/20001411-using-locked-chats-in-chatgpt)
- openai/codex issue [#70774](https://github.com/openai/codex/issues/70774)（用户个案：Windows 嵌套目录的侧栏显示）
- openai/codex issue [#70776](https://github.com/openai/codex/issues/70776)（用户个案：跨机器同名项目清理后关联脱离）
- [第 3 课：Codex 打开第一个本地项目](../01-安装与首次使用/08-打开第一个本地项目.md)
- [Codex 远程连接怎么保持安全？Mac、Windows、手机配对与 SSH 项目核对](./01-Codex远程控制另一台Mac.md)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
