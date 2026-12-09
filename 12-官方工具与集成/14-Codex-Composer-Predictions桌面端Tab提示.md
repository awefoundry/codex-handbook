---
id: codex-composer-predictions
title: Codex Composer Predictions 怎么用：桌面端 Tab 接受下一步提示、Settings 开关，以及为什么不占用量额度
seo_title: Codex Composer Predictions：Tab 接受提示、开关与额度
description: Composer Predictions 在 Codex 回复后，按当前对话建议下一条消息。桌面和网页按 Tab、移动端按空格接受。本文按帮助中心核对个人 Pro、self-serve Business、Enterprise 的可用范围、支持模型和 Settings 开关。生成建议不计入用量。
lede: 按 Tab 或空格只是把建议放进输入框，不会替你发送。生成建议不计入用量，发出去才算。
url: /guides/codex-composer-predictions
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [App, ChatGPT Work, Cloud]
difficulty: 基础
order: 14
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-23
date_modified: 2026-12-09
verified_on: 2026-12-09
models: [gpt-6.2-astra, gpt-6-astra, gpt-6.1-sol, gpt-6.2-sol, gpt-6.1-terra]
official_ref: https://help.openai.com/en/articles/20001601-composer-predictions-in-codex
keywords: [Codex Composer Predictions, Codex Tab 提示, Show predictions, Codex 下一步提示, Composer predictions 可用套餐]
related: [usage-limits-credits, codex-desktop-task-workflow, codex-desktop-collaboration-settings]
faq:
  - q: 按了 Tab 或空格会直接发出去吗？
    a: 不会。桌面和网页按 Tab，移动端 App 按空格，只把建议放进输入框，变成可编辑的草稿。要你自己检查后再发送。帮助中心写明，预测不会自动接受或发送后续消息。
  - q: 生成建议会消耗额度吗？
    a: 帮助中心写明，生成预测不计入用量限制，也不消耗 credits。对符合条件的 ChatGPT Pro、self-serve ChatGPT Business 和 ChatGPT Enterprise 用户，生成预测不另收费。你发送消息时，包括发送接受后的建议，才按正常用量和计费规则算。
  - q: 我是 Plus 或 Business 用户，为什么看不到？
    a: 帮助中心列出的桌面端本地和 SSH 线程套餐是个人 ChatGPT Pro、self-serve ChatGPT Business 和 ChatGPT Enterprise。Plus 不在这份名单里。self-serve Business 在这三类线程里可以用。销售协助开通的 Business 是否相同，帮助中心没有另写。Enterprise 在桌面端默认开启，没有管理员开关。个人 Pro 的 Codex cloud 线程和 ChatGPT Work 正在逐步开放。
---

# Codex Composer Predictions 怎么用：桌面端 Tab 接受下一步提示、Settings 开关，以及为什么不占用量额度

> 本文在线版：[codexguide.io/guides/codex-composer-predictions](https://codexguide.io/guides/codex-composer-predictions)

> 核对依据：2026-12-09 打开的帮助中心 [Composer predictions](https://help.openai.com/en/articles/20001601-composer-predictions-in-codex)（页面显示 “Updated: 3 days ago”，没有换成日历日期）和 [Composer Predictions](https://learn.chatgpt.com/docs/features/composer-predictions)。功能文档页把套餐、模型、开关、额度和排障指到帮助中心，本文的条件表以帮助中心为准。两页都没有把这项功能标成 beta。没有登录桌面端、网页或移动端，没有看到输入框里的建议，没有新增图片。

和 Codex 来回做一个任务时，很多时间花在想下一句怎么说上：让它跑测试、让它解释某处改动、让它继续下一步。Composer Predictions 就是给这一步用的。模型回复完以后，它根据当前对话在输入框里给出一条建议。桌面和网页按 Tab，移动端 App 按空格，就能把建议放进输入框。

> **先对一下资格**
>
> - 年满 18 岁，所在地区受支持
> - Codex 桌面端的本地线程和 SSH 线程：个人 ChatGPT Pro、self-serve ChatGPT Business、ChatGPT Enterprise
> - 个人 ChatGPT Pro 还可能在 Codex cloud 线程，以及桌面、网页、移动端的 ChatGPT Work 里看到预测，正在逐步开放
> - 支持的模型见下一节的表
> - 符合条件的用户默认开启。Enterprise 在桌面端默认开启，没有管理员开关
>
> 网页或桌面的 Chat 模式没有这项功能。
>
> 中文界面的菜单名可能和下面的英文不同。桌面端按位置找：打开设置，进入通用，再找 Composer 区域里控制是否显示预测的开关。

## 使用条件

帮助中心把套餐、线程和模型拆开写。功能文档页本身只说「当前 Codex 桌面线程」，并让读者去帮助中心看现行套餐、模型和线程要求。下表按帮助中心。

| 条件 | 帮助中心的要求 |
| --- | --- |
| 年龄与地区 | 年满 18 岁，所在地区受支持 |
| 桌面端本地线程、SSH 线程 | 个人 ChatGPT Pro、self-serve ChatGPT Business、ChatGPT Enterprise |
| Codex cloud 线程、ChatGPT Work | 个人 ChatGPT Pro 可能看到，桌面、网页、移动端的 Work 都在这句话里。正在逐步开放 |
| ChatGPT Work 和符合条件的 Codex cloud 线程的模型 | GPT-6.2 Astra、GPT-6 Astra、GPT-6.1 Sol |
| 桌面端本地线程和 SSH 线程的模型 | 上面三款，再加上 GPT-6.2 Sol、GPT-6.1 Terra |
| Enterprise 桌面端 | 默认开启。不需要管理员打开，也没有管理员开关。个人可以自己关掉 |
| Chat 模式 | 网页和桌面的 Chat 模式不可用 |

CLI 和 IDE 扩展，帮助中心和功能文档页都没有写。网页和移动端出现在两处：个人 Pro 的 ChatGPT Work，以及接受建议的按键（网页 Tab，移动端空格）。

功能文档页的示例把一条建议标成 “Custom GPT-6 Astra Medium”。那是文档里的举例，不是帮助中心的模型表。模型以帮助中心的两行名单为准。

## 怎么用

1. Codex 一侧：把 Codex 桌面端更新到最新版本，用符合条件的账号登录。本地和 SSH 线程用个人 Pro，或 self-serve Business、Enterprise 的工作账号。Codex cloud 线程或 ChatGPT Work 用个人 ChatGPT Pro。如果用的是 ChatGPT App，也更新到最新版本。
2. 打开符合条件的 Codex 线程或 ChatGPT Work 对话，选一个支持的模型，发一条消息。
3. 模型回复结束后，看输入框里有没有建议，先读一遍。
4. 桌面或网页按 **Tab**。移动端 App 按 **Space**。建议文字进入输入框，可以改。
5. 检查、改好，再自己发送。

可以随时自己打字，不必等建议出现。接受建议只是往输入框里填文字，不会替你发送。帮助中心写明，Composer predictions 不会自动接受或发送后续消息。

建议不一定每轮都有。功能文档页写：composer 可以选择跳过一次预测；不是每轮回复后都会出现，这本身不代表出了故障。帮助中心还写，预测可能在模型回复结束后数秒才出现，长对话里会更久。不等也可以直接打字。

一个实用的习惯：建议里如果出现「运行」「部署」「删除」之类的动作，发送前读一遍。它只是根据对话猜你下一步想说什么。功能文档页的例子是把项目笔记总结改成给团队的短更新，并提醒：接受一条有用的建议，并不能替你核对回复里的事实。

## 它用了哪些上下文

帮助中心和功能文档页的说明一致：

- 预测只用当前线程里的对话。
- 如果线程里已经有之前工作或已连接应用带进来的内容，这些内容会影响预测。
- 预测不会自己去查 Memories，也不会自己从已连接的应用里取数据。
- 开了 Memories 的话，线程里已经有的记忆内容会让预测更个性化。关掉 Memories 也能用预测。

Codex 桌面端要开记忆时，路径是 Settings → Personalization，打开 Enable Codex memories。建议不准时，多半是当前对话里的信息不够。

## 怎么关，算不算额度

符合条件的用户默认开启。

桌面端：**Settings → General → Composer**，关掉 **Show predictions**。同一位置可以再打开。Enterprise 也是用户自己在这里关，没有单独的管理员开关。

移动端：打开 ChatGPT App，进入 **Settings → General → Show predictions**。多用几台设备时，帮助中心写明可能要在每台设备上分别设置。

额度，帮助中心写了两句，都保留：

- 对符合条件的 ChatGPT Pro、self-serve ChatGPT Business 和 ChatGPT Enterprise 用户，生成预测不另收费。
- 生成预测不计入用量限制，也不消耗 credits。
- 你发送消息时，包括发送接受过的建议，按正常的 Codex 用量和计费规则计算。

用量面板里 5 小时和每周限制怎么读，见 [Codex 用量额度怎么看](../10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。不用为了省额度去关预测。想关，通常是觉得干扰，或者录屏、演示时不希望输入框里冒出文字。

## 和编辑器里的 Tab 补全有什么不同

| | Composer Predictions | 编辑器代码补全 |
| --- | --- | --- |
| 补的是什么 | 你要发给 Codex 的下一条完整消息 | 代码 |
| 出现位置 | 符合条件的 Codex 或 ChatGPT Work 输入框 | 编辑器里的代码 |
| 接受后 | 变成可编辑草稿，需手动发送 | 直接插入代码 |
| 依据 | 当前线程的对话 | 当前文件和项目上下文（视工具而定） |

帮助中心的 FAQ 还写了一句边界：它建议的是模型回复之后的下一条完整消息，不会在你打字的过程中把半句话补完。接受之后可以改，也可以继续写自己的话。

它不会改你的代码文件。

## 没有出现建议，按这个顺序查

1. **版本**：Codex 桌面端是否已更新。用 ChatGPT App 时，App 是否已更新。
2. **账号**：本地或 SSH 线程是不是个人 ChatGPT Pro、self-serve ChatGPT Business 或 ChatGPT Enterprise。Codex cloud 或 ChatGPT Work 是不是个人 ChatGPT Pro。Plus 不在帮助中心的名单里。
3. **线程**：是桌面端的本地或 SSH 线程，还是正在逐步开放的 cloud 线程或 Work 对话。网页和桌面的 Chat 模式没有这项功能。
4. **模型**：Work 和符合条件的 cloud 线程是不是 GPT-6.2 Astra、GPT-6 Astra 或 GPT-6.1 Sol。桌面端本地和 SSH 线程还可以是 GPT-6.2 Sol 或 GPT-6.1 Terra。
5. **开关**：桌面端 Settings → General → Composer → Show predictions 是否打开。移动端是 Settings → General → Show predictions，而且可能要每台设备单独开。
6. **时机**：建议在模型回复结束后才可能出现，回复过程中没有。等数秒再看。长对话会更慢。这一轮没有建议，也可以直接打字。

都对上仍然没有，帮助中心写的是逐步开放，以及地区和年龄条件。它可以联系 OpenAI Support，并建议附上预测内容、你期望的内容、所用模型、App 或浏览器版本。截图要去掉个人或敏感信息。

## 相关阅读

- [Codex 桌面端任务工作流](./08-Codex桌面端任务工作流.md)
- [Codex 桌面端设置怎么调](../10-配置模型与权限安全/03-Codex桌面端协作设置.md)
- [App、CLI、IDE 和 Cloud 怎么选](../00-从这里开始/05-App-CLI-IDE和Cloud怎么选.md)

## 参考

- [Composer predictions（帮助中心）](https://help.openai.com/en/articles/20001601-composer-predictions-in-codex)
- [Composer Predictions（功能文档）](https://learn.chatgpt.com/docs/features/composer-predictions)
