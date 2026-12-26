---
id: codex-banked-reset
title: "Codex 额度重置怎么用：banked reset 到期前 48 小时的兑换门槛与刷新时间"
seo_title: "Codex banked reset：在哪看、怎么兑换、刷新时间为何变"
description: "banked reset 是存在账户里、由你决定何时使用的一次免费 Codex 额度重置。本文按 2026-12-26 的帮助中心整理：普通时期手动兑换至少有一项覆盖额度剩余严格低于 80%，到期前最后 48 小时放宽为至少一项严格低于 100%；开启助手代用后，符合条件时可在对话里请求，主 5 小时或周额度剩余在 10% 或以下才达到门槛。文中还说明各端入口、覆盖项（Go 月额度、Plus 与 Business Standard 的 5 小时加周额度、Pro 100/200/500 与 Business Premium 共享的每周额度）和下次刷新时间为什么会变。"
lede: "先看有没有可用的重置、它覆盖哪一档、什么时候到期。普通时期手动兑换至少要让一项覆盖额度剩余严格低于 80%；到了到期前最后 48 小时，只要有一项不是满的就能兑。"
url: /guides/codex-banked-reset
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 基础
order: 32
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-25
date_modified: 2026-12-26
verified_on: 2026-12-26
official_ref: https://help.openai.com/en/articles/20001498-how-resets-work-in-codex
keywords: [Codex 额度重置, Codex banked reset, Codex Redeem reset, Codex /usage, ChatGPT Business Codex 重置, banked reset 48 小时]
related: [usage-limits-credits, codex-chatgpt-shared-usage-limits]
howto: true
faq:
  - q: "手机上能兑换 banked reset 吗？"
    a: "不能。帮助中心写明桌面端和网页可以，手机端没有这个入口，也没有重置历史。"
  - q: "为什么有时候兑不了？"
    a: "普通时期，这次重置要覆盖的额度里至少要有一项剩余严格低于 80%；全部都在 80% 或以上时兑不了。到了到期前最后 48 小时，门槛放宽为至少一项剩余严格低于 100%，也就是只要不是满的就能兑。页面不一定会给出固定的英文提示，以能不能兑换为准。"
  - q: "一档还剩 85%，能手动兑换吗？"
    a: "看情况和别的覆盖项。普通时期，如果 85% 是这次重置覆盖的额度里剩余最低的一项（其他覆盖项都在 80% 或以上），不能兑；到了到期前最后 48 小时，85% 已经低于 100%，可以兑。"
  - q: "打开 Allow your assistant to use resets 后，助手会自动用掉重置吗？"
    a: "达到门槛不等于会立即自动兑换。帮助中心写的是主 5 小时额度或每周额度剩余在 10% 或以下（≤10%）时，才允许助手使用；开启后，符合条件时可以在对话里提出使用。想只由自己手动操作，就把这个开关关掉，但不要把它理解成“绝不会自动”的承诺。"
  - q: "现在还能买即时的付费重置吗？"
    a: "按 2026-12-26 的帮助中心，付费即时重置目前暂停提供。它和 banked reset 是两回事，暂停也不影响你使用账户里已有的免费 banked reset。"
  - q: "哪些套餐的一次重置恢复哪些额度？"
    a: "按帮助中心：Go 是月额度；Plus 和 Business Standard 是 5 小时额度和每周额度；Pro 100、Pro 200、Pro 500 与 Business Premium 是与 ChatGPT 共享的每周额度。共享额度被重置恢复后，ChatGPT 侧用量也一起受影响；文件上传是独立的限制。"
  - q: "兑换之后，原来的周五刷新还会发生吗？"
    a: "帮助中心的例子是：原本周五结束的周期如果在周二被重置重启，下一次刷新改到下一周的周二，原来的周五不再适用。订阅扣费日不因此改变。以下次在 Usage 里看到的时间为准。"
---

# Codex 额度重置怎么用：banked reset 到期前 48 小时的兑换门槛与刷新时间

> 本文在线版：[codexguide.io/guides/codex-banked-reset](https://codexguide.io/guides/codex-banked-reset)

> 核对依据：2026-12-26 打开的 OpenAI 帮助中心 [How resets work in Codex](https://help.openai.com/en/articles/20001498-how-resets-work-in-codex) 与 [Response speed and usage resets in Work and Codex](https://help.openai.com/en/articles/20001596-response-speed-and-usage-resets-in-work-and-codex)，以及当日的 [Developer commands](https://learn.chatgpt.com/docs/developer-commands) 和 [Slash commands](https://learn.chatgpt.com/docs/reference/slash-commands) 里对 `/usage` 的说明。本次没有登录，没有打开桌面端、网页或 CLI 的兑换菜单，没有兑换或购买任何重置。下面的菜单名和门槛来自文档，不是本次点出来的界面。

5 小时和每周额度怎么读、Fast 倍率怎么算，见 [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。ChatGPT 与 Codex 共用额度之后，两边的用量记在同一份额度里吗，见 [ChatGPT 与 Codex 共用额度已落地](./20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)。本文只讲重置本身：账户里存着的那一次怎么找、什么时候能兑、兑完会变什么。

## 先说结论

banked reset 是 OpenAI 发给账户、由你自己决定何时使用的一次免费重置。收到它不会立刻刷新用量，它也不是永久提高套餐上限，更不会变成 credits。

能不能手动兑换，看的是**这次重置覆盖的额度还剩多少，以及离到期还有多久**：

- 普通时期：这次重置要覆盖的额度里，**至少有一项剩余严格低于 80%**，才能兑。
- 到期前最后 48 小时：**至少有一项剩余严格低于 100%**（也就是不是满的）就能兑。

举个例子：普通时期，这次重置覆盖的额度里只剩一档是 85%，其他覆盖项都在 80% 或以上。85% 不低于 80%，这时不能手动兑；到了到期前最后 48 小时，门槛放宽到“至少一项严格低于 100%”，85% 已经低于 100%，就可以兑了。已经是 100% 的那一项不算，它没有可恢复的空间。

把兑换交给助手是另一套更严的门槛：桌面端打开 **Allow your assistant to use resets** 后，只有主 5 小时额度或每周额度剩余在 10% 或以下（≤10%）时才**允许**助手使用。达到门槛不等于立即自动兑换；开启后，符合条件时可以在对话里请求使用。只想自己手动操作，就关闭这个开关。

另外，按 2026-12-26 的帮助中心，**付费的即时重置暂停提供**；它和 banked reset 是两回事，不影响你使用账户里已有的 banked reset。手机端没有兑换入口。

## 两种免费重置，和已暂停的付费选项

[帮助中心](https://help.openai.com/en/articles/20001498-how-resets-work-in-codex) 单独列出两种免费重置：存起来以后再用的 banked reset，以及系统直接发放的 automatic reset。它们和套餐正常的定时刷新是分开的。付费即时重置是另一项购买选项，本文把它单列，不混进“免费重置”的分类。

| 种类 | 帮助中心怎么说 | 谁来触发 | 2026-12-26 的状态 |
| --- | --- | --- | --- |
| OpenAI-granted banked reset | 免费、一次性，存进账户以后再用；也包括符合条件的推荐活动换来的重置。收到不等于用量已经刷新 | 由你在有效期内手动兑换，或打开助手开关后在对话里提出让助手用 | 在 Usage 的可用重置里看余额和到期时间 |
| OpenAI-granted automatic reset（有时叫 global reset） | 免费，直接作用在这次活动选中的账户和用量限制上。不进入 banked 余额。「Global」不是每个账户、每一档额度都会碰到 | 系统自动，不用操作 | 不显示为一条存好的重置，也不进重置历史 |

**付费即时重置另算。** 它买来后即时生效，而不是存进 banked 余额；按 2026-12-26 的帮助中心，立即购买目前暂停。它既不是第三种免费重置，也不影响账户里已有的 banked reset。以后是否恢复、如何购买，要看当时页面，本文不展开价格。

免费的 banked 和 automatic reset 是帮助中心说明的酌情发放福利，没有保证的供应或日程。

## 余额与到期时间

先找余额，再看它覆盖什么、什么时候到期。

**桌面端**：**Settings > Usage & billing**，在用量摘要里找显示还有重置可用的那一栏，例如 **1 reset available** 或 **Full reset**；重置的详细信息和历史在 **Usage limit resets** 下。

**网页**：**Usage settings**。

**手机端**：帮助中心写明没有这个选项，也没有重置历史。

看到可用重置之后，按顺序确认三件事：

1. **它覆盖哪些用量限制。** Go 覆盖月额度；Plus 和 Business Standard 覆盖 5 小时与每周额度；Pro 100/200/500 和 Business Premium 覆盖与 ChatGPT 共享的每周额度。详见后面的「覆盖项」。
2. **它什么时候到期。** 到期日和时间按账户显示的时区来看，这就是兑换截止时间。过了这个时间，这次 banked reset 就不能再用。
3. **你现在的剩余量是多少。** 对照下面的门槛，判断是现在能兑，还是要等到最后 48 小时。

历史记录也在同一块：桌面端在 **Usage limit resets** 下选择 **History**，可以看到过去 30 天的 banked reset 记录。History 里的三类字样，帮助中心的解释是：

| History 里的字 | 含义 |
| --- | --- |
| Reset received | 增加了一次以后再用的 banked reset。不是用量已经刷新 |
| Reset used | 一次 banked reset 被兑换了。这里不显示是谁触发的 |
| Available | 还能用的 banked reset 和它们的到期日 |

一条「已收到」的记录可能已经用掉或过期，不能拿它判断现在还有没有。付费重置和 global 重置不出现在这段历史里。

## 普通和临期手动门槛，以及助手

### 平时：至少一档覆盖额度严格低于 80%

从 **Usage settings** 手动使用 banked reset 时，它要覆盖的额度里，至少有一项的剩余要**严格低于 80%**。注意是低于，不是“低于或等于”：正好 80% 不算。

如果覆盖的每一项都还剩 80% 或更多，这次兑换就做不了；这次重置继续留在账户里，直到你以后用掉，或者它过期。

举几个例子。下面几行假设在普通时期（不在最后 48 小时内），并且除了特别注明的，其他覆盖项剩余都不低于 80%：

| 覆盖项剩余 | 平时能手动兑吗 | 说明 |
| --- | --- | --- |
| 90% | 不能 | 没有任何一项低于 80% |
| 80% | 不能 | 严格低于 80%，正好 80% 不算 |
| 79% | 能 | 已经低于 80% |
| 85%，但另一项覆盖额度剩 60% | 能 | 只要有一项低于 80% 就可以；如果只有 85% 这一项、其他都在 80% 或以上，就不能兑 |

### 到期前最后 48 小时：至少一档覆盖额度严格低于 100%

到了这次 banked reset 到期前的**最后 48 小时**，门槛会放宽：只要至少有一项被覆盖的额度**严格低于 100%**，也就是不是满的，就可以兑换。帮助中心说的是“最后 48 小时”，**没有写从哪一秒开始算**，别自己按秒推算，以页面提示和实际能不能兑为准。

还是 85% 那个例子：

- 普通时期：85% 不低于 80%（其他覆盖项都 ≥80% 时），兑不了。
- 到期前最后 48 小时：85% 低于 100%，可以兑。

如果覆盖的额度全部都是 100%，那还是没有可恢复的东西，不能兑。换句话说，临期放宽的是“用得够不够多”的门槛，不是“有没有东西可恢复”这个前提。

### 交给助手：主 5 小时或周剩余 ≤ 10%

桌面端可以打开 **Allow your assistant to use resets**，允许 Codex 使用 banked reset。帮助中心写明，这个选项要求**主 5 小时额度或每周额度剩余在 10% 或以下（≤10%）**。

这个门槛比手动兑换严得多，而且只要主 5 小时或每周任一项到了 10% 或以下，就满足条件。**达到门槛不等于立即自动兑换。** 开启后，符合条件时可以在对话里请求助手使用；但本文不把它说成必然自动，也不把每次使用都说成必须由你另提一次请求。如果你只想自己手动操作，就关闭这个开关。

如果一次重置被用掉了，帮助中心建议看 History 里的记录，以及最近和 Codex 的对话里有没有要求或确认使用重置。用量更新可能要等一小会儿；看起来不对时，先刷新或重新打开 Usage settings，确认账户、工作区和看的是哪一档。**不要为了试第一次有没有生效，再兑一次或再买一次。**

## 各端入口

| 入口 | 入口在哪 | 能做什么 |
| --- | --- | --- |
| 桌面端 | **Settings > Usage & billing** | 看可用重置、手动 **Use reset**、查看 History、打开或关闭助手代用 |
| 网页 | **Usage settings** | 查看和使用 banked reset |
| CLI | 在 Codex CLI 里输入 `/usage`，选择 **Redeem reset** | 查看用量，或使用一次可用的已获得重置 |
| 手机端 | 没有 | 没有兑换入口，也没有重置历史 |

CLI 的两份文档说法要分开看：

- [Developer commands](https://learn.chatgpt.com/docs/developer-commands) 是 Codex CLI 的命令：把 `/usage` 写成查看账户 token 用量，或使用一次速率限制重置。步骤是输入 `/usage` 打开用量菜单，再选择是显示 token 活动，还是兑换一次可用的已获得重置（redeem an available earned reset）。要直接看 token 活动，可以输入 `/usage daily`、`/usage weekly` 或 `/usage cumulative`。
- [Slash commands](https://learn.chatgpt.com/docs/reference/slash-commands) 是另一份文档，讲的是桌面端的斜杠命令，不是 CLI：那里的 `/usage` 写成在使用 ChatGPT 登录且该命令可用时，打开用量和账单设置。

所以 CLI 里能不能看到 **Redeem reset**，看的是 Developer commands 那一份；帮助中心还提醒：如果你的 CLI 版本里没有 **Redeem reset** 这个选项，就改用桌面端或网页。本文没有在 CLI 里打开过这个菜单，也没有看到任何一端的实际界面。

## 覆盖项：一次重置到底恢复什么

一次 full banked reset 恢复的是当前套餐上被它覆盖的额度。按帮助中心列出的套餐：

| 套餐 | 帮助中心写明会恢复的额度 |
| --- | --- |
| Go | 月额度 |
| Plus 和 Business Standard | 5 小时额度和每周额度 |
| Pro 100、Pro 200、Pro 500 和 Business Premium | 与 ChatGPT 共享的每周额度 |

使用时有几条规则：

- 每一档**被覆盖且低于 100%** 的额度恢复到 100%。
- 已经是 100% 的那一档，不会被这次 banked reset 重新开始计时。
- 同时有 5 小时和每周两档的套餐，同一份用量会计入两边，但两档的结束时间可以不同。帮助中心的例子是：每周周期中午结束，当前 5 小时周期继续到下午 3 点。在你再次使用之前，可能出现每周还剩 100%、5 小时只剩 10%。这时用一次 banked reset，会恢复 5 小时额度，而不重启每周周期。
- 只有在至少恢复了一档被覆盖的额度时，这次 banked reset 才算用掉。如果没有任何一档符合条件，重置仍然留着。

「Full」指的是这次重置覆盖的额度，不是账户里所有额度都一起刷新：

- **如果这档额度与 ChatGPT 共享，重置恢复后 ChatGPT 侧的用量也一起受影响**，因为两边记在同一份额度里。
- **语音和图片的额度可能与共享额度共用**，所以本文不拿它们当“不受影响”的例子。
- 帮助中心明确提到的**独立限制是文件上传**：它的规则没有变，不受这次重置影响，别拿文件上传的剩余量来判断主额度有没有被重置。

## 下次刷新时间与避免重复兑换

banked 或 global 重置影响到某一档时，可以改变那一档的下次刷新时间，而不改变订阅扣费日。一次重置如果重启了用量周期，新日程就替换旧日程。帮助中心的例子：原本周五结束的每周周期，如果周二被重启，下一次刷新是下一周的周二，原来的周五不再适用。

下次刷新时间要看 **Usage**，不要用你点下重置、完成购买或看到公告的时刻自己推算。新周期开始之前，页面上的时间可能是估计值，还会变。

避免重复兑换，记住这几条：

- **先刷新再判断。** 用量可能要过一小会儿才更新。刷新 Usage settings，并确认账户和工作区对不对。
- **看 History 的 Reset used。** 它是 banked reset 被兑换过的记录；付费重置和 global 重置不出现在这里，所以 History 里没有也不能反推“那次付费或 global 没发生”。
- **不要用“再兑一次”来测试。** 已经用掉的 banked reset 不会退回来。
- **global reset 不消耗 banked。** 如果 global reset 覆盖的是你刚用 banked reset 恢复过的同一档，它会把那一档再次带回 100%，并且可以再改一次下次刷新时间；两次不会加在一起变成 200%。还没使用的 banked reset 留在余额里，到期日和活动条款保持原样。
- **只想自己手动点，就关掉 Allow your assistant to use resets。** 不要把这个开关留在开启状态，同时又把助手代用当作自己不会使用的入口。History 里的 Reset used 只说明有一次 banked reset 被兑换了，**不显示是谁触发的**；想知道是不是助手用的，要结合你最近有没有在对话里要求或确认过。
- **付费即时购买目前已暂停。** 看到别的教程还在教“Buy an instant reset”，先看帮助中心的当前状态；它和 banked reset 不是一笔账。

## 怎样确认这次重置已经生效

帮助中心没有给出一个单独的成功动画。可以核对的是：

1. 被覆盖且原本低于 100% 的额度，回到 100%。已经是 100% 的那一档不会被重新计时。
2. 桌面端 History 里出现 **Reset used**。付费重置和 global 重置不会出现在这里；它也不显示是谁触发的。
3. Usage 上的下次刷新时间可能已经换成新周期。单看日期变了，不能断定用的是哪一种重置。
4. 文件上传这类独立限制不受影响，不要用它的剩余量判断主额度有没有被重置；语音和图片的额度可能与共享额度共用，也不能单拿它们当“没变”的证据。

用量可能要过一小会儿才更新。刷新 Usage settings，并确认账户和工作区。

## 到期与支持能做什么

一次活动可以只有自动重置、只有 banked reset，或两种都有。如果只有自动重置，你不会得到一次可以存起来的 banked reset。发放 banked reset 的活动，发放窗口说的是预计什么时候加到账户上，符合条件的账户可能在窗口内的不同时间收到。

要在账户或活动显示的到期日和时间之前使用，有时区就看那个时区。用掉之后，刷新出来的额度按它自己的用量周期和下次刷新时间走。

banked reset 不是现金，不是 API credits，也不能当作可转让的余额。推荐活动的条款，帮助中心指向 ChatGPT Desktop Referral Promotions，本文没有改写那一页。

免费推广重置的限制，帮助中心写明：支持不审查个人是否符合资格，不调查一次免费重置该不该发放或有没有加上，不改活动条款，也不把某个账户加进活动。支持不提供人工或 courtesy 的推广重置，不延长到期日，也不替换没收到、已过期、误用或随后又被另一次重置盖过的免费重置，不为这些免费福利提供 credits、退款或其他补偿。

## 参考资料

- [How resets work in Codex](https://help.openai.com/en/articles/20001498-how-resets-work-in-codex)
- [Response speed and usage resets in Work and Codex](https://help.openai.com/en/articles/20001596-response-speed-and-usage-resets-in-work-and-codex)
- [Developer commands 的 /usage](https://learn.chatgpt.com/docs/developer-commands)
- [Slash commands 的 /usage](https://learn.chatgpt.com/docs/reference/slash-commands)
- [Codex 用量额度怎么看](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)
- [ChatGPT 与 Codex 共用额度已落地](./20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
