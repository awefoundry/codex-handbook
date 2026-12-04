---
id: codex-gpt-5-6-sol-terra-retirement
title: "Codex 下线 GPT-5.6 Sol 和 Terra：选择器里已经没有，12 月 23 日起旧线程自动换到 GPT-6.2 Sol 和 GPT-6.1 Terra，怎么提前迁移"
seo_title: "Codex 下线 GPT-5.6 Sol 和 Terra：自动切换与提前迁移"
description: "2026 年 12 月 2 日，Codex 对大多数用户从选择器移除了 GPT-5.6 Sol 和 Terra。2026 年 12 月 23 日起，受影响的旧线程在下次发消息时换到 GPT-6.2 Sol 或 GPT-6.1 Terra。本文说明例外、要查的配置和标准速度积分费率。"
lede: "选择器里没有这两款，按官方说明不是本地故障。旧线程可以先留着，2026 年 12 月 23 日起下一次发消息会自动换模型。"
url: /guides/codex-gpt-5-6-sol-terra-retirement
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI, ChatGPT Work]
difficulty: 基础
order: 34
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-04
date_modified: 2026-12-04
verified_on: 2026-12-04
tested_cli_version: 0.173.0
models: [gpt-5.6-sol, gpt-5.6-terra, gpt-5.6-luna, gpt-6.2-sol, gpt-6.1-terra]
official_ref: https://learn.chatgpt.com/docs/models
keywords: [Codex GPT-5.6 Sol 下线, GPT-5.6 Terra 退役, Codex 模型选择器没有 5.6, Codex 模型迁移, GPT-6.2 Sol]
related: [codex-gpt-6-2-astra-sol, codex-gpt-6-1-terra, model-reasoning-effort, usage-limits-credits, codex-daybreak-blue, codex-security-cli]
howto: true
faq:
  - q: 模型选择器里看不到 GPT-5.6 Sol 或 Terra，是不是故障？
    a: 按 2026-12-04 打开的 Changelog 和 Models 页，2026 年 12 月 2 日 Codex 已经对大多数用户从选择器移除这两款。本文没有登录，没有打开选择器，看不到的话先对照这两页，而不是先当成本地故障。
  - q: 还能不能自己指定 gpt-5.6-sol 或 gpt-5.6-terra 开新线程？
    a: 官方文档没有说明能否继续指定旧模型。2026 年 12 月 23 日起，受影响的旧线程会在下一次发消息时自动切换，以官方页面为准。
  - q: 为什么 Codex Security CLI 0.12.1 的新扫描默认又是 gpt-5.6-sol？
    a: 那是 Codex Security 自己的扫描默认值。0.12.1 的 Release 和 CLI reference 都写默认模型 gpt-5.6-sol、推理强度 xhigh。它和 Codex 产品选择器的下线不是同一份说明，本文不推断两者的关系。扫描默认值见 Codex Security CLI 一文。
  - q: 自动换到 GPT-6.2 Sol 或 GPT-6.1 Terra 之后，会快多少、省多少额度？
    a: 官方没有给出切换后的速度或单次任务额度变化。Pricing 只有标准速度的积分费率表。表上的数字是标价，不是你某次线程切换后的消耗预测。
---

# Codex 下线 GPT-5.6 Sol 和 Terra：选择器里已经没有，12 月 23 日起旧线程自动换到 GPT-6.2 Sol 和 GPT-6.1 Terra，怎么提前迁移

> 本文在线版：[codexguide.io/guides/codex-gpt-5-6-sol-terra-retirement](https://codexguide.io/guides/codex-gpt-5-6-sol-terra-retirement)

> 核对依据：2026-12-04 打开的 [Changelog](https://learn.chatgpt.com/docs/changelog) HTML（同一地址加 `.md` 返回 404），条目「Retiring GPT-5.6 Sol and Terra in Codex」，日期 2026-12-02；[Models](https://learn.chatgpt.com/docs/models) 的「GPT-5.6 Sol and Terra retirement」以及同页 CLI 用法；[Model Release Notes](https://help.openai.com/en/articles/9624314-model-release-notes) 2026-11-23 条目「Upcoming retirement of GPT-5.6 Sol and Terra」；[Pricing](https://learn.chatgpt.com/docs/pricing) 的积分费率表；[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference) 里的 `model` 与 profile 文件。同一天 `npm view @openai/codex version` 为 `0.173.0`（该版本 `time` 为 `2026-12-02T02:23:00.683Z`）。Linux、Node.js v22.23.5、独立 `HOME` 与 `CODEX_HOME`、未登录：`codex --version` 打印 `codex-cli 0.173.0`，并警告因为 `CODEX_HOME` 在 `/tmp` 下而拒绝创建 PATH 别名。`codex --help` 和 `codex exec --help` 都有 `-m, --model <MODEL>`，说明是 “Model the agent should use”。没有登录，没有打开模型选择器，没有发起模型请求，没有新增图片。

这篇文章写给还在用 GPT-5.6 Sol 或 GPT-5.6 Terra 的人：选择器里找不到它们时先看官方日期，再决定要不要在 2026 年 12 月 23 日之前把写死的模型 id 改掉。

怎么在 Codex 里选 GPT-6.2 Sol 和 Astra，见 [Codex 用 GPT-6.2 Astra 和 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)。GPT-6.1 Terra 适合什么任务，见 [Codex 使用 GPT-6.1 Terra](./14-Codex使用GPT-6.1-Terra-适用任务-切换方法与额度.md)。推理强度怎么配，见 [Codex 模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)。

## 先说结论

- **2026 年 12 月 2 日**，Changelog 和 Models 页都写：Codex **对大多数用户**从模型选择器移除了 GPT-5.6 Sol 和 GPT-5.6 Terra。原文是 “for most users”。页面没有逐项说明谁不在这大多数里。
- **已有线程可以继续留着。** 同一段写：从 **2026 年 12 月 23 日**起，受影响的线程在你**下一次发消息**时自动换模型。
- **替换关系**写的是：GPT-5.6 Sol 换成 **GPT-6.2 Sol**，GPT-5.6 Terra 换成 **GPT-6.1 Terra**。
- **GPT-5.6 Luna** 不在这次移除的两款里。Model Release Notes 写它继续留在 Work 和 Codex。
- 官方没有写自动切换之后变快多少、变慢多少，也没有写单次任务少用或多用多少额度。

## 官方怎么说

两处官方文字的范围不一样，分开记。

Changelog 2026-12-02 的条目标题是 “Retiring GPT-5.6 Sol and Terra in Codex”。正文只谈 Codex：

- 2026 年 12 月 2 日，Codex 对大多数用户从模型选择器移除 GPT-5.6 Sol 和 GPT-5.6 Terra。
- 你可以继续在已有线程里工作。
- 从 2026 年 12 月 23 日起，Codex 会在受影响线程的下一次发消息时自动切换模型。
- GPT-5.6 Sol 对应 GPT-6.2 Sol，GPT-5.6 Terra 对应 GPT-6.1 Terra。

Models 页的 “GPT-5.6 Sol and Terra retirement” 与上面一致，并指向 Model Release Notes，说那里列出了 Daybreak Blue 和阿联酋推理驻留工作区的例外。

Model Release Notes 的日期是 **2026-11-23**，条目标题是 “Upcoming retirement of GPT-5.6 Sol and Terra”。它写的是一个目标日期，范围比 Changelog 宽：

- 目标是在 12 月 23 日退役 **Chat 里的 GPT-5.6 Sol**，以及 **ChatGPT Work 和 Codex 里的 GPT-5.6 Sol 和 Terra**。
- GPT-5.6 Luna 继续留在 Work 和 Codex。
- 12 月 23 日之后，GPT-5.6 Sol 仍可通过 Daybreak Blue 使用。
- 有阿联酋推理驻留的工作区暂时保留 GPT-5.6 Terra。

Changelog 没有写 Chat 的选择器也在 12 月 2 日被移除。本文不把 11 月 23 日的目标日期和 12 月 2 日的 Codex 选择器变更合成同一句话。

## 哪些不受影响

按 Model Release Notes 2026-11-23 那一条，下面三件事和这次 Sol、Terra 的退役分开写。

| 项目 | 官方怎么写 |
|---|---|
| GPT-5.6 Luna | 继续留在 Work 和 Codex |
| Daybreak Blue | 2026 年 12 月 23 日之后仍可使用 GPT-5.6 Sol |
| 阿联酋推理驻留工作区 | 暂时保留 GPT-5.6 Terra |

Models 页没有在 5.6 这一节里再展开这三条例外，只让读者去 Release Notes。Daybreak Blue 的申请和开关见 [Codex Daybreak Blue 怎么用](./10-Codex-Daybreak-Blue申请开启与排障.md)。本文没有 Daybreak 账号，没有核对该入口里现在显示哪一款模型。

Pricing 的积分表把 Daybreak Blue 单独列成一行，表注写 Daybreak Blue 使用 GPT-5.6 Sol 的积分费率。这是标价，不是“Daybreak 线程会被自动换成 GPT-6.2 Sol”的说明。Release Notes 写的是 12 月 23 日之后 Daybreak Blue 仍可使用 GPT-5.6 Sol。

## 已有线程怎么办

Changelog 写了两步，不要并成“12 月 2 日线程已经换模型”：

1. 12 月 2 日移除的是**选择器**里的这两款，对象是大多数用户。
2. 已有线程还可以继续用。自动切换发生在 **2026 年 12 月 23 日及之后、你在受影响线程里下一次发消息**的时候。

页面没有写“受影响线程”的判定步骤，也没有写切换之后回复质量、速度或额度会怎样变化。本文不补这些数字。

如果你还要在旧线程里把当前话题做完，按这段文字，12 月 23 日之前发消息不会因为这一条公告被自动换模型。12 月 23 日之后，下一条消息会触发切换。切换目标是上面的对应关系，不是由本文选择。

## 提前迁移

Models 页的 5.6 一节**没有**列出要修改的配置位置。同一页的 GPT-5.5 退役一节写过一份清单：把 `gpt-5.5` 从 workspace defaults、saved model settings、managed configurations、custom agents、scheduled tasks 和 scripts 里换掉。下面借用这份清单的思路，用来搜索 `gpt-5.6-sol` 和 `gpt-5.6-terra`。这是 GPT-5.5 退役时的官方清单，不是 5.6 页面自己的清单。5.6 页面没有写这些位置会不会在 12 月 23 日被自动改写。

配置字段以 Configuration Reference 为准：

- 用户级配置在 `~/.codex/config.toml`，项目级覆盖可以放在 `.codex/config.toml`。项目级文件**不能**覆盖 `profile` 和 `profiles`，这两项要放在用户级配置。
- Profile 文件放在 `config.toml` 旁边，路径是 `$CODEX_HOME/profile-name.config.toml`，用 `--profile profile-name` 选择。
- `model` 的类型是字符串。参考页的例子是 `` `gpt-6.1-sol` ``。
- 托管的 `[models.new_thread]` 提供的是默认值，不是强制值。如果你用 `--model`、`--config` 或 `--profile` 显式覆盖模型或推理强度，Codex 会忽略这张表里的 `model` 和 `model_reasoning_effort`。

Models 页给 app 或 CLI 的示例是：

```toml
model = "gpt-6.2-sol"
```

同一页写，这份示例是给 **app 或 CLI** 的。如果同一份配置还要给 IDE 扩展用，页面要求改选每个客户端都能用的模型，举例是 `gpt-6.1-sol`。GPT-6.2 的入口差异见 [Astra 与 Sol 一文](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)，本文不把 `model = "gpt-6.2-sol"` 写成 IDE 扩展已经可选。

要改成替换模型时，Models 页的 CLI 写法是：

```bash
codex --model gpt-6.2-sol
codex -m gpt-6.1-terra
```

GPT-6.1 Terra 需要 Codex CLI **0.159.0 或更高**。非交互示例是：

```bash
codex exec -m gpt-6.2-sol "Review the current changes"
```

2026-12-04 在上面的未登录环境里，只核对了 `0.173.0` 的 `--help` 里存在 `-m` / `--model`。没有登录，所以没有看到模型回复，也没有模型列表。

建议在这些位置搜索两个旧 id，找到后再改成你账号里实际选得到的模型：

- 用户级 `config.toml` 的 `model`，以及 `$CODEX_HOME` 下的 profile 文件。
- 管理员下发的 requirements 里，`[models.new_thread]` 是否把新线程默认写成了旧 id。显式传入 `--model` 时，这张表不会强制生效。
- 定时任务、自定义 agent、脚本里的 `codex --model`、`codex -m` 或 `codex exec -m`。
- 工作区保存的模型设置。本文没有 Enterprise 工作区，没有打开过这个界面。

Codex Security 的扫描默认值是另一套。0.12.1 的新扫描默认仍是 `gpt-5.6-sol`。不要把普通 Codex 线程的迁移，理解成扫描命令会在同一天自动改掉。见下一节的常见问题，以及 [Codex Security CLI](../06-测试调试与质量保障/02-Codex-Security-CLI本地扫描仓库漏洞.md)。

## 积分费率对照

下面是 2026-12-04 Pricing 页的数字。表的口径是 **Standard 速度**，单位是 **每 100 万 token 的 credits**，三列依次是输入、缓存输入、输出。Codex 的 credit 计费没有单独的 cache-write 一项。API key 用量走 API 价格，不走这张表。

| 模型 | 输入 | 缓存输入 | 输出 |
|---|---:|---:|---:|
| GPT-5.6 Sol | 125 | 12.5 | 750 |
| GPT-6.2 Sol | 50 | 2.5 | 250 |
| GPT-5.6 Terra | 50 | 5 | 300 |
| GPT-6.1 Terra | 25 | 1.25 | 125 |
| Daybreak Blue | 125 | 12.5 | 750 |

表注写：Daybreak Blue 使用 GPT-5.6 Sol 的积分费率。Daybreak 需要 Trusted Access for Cyber 批准。

同一页写：GPT-5.6 Sol 的购买积分促销至少持续到 2026 年 11 月 21 日，**现已结束**。过去用量仍按当时生效的费率。

这张表只说明标价不同。它不说明一次自动切换会少扣多少额度，也不说明 Fast 或 Ultrafast 之后的账单。速度倍率以 Pricing 的 speed multipliers 为准，用量面板怎么读见 [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## 常见问题

### 选择器里没有，是不是 bug？

按 2026-12-04 的 Changelog 和 Models 页，选择器里没有 GPT-5.6 Sol 和 GPT-5.6 Terra，是 2026 年 12 月 2 日对大多数用户的移除。本文没有账号，没有打开桌面端或网页选择器，不能替你确认当前账号是不是那大多数。先对照官方页面，再决定要不要报障。

### 能不能继续指定旧模型？

官方文档没有说明能否继续指定旧模型。2026 年 12 月 23 日起会自动切换，以官方页面为准。

### 为什么 Codex Security CLI 0.12.1 默认又是 gpt-5.6-sol？

那是 Codex Security 的扫描默认值，以它自己的 Release 和文档为准。2026-12-03 的 npm-v0.12.0 曾把新扫描默认改成 `gpt-6.1-sol` 和 `high`；同一天晚些的 npm-v0.12.1 又改回 `gpt-5.6-sol` 和 `xhigh`。本文不推断这件事和 Codex 选择器下线之间的关系。命令和核对记录见 [Codex Security CLI 上手](../06-测试调试与质量保障/02-Codex-Security-CLI本地扫描仓库漏洞.md)。

### 自动切换后会不会更省或更慢？

官方没有写这个数字。上表是标准速度的积分标价。一次任务实际扣多少，还取决于上下文、推理强度、工具调用和缓存，不能用两行标价相减得到。

## 参考资料

- [Changelog：Retiring GPT-5.6 Sol and Terra in Codex](https://learn.chatgpt.com/docs/changelog)（2026-12-02）
- [Models：GPT-5.6 Sol and Terra retirement](https://learn.chatgpt.com/docs/models)
- [Model Release Notes](https://help.openai.com/en/articles/9624314-model-release-notes)（2026-11-23）
- [Pricing](https://learn.chatgpt.com/docs/pricing)
- [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)
