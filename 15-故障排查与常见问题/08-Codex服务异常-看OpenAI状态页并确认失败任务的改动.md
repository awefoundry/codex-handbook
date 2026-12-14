---
id: codex-service-status-recovery
title: "Codex 服务异常怎么查：读 OpenAI 状态页，确认失败任务有没有留下改动"
seo_title: "Codex 服务异常排查：OpenAI 状态页与失败任务恢复"
description: "Codex 报错时，先用 OpenAI 状态页核对组件和时间，再检查 Git 工作区、远端提交与任务记录，判断从哪一步继续。"
lede: "状态页可以解释一段时间内为什么容易失败。工作区和远端记录才能告诉你这次要从哪一步接着做。"
url: /guides/codex-service-status-recovery
status: published
section: guides
category: K-troubleshooting
topic: 故障排查与恢复
content_type: 排障
source_tag: 官方功能
entry_tags: [App, CLI, IDE, Cloud]
difficulty: 入门
order: 8
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-14
date_modified: 2026-12-14
verified_on: 2026-12-14
official_ref: https://status.openai.com/
keywords: [Codex 服务状态, Codex 故障, Codex 任务恢复, OpenAI 状态页]
related: [codex-doctor]
---

# Codex 服务异常怎么查：读 OpenAI 状态页，确认失败任务有没有留下改动

Codex 可能在修改文件后、汇报结果前断开。从你遇到错误的时间和入口查起，再去保存结果的地方对账。重试时只交给新会话还没完成的部分。

## 怎样确认状态事件跟我的错误有关

1. 记下错误时间和时区、使用入口，以及最后一个看见的结果。比如「北京时间 05:50，CLI 已显示修改文件，随后响应断开」。
2. 打开 [OpenAI 状态页](https://status.openai.com/)，点进事件详情。核对受影响组件、开始时间和各次更新；页面时间按显示的时区换算。
3. `Monitoring` 表示已应用缓解措施并在观察恢复。等到服务恢复后，先做一个轻量的只读验证，再接续原任务。

以 [2026 年 12 月 14 日的公开事件](https://status.openai.com/incidents/01M9RNR3B60NGC52DM88NQ673R) 为例，详情页列出了 Codex CLI 和 VS Code extension 等受影响组件。北京时间 05:43 报告错误率升高，05:56 更新为 `Monitoring`。在这一时段遇到相同组件的错误，可以把这次事件列为可能原因。页面上的可用性指标是汇总值，单个任务仍要看自己的记录。

## 先检查工作区和外部动作，再决定是否重试

在**原任务使用的工作区**执行以下只读命令。结果要和失败前保存的分支、提交或文件状态对照，避免把原有改动归到本次任务名下。

```bash
git status --short --branch
git diff --stat
git diff --cached --stat
git log -n 5 --oneline
```

`git status` 会列出未跟踪文件。对已变更的文件，用 `git diff -- <路径>` 和 `git diff --cached -- <路径>` 看具体内容。任务若可能已经推送、建 PR 或写入其他服务，用同一分支、任务编号或记录 ID 到目标服务查。有分支名时，可以用 `git ls-remote --heads origin '<分支名>'` 读取远端 SHA，再在 GitHub 确认是否已有同一 head 的 PR。

| 查到的结果 | 接下来的动作 |
| --- | --- |
| 文件已改，测试结果未知 | 保留 diff，从测试或人工核对继续 |
| 同一个 SHA 已推送，PR 已存在 | 用现有 PR 查看文件与检查状态 |
| 外部写入状态不明 | 先在目标服务查记录和时间，暂缓重复写入 |
| 没有相关改动，也确认没有外部写入 | 用原范围和验收条件重新执行 |

如果原来是 Cloud 任务，先看原会话、运行记录和对应远端分支。仅凭本机仓库干净无法判断云端是否有中间结果。

## 什么情况下转入本地排障

事件组件或时段对不上，或者服务恢复后同一故障仍能重现，就按实际报错分流：

- 持续重连或流式响应断开，检查网络和代理。[Codex 一直 Reconnecting 怎么排查](./03-Codex一直Reconnecting-stream-disconnected排查.md)
- 本机安装、登录或运行环境异常，先查看诊断结果。[Codex doctor 自检](./04-Codex-doctor自检-安装配置登录与网络排查.md)
- 提示明确指向模型容量或使用额度，记录原始错误文字和界面所示时间。[模型容量不足与额度重置排查](./01-Codex模型容量不足与额度重置排查.md)

提交问题时附上入口、版本、带时区的错误时间，以及已核对过的任务步骤。日志或截图只保留相关信息，先去掉凭据、账号和私有路径。
