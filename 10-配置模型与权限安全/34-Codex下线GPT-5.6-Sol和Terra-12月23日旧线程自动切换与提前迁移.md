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
date_modified: 2026-12-22
verified_on: 2026-12-22
tested_cli_version: 0.173.0
models: [gpt-5.6-sol, gpt-5.6-terra, gpt-5.6-luna, gpt-6.2-sol, gpt-6.1-terra]
official_ref: https://learn.chatgpt.com/docs/models
keywords: [Codex GPT-5.6 Sol 下线, GPT-5.6 Terra 退役, Codex 模型选择器没有 5.6, Codex 模型迁移, GPT-6.2 Sol]
related: [codex-gpt-6-2-astra-sol, codex-gpt-6-1-terra, model-reasoning-effort, usage-limits-credits, codex-daybreak-blue, codex-security-cli]
howto: true
faq:
  - q: 模型选择器里看不到 GPT-5.6 Sol 或 Terra，是不是故障？
    a: 按 2026-12-22 复核的 Changelog 和 Models 页，2026 年 12 月 2 日 Codex 已经对大多数用户从选择器移除这两款。本文没有登录，没有打开选择器，看不到的话先对照这两页，而不是先当成本地故障。
  - q: 还能不能自己指定 gpt-5.6-sol 或 gpt-5.6-terra 开新线程？
    a: 官方文档没有说明能否继续指定旧模型。2026 年 12 月 23 日起，受影响的旧线程会在下一次发消息时自动切换，以官方页面为准。
  - q: 为什么 Codex Security CLI 0.12.1 的新扫描默认又是 gpt-5.6-sol？
    a: 那是 Codex Security 自己的扫描默认值。2026-12-04 核对时，0.12.1 的 Release 和 CLI reference 都写默认模型 gpt-5.6-sol、推理强度 xhigh；本次没有重新核对这一项。它和 Codex 产品选择器的下线不是同一份说明，本文不推断两者的关系。扫描默认值见 Codex Security CLI 一文。
  - q: 自动换到 GPT-6.2 Sol 或 GPT-6.1 Terra 之后，会快多少、省多少额度？
    a: 官方没有给出切换后的速度或单次任务额度变化。Pricing 只有标准速度的积分费率表。表上的数字是标价，不是你某次线程切换后的消耗预测。
---

# Codex 下线 GPT-5.6 Sol 和 Terra：选择器里已经没有，12 月 23 日起旧线程自动换到 GPT-6.2 Sol 和 GPT-6.1 Terra，怎么提前迁移

> 本文在线版：[codexguide.io/guides/codex-gpt-5-6-sol-terra-retirement](https://codexguide.io/guides/codex-gpt-5-6-sol-terra-retirement)

> 核对依据：2026-12-22 打开的 [Models](https://learn.chatgpt.com/docs/models)、[Changelog](https://learn.chatgpt.com/docs/changelog)、[Model Release Notes](https://help.openai.com/en/articles/9624314-model-release-notes) 和 [Pricing](https://learn.chatgpt.com/docs/pricing)。本文只引用官方已经写明的退役日期、映射和费率，不把主干代码或个人账号测试当作发布状态证据。没有登录 ChatGPT / Codex，也没有发送模型请求；`tested_cli_version: 0.173.0` 只对应 2026-12-04 那次 `-m` / `--model` 帮助核对。

截至 2026 年 12 月 22 日，官方 Models 页写明：12 月 2 日 Codex 已对大多数用户从选择器移除 GPT-5.6 Sol 和 GPT-5.6 Terra；从 12 月 23 日起，受影响的旧线程在你下一次发送消息时会自动切换。若你仍要使用旧线程，先理解官方映射和适用范围，不要因为模型名从选择器消失就重置线程或盲改配置。

## 官方说明的时间点和映射

| 时间 | 官方说明 | 不应扩展成什么 |
| --- | --- | --- |
| 2026-12-02 | Codex 对大多数用户从模型选择器移除 GPT-5.6 Sol、GPT-5.6 Terra | 不是逐个账号验证；官方写的是 “for most users” |
| 2026-12-23 起 | 受影响线程在用户下一次发送消息时自动切换 | 不是 12 月 2 日所有旧线程已完成切换 |
| 切换映射 | GPT-5.6 Sol → GPT-6.2 Sol；GPT-5.6 Terra → GPT-6.1 Terra | 不代表所有客户端、计划都能选到目标模型 |

官方 Models 页把例外指向 Model Release Notes：Daybreak Blue 仍可使用 GPT-5.6 Sol；具有阿联酋推理驻留的工作区暂时保留 GPT-5.6 Terra。GPT-5.6 Luna 不在这次 Sol/Terra 移除范围内。具体资格以你当前账号和官方页面为准。

## 先判断你遇到的是哪一种情况

- **选择器不再显示旧模型**：按 Models 页，这对大多数用户是预期变化，不足以证明本地安装损坏。
- **已有线程仍显示旧模型**：截至 12 月 22 日，官方计划在 12 月 23 日起、下一次发消息时切换受影响线程；不要提前推断它已经切换。
- **新线程或其他客户端不可选择替换模型**：检查当前计划、客户端和工作区可用性。文档列出的映射不是对每个账号的可用性保证。
- **API key / 自定义网关会话**：不要把 ChatGPT 登录产品的线程迁移说明直接套用到 API 账单或第三方网关。需要另外核对其模型目录和兼容性。

## 怎么提前迁移：先单次验证，再改配置

标题里的“提前迁移”不需要一次改完所有设置。更稳妥的顺序是先在当前客户端确认目标模型可用，再动个人配置，最后才考虑共享入口。

### 第一步：确认账号与客户端

1. 确认你用的是 ChatGPT 登录的 Codex。官方这段线程迁移说明针对 ChatGPT 登录的产品侧；API key 或第三方网关会话另算。
2. 记下 `codex --version`。要换到 GPT-6.1 Terra，官方写明需要 Codex CLI 0.159.0 或更高。
3. 先在 `/model` 里看目标模型是否出现在当前账号下。没出现就先停，不要靠改配置文件硬写模型 ID。

### 第二步：用一次性会话验证，不要盲目提交请求

在单次会话里显式指定目标模型，比直接改全局配置容易回退：

```bash
codex --model gpt-6.2-sol
codex -m gpt-6.1-terra
```

非交互的官方写法是把 `-m` 放在 `exec` 之后：

```bash
codex exec -m gpt-6.2-sol "Review the current changes"
```

这两类命令的成本不一样，不能一概当成“执行就扣额度”：

- `codex --model gpt-6.2-sol`、`codex -m gpt-6.1-terra` 是启动交互 TUI。启动本身不发模型请求，也不计费；只有你在会话里输入提示并提交之后，才有一次真实请求和对应的额度消耗。可以先只启动，确认会话正常起来、模型标识符合预期，再决定要不要提交。
- `codex exec -m gpt-6.2-sol "Review the current changes"` 是非交互执行，命令里已经带了提示词，运行即发起一次请求并计费。

要验证“回答正常”，仍然得提交一句最小、不含敏感内容的提示，这一步一定会计费。本文没有执行这些命令，也没有发送模型请求。

### 第三步：决定要不要改个人配置

- 交互会话里用 `/model` 切换只影响当前会话，适合先试。
- 确认要长期当默认，再去改个人 `config.toml` 的 `model` 字段，写法见 [Codex config.toml 深入配置](./04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)。
- 共享 IDE、团队脚本或托管配置要改成“每台客户端都能选到”的模型：先各自确认一轮，取交集，并保留一条回退路径，比如备份原配置文件或记住原来的模型名。不要一次改到底。

官方没有给出一份 5.6 专属的迁移清单，也没说这些位置都会被自动改写；上面是按官方已写明的命令和映射整理出的最小流程。

## 只读盘点旧模型引用

官方 5.6 退役段落没有给出一份专属的配置迁移清单。同一页的 GPT-5.5 退役段落倒是列过“workspace defaults、saved model settings、managed configurations、custom agents、scheduled tasks 和 scripts”这些位置；那是 5.5 的清单，不是 5.6 的承诺。可以把这些位置当作盘点思路，在自己有权限的范围里搜索 `gpt-5.6-sol` 和 `gpt-5.6-terra`，但这只是风险盘点，不表示这些位置都将被自动改写：

1. 用户级 `config.toml` 及所用的 profile 文件。
2. 项目级 `.codex/config.toml`（先遵守项目的配置管理和共享规则）。
3. 管理员托管配置、自定义 agent、定时任务和脚本中的显式模型 ID。
4. 保存的任务或客户端设置中可见的模型选择。

不要把私有配置、环境变量里的密钥或工作区政策复制到公开 PR。确认某条引用的实际作用和负责人后，再决定是否更新；官方只承诺受影响旧线程会按映射自动切换，没有承诺所有脚本或管理员配置会自动迁移。

## 用无副作用方法检查 CLI 配置

若要定位文本引用，可先在本地对自己有权限的目录做只读搜索。用 `-l` 只列文件名，不要用 `-n` 把命中行打出来；再用 `--glob` 把范围压到配置和脚本后缀：

```bash
rg -l --glob '*.toml' --glob '*.json' --glob '*.yaml' --glob '*.yml' --glob '*.sh' --glob '*.py' \
  'gpt-5\.6-(sol|terra)' "$HOME/.codex" ./\.codex ./scripts
```

`~/.codex` 里还有历史会话和 `auth.json` 一类文件，直接递归打印命中行会把它们的内容带进终端或日志，所以这里只输出路径。命令不改配置也不发起请求；这条命令的形态在一份含合成密钥的临时目录上试过，输出只有文件路径，不含命中行。按实际目录调整参数；若项目目录含有共享或敏感配置，不要导出或粘贴命中内容。找不到不代表云端保存设置里没有旧模型。

如果发现显式设置，先核实它属于哪种入口和谁维护，再查看当前模型选择器或官方 Models 页面确认可用替代项。替换关系只能按官方写明的 Sol/Terra 对应关系理解；对不同账号、Enterprise / Edu 管理策略和自定义 provider，不要假设目标项一定可用。`model` 字段与 profile 的写法见 [Codex config.toml 深入配置](./04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)。

## 何时需要停止并向管理员确认

如果模型由管理员托管、脚本由团队共享、任务运行在生产工作区，或目标模型在当前选择器里不可见，不要自行修改共享默认值。记录当前 CLI / App 版本、登录方式、线程入口和可见错误，再向工作区管理员确认。

官方没有说明自动切换会如何影响某个线程的速度、输出质量或实际用量；也没有说明所有显式配置都参与线程自动迁移。不要从模型名称或价格表推算一次任务会省多少额度。

## 积分费率对照

下面是 2026-12-22 Pricing 页的标准速度标价，单位是每 100 万 token 的 credits，三列依次为输入、缓存输入、输出。Codex 的 credit 计费没有单独的 cache-write 一项；API key 用量走 API 价格，不走这张表。

| 模型 | 输入 | 缓存输入 | 输出 |
|---|---:|---:|---:|
| GPT-5.6 Sol | 125 | 12.5 | 750 |
| GPT-6.2 Sol | 50 | 2.5 | 250 |
| GPT-5.6 Terra | 50 | 5 | 300 |
| GPT-6.1 Terra | 25 | 1.25 | 125 |
| Daybreak Blue | 125 | 12.5 | 750 |

表注写 Daybreak Blue 使用 GPT-5.6 Sol 的积分费率。同一页写 GPT-5.6 Sol 的购买积分促销至少持续到 2026 年 11 月 21 日，现已结束；过去用量仍按当时生效的费率。这张表只说明标价不同，不是切换后某次任务的消耗预测，也不含 Fast 或 Ultrafast 的倍率。两组模型的定位差异见 [Codex GPT-6.2 Astra 与 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md) 和 [Codex GPT-6.1 Terra](./14-Codex使用GPT-6.1-Terra-适用任务-切换方法与额度.md)。

## 常见问题

### 12 月 22 日还能继续发旧线程吗？

可以。官方 Models 页写的是从 12 月 23 日起才在受影响线程的下一次发消息时自动切换，所以 12 月 22 日仍能继续往这些线程发消息；跨到 12 月 23 日之后的那一次发送才会按映射换模型。本文没有登录或检查任何账号的线程状态，不能替你判断一个具体线程是否属于受影响对象。

### 需要在今天提前改掉所有配置吗？

官方没有要求在 12 月 22 日前修改所有配置。先只读盘点并确认配置归属；共享、托管或生产设置应先由负责人决定。

### API key 会按同一规则切换吗？

Model Release Notes 的退役范围和 Models 页的 Codex 线程说明有各自的适用条件。不能仅凭本页推断 API key 会自动改写请求中的模型 ID。

## 参考资料

- [Models：GPT-5.6 Sol and Terra retirement](https://learn.chatgpt.com/docs/models)（2026-12-22 核对；写明 12 月 2 日移除、12 月 23 日起旧线程切换与模型映射）
- [Changelog：Retiring GPT-5.6 Sol and Terra in Codex](https://learn.chatgpt.com/docs/changelog)（2026-12-22 核对 2026-12-02 条目）
- [Model Release Notes](https://help.openai.com/en/articles/9624314-model-release-notes)（官方退役例外）
- [Pricing](https://learn.chatgpt.com/docs/pricing)（2026-12-22 核对标准速度积分费率）
- [Codex 配置与模型选择](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)
- [Codex GPT-6.2 Astra 与 Sol](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)
- [Codex GPT-6.1 Terra](./14-Codex使用GPT-6.1-Terra-适用任务-切换方法与额度.md)
- [Codex config.toml 深入配置](./04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)
