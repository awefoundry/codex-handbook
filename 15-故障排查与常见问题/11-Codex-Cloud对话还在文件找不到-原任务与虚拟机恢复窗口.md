---
id: codex-cloud-missing-files
title: "Codex Cloud 对话还在，文件却找不到：如何核对原任务和虚拟机恢复窗口"
seo_title: "Codex Cloud 文件找不到：核对原任务、目录与 7 天 VM 恢复窗口"
description: "在 Codex Cloud 恢复任务后只看到对话、找不到文件时，先别新建任务或重跑。本文按 OpenAI 官方文档和两份 2026-12-28 的用户报告整理：先核对账号、工作区和原任务，只读检查目录、分支和归档，按文件是否存在分流，解释默认最多 7 天的已保存 VM 状态恢复窗口不是对话历史保留期，以及怎样私下求助和提前备份。"
lede: "对话记录还在，不等于当时的工作区还在。按官方说法，已保存 VM 状态默认在最后一次开始一轮或恢复任务后最多可恢复 7 天；这不是对话历史的保留期。"
url: /guides/codex-cloud-missing-files
status: published
section: guides
category: K-troubleshooting
topic: 故障排查与恢复
content_type: 排障
source_tag: 官方功能
entry_tags: [App, Cloud]
difficulty: 进阶
order: 11
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-29
date_modified: 2026-12-29
verified_on: 2026-12-29
official_ref: https://help.openai.com/en/articles/20001545-using-codex-cloud
keywords: [Codex Cloud 文件丢失, 恢复任务, 未提交改动, 下载链接失效, VM, 7 天]
related: [cloud-environments, codex-service-status-recovery, codex-cloud-preview-ssh]
howto: true
faq:
  - q: "对话还在，是不是说明当时的工作区文件也还在？"
    a: "不一定。官方写明，默认最多可恢复 7 天的已保存 VM 状态，这个窗口不是对话历史的保留期。对话能不能看见，和工作区状态还在不在，是两件事。"
  - q: "再新建一个 Codex Cloud 任务，能把原来任务的文件接过来吗？"
    a: "不能靠新建任务接过来。官方写：回到原任务才能继续没做完的工作；开始新任务会创建独立的工作区，不会恢复另一个任务未提交的改动。"
  - q: "7 天窗口从哪天开始算？"
    a: "官方写的是从最后一次开始一轮（last start of a turn）或恢复任务（task resume）之后算，默认最多 7 天。是「最多」，不是「一定还能恢复」。"
  - q: "在 7 天内找文件失败，有没有保证找回的办法？"
    a: "官方文档没有给出找回承诺，也没有写具体的找回流程。公开报告 #71437 里，报告人写明自己还没确认原始 VM 关联和平台最后一次恢复时间；#71430 没有提到这两项。别把「在窗口内」当成一定能找回。"
  - q: "可以在公开 issue 里贴私有路径、日志和源码求助吗？"
    a: "不要。公开 issue 不是私有求助渠道。不要贴密钥、Cookie、私有仓库内容或客户数据；把任务 ID、时间和现象整理好，走官方支持渠道。"
---

# Codex Cloud 对话还在，文件却找不到：如何核对原任务和虚拟机恢复窗口

> 核对依据：2026-12-29 阅读 OpenAI 帮助中心 [Using Codex Cloud](https://help.openai.com/en/articles/20001545-using-codex-cloud)、ChatGPT Learn 的 [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)，以及 openai/codex 的两份公开报告 [issue #71430](https://github.com/openai/codex/issues/71430)、[issue #71437](https://github.com/openai/codex/issues/71437)（均于 2026-12-28 提交）。两份 issue 都是单个用户的报告，不是 OpenAI 的结论，本文没有复现。本文也没有登录 Codex Cloud，没有拿空白演示任务做隔离对照，没有新增截图。

在 Codex Cloud 恢复任务后，可能对话和一部分文件还在，另一些文件却不见了。两份公开报告里，#71437 的任务完成消息和仓库检出都还在，缺的是仓库外放压缩包的目录、未提交的源码目录，原来的下载链接也打不开，报告人说自己在 `/workspace` 里搜过那三个文件名、没有找到；#71430 则是恢复后 `/workspace/work/` 和 `/workspace/output/` 不见了、预览返回 HTTP 503，并提到 12 月 25 日有一份核对过的备份。这时最不该做的是急着新建任务、清理目录或重跑一遍。先确认你看的是不是原任务，再把「还在的」「已经查过的」「还没查的」分开。

## 两份用户报告说了什么

2026-12-28 的 openai/codex 里有两份和这个现象相关的报告。下面只摘录和判断有关的部分，不照抄报告人的项目名和私有路径：

| 报告 | 报告人写的情况 | 尚未确认的部分 |
| --- | --- | --- |
| [#71430](https://github.com/openai/codex/issues/71430) | 报告写在 12 月 27 日恢复一个 Codex Cloud 任务后，`/workspace` 下的工作目录和输出目录不见了，预览返回 HTTP 503；12 月 25 日有一份核对过的备份。还提到 Mac 版 ChatGPT 的斜杠菜单里找不到 Feedback 入口 | 原因未确认 |
| [#71437](https://github.com/openai/codex/issues/71437) | 任务完成消息还在，但原来的下载链接已经打不开；仓库检出还在，仓库外放压缩包的目录和未提交的源码目录不见了；报告人说自己搜过 `/workspace`，没找到那三个文件名。报告人还写，原 VM 关联和平台最后一次恢复时间都没确认 | 浏览器具体报错文本、原 VM 关联、最后恢复时间 |

把这两条放在一起，不要急着得出「Codex Cloud 普遍丢文件」的结论。它们是用户个案报告，截至本文核对时没有 OpenAI 官方对原因和范围的确认。把它们列出来，是因为它们展示了同一个症状下几种不同的现场，正好可以用来说明下面该查什么。

## 核账号工作区原对话

先确认三件事，再谈文件：

1. **还是同一个账号吗？** 换过登录账号，或者网页里选错了工作区，看到的就可能不是原来的任务。受管工作区里还要确认自己还在那个工作区。
2. **是原对话吗？** 官方写「回到原任务继续没做完的工作」（Return to the original task to continue unfinished work）。同一个任务能在桌面、网页或手机上继续；但**开始新任务会创建独立的工作区，不会恢复另一个任务未提交的改动**。
3. **现在连的是哪个环境？** 已发布环境的改动只对新任务生效，已有任务保留自己的状态。先核对任务用的环境和你看的目录是不是一处。

再强调一次：**Codex Cloud 要用 ChatGPT 账号登录**（官方 Authentication 文档写明 Codex cloud requires signing in with ChatGPT）。拿 API Key 的登录状态去找云端任务，找不到不代表文件没了。

## 只读查目录分支和归档

排查阶段只做只读检查，不要先 `reset`、`clean`、`checkout`、重新安装或者覆盖写。可以直接让 Codex 在云任务里跑只读命令，并把输出贴回对话。下面是一个只读检查的示例提示词：

```text
只做只读检查，不要修改、删除或新建任何文件，也不要切换分支。请列出：
1. 当前工作目录和 /workspace 下两层目录；
2. git status 的简要结果、当前分支、最近一次提交；
3. 我提到的那几个文件名在 /workspace 下能不能找到。
如果某条命令失败，原样给出错误，不要重试写操作。
```

几条要分开看的证据：

- **仓库和分支**：仓库检出在不在、当前在哪个分支、最近提交是什么。已提交的内容如果已经推到远端，还能从远端重新拿到。
- **未提交的改动**：只留在任务自己的工作区里，可能在工作区文件、暂存区（index）或 stash 中。Git 不是「没有任何记录」：`git diff --cached` 能看到暂存区相对最后一次提交的差异，`git stash list` 能列出手动存下的 stash 条目（见 [git add](https://git-scm.com/docs/git-add)、[git stash](https://git-scm.com/docs/git-stash)）；但这些都是任务本地的状态，远端分支只收已提交并推送的提交，**不含只在原任务的未提交改动**，新任务也不会自动带过去。如果原仓库还进得去，先只读看 `git status`、`git diff --cached`、`git stash list`，并在工作区之外留一份独立备份；要把改动带出去，先核对目标仓库权限、敏感文件和目标分支，再按正常流程提交并推送，别在排查阶段径直推送。官方专门写了一句：提交重要的工作，或者把需要的输出保存下来；已保存状态不能替代版本控制。
- **仓库外的文件和归档**：`/workspace` 下不属于仓库的目录、压缩包、校验文件，不在 Git 里。报告 #71437 里就是仓库检出不缺、仓库外的目录没了。
- **下载链接**：对话里的原链接还能不能打开。报告 #71437 说链接已失效；链接失效本身不能证明文件还在磁盘上，也不能证明文件一定没了。

把每次检查的结论、时间和输出记下来。后面无论自己再查还是找支持，都用得上。

## 按文件是否存在分流

只读查完以后，按结果分流：

| 查到的结果 | 说明什么 | 下一步 |
| --- | --- | --- |
| 文件和改动都在 | 可能只是进错了目录、分支或任务 | 先确认位置；把要带出去的改动按正常流程提交并推送，或把需要的输出下载出来 |
| 仓库检出在，未提交或仓库外的文件不在 | 远端分支只有已提交并推送的内容，不含只在原任务的未提交改动；仓库外文件不在 Git 里 | 在原任务只读看 `git status`、`git diff --cached`、`git stash list` 和备份；检查远端有没有对应提交；别指望新任务接过来 |
| 整个 `/workspace` 目录都不见了 | 已保存 VM 状态可能没恢复，或关联到了别处 | 核对最后一次恢复/开始一轮的时间与 7 天窗口；按官方渠道私下求助，不承诺找回 |
| 查不到、看不懂的错误 | 证据不足 | 停手保留现场，记录报错原文和时间，再问 |

官方的两句话是这套分流的根据：

- 「既有任务会带着自己保存的文件继续，包括未提交的改动和已安装的工具。」（Existing task: continues with its own saved files, including uncommitted changes and installed tools.）
- 「回到原任务继续没做完的工作。开始新任务会创建独立的工作区，不会恢复另一个任务未提交的改动。提交重要的工作，或者保存你需要的输出。已保存状态不能替代版本控制。」

所以**别用新任务去抢救原任务**：它拿到的是另一个工作区。要动的，是那一条原任务。

## 默认最多 7 天起算

官方对恢复窗口的原话是：

> 默认情况下，已保存的虚拟机（VM）状态在最后一次开始一轮或恢复任务之后，最多可恢复 7 天。这个恢复窗口说的是已保存的 VM 状态，不是对话历史的保留期。

拆开看：

- **从哪算**：最后一次**开始一轮**（start of a turn）或**恢复任务**（task resume）之后。不是从建任务那天算，也不是从你最后一次打开页面算。
- **多长**：默认**最多** 7 天。官方写的是 recoverable for up to 7 days，上限不是保证。
- **它不是什么**：不是对话历史的保留期。对话还能看，不代表 VM 状态还在窗口里；反过来也一样。
- **你可以在哪里确认**：官方文档没有给一个「查看剩余恢复天数」的入口。能核对的是你自己的时间记录：最后一次开始一轮或恢复任务是什么时候。
- **过期之后官方怎么说**：公开文档没有写过期后数据会怎样，也没有给找回承诺。报告 #71437 里的「最后恢复时间」报告人自己还没确认，这也是为什么不能直接用它推结论。

顺带分清另一个容易混淆的东西：`Cloud environments` 里的「既有任务保留自己的状态、环境更新只对新任务生效」说的是环境快照；`Using Codex Cloud` 里的 7 天说的是那次任务保存的 VM 状态。两者不是一回事。

## 私下求助与备份

如果按上面查过还是找不到，先保护现场：

- **不要把私有信息贴到公开 issue。** 不要在公开帖里贴密钥、Cookie、私有仓库地址、客户数据或完整目录树。报告 #71430 里，报告人正是在问怎么私下把会话细节发给官方；报告 #71437 也写明不要公开恢复出来的内容。
- **把求助材料准备好。** 任务或线程 ID、环境 ID（如果手头有）、最后一次开始一轮或恢复任务的大致时间、你看到的现象和报错原文、已经做过的只读检查。截图前把敏感信息遮掉，永远不要发密码或 API Key。
- **走官方支持渠道。** 帮助中心页面底部有 OpenAI 支持入口。公开 issue 用来记录问题，不是取回私有文件的通道。
- 报告 #71430 还提到 Mac 版 ChatGPT 的斜杠菜单里找不到 Feedback 入口。那是另一个客户端入口问题，不代表文件不在了，也不能代替支持渠道。

平时最好的「恢复手段」是备份：

- 重要节点就**提交并推送**，别把未提交的改动放在 VM 里当唯一副本。
- 需要保留的产物**下载或导出到本地**，仓库外的重要文件顺手记一份校验和。
- 官方那句提醒值得贴在显眼处：「提交重要的工作，或者保存你需要的输出。已保存状态不能替代版本控制。」

## 常见问题

**对话还在，文件是不是一定还在？**
不一定。7 天窗口说的是已保存 VM 状态，不是对话历史保留期。对话看得见，不代表工作区状态还在可恢复范围内。

**在对话里重新发一句「继续」，是不是就能把文件找回来？**
回到原任务继续，是官方写的正规用法；但这不等于能恢复已经不在的 VM 状态。先按上面的只读步骤看清现场，再决定下一步，不要直接覆盖写。

**7 天内一定能找回来吗？**
官方写的是「最多可恢复 7 天」，不是「7 天内保证找回」。文档没有恢复流程或承诺；两份 issue 也还在报告阶段。

**这和「Codex 服务异常」是同一回事吗？**
不一定。服务异常要先看状态页，并确认失败任务有没有留下改动，见 [Codex 服务异常怎么查](./08-Codex服务异常-看OpenAI状态页并确认失败任务的改动.md)。文件找不到时，先别把问题归到服务状态上。

## 相关阅读

- [Codex Cloud 云端环境配置：创建、发布、联网与网络密钥](../12-官方工具与集成/12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)
- [Codex Cloud 里预览应用和 SSH 连进云端 VM](../12-官方工具与集成/41-Codex-Cloud里预览应用与SSH连接-HTTP-Previews-Desktop查看器与Set-up-SSH.md)
- [Codex 服务异常怎么查：读 OpenAI 状态页，确认失败任务有没有留下改动](./08-Codex服务异常-看OpenAI状态页并确认失败任务的改动.md)

## 参考资料

- OpenAI Help Center：[Using Codex Cloud](https://help.openai.com/en/articles/20001545-using-codex-cloud)
- ChatGPT Learn：[Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)
- ChatGPT Learn：[Authentication](https://learn.chatgpt.com/docs/auth)
- openai/codex issue [#71430](https://github.com/openai/codex/issues/71430)：Codex Cloud workspace missing after resume and Feedback unavailable on Mac（2026-12-28 提交）
- openai/codex issue [#71437](https://github.com/openai/codex/issues/71437)：Codex Cloud conversation remains visible but uncommitted files and generated archives are missing on resume（2026-12-28 提交）
