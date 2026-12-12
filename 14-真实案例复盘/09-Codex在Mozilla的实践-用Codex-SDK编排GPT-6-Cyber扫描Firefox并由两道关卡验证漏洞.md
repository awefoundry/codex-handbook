---
id: codex-mozilla-firefox-security-codex-sdk
title: "Codex 在 Mozilla 的实践：官方案例里用 Codex SDK 编排 GPT-6 Cyber 扫描 Firefox，并由两道关卡验证漏洞"
seo_title: "Codex 在 Mozilla：Codex SDK 编排 GPT-6 Cyber 扫描 Firefox 与两道验证关卡"
description: "OpenAI 官方案例介绍了 Mozilla 如何用 GPT-6 Cyber 搭建代理式安全流程，约三周在 Firefox 中找出 146 个漏洞，其中 17 个高危。流程用一层很薄的 Python 包装 Codex SDK 做编排，每个目标在独立虚拟机中分析，发现要先通过崩溃复现等确定性检查，再由第二个代理复核。本文按官方案例整理这套流程、两道验证关卡、工程师如何接手修复，以及团队如何把审查反馈写回代理说明。"
lede: "这是 Mozilla 这一次的官方客户故事。值得借鉴的是流程：先让代理提出并测试假设，再由确定性检查和第二个代理把关，最后由工程师决定修不修、怎么修。"
url: /guides/codex-mozilla-firefox-security-codex-sdk
status: published
section: guides
category: J-cases
topic: 任务方法与项目理解
content_type: 案例
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 9
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-12
date_modified: 2026-12-12
verified_on: 2026-12-12
models: [gpt-6-cyber]
official_ref: https://openai.com/business/customer-stories/mozilla-firefox-security
keywords: [Codex Mozilla, Codex SDK 安全扫描, GPT-6 Cyber Firefox, Codex 漏洞验证流程]
related: [codex-perplexity-daybreak, codex-sierra-internal-platform-pinecone, codex-sdk-typescript-python, codex-gpt-6-cyber-daybreak-red]
howto: false
faq:
  - q: 普通 Codex 订阅能直接照这个案例用 GPT-6 Cyber 吗？
    a: 不能这样理解。站内 GPT-6 Cyber 一文按官方说明写过，它起初只提供给一部分获批的 Daybreak Red 客户，不是普通订阅的默认模型。Mozilla 案例页的产品标签是 Daybreak 和 Codex，没有写准入条件。本文只讲案例里的流程，不讲怎么获得访问权限。
  - q: 案例里的 Codex SDK 做了什么？
    a: 页面只写了一句：Mozilla 围绕安全研究员已经在用的测试工具搭建流程，用一层很薄的 Python 包装 Codex SDK 提供编排。页面没有给出代码、包名或配置，本文不补。
  - q: 两道关卡分别检查什么？
    a: 第一道是确定性检查，例如产出一个能让 Firefox 崩溃的测试用例。第二道由第二个代理复核发现是否有效，包括第一个代理是否改了代码才造成崩溃，并按 Mozilla 的威胁模型评估严重程度。
  - q: 代理给出的补丁会直接合并吗？
    a: 不会。页面写，流程会产出建议补丁和测试用例，由浏览器工程师评估证据，检查补丁是否解决了根本问题，再做必要修改并提交给另一位工程师审查，审查还覆盖代码规范和回归测试。
---

# Codex 在 Mozilla 的实践：官方案例里用 Codex SDK 编排 GPT-6 Cyber 扫描 Firefox，并由两道关卡验证漏洞

> 本文在线版：[codexguide.io/guides/codex-mozilla-firefox-security-codex-sdk](https://codexguide.io/guides/codex-mozilla-firefox-security-codex-sdk)

> 核对依据：2026-12-12 打开的 OpenAI 客户故事 [How Mozilla used GPT-6 Cyber to find 146 Firefox bugs](https://openai.com/business/customer-stories/mozilla-firefox-security)。页面标注 December 11, 2026，产品标签是 Daybreak 和 Codex。下面的数字、引语和流程都来自这一页。本文没有 Mozilla 的环境，没有复现他们的扫描流程，也不描述任何漏洞的细节或利用方式。没有新增图片。

这篇整理的是一家公司的安全工程案例，不是漏洞扫描教程。同系列的官方案例还有 [Sierra](./06-Codex在Sierra内部平台Pinecone的实践-一周跑通cloud-agent与两天权限改造.md) 和 [Perplexity](./07-Codex在Perplexity的实践-远程开发实例上写代码测试审查与手机Slack触发PR.md)。

## 案例概览

页面标题是 “How Mozilla used GPT-6 Cyber to find 146 Firefox bugs”，副标题写：Mozilla 搭建了代理式的 GPT-6 Cyber 工作流，在约三周内找出 146 个 Firefox 漏洞，其中 17 个高危。

页面顶部的三项结果：

| 数字 | 页面说明 |
| --- | --- |
| 146 | 约 3 周实网测试中发现的漏洞数 |
| ~8x | 按 10 月的报告，2026 年 Mozilla 整个安全项目中发现并修复的漏洞数，与 2025 年相比 |
| 17 | 146 个发现中的高危漏洞数 |

正文补充说，这 146 个漏洞是在当前的 Firefox 代码上测试时发现的。Firefox 已经被 Mozilla 加固了几十年，这是案例强调的背景。

受访人是 Mozilla 的 Distinguished Engineer Brian Grinstead。

## 流程怎么搭：复用已有工具，用 Codex SDK 编排

页面写，Mozilla 围绕安全研究员已经在用的测试工具搭建这套流程，由一层很薄的 Python 包装 Codex SDK 提供编排（原文：a thin Python wrapper around the Codex SDK providing orchestration）。

这条流水线把三类工作合在一起：

- 对选定代码的扫描；
- 提交扫描（commit scans）；
- 搜索与已知漏洞相关的模式。

Codex SDK 本身怎么在程序里启动、继续和恢复线程，见 [Codex SDK 入门](../12-官方工具与集成/17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)。那篇讲的是公开文档里的 SDK 用法；案例页没有写 Mozilla 用的 SDK 版本，也没有给出包装层的代码。

## 选目标：文档、威胁模型和文件级风险因素

页面写，目标选择由 Mozilla 的技术文档和威胁模型指导，同时参考文件级的风险因素，例如内存安全，以及是否暴露给 Web 内容。

也就是说，代理不是在整个代码库里平均用力。先由人整理出的文档、威胁模型和风险因素决定扫哪里，再交给代理。

## 独立虚拟机里的代理

每个目标交给一个代理，代理在自己的虚拟机里运行，可以访问 Firefox 源代码和 Mozilla 的 fuzzing 工具。代理先对潜在漏洞提出假设，再去测试这些假设。

页面没有写虚拟机怎么配置、每个目标分到多少资源、一次同时跑多少个代理。

## 第一道关卡：确定性检查

页面写，一个发现必须通过确定性检查，例如产出一个能让 Firefox 崩溃的测试用例。

这一步的意义是：代理说「这里有问题」还不够，要有一个可以重复运行、结果确定的测试来证明。流水线产出的可复现测试用例，也是后面工程师评估时手里的证据。

## 第二道关卡：第二个代理复核

通过第一道关卡后，第二个代理检查这个发现是否有效，其中包括检查第一个代理是否改动了代码才造成崩溃，并按 Mozilla 的威胁模型评估严重程度。

Grinstead 的原话是：

> “Between those two gates, we actually have an extremely low false positive rate.”
>
> — Brian Grinstead, Distinguished Engineer at Mozilla

两道关卡分别挡住两类误报：第一道要求有可复现的证据，第二道排除代理自己制造出来的问题，并判断严重程度。

## 工程师接手修复

页面写，流水线还会产出建议补丁和测试用例。浏览器工程师评估证据，并检查补丁是否解决了根本问题，而不只是消除了演示出来的那次崩溃。工程师做必要的修改，再把修复提交给另一位工程师审查；这次审查也覆盖代码规范和回归测试。

经过验证的发现进入 Mozilla 的工程审查流程，由浏览器工程师评估证据、完成最终补丁，并在合并进 Firefox 代码库之前由另一位工程师审查。

> “Reproducible test cases and fixed patches keep our engineers in the driver's seat, but help them get fixes out the door quickly.”
>
> — Brian Grinstead, Distinguished Engineer at Mozilla

所以，代理负责提出、验证和建议，合并的决定和最终补丁仍在工程师手里。

## 反馈闭环：把审查意见写回代理说明

Mozilla 用修复过程中的反馈改进流水线。团队把 Bugzilla、Slack 和代码审查里的评论汇总起来，找出生成的补丁和报告里反复出现的问题。例如，如果工程师需要为某个测试框架写测试，团队可以把这条要求加进代理的说明。工程师日常的审查工作，就成了改进后续运行的来源。

这一步不需要新工具：把审查中反复出现的意见整理成规则，写进代理的说明。

## 变体扫描与架构加固

除了找新漏洞，页面写 GPT-6 Cyber 也改变了 Mozilla 处理已知问题的方式。有些情况下，GPT-6 Cyber 找到了绕过现有安全防护的方法，说明之前被认为低风险的漏洞实际上是高危的。

> “GPT-6 Cyber helps us prioritize the vulnerabilities that matter most and identify where we can strengthen Firefox's layered defenses.”
>
> — Brian Grinstead, Distinguished Engineer at Mozilla

变体扫描是指代理在整个代码库中搜索与已知安全漏洞相关的模式。页面给出一次运行的结果：团队用 2023 年修复的高危漏洞生成了 198 个目标，找到 14 个新漏洞，其中 3 个被评为高危。在团队的扫描项目中，变体扫描占了 9 月发现漏洞的大多数。

页面还提到，Mozilla 与 OpenAI 的合作此前已帮助它在 2026 年 Pwn2Own 黑客竞赛之前发布修复。Grinstead 说，一些报名的攻击依赖的正是这些漏洞，那次活动中没有参赛者成功攻破 Firefox。

Mozilla 接下来的重点是改进建议补丁，并把提交扫描扩展到新加入的代码。

## 可以借鉴什么

可以借鉴的是分工和验证方式，不是 Mozilla 的数字：

- **编排层可以很薄**。案例里编排由一层很薄的 Python 包装 Codex SDK 完成，重点放在复用已有的测试工具上。
- **每个目标隔离运行**。一个目标对应一个独立虚拟机里的代理，便于复现和管理。
- **发现要有确定性证据**。能重复运行的测试用例，比代理的文字判断更可靠。
- **用第二个代理复核**。复核要包括「是不是代理自己改出来的问题」，并按团队自己的威胁模型评估严重程度。
- **人决定最终补丁**。工程师检查根本问题，另一位工程师审查后才合并。
- **把审查意见沉淀下来**。反复出现的问题写进代理说明，下一轮就会少犯。

不该从这一页推出的结论：

- 「接上 GPT-6 Cyber 就能得到同样的数量。」146、17 和 ~8x 是 Mozilla 这一页报告的结果。GPT-6 Cyber 也不是普通订阅的默认模型，资格和边界见 [Codex 用 GPT-6 Cyber 与 Daybreak Red](../10-配置模型与权限安全/24-Codex用GPT-6-Cyber与Daybreak-Red-准入与边界.md)。
- 「代理给出的补丁可以直接合并。」页面写明要经过工程师评估和另一位工程师审查。

在自己的项目里做安全检查，公开产品的用法见 [Codex Security CLI](../06-测试调试与质量保障/02-Codex-Security-CLI本地扫描仓库漏洞.md)。安全研究要留在授权范围内。

## 相关阅读

- [Codex 在 Perplexity 的实践](./07-Codex在Perplexity的实践-远程开发实例上写代码测试审查与手机Slack触发PR.md)
- [Codex 在 Sierra 内部平台 Pinecone 的实践](./06-Codex在Sierra内部平台Pinecone的实践-一周跑通cloud-agent与两天权限改造.md)
- [Codex SDK 入门](../12-官方工具与集成/17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)
- [Codex 用 GPT-6 Cyber 与 Daybreak Red](../10-配置模型与权限安全/24-Codex用GPT-6-Cyber与Daybreak-Red-准入与边界.md)

## 参考资料

- [How Mozilla used GPT-6 Cyber to find 146 Firefox bugs](https://openai.com/business/customer-stories/mozilla-firefox-security)（页面标注 December 11, 2026）
- [Perplexity builds and secures AI search with Codex and Daybreak](https://openai.com/business/customer-stories/perplexity-builds-and-secures-codex)（同系列官方案例）
- [Codex SDK](https://learn.chatgpt.com/docs/codex-sdk)
