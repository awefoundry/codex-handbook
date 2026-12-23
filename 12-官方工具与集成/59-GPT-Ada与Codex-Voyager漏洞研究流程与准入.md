---
id: codex-voyager-gpt-ada
title: "GPT-Ada 与 OpenAI Voyager 是什么：合作准入、Codex 使用边界与官方披露范围"
seo_title: "GPT-Ada 与 OpenAI Voyager：准入、Codex 边界与官方披露"
description: "OpenAI 在 2026-12-21 介绍了 Voyager 研究合作项目和首个模型 GPT-Ada。它不是面向所有 Codex 用户的公开模型入口；本文按官方页面说明合作方式、安全阈值、Codex/API 提及与未确认事项。"
lede: "Voyager 是一个与公司和研究机构合作的项目，不是普通用户可自行选择的模型或套餐功能。"
url: /guides/codex-voyager-gpt-ada
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 参考
source_tag: 官方功能
entry_tags: [模型, 安全, 准入]
difficulty: 进阶
order: 59
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-23
date_modified: 2026-12-23
verified_on: 2026-12-23
official_ref: https://openai.com/index/voyager/
keywords: [GPT-Ada, OpenAI Voyager, Codex Voyager, 模型准入, 安全研究]
related: [codex-security-cli, codex-security-plugin, codex-gpt-6-2-astra-sol, codex-daybreak-blue]
howto: false
faq:
  - q: GPT-Ada 现在所有 Codex 用户都能选吗？
    a: 不能这样理解。官方说 GPT-Ada 是第一个通过 Voyager 提供的模型，Voyager 从一小批公司和研究机构开始，按具体用例授予访问。官方页面没有给出公开模型 ID、套餐、价格或自助选择入口。
  - q: Codex Voyager 是一个 CLI 命令或独立产品吗？
    a: 官方页面里没有出现这个产品名。它介绍的是 OpenAI Voyager 项目和 GPT-Ada 模型；没有把它写成 Codex 里的一个命令、开关或独立产品。
  - q: 普通安全团队可以申请 Voyager 吗？
    a: 官方页面邀请有兴趣的组织 Register your interest / get in touch，但没有公布公开的资格清单、审核周期、价格或自动批准承诺。它说的是公司和研究机构，不是面向个人或所有安全团队的公开申请流程。
  - q: Voyager 和 Daybreak Blue 是一回事吗？
    a: 不是。Daybreak Blue 是 Trusted Access 计划，目标是在受支持模型上为授权防御工作减少拒绝；Voyager 是研究合作项目，把前沿模型提供给选定的合作伙伴。官方页面没有说 Voyager 是 Daybreak 的替代或申请通道。
  - q: 官方展示的 GPT-Ada 成果，我能直接复现吗？
    a: 不能直接复现。页面展示的是 OpenAI 与合作伙伴的早期结果；本文没有独立复测，页面也没有给出普通用户可以照做的复现配置。
---

# GPT-Ada 与 OpenAI Voyager 是什么：合作准入、Codex 使用边界与官方披露范围

2026-12-21，OpenAI 发布了 [Introducing OpenAI Voyager](https://openai.com/index/voyager/)。页面介绍了 OpenAI Voyager 这个新的研究合作项目，以及第一个通过它提供的模型 GPT-Ada。这篇是概念解释，不是发布当天的热点报道，也不是一份可以直接照做的“漏洞研究流程”。

有一个常见误读需要先纠正：**官方页面没有把 “Codex Voyager” 写成产品名，也没有描述一套“受邀安全团队的自动化漏洞研究流程”。** 页面讲的是公司和研究机构如何与 OpenAI 合作使用前沿模型；其中提到 Codex，是作为合作伙伴可能使用 GPT-Ada 的产品界面之一，而不是说所有 Codex 用户现在都能选用它。

## 先把三个名字说清楚

| 名字 | 官方页面里的含义 |
| --- | --- |
| OpenAI Voyager | 一个新的项目，让公司和研究机构更接近 AI 前沿，获得新兴能力，并与 OpenAI 一起开发新能力；部分能力可能只属于某个合作 |
| GPT-Ada | 第一个通过 Voyager 提供的模型，以 Ada Lovelace 命名 |
| Codex | OpenAI 的编码产品；页面说 Voyager 客户可以在 Codex、OpenAI API 和合作平台使用 GPT-Ada |

页面把 Voyager 放在迭代部署（iterative deployment）的原则上：OpenAI 说会把合作中学到的东西用于改进面向所有人的模型。它也写明，Voyager 开始时只与一小批公司和研究机构合作，并且会根据伙伴想解决的问题授予具体用例的访问。因此，“可以在 Codex 里使用”这句话的语境是 Voyager 的合作伙伴，不是普通订阅用户。

截至本文核对时，官方页面没有给出 GPT-Ada 的公开模型 ID、套餐、价格、上下文长度或自助选择入口。不要把这个模型名加进 `codex -m` 或配置里自己试——本文没有查到它作为公开模型 ID 的文档，也不建议猜测。

## 合作方式和准入：官方只公开了原则

官方原文里的关键句包括：

- “We will grant access to partners on specific use cases based on the problems they want to solve.”（我们会根据合作伙伴想解决的问题，针对具体用例授予访问。）
- Voyager 从一小批公司（companies）和研究机构（research organizations）开始。
- 合作方式取决于要解决的问题和所需能力。有些情况下伙伴直接使用模型；另一些情况下，OpenAI 的研究人员会用仍在开发中的模型替合作伙伴做实验。
- 如果组织有兴趣参与，页面提供 Register your interest / get in touch 的入口。

这些信息能确认的是：Voyager 采用按案例选择伙伴的方式，关注的是组织层面的重要问题，而不是公开售卖模型。官方页面**没有**公布：公开的申请资格清单、审核周期、价格、地区范围、个人申请路径，或提交后必然获得访问的承诺。也没有看到“安全团队专属通道”的说明；页面提到的合作对象是公司和研究机构，不是所有做安全的人。

如果你的组织在认真考虑联系 OpenAI，先让对方知道你要解决的问题和需要的模型能力，而不是假定“做安全研究”本身就符合条件。页面只给了意向登记入口，没有给出可以自行判断是否能通过的标准。

## 安全评估和官方披露的边界

官方披露的安全信息是模型层面的评估和部署方式：

- GPT-Ada 经过了完整的安全、安保和对齐测试，包括第三方测试，并带有和 OpenAI 其他广泛可用模型一样的内置防护。
- 按 OpenAI 的 Preparedness Framework，GPT-Ada 与 GPT-6.3 Astra 一样，在网络安全能力上达到 **Critical** 阈值，在生物和化学能力以及 AI 自我改进上达到 **High** 阈值。
- Voyager 会与经过选择的公司和研究机构密切合作，迭代引入新能力，按具体应用评估表现和风险，并改进防护措施（safeguards）。

这些是官方对模型风险和合作部署方式的说明，不等于“给安全团队一个可自动挖漏洞的工具”。官方页面没有给出 Voyager 伙伴的漏洞发现数量、漏洞研究的具体流程、自动化利用能力或安全团队的特殊准入条件；本文也不会从展示案例里补出这些内容。

页面在软件工程部分提到，OpenAI 会在内部继续用前沿模型做红队测试，并靠多层沙箱隔离来缓解 JavaScript 引擎相关的风险。这里只作为背景提及：本文不复述任何漏洞、复现步骤或利用细节。

## 官方展示能证明什么，不能证明什么

页面列出的早期例子覆盖多个领域，都是 OpenAI 所说来自内部使用或合作伙伴的展示：

- **芯片设计**：用一份书面规格让 GPT-Ada 从零设计一个复杂的 64 位 RISC-V CPU 核，目标是超过某个乱序参考核并满足面积限制；页面称它在仿真中能启动 Linux 并通过内存测试。
- **内核优化**：页面说一组使用 GPT-Ada 的 agent 在 Codex 中把 GPT-6.3 Astra 的吞吐量提高了 30% 以上，延迟大致相当。
- **软件工程**：一名工程师用约 70 个并发的 GPT-Ada agent，在两天内搭建了一个 JavaScript 引擎；页面写 agent 写了超过 375,000 行非空代码和测试，过程中通过率逐步上升。
- 此外还有动画与游戏、机器人、物理工程、预测等展示。

这些例子说明 OpenAI 认为 GPT-Ada 在多个工程领域有前沿表现，也说明 Voyager 的合作范围不限于网络安全。但阅读时要注意边界：

- 它们是官方的早期展示，不是本文独立复测的 benchmark；页面上的数字和结论没有经过本文验证。
- 页面在 JavaScript 引擎例子里自己加了注：最终结果包含多个模型的工作，早期分数是估算。不能把整个项目说成“全是 GPT-Ada 单独完成”。
- 这些例子没有给出普通用户可复现的环境和步骤，也不能换算成“普通 Codex 套餐现在也能达到同样效果”。
- 它们与“漏洞研究”不是同一件事；不要因为页面提到安全阈值和红队，就把这些工程展示当作漏洞研究能力的证据。

## 和 Codex CLI、Codex Security、Daybreak Blue 的区别

| 名称 | 是什么 | 怎么获得 |
| --- | --- | --- |
| OpenAI Voyager / GPT-Ada | 研究合作项目和通过它提供的前沿模型 | 面向被选中的公司和研究机构，按具体用例授予；页面提供意向登记 |
| Codex CLI | OpenAI 的本地编码代理命令行工具 | 公开安装和登录，按官方文档和套餐使用 |
| [Codex Security CLI](https://codexguide.io/guides/codex-security-cli) | 用于在本地或 CI 扫描仓库的官方安全工具，有独立的版本、授权和审批边界 | 按官方安装文档和账号条件使用；0.16.0 的更新见对应教程 |
| [Codex Security 插件](https://codexguide.io/guides/codex-security-plugin) | 在 Codex 里交互式处理安全发现的工作台 | 按插件与账号条件使用 |
| [Codex Daybreak Blue](https://codexguide.io/guides/codex-daybreak-blue) | Trusted Access 计划的一层，为受支持模型上的授权防御工作减少拒绝 | 申请并获批，再由工作区或 API 项目启用；和 Voyager 不是同一套流程 |

如果你只是想在普通 Codex 账户里做获授权的防御工作，应该先看公开的 Codex Security 工具和 Daybreak 规则，而不是把 Voyager 当作一个可以开通的套餐功能。GPT-6.2 Astra 与 Sol 等普通模型入口见 [Codex 用 GPT-6.2 Astra 与 Sol](https://codexguide.io/guides/codex-gpt-6-2-astra-sol)；它们和 GPT-Ada 的可用范围不同。

## 对普通团队意味着什么

1. **不要等一个“开放注册”的按钮。** 官方目前的表述是联系或登记兴趣，再由 OpenAI 按问题选择合作；没有公开的自助开通页面。
2. **不要把它当作安全产品来采购或集成。** Voyager 页面没有价格、SLA、API 文档或面向所有客户的安全研究工作流。需要可采购或可调用的安全能力时，先看已有的官方文档和产品页。
3. **继续用公开工具做获授权的防御工作。** Codex Security CLI 0.16.0 可以在隔离的演示仓库或 CI 里做扫描和容器优化比较，Daybreak Blue 则在获批后减少部分不必要的拒绝。两者都不能替代授权和人工复核。
4. **等官方补充信息。** 是否扩大可获得性、是否公开模型 ID 或价格、是否有安全领域专属的合作方式，目前都还没有在页面里说明。看到二手消息时，先回到官方页面核对。

## 还没确认的事

- GPT-Ada 是否、何时进入普通 Codex 或 ChatGPT 套餐，没有公开时间表。
- GPT-Ada 的公开 API 模型 ID、定价、上下文长度和速率限制，本次没有查到。
- Voyager 的资格标准、审核周期、合作价格、地区范围，官方页面没有给出。
- 是否存在“安全团队专属”的 Voyager 申请通道或自动化漏洞研究流程，官方页面没有说明。
- 页面展示的各项数字和案例，本文没有独立复测。

## 相关阅读

- [Codex Security CLI 上手](../06-测试调试与质量保障/02-Codex-Security-CLI本地扫描仓库漏洞.md)
- [Codex Security 插件教程](../09-MCP与外部工具/20-Codex-Security插件-Security工作台扫描本地仓库与修复验证.md)
- [Codex Daybreak Blue 怎么用](../10-配置模型与权限安全/10-Codex-Daybreak-Blue申请开启与排障.md)
- [Codex 用 GPT-6.2 Astra 与 Sol：怎么选、怎么切换](../10-配置模型与权限安全/29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)

## 参考资料

- OpenAI：[Introducing OpenAI Voyager](https://openai.com/index/voyager/)（2026-12-21）
- OpenAI：[GPT-Ada system card](https://deploymentsafety.openai.com/gpt-ada)
