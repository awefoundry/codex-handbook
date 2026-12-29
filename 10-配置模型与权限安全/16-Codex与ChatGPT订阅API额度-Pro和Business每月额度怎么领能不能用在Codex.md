---
id: codex-chatgpt-subscription-api-credits
title: "Codex 提示 API 组织已领取 ChatGPT 赠送额度怎么办：先核对账号，再决定是否取消权益"
seo_title: ChatGPT Pro/Business 送 API 额度：怎么领、能不能用在 Codex
description: "用 API Key 登录 Codex 时遇到 this organization cannot be used for Codex usage 一类提示，先分清 ChatGPT 账号、接收赠送额度的 API 组织和项目 API Key 所属组织。本文按 2026-12-29 的官方文档说明：赠额只进一个已关联的 API 组织，不增加 ChatGPT 或登录式 Codex 的额度，也不能支付 API Key 的 Codex 用量；想换组织要在续费前用 Cancel benefit 取消关联，未用赠额立即失效并要等完本周期，另购余额和订阅不受影响。"
lede: "赠额只发给一个关联的 API 组织，也不能用来支付 API Key 跑 Codex。想换组织，在续费前取消权益并在下个周期重领；取消时这笔权益没用的赠额会立即失效。"
url: /guides/codex-chatgpt-subscription-api-credits
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [CLI, App, IDE]
difficulty: 基础
order: 16
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-29
date_modified: 2026-12-29
verified_on: 2026-12-29
official_ref: https://developers.openai.com/api/docs/guides/chatgpt-api-credits
keywords: [Codex API 额度, ChatGPT Pro API credits, ChatGPT Business API 额度, this organization cannot be used for Codex usage, Cancel benefit, 切换 API 组织, monthly API credits benefit]
related: [usage-limits-credits, codex-openai-developers-plugin, deng-lu-codex, codex-cli-multi-entry-setup, codex-developers-plugin-showcase-api-credits]
faq:
  - q: "Codex 提示 API 组织不能用，是不是先取消权益就能解决？"
    a: "不一定，先核对账号和登录方式。官方公开文档没有逐字解释 this organization cannot be used for Codex usage 这类提示。先确认你在 Codex 里用的是 ChatGPT 登录还是 API Key、Key 属于哪个组织的哪个项目，再决定要不要换组织。取消权益会立即作废这项权益还没用的赠额。"
  - q: "领了 API 额度以后，用 API Key 登录 Codex 能花这笔钱吗？"
    a: "不能。Help Center 和开发者文档都写明，这项权益不覆盖通过 API Key 使用 Codex 的用量。用 API Key 登录 Codex 时按标准 API 价格计费，走的是 Key 所属的 API 组织。"
  - q: "这笔额度会让我在 Codex 里能用得更多吗？"
    a: "不会。它不增加 ChatGPT 或登录式 Codex 的用量上限，也不增加个人 credits 余额或 Business 工作区的 credits 余额。"
  - q: "换接收组织要联系客服吗？"
    a: "现行文档已经给了自助流程：续费前在 ChatGPT 账单页取消权益（Cancel benefit），等当前赠额分配周期结束后，再在下一个续费周期重新领取并选新组织。不需要先联系客服。"
  - q: "取消权益会取消我的 ChatGPT 订阅吗？"
    a: "不会。取消的是 API credits 这份权益，订阅保持有效；已购买的 API 额度不受影响。反过来，取消订阅也不会自动退回订阅费，已发放的赠额在当期结束前仍可用。"
  - q: "没用完的额度下个月还能用吗？"
    a: "不能。月付的赠额在每个订阅计费周期结束时过期，不结转；年付 Business 的一次性全年赠额在年度计费周期结束时过期。"
---

# Codex 提示 API 组织已领取 ChatGPT 赠送额度怎么办：先核对账号，再决定是否取消权益

> 本文在线版：[codexguide.io/guides/codex-chatgpt-subscription-api-credits](https://codexguide.io/guides/codex-chatgpt-subscription-api-credits)

> 核对依据：2026-12-29 重读 OpenAI Help Center [API credits benefit for eligible ChatGPT subscriptions](https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions)、开发者文档 [API credits for ChatGPT subscribers](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)，以及 ChatGPT Learn 的 [Authentication](https://learn.chatgpt.com/docs/auth)。本文没有真实的 Pro 或 Business 账号，没有领取、取消权益、换组织或购买 API 额度；流程和金额按官方文档整理。这是对 2026-10-29 首发版本的改写：旧文里「换接收组织要联系客服」的写法已不再符合现行文档。

和这项权益有关的报错，常被一句话带过。但「为什么 Codex 用不了这笔额度」和「怎么把额度换到另一个组织」是两个问题：前者要先分清你是谁、用的哪个组织；后者要算清楚取消权益的代价。

## 先说结论

- 这笔权益是符合条件的 **ChatGPT Pro / Business 订阅送给一个 API 组织的 API 额度**。它不增加 ChatGPT 或登录式 Codex 的用量上限，也**不能**用来支付用 API Key 跑 Codex 的用量。
- 看到 `this organization cannot be used for Codex usage` 之类的提示，先别认定是订阅坏了。官方公开文档没有逐字解释这句报错；先核对登录方式、API Key 所属的组织和项目、以及领赠额的组织是不是同一个。
- 想把赠额换到另一个组织：先确认你同时拥有 ChatGPT 订阅（或 Business 工作区）和新的 API 组织、并有该组织的账单管理权限；再在**续费前**在 ChatGPT 账单页取消权益（Cancel benefit），在这个周期结束之后重新领取。取消会立刻作废这项权益**还没用**的赠额；已经用掉的不退，自己买的 API 额度不受影响，ChatGPT 订阅也仍然有效。
- 找不到按钮时，按「找不到按钮时求助」的顺序核对套餐、付费时长、工作区和邮箱；都对仍看不到，再私下找支持。

## 这笔权益是什么

符合条件的 ChatGPT Pro 和 Business 订阅，可以把订阅关联到一个自己拥有的 **OpenAI API 组织**，之后按计费周期拿到一笔 API 额度。官方说的是 `claim free API credits as a subscription benefit to build apps and agents with the OpenAI API`——它是给**调用 OpenAI API** 用的。

它和 Codex 里常说的「额度」不是一回事：

| 名称 | 在哪里看 | 用来做什么 | 和这笔 API 赠额的关系 |
| --- | --- | --- | --- |
| Codex 用量上限（5 小时、每周） | Codex 里的 `/status`、`/usage` | 用 ChatGPT 账号登录时，订阅包含的 Codex 用量 | 赠额不会提高这个上限 |
| ChatGPT credits | ChatGPT 账单页 | 用量上限用完后继续用 Codex | 赠额不进 credits 余额 |
| **API 赠额（本文）** | [API Platform 的 Credit grants](https://platform.openai.com/settings/organization/billing/credit-grants) | 在**关联的那个 API 组织**里调用 OpenAI API | 就是它 |

Codex 用量上限和 credits 的细节见 [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## 错误对应组织

「这个组织不能用于 Codex」——把「组织」和「Codex」放回官方规则里看，就能拆成三层：

| 层面 | 它管什么 | 在哪看／改 | 和赠额的关系 |
| --- | --- | --- | --- |
| ChatGPT 账号与工作区 | 订阅、席位、ChatGPT 里的 Codex 用量上限 | ChatGPT 设置、工作区账单 | 赠额的来源；赠额不会反过来提高它的额度 |
| 接收赠额的 API 组织 | 这次关联的目标组织 | ChatGPT 账单页 / API Platform 的 Billing → Credit grants | **赠额只在这个组织里可用** |
| API 项目与 API Key | 用哪把 Key、记在哪个项目 | API Platform 对应组织下的项目 | Key 属于别的组织就看不到这份赠额；用 Key 跑 Codex 不在支付范围里 |

所以看到组织相关的报错，先查：

1. 你在 Codex 里现在用的是 **ChatGPT 登录**，还是 **API Key**？
2. 如果是 API Key：这把 Key 属于哪个 API 组织、哪个项目？
3. 在 ChatGPT 里领到赠额的那个组织，和上面是不是同一个？

官方公开的 Help Center 和开发者文档里，并没有 `this organization cannot be used for Codex usage` 这句报错的逐字条目，本文不编一个「看到这句话就代表 X」的对应表。能确认的只有官方写明的规则：**这项权益不覆盖通过 API Key 使用 Codex 的用量**；它也不增加 ChatGPT 或登录式 Codex 的用量上限。把登录方式和组织对上号，比凭一句报错猜原因可靠。

还要记住：**ChatGPT 的账单和 API 的账单是分开的。** 订阅该续费续费，API 组织该充值充值，一边出问题不代表另一边也出问题。

## 登录与项目区别

官方 Authentication 文档给了两种登录方式：用 ChatGPT 登录，是订阅访问；用 API Key 登录，是按量访问。

| | 用 ChatGPT 登录 | 用 API Key 登录 |
| --- | --- | --- |
| 计费／额度来源 | 订阅自带的 ChatGPT 用量上限和 credits | 按标准 API 价格，记在 Key 所属的 API 组织 |
| 管理规则 | ChatGPT 工作区的权限、角色、保留与驻留设置 | API 组织的保留与数据共享设置 |
| 这笔赠额能用在吗 | 不能提高上限 | **不能**支付这笔用量 |

原文的措辞是：*Codex usage through API keys is not supported by this benefit. These API credits also don't increase your ChatGPT or signed-in Codex usage limits.* 同时，*When you sign in with an API key, Codex uses standard API pricing instead of included ChatGPT plan credits.*

几个容易忽略的点：

- **赠额是「组织专属」的。** 开发者文档写：*Grants apply only to the linked API organization. Select that organization and use one of its project API keys when making requests.* 用你自己应用里的 API Key 调用时，要选对关联的组织；如果 Key 属于另一个组织，扣的是那个组织的余额。
- **API 项目是组织里的下一层。** 同一组织下可以有多个项目；组织选对了，项目还要选对。用 API Key 时也要确认它在哪个项目下。
- **ChatGPT 席位不等于 API 访问权。** Business 同事的 ChatGPT 席位不会让他们自动获得 API 组织或项目的权限；要单独在 API Platform 里加。
- **用 ChatGPT 登录 Codex 时**，用的仍是订阅的 Codex 用量上限和 credits，而不是这笔 API 赠额。详见 [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md) 和 [登录 Codex](../01-安装与首次使用/07-登录Codex.md)。

## 保留或换组织

先把资格和金额对一遍（金额是官方 2026-12-29 页面上的数字，以你领取页显示的为准）：

| 订阅 | 每个完整周期的赠额上限 |
| --- | --- |
| Pro 100 / 200 / 500 档 | 每计费周期 100 / 200 / 500 美元 |
| Business Standard 席位 | 每个付费席位 20 美元，全工作区合并，月上限 500 美元 |
| Business Premium 席位 | 每个付费席位 100 美元，全工作区合并，月上限 500 美元 |
| 年付 Business | 一次发全年，上限 6,000 美元／年度计费周期 |

- 资格：Pro 100/200/500 或符合条件的 Business（有付费 Standard 或 Premium 席位）；付费订阅须已生效至少 7 天；用同一个邮箱；领取人同时是 ChatGPT 订阅（或工作区）的所有者和接收 API 组织的 Owner，还要有该组织的账单管理权限（官方说明，自定义账单角色不能替代 API 组织所有权）。Plus、免费试用订阅，以及 Enterprise、Edu 和旧版 Codex 席位不属于这项优惠的合格计划。
- 第一个周期按剩余天数折算；年付 Business 的首次赠额也按本年度剩余时间折算。月付赠额在周期结束时过期，年付的在年度周期结束时过期，都不结转。

### 第一次领取的官方路径

官方给两条入口，连到的是同一份权益：

1. **在 ChatGPT 里领。** 用拥有符合条件订阅的 ChatGPT 账号登录；Business 要选自己是所有者的工作区。Pro 打开 `Settings → Billing`，Business 打开工作区账单设置（在 ChatGPT 或 Admin Console）。找到 **API credits benefit**，开始领取，选一个自己拥有的 API 组织，核对组织名称和 ID 后确认。
2. **在 API Platform 里领。** 用和符合条件订阅相同的邮箱登录 API Platform，选你拥有的 API 组织，打开 Billing，找到 **API credits benefit**，选中你拥有的订阅或 Business 工作区，核对后确认。

刚接触 API 的，可以用订阅同一邮箱的个人 API Organization 来关联；官方说不用先走完 API onboarding 也能在 ChatGPT 里领。领取后到关联组织的 [Billing → Credit grants](https://platform.openai.com/settings/organization/billing/credit-grants) 看赠额记录——关联本身不等于赠额一定已经发出；如果没看到，带上 ChatGPT 套餐或工作区、API 组织 ID、尝试激活的时间和错误原文联系支持（截图前遮掉敏感信息）。

**如果现在的组织就是你想用的**：什么都不用做。激活一次之后，只要订阅仍然合格、组织保持关联、权益仍在，每次续费会自动发额度，不用月月重领。

**如果要换组织**，现行文档给了 `Switch organizations` 的流程。动手前先核对两件事：

- **身份和权限。** 你必须同时拥有 ChatGPT 订阅（或 Business 工作区）与新的 API 组织，并且有该组织的**账单管理权限**；官方写明，自定义账单角色不能替代 API 组织所有权。不满足就先别取消，取消是不可逆的。
- **余额和续费日分开查。** 赠额余额去关联组织的 API Platform `Billing → Credit grants` 看；续费日去 ChatGPT 的 `Settings → Billing`（Pro）或工作区的账单设置（Business）看。取消会让这份权益还没用的赠额立即作废，所以两边都看清再动手。

然后：

1. **在续费前取消关联。** Pro 去 ChatGPT 的 `Settings → Billing`，Business 去工作区的账单设置（也可以从关联组织的 API Platform 账单页进）；找到 API credits 权益，选 **Cancel benefit** 并确认。**保持 ChatGPT 订阅有效。**
2. **等订阅续费后重新领取。** 选新的 API 组织，核对组织名称和 ID、以及显示的额度，再确认。
3. 新组织拿到的赠额按这个付费周期剩余时间折算，续费后尽快领。

三个容易踩的点：

- **已经发过的赠额不能转给别的组织。** 官方写：*Once credits are granted, you can't transfer them to another organization.*
- **一个订阅或工作区只能关联一个 API 组织，一个 API 组织也只能有一个这样的有效关联。** 确认前先看清组织名和 ID。
- **如果订阅已经续费了。** 旧组织如果还关联着，通常会自动收到续费赠额。先到它的 Credit grants 看：如果新一期赠额已经发出，这时取消会作废这笔未用余额，而且你要等到**下一个**续费周期才能给别的组织领。

## 余额失效和等待期

先把两种「取消」分开：**取消权益（Cancel benefit / unlink）**和**取消 ChatGPT 订阅**。它们的影响完全不同。

| 操作 | 这项权益未用的赠额 | 已购买 API 额度 | ChatGPT 订阅 | 何时能再关联 |
| --- | --- | --- | --- | --- |
| 取消权益 / 取消关联（Cancel benefit） | **立即作废** | 不受影响 | 仍然有效 | 本期赠额分配周期结束后；年付 Business 可能到年度续费 |
| 取消 ChatGPT 订阅 | 已发放的仍可用到当期结束，后续停止发放 | 不受影响 | 结束 | — |
| 降级到不合格套餐（如 Plus、Go、Free） | 计费周期结束时移除关联 | 不受影响 | 降级生效 | 重新符合条件并完成 7 天 |
| 从 Pro 换到 Business | 原 Pro 关联结束 | 不受影响 | — | Business 付费满 7 天后由所有者新建关联 |
| Business 迁移到 Enterprise | 计费周期结束时移除关联 | 不受影响 | — | Enterprise 不在范围内 |
| 关联 Business 的所有者离开该工作区 | 关联被移除 | 不受影响 | — | 本期计费周期结束前不能重新关联 |

关于等待期，官方写得很硬：

> 如果一份已经发放过赠额的关联被你主动移除，取消完成后，这项权益还没用的促销赠额会立即作废。在**这份赠额对应的当前分配周期结束之前**，你的 ChatGPT 账户和接收 Organization 都不能再建立关联；**即使你已经把额度用完也一样**。没用完的赠额不会转给另一个组织。年付的 Business 工作区，这个限制可能一直持续到年度续费。

- 想把赠额换到下一个组织，要在**续费前**取消，等订阅续费后再领；续费后领到的金额按该周期剩余时间折算。
- 如果你在续费后才取消，而旧组织已经收到新一期赠额，就会又失去这笔未用余额，并再等一个续费周期。
- 取消订阅不等同于退款：官方说安排取消不会自动退订阅费，已发放的赠额在当期结束前仍可用。全额退款获批时，与该笔退款对应的未用促销 API 赠额会被移除。

## 找不到按钮时求助

先按官方顺序把能自己查的查完：

1. 套餐是否属于 Pro 100/200/500，或符合条件的 Business？Plus、免费试用不符合。
2. 付费订阅是否已经生效满 **7 天**？中途从一档 Pro 换到另一档，可能产生新的订阅，7 天从新订阅的核实开始日算起。
3. 登录和选中的工作区对不对？账号邮箱是否和 API 账号一致？
4. 是不是已经领过了？领过就到关联组织的 `Billing → Credit grants` 看，而不是在 ChatGPT 里找按钮。

如果符合 Pro 条件却找不到激活按钮：

- 确认付费 Pro 已满 7 天并满足其他条件；
- 用一个**隐私窗口或另一个浏览器**登录同一个 ChatGPT 账号，打开 `Settings → Billing` 看一次；
- 那里还是没有，就用**同一个邮箱**在那个窗口登录 API Platform，选你拥有的组织，打开 Billing；
- 仍然没有，就联系 OpenAI Support，附上你检查过哪些账单页面。

Business 工作区的所有者如果发现工作区账单页没有这项优惠：联系 OpenAI Support，附上工作区名称、套餐、付费订阅开始时间。

如果账号已经关联但没看到赠额：去**关联的那个 API 组织**的 `Billing → Credit grants` 看。还是缺失，就联系支持，附上计划或工作区、API 组织 ID、尝试激活的时间、看到的错误原文。**截图前遮掉敏感信息，永远不要发密码或 API Key。**

如果找不到 `Cancel benefit`：确认你登录的邮箱同时拥有这个 ChatGPT 订阅（或工作区）和当前关联的 API 组织。也不要为了绕过已有关联反复重新领取。

## 常见问题

**我领到的是「 ChatGPT 每个月送 500 美元 API 额度」，为什么 Codex 里用不了？**
因为这笔额度只能用在关联的 API 组织里，并且明确不覆盖用 API Key 跑 Codex 的用量。Codex 里要更多用量，看的是订阅档位与 Codex 的用量上限和 credits，见 [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

**是不是取消权益，「这个组织不能用」就解决了？**
不保证。现行文档没有逐字解释这句报错，也没有说取消权益是它的修复方式。取消权益有明确代价（未用赠额立即失效、要等本期结束），先核对账号、登录方式和组织再决定。

**换组织要联系客服吗？**
现行文档已经给了 `Cancel benefit` → 续费后重领的流程，不需要先联系客服；找不到按钮或已续费发新赠额的特殊情况，再按「找不到按钮时求助」处理。

**同时有赠送额度和自己买的额度，先扣哪个？**
先用赠送额度，用完后再用购买的 API 额度；都没有了，请求会失败并返回 HTTP 429 和错误码 `credit_balance_exhausted`。要继续用，就在 API 组织账单设置里购买额度或开启 Auto Recharge。

**赠送额度需要绑卡吗？**
使用有效的促销赠额不需要给 API 组织添加付款方式。要自己买 API 额度或自动充值，那是另一件事。

## 下一步

- 分清 Codex 自己的用量上限： [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)
- 在 Codex 里安全创建 API Key、排查 API 报错：[Codex 安装 OpenAI Developers 插件](../09-MCP与外部工具/08-Codex安装OpenAI-Developers插件-创建API-Key与排查API报错.md)
- 分清 ChatGPT 登录和 API Key 登录：[登录 Codex](../01-安装与首次使用/07-登录Codex.md)
- 开发者插件里的 Showcase 与额度： [Codex 用 OpenAI Developers 插件 Showcase](../09-MCP与外部工具/14-Codex-OpenAI-Developers插件Showcase与领取API额度.md)

## 参考资料

- OpenAI Help Center：[API credits benefit for eligible ChatGPT subscriptions](https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions)
- OpenAI 开发者文档：[API credits for ChatGPT subscribers](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)
- OpenAI Learn：[Authentication](https://learn.chatgpt.com/docs/auth)
