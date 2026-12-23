---
id: codex-daybreak-blue
title: Codex Daybreak Blue 怎么用：申请 Trusted Access、App 开关与 CLI 排障
seo_title: Codex Daybreak Blue：申请 Trusted Access、App 开关与 CLI 排障
description: Daybreak 是 OpenAI 面向授权网络安全工作的 Trusted Access 计划。本文按 2026-12-23 的 Help Center overview 核对个人与 API 的申请边界、Blue/Red 模型表、Codex App 开关和排障顺序，并标出计划中的变化与未复核的 CLI 细节。
lede: 批下来不等于已经生效。账号、工作区或 API 项目、开关、模型四样对上，Daybreak 才会在请求里起作用。
url: /guides/codex-daybreak-blue
status: published
section: guides
category: F-config-model-security
topic: 配置模型与权限安全
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 12
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-23
date_modified: 2026-12-23
verified_on: 2026-12-23
models: [gpt-6-sol, gpt-6-luna, gpt-6.2-astra, gpt-6.3-astra]
official_ref: https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access-for-cyber-overview
keywords: [Codex Daybreak, Daybreak Blue, Trusted Access for Cyber, Daybreak Red, Codex /daybreak, access_programs.cyber, chatgpt.com/cyber]
related: [codex-model-reasoning-effort, codex-gpt-6-cyber-daybreak-red, codex-security-cli, codex-security-plugin]
faq:
  - q: 个人能申请 Daybreak Red 吗？
    a: 官方说 Red 是邀请制，目前只对获批的企业和组织开放，个人申请通道只能申请 Blue，Blue 获批也不包含 Red。官方 FAQ 提到少数个人可能作为例外获得访问，但个人不能直接申请 Red。
  - q: 批下来之后为什么在 Codex 里没有任何变化？
    a: 审批本身不会打开降拒绝。要先确认账号所在的工作区或 API 项目已启用，客户端可改设置时再打开 Daybreak 开关；当前页面也说，缺少开关本身不能说明你有没有访问权限。官方计划从 2027-01-04 起对符合条件的用户自动打开并锁定 Daybreak，2027-01-19 移除开关；这是计划，时间可能因客户端而异。
  - q: 用 Astra 为什么还是会被拒？
    a: 在非 Daybreak Red 批准的工作区或 API 组织里，Daybreak Blue 对 GPT-6.1 Sol、GPT-6.1 Terra、GPT-6 Astra、GPT-6.2 Astra、GPT-6.2 Sol、GPT-6.3 Astra 仍走标准防护。若用户处在 Red 批准的 workspace 或 API 组织、且在请求里启用了 Daybreak Blue，这些模型可以获得更少拒绝。GPT-6 Sol 和 GPT-6 Luna 是 Blue 直接支持减少拒绝的模型。
  - q: 用 API Key 调用 Blue 要注意什么？
    a: 要用获批 API 组织里已启用 Daybreak Blue 的非默认项目 key，并按 Responses API 文档设置 access_programs.cyber。省略该字段目前对 GPT-6.1 Terra、GPT-6.2 Astra、GPT-6.2 Sol、GPT-6.3 Astra 是标准防护；官方计划在 2027-01-19 改默认值。个人通过 ChatGPT 账号获批的 Blue 不包含 API 访问，也不包含用 API key 登录 Codex。
  - q: 现在用 CLI 的 /daybreak 还是官方做法吗？
    a: 2026-10-23 的核对记录了交互会话 /daybreak、无头或配置里的 daybreak=true 和 CLI 0.163.0。2026-12-23 的 overview 不再重述这些，改指向单独的 Using Daybreak in Codex CLI 页。本次没有重新核对 CLI 专项页，也没有实测；使用前先看该页和当前客户端。
---

# Codex Daybreak Blue 怎么用：申请 Trusted Access、App 开关与 CLI 排障

> 本文在线版：[codexguide.io/guides/codex-daybreak-blue](https://codexguide.io/guides/codex-daybreak-blue)

> 核对依据（2026-12-23）：OpenAI Help Center《OpenAI Daybreak - Trusted Access for Cyber overview》与《Troubleshooting OpenAI Daybreak》。抓取 overview 时页面显示 “Updated: 21 hours ago”；页面内嵌更新时间戳换算为 2026-12-22 05:37 UTC（北京时间 13:37）。本文没有对旧版正文做逐句 diff，因此只写现行条款，不把“页面刚更新”等同于“某项政策发生了变化”。本次没有登录账号，也没有操作 App、CLI 或 API。

Daybreak 是 OpenAI 面向授权网络安全工作的计划。它下面分 Daybreak Blue 和 Daybreak Red 两个需要审批的 Trusted Access 层级：在 Codex 插件之外，它们为符合条件的用户提供受支持模型上的更少拒绝。Daybreak Blue 主要面向漏洞分级、安全代码审查、恶意软件分析、检测工程、事件响应和补丁验证等工作；Daybreak Red 面向更高级的授权安全评估和受控漏洞研究，采用邀请制。

在做任何配置之前，先记住两条边界：Daybreak 只用于**你拥有、运营或明确获得授权**的系统、应用、账号、网络或数据；不要把它开给面向客户的应用、下游产品流量或第三方访问。

## 先分清四件事：申请、启用、请求开关和模型

| 层次 | 谁来做 | 作用 |
| --- | --- | --- |
| 审批 | 个人申请，或 ChatGPT workspace owner / API organization owner 申请 | 给组织、工作区或 API 组织相应的 Daybreak 资格，不代表每个用户或项目自动生效 |
| 启用 | 工作区管理员给角色或用户组启用；API organization owner 给具体项目启用 | 决定哪些内部用户或 API 项目能用 |
| 请求开关 | 在能改设置时打开 Daybreak 开关或用对应请求参数 | 决定这一次请求是否按 Daybreak 处理；关着时按标准防护 |
| 模型访问 | 由账号、计划、产品界面和已批准访问共同决定 | 不是所有模型都会获得降拒绝，Cyber 模型还有单独的模型批准要求 |

审批本身不会打开降拒绝。当前页面明确写：缺少 Daybreak 开关本身不能说明你有没有访问权限；模型访问仍取决于账号、计划、产品界面和批准的访问范围。

## Blue 和 Red 的模型范围

Accessing Daybreak 一节用一张表列出不同层级下的模型行为。下面按现行页面整理：

| 模型组 | 标准（未开启或未获批） | Daybreak Blue | Daybreak Red |
| --- | --- | --- | --- |
| 较早支持的主线模型（含 GPT-5.5、GPT-5.6 Sol）、GPT-6-Luna、GPT-6-Sol | 标准防护 | 减少拒绝 | 减少拒绝 |
| GPT-6.1-Sol、GPT-6.1-Terra、GPT-6-Astra、GPT-6.2-Astra、GPT-6.2-Sol、GPT-6.3 Astra | 标准防护 | 标准防护* | 减少拒绝；GPT-6.3 Astra 需启用 Daybreak |
| GPT-5.5 Cyber、GPT-5.6 Cyber、GPT-6 Cyber | 无访问 | 无访问 | 减少拒绝；GPT-5.5 Cyber 仅限已有批准访问 |
| GPT-6.2 Cyber | 无访问 | 无访问 | 减少拒绝，但需要额外批准 |

* 对 GPT-6.1 Sol、GPT-6.1 Terra、GPT-6 Astra、GPT-6.2 Astra、GPT-6.2 Sol 和 GPT-6.3 Astra，如果用户处在 Daybreak Red 批准的工作区或 API 组织，并且请求已启用 Daybreak，那么 Daybreak Blue 用户也可以获得更少拒绝。离开 Red 批准的组织后，Blue 对这些模型仍按标准防护处理。

还有几条容易忽略的说明：

- 在 Codex 里，GPT-6 Cyber 和 GPT-6.2 Cyber 各自需要单独的模型批准；在 Responses API 里，所有 Daybreak Red 组织都具备 GPT-6 Cyber 资格，GPT-6.2 Cyber 需要额外批准。
- Chat Completions 对 GPT-6.1 Terra 使用标准防护。
- 选模型或选 Daybreak 层级不会自动授予模型访问，也不会把请求切换到另一个模型。GPT-6.2 Astra 和 Sol 的普通产品入口与选择方法，见 [Codex 用 GPT-6.2 Astra 与 Sol](https://codexguide.io/guides/codex-gpt-6-2-astra-sol)。

Daybreak 也不做下面这些事（官方 Limitations 的摘要）：不会移除所有防护或所有拒绝，也不会默认对所有模型减少拒绝；不保证能用上每一个 Cyber 专用模型；不默认附带 Zero Data Retention；不允许转售、代理、嵌入或给第三方客户及外部用户做下游访问；不授权你在没有权限的系统上活动。

## 怎么申请

### 个人：只能申请 Blue，而且不包含 API 访问

个人可以在 [chatgpt.com/cyber](https://chatgpt.com/cyber) 申请 Daybreak Blue。获批后，要用获批的 ChatGPT 账号登录 Codex 才能使用 Blue。

现行页面明确写：**个人批准不包含 API 访问，也不包含通过 API key 登录 Codex 的访问**。如果你的工作是调用 Responses API，需要由 API 组织按企业路径申请并给项目启用，不能把个人 Blue 当作 API 授权。

个人申请者必须年满 18 岁。官方把其他个人设置和资格要求放在单独的 Daybreak Trusted Access troubleshooting / requirements 页面；2026-12-23 的 overview 只保留了指向该页的入口，没有重述全部细则，本次也没有重新逐条核对该 requirements 页。

### 企业或组织：从 Blue 开始，由 owner 申请

企业或组织应先申请 Daybreak Blue。ChatGPT workspace owner 或 API organization owner 才能提交申请；普通成员需要请 owner 申请。

组织只需要申请一次：通过 API 获批，同时覆盖 ChatGPT / Codex；通过 ChatGPT / Codex 获批，也覆盖 API。要使用 API 的 Blue，需要使用获批 API 组织里已启用 Daybreak Blue 的**非默认项目**的 API key。

Daybreak Red 采用邀请制。需要由 workspace owner 或 API organization owner 联系 OpenAI account director；如果组织没有 account director，owner 可以联系 Cyber Sales。政府有单独的申请入口。

官方说，审核时可能要求提供组织与网络安全能力、想支持的防御性安全流程、计划使用的 OpenAI 组织或工作区，以及评估资格需要的验证或信任信息。OpenAI 会先审核，再决定是否启用，不是提交即自动批准。Blue 和 Red 都要求审批。

## 个人资格细节：2026-10-23 的核对记录

下面这段是本文 2026-10-23 核对时页面写到的个人设置步骤。2026-12-23 的 overview 仍提醒查看单独的要求页，但没有重述这些细节；本次没有重新验证，实际申请请以官方要求页和 chatgpt.com/cyber 的当前提示为准。

- 个人申请需要符合要求的付费套餐、Advanced Account Security，以及至少一把兼容的实体 FIDO2 硬件密钥；软件 passkey 或同步到密码管理器里的 passkey 不算。
- 在 chatgpt.com/cyber 选择 Set up Daybreak；按提示开启 Advanced Account Security，至少登记两种安全登录方式，其中一种要能跨设备使用，并为 Daybreak 登记实体硬件密钥。开启高级账户安全会把账号从所有设备登出，密码登录、邮件和短信验证码登录、普通邮件找回会停用，恢复密钥要妥善保存。
- 进入 Set up your Daybreak keys 选择用于 Daybreak 的硬件密钥；这一步和登记登录方式是分开的。第一把必选，第二把可选。
- 当时页面列出的卡点包括：TrustKey T110 和 T120 不能用于个人 Daybreak；企业托管账号、已验证并认领域名下的账号不能开启 Advanced Account Security；加入了 Business 或 Team 工作区不等于免除个人的安全和硬件密钥要求。

## 批准之后怎么启用

### ChatGPT 工作区的管理员

现行页面写：启用 Daybreak 访问控制后，工作区 owner 可以用自定义角色和用户组分配，把访问限制在已批准的内部用户范围内（对应通过 ChatGPT 登录 Codex）。工作区默认设置应保持 Daybreak 关闭，只给确实需要的角色开启。

2026-10-23 的核对记录给出过具体路径：管理员打开 Roles，对目标角色选 Edit override 或 Add role override，在 Cybersecurity 下把 Daybreak Blue 设为 On 并保存，当时记录的生效时间约为 10 分钟。2026-12-23 的 overview 只重述了角色、用户组和默认关闭的原则，没有重写菜单路径和生效时间；本节没有重新打开管理员界面核对。

### API 组织的项目

API organization owner 要为每个获批的非默认项目分别配置 Daybreak。Blue 项目要用该项目的 API key，且项目本身在获批的 API 组织里。2026-10-23 的记录是 Project settings → General → Daybreak model access，当时记录的生效时间约为 15 分钟；2026-12-23 的 overview 没有重述具体路径和等待时间，本次也没有进入管理后台核对。

如果组织同时服务面向客户的 API 流量，官方建议只在内部项目上启用，不要把 Daybreak 扩到客户可见的下游产品。

## 在 Codex App 里打开

用 Codex App 时，Daybreak 开关在**高级模型选择器**里，你能改设置就把它打开；关着时请求按标准防护处理。当前页面同时提醒：缺少开关本身不能说明你没有访问权限。

显示 Daybreak 开关的客户端，官方给出的版本要求是：

| 登录方式 | 版本要求 |
| --- | --- |
| 通过 ChatGPT 登录 | 26.908.40834 或更高 |
| 通过 API key 登录 | 26.1013.0 或更高 |

通过 API key 登录 Codex App 的客户端也可能显示 Daybreak 开关，但这不代表 API 访问自动可用：仍然要用获批 API 组织里已启用 Daybreak 的非默认项目 key，并确认模型访问。旧文里“API Key 登录没有 Daybreak 界面”的说法与现行页面不符，这里按现行页面改正。

官方还公布了两个计划中的 App 变化，注意它们是**计划**而不是已经生效的承诺：从 2027-01-04 起，计划对符合条件的用户在受支持模型上自动打开并锁定 Daybreak；计划在 2027-01-19 移除开关。时间可能因客户端而异，管理员仍然控制访问。在开关还存在、且你能改设置时，关掉它就是标准防护。

## 用 CLI 时看哪里

2026-12-23 的 overview 在 Codex CLI 一节只写：获批的 Daybreak 访问在 Codex CLI 中的用法，见单独的 “Using Daybreak in Codex CLI” 页面；要使用受支持的客户端，并确认目标请求启用了 Daybreak，能改设置就打开，关着时按标准防护处理。该 overview 没有在这一节重述具体命令或 CLI 版本号。

本文 2026-10-23 的核对记录是：交互会话输入 `/daybreak`；无头命令或配置里用 `daybreak=true`；当时要求 CLI 升级到 0.163.0。**本次没有重新核对 “Using Daybreak in Codex CLI” 页，也没有运行 CLI**，所以不能把 `/daybreak`、`daybreak=true` 或 0.163.0 当作 2026-12-23 已复核的现行要求。使用前请直接查看该专题页，并用当前客户端的帮助和实际显示核对。

为了减少混淆：`/daybreak` 是 Codex CLI 交互会话的开关，不是本页讨论的 API 请求字段；API 用的是 `access_programs.cyber`，两者位置不同。

## 用 Responses API 时注意什么

使用 API 时，要用获批的 API 组织和已启用 Daybreak Blue 的非默认项目的 API key，并按模型对应的请求设置发送 `access_programs.cyber`。

官方写了当前默认值和一项计划变更：

- 目前，对 GPT-6.1 Terra、GPT-6.2 Astra、GPT-6.2 Sol 和 GPT-6.3 Astra，省略 `access_programs.cyber` 时仍按标准防护处理。
- 官方计划在 2027-01-19 修改这四种模型的 Responses API 默认值：如果省略该字段，请求会使用你项目在该模型上可用的最高 Daybreak 层级，和较早主线模型的行为一致。想保留标准防护，要显式设 `access_programs.cyber: standard`。

对 Zero Data Retention（ZDR）API 项目，先检查 Private Safety Processing（PSP）存储状态是否为 `Validated`。ZDR 项目要用 GPT-6 Cyber 及之后的专用 Cyber 模型，或要在受支持的 GPT-6.2 及之后通用模型（包括 GPT-6.3 Astra）上减少拒绝，都需要已验证的 PSP；没有它，这些通用模型仍可能回复，但防护更严格。标准留存项目不需要 PSP；验证 PSP 本身不授予模型访问。

对 Daybreak Red 的 API 请求，还需要在非默认项目启用 Daybreak Red，把 `access_programs.cyber` 设为 `daybreak_red`，并把 `model` 写成确切的 Cyber 模型 ID。Daybreak 设置不会替你选模型，也不会授予模型访问。Red 的更多细节放在 [Codex 用 GPT-6 Cyber 与 Daybreak Red](./24-Codex用GPT-6-Cyber与Daybreak-Red-准入与边界.md)。

## 审批后仍被拒：按这个顺序查

1. **账号、模型和产品**：是不是在用获批的账号、模型和产品界面？组织已获批时，再核对工作区或 API 项目是否在批准范围内。
2. **启用**：ChatGPT 工作区里，角色或用户组是否已开启 Blue？API 组织中，是否为这个非默认项目启用了 Blue？如果刚改完管理员设置，给它一点生效时间；本次没有核对页面上当前的等待时长。
3. **请求开关**：Codex App 的 Daybreak 开关打开了吗？CLI 或 API 请求是否为这次请求启用了 Daybreak？关着时按标准防护。
4. **模型**：这个模型在 Blue 下是否有减少拒绝？非 Red 批准的组织里，GPT-6.1 Sol、GPT-6.1 Terra、GPT-6 Astra、GPT-6.2 Astra、GPT-6.2 Sol、GPT-6.3 Astra 对 Blue 仍是标准防护；GPT-6 Sol 和 GPT-6 Luna 支持 Blue 的减少拒绝。
5. **API 细节**：是否用了获批组织的非默认项目 key？`access_programs.cyber` 的当前默认值是否符合预期？ZDR 项目是否已验证 PSP？Cyber 模型是否拿到了单独的模型批准？
6. **请求本身**：Daybreak 只减少部分拒绝。官方明确说，即使 Red 获批，某些防护仍会生效。如果一项已获授权的防御任务在已批准的环境中看起来被误拦，再联系 Support。

联系 Support 时，官方建议附上：准确的提示或错误消息、模型、产品界面（ChatGPT、Codex 还是 API）、带时区的时间戳、能拿到的 request ID，以及一段简短、脱敏的任务说明。不要发送密钥、敏感数据或原始完整 prompt。Support 也看不穿身份验证或资格审核的结论。

## 小结

| 检查项 | 位置或条件 |
| --- | --- |
| 个人资格 | chatgpt.com/cyber；个人 Blue 只覆盖获批的 ChatGPT 账号登录，不包含 API |
| 工作区权限 | 工作区默认保持关闭，只给需要的角色或用户组启用 |
| App 开关 | 高级模型选择器 → Daybreak；关着时标准防护，缺少开关不等于没权限 |
| CLI | 见单独的 “Using Daybreak in Codex CLI” 页；本次未复核具体命令 |
| API 项目 | 获批 API 组织里的非默认项目，单独启用；按文档设置 `access_programs.cyber` |
| 模型 | Blue 直接支持减少拒绝的有较早主线模型、GPT-6 Sol、GPT-6 Luna；Astra 等模型在 Red 批准组织里另有例外 |

## 相关阅读

- [Codex Security CLI 上手](https://codexguide.io/guides/codex-security-cli)（在授权仓库里做本地安全扫描）
- [Codex Security 插件](https://codexguide.io/guides/codex-security-plugin)（在 Codex 工作台里扫描、生成补丁并验证）
- [Codex 沙箱与主机权限风险](./05-Codex沙箱与主机权限风险.md)
- [权限、沙箱和审批](https://codexguide.io/guides/codex-quan-xian-sha-xiang-yu-shen-pi)
- [Codex 模型和推理强度怎么选](https://codexguide.io/guides/codex-model-reasoning-effort)
- [Codex 用 GPT-6 Cyber 与 Daybreak Red](./24-Codex用GPT-6-Cyber与Daybreak-Red-准入与边界.md)

## 参考

- [OpenAI Daybreak - Trusted Access for Cyber overview](https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access-for-cyber-overview)
- [Troubleshooting OpenAI Daybreak](https://help.openai.com/en/articles/20001259-troubleshooting-openai-daybreak)
- [申请入口 chatgpt.com/cyber](https://chatgpt.com/cyber)
