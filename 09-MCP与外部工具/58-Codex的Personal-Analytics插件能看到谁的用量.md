---
id: codex-personal-analytics-scope
title: "Codex 的 Personal Analytics 插件能看到同事的用量吗？个人记录与团队汇总的边界"
seo_title: "Codex Personal Analytics 能看到同事的用量吗：个人记录与团队汇总的边界"
description: "Personal Analytics 是 ChatGPT 桌面端的可选插件。本文按 OpenAI 帮助中心说明：合资格的 Enterprise 和 Edu 工作区由所有者或管理员先启用安装资格；连接只读，范围限于已登录身份与当前活动账号，不能选择其他用户或工作区；工作区汇总固定回看 30 天，要求当前工作区及每个返回分类各至少有 5 名活跃 Codex 用户；桌面端 Usage 面板的 Top chats（如可见）按本机可用会话的生命周期用量排名，不等于 7d/30d 图表，也不是账单。"
lede: "Personal Analytics 让你看自己的 Work 与 Codex 活动，以及人数达标后的工作区聚合趋势。它不能查看同事的个人用量；满五人是看到分类汇总的最低门槛，30 天汇总、Top chats 和账单也各按不同口径计算。"
url: /guides/codex-personal-analytics-scope
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 解释
source_tag: 官方功能
entry_tags: [App]
difficulty: 进阶
order: 58
author: CodexGuide
contributors: [CodexGuide]
date_published: 2027-01-02
date_modified: 2027-01-02
verified_on: 2027-01-02
official_ref: https://help.openai.com/en/articles/20001478-reviewing-work-and-codex-usage-and-using-personal-analytics-in-chatgpt-desktop
keywords: [Personal Analytics, Codex 用量, Enterprise, Edu, 5 人门槛]
related: [codex-chajian-rukou-yu-gongzuoliu, codex-plugin-directory-source-permissions-check, usage-limits-credits]
faq:
  - q: "Personal Analytics 能看到同事的个人用量吗？"
    a: "不能。帮助中心写明连接范围是你已登录的身份与当前活动账号：不能选择其他用户或工作区，也不提供访问其他用户个人活动的入口。它能给的是你自己的 Work 和 Codex 活动，以及人数达标的工作区聚合趋势。"
  - q: "工作区已经有 5 个 Codex 用户，为什么还是看不到分类？"
    a: "官方门槛是当前工作区和每个返回分类都各自至少有 5 名活跃 Codex 用户，窗口固定回看 30 天。全工作区凑够 5 人，不代表每个分类都凑够；文档也没有承诺满足门槛就一定会出现所有分类。"
  - q: "Top chats 是按最近 30 天的用量排的吗？"
    a: "不是。Top chats 先筛出本机可用、过去 30 天内活跃过的会话，再按每个会话的生命周期 credits 或 spend 排名，这个累计可以包含 30 天之前。"
  - q: "Personal Analytics 里的数字就是账单吗？"
    a: "不是。Personal Analytics 是个人用量视图，不是账单。桌面端 Usage 或 Usage & billing 面板里，credit 计划中与 credits 并列显示的美元金额是估计值；帮助页列出的漏项只针对单个会话的用量估算。实际计费以工作区账单和发票为准。"
---

# Codex 的 Personal Analytics 插件能看到同事的用量吗？个人记录与团队汇总的边界

> 核对依据：OpenAI 帮助中心 [Reviewing Work and Codex usage and using Personal Analytics in ChatGPT Desktop](https://help.openai.com/en/articles/20001478-reviewing-work-and-codex-usage-and-using-personal-analytics-in-chatgpt-desktop)（页面标示 2027-01-01 19:44 北京时间更新；这是页面更新，不是功能首发）、[Plugins in ChatGPT](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)，以及 ChatGPT Learn [Plugin controls](https://learn.chatgpt.com/docs/enterprise/apps-and-connectors)。本文只解释文档里的资格、权限与汇总口径：没有可用的 Enterprise 或 Edu 账号，没有安装、授权或查阅任何真实用量，也没有新增截图。

先把问题答了：**不能。** 按帮助中心原文，Personal Analytics 的连接范围是已登录的身份和当前活动账号——「You cannot select another user or workspace, and Personal Analytics does not provide access to another user's individual activity.」它给你的是与本人身份关联的 Work 和 Codex 活动，以及工作区人数达标时的聚合趋势，而不是同事的个人用量。

一句话结论：**Personal Analytics 看的是「你自己」和「够人数的聚合趋势」，不是同事的个人账单。** 有个人数据却没有团队分类，通常是资格、门槛或窗口这三件事中的一件还没满足：合资格的 Enterprise/Edu 工作区由所有者或管理员启用，工作区汇总要求当前工作区及每个返回分类各至少有 5 名活跃 Codex 用户并固定回看 30 天；个人记录本身没有 5 人门槛。

## 谁能启用和使用

这不是所有 ChatGPT 套餐都具备的功能。帮助页把 Personal Analytics 写在合资格（eligible）的 Enterprise 和 Edu 工作区语境里，并写明：**这两个工作区的所有者或管理员必须先启用 Personal Analytics 的安装资格，成员才能安装它**——「an owner or admin must enable Personal Analytics before you can install it」。如果 Plugins 里没有它，官方建议先向管理员确认工作区是否可用、是否已启用。

管理端的位置是 Admin console 里选定 ChatGPT 工作区后打开 Plugins，找到 Personal Analytics，在 Availability 一列把它设为 **Available for installation**。成员这一侧则是在 ChatGPT Desktop 的侧边栏打开 Plugins，选 Personal Analytics，安装并连接到 **Connected**；在可使用该插件的对话里也可以用 @personal-analytics 提及它。

还有两层容易混淆的权限：

- 插件目录在 ChatGPT 各计划都可见，但**看得见目录不等于能用**。Plugins 帮助页写明：能不能安装或使用某个插件，取决于你的计划、工作区、角色、地区以及该插件包含的能力（「Installing or using an individual plugin depends on your plan, workspace, role, region, and its included capabilities.」）。
- 安装插件本身不授予额外访问权。官方原话是「installation cannot bypass provider or workspace permissions」；企业版的 Plugin controls 文档也写着「Installing a plugin doesn't give members access to its apps or external data」。

## 只读连接能查谁

帮助中心对连接的数据边界写得直接：Personal Analytics 使用一条到 OpenAI ChatGPT 后端的**只读连接**，不把数据共享给外部服务；它能展示「与你的已登录身份关联的 Work 和 Codex 活动」，以及「你的工作区里聚合后的 Work 和 Codex 用量趋势」。

同一段紧接着限定：**连接只作用在你已登录的身份和当前活动账号上。** 你不能选择其他用户或其他工作区，Personal Analytics 也不提供访问其他用户个人活动的入口。换句话说：

- 「只读」指的是不会改数据，不等于「能读任何人的数据」。
- 你的个人汇总可以包含 turns、tokens、credits、模型、任务类型、已接受代码、代码审查活动、Skills、插件，以及（可得时的）当前用量上限等字段。
- 工作区趋势只有聚合数据可用时才会出现；它回答的是「我工作区里的 Work 和 Codex 用量趋势如何」，不是「某位同事这周用了多少」。
- 你问到的建议也基于你自己的活动与可用的工作区趋势，不会越出上述范围。

## 为什么满五人仍缺分类

工作区汇总的门槛是帮助页里这一段：「Workspace summaries use a fixed trailing 30-day window. They are available only when the active workspace and each returned category contain at least 5 active Codex users.」

拆开看：

- **两个条件都要满足**：当前活动的工作区，以及**每一个被返回的分类**，各自都至少有 5 名活跃 Codex 用户。全工作区凑够 5 人，只满足前一半。
- **门槛按「活跃的 Codex 用户」算**，不是活跃会话数或消息数；窗口是固定的过去 30 天，不能自定义。
- 门槛只针对工作区聚合汇总。你自己的个人记录按已登录身份给出，并没有 5 人门槛——这就是「能看到个人数据，却没有团队分类」的常见组合。
- 官方用的是「仅当……才可用」的必要条件，没有承诺门槛满足就一定会出现全部分类。文档也没有列出缺分类的其他原因，能确认的只有这条门槛与聚合数据是否可用。

所以，「满五人仍缺分类」要先看**分类这一层**是否也满 5 名活跃 Codex 用户，而不是只数整个工作区的人头；再看工作区是否真的启用了它、以及当时是否有可用的聚合数据。

## 插件、桌面 Usage 面板与账单各看什么

插件、桌面端面板和发票各有自己的入口与口径，混着看最容易得出错误结论：

| 入口与视图 | 覆盖范围 | 时间或计量口径 | 是不是账单 |
| --- | --- | --- | --- |
| Personal Analytics 插件的工作区汇总 | 工作区聚合的 Work 与 Codex 趋势 | 固定回看 30 天 | 不是 |
| 桌面端 Settings > Usage 或 Usage & billing 的 Top chats（如可见） | 本机可用的 Work 与 Codex 会话 | 先筛近 30 天内活跃过的会话，排名看会话**生命周期**的 credits 或 spend | 不是 |
| 桌面端 Settings > Usage 或 Usage & billing 的 Overview | 工作区设置的月度限额：已用、剩余，以及可得时的重置日 | 帮助页称「Monthly limit」，不等于统一账单周期 | 不是 |
| 桌面端 Settings > Usage 或 Usage & billing 的 Analytics | 该面板支持范围内的用量：7d、30d 图表与 credits 或 spend 历史，可按 product、model、reasoning、speed 分组 | 所选周期内 | 不是 |
| 工作区账单与发票 | 实际计费 | 以工作区账单和发票为准 | 是 |

**插件和桌面面板是两个入口。** Personal Analytics 是 ChatGPT 桌面端的可选插件；`Settings > Usage` 或 `Settings > Usage & billing` 里的 Overview 与 Analytics 是另一处面板，不装插件也能在受支持的工作区出现。帮助页说，Overview 与 Analytics 这两个标签适用于受支持的 credit 计费 Enterprise 与 Edu 计划以及按 token 计费的 Enterprise 计划，**FedRAMP 工作区除外**——这条例外说的是桌面 Usage 面板，不能套到 Personal Analytics 插件上。

**30 天汇总与 7d/30d 图表**：Personal Analytics 的工作区汇总是固定回看 30 天；桌面面板 Analytics 标签里的 `7d` 和 `30d` 图表显示的是所选周期内的用量。帮助页还说明，月度用量和会话总计通常约每分钟刷新一次，历史图表更新更慢，最近的活动可能晚些才出现。

**Top chats**：它出现在桌面端的 `Settings > Usage` 或 `Usage & billing` 面板里（如可见），不是 Personal Analytics 插件的功能，不需要先安装或连接插件。它列的是「这台设备上可用、过去 30 天内活跃过」的 Work 和 Codex 会话；每个会话的排名反映的是它的**生命周期** credits 或 spend，可以包含 30 天之前的历史。所以 30 天只是筛选「最近还活跃过的本机会话」，不是排名的统计窗口；本机不可用的会话不列入，但文档没有说会话必须在这台设备上创建。

**月度限额与重置日**：面板的 Overview 在 `Plan limits` 下显示 `Monthly limit` 的已用、剩余和（可得时的）重置日。它是工作区为这个面板设置的月度限额，不是所有产品共用的一张账单，也不能当成统一账期。

**账单**：帮助页说，在 credit 计划里，与 credits 并列显示的美元金额是估计值，不是另一笔收费；若页面只显示 credits，可由工作区所有者或管理员检查用量可见性里的估算费用设置。要确认实际计费，应让工作区所有者查看发票。月度限额还可能包含没有出现在 Work 与 Codex 明细里的 Chat 或其他产品活动；按 token 计费的 Enterprise 计划里，连 Instant 的文本回复也按可计费 token 计算，这些活动可能计入发票，即使没有出现在 Work 与 Codex 明细里。帮助页列出的会话估算漏项——委派给子代理或独立任务的工作、图片与其他单独计费的工具、后台活动，以及上报延迟——说的是**单个会话的用量估算**，不是 Personal Analytics 插件或面板的全部数据。因此 Top chats 既不是 7d/30d 图表，也不是账单。

## 常见问题

**Personal Analytics 能看到同事的个人用量吗？** 不能。帮助中心写明连接范围是你已登录的身份与当前活动账号：不能选择其他用户或工作区，也不提供访问其他用户个人活动的入口。它能给的是你自己的 Work 和 Codex 活动，以及人数达标的工作区聚合趋势。

**工作区已经有 5 个 Codex 用户，为什么还是看不到分类？** 官方门槛是当前工作区和每个返回分类都各自至少有 5 名活跃 Codex 用户，窗口固定回看 30 天。全工作区凑够 5 人，不代表每个分类都凑够；文档也没有承诺满足门槛就一定会出现所有分类。

**Top chats 是按最近 30 天的用量排的吗？** 不是。Top chats 先筛出本机可用、过去 30 天内活跃过的会话，再按每个会话的生命周期 credits 或 spend 排名，这个累计可以包含 30 天之前。

**Personal Analytics 里的数字就是账单吗？** 不是。Personal Analytics 是个人用量视图，不是账单。桌面端 Usage 或 Usage & billing 面板里，credit 计划中与 credits 并列显示的美元金额是估计值；帮助页列出的漏项只针对单个会话的用量估算。实际计费以工作区账单和发票为准。

## 下一步

- 想看插件装好之后，本地会话和 Cloud 会话的入口差别，读 [Codex 插件入口怎么用](../08-插件工作流/04-Codex插件入口与工作流.md)。
- 想判断一个插件的来源、权限要求和更新记录，读 [Codex 插件怎么核查？](./49-Codex插件目录第三方来源权限与安装核查.md)。
- 想把个人额度、5 小时与每周限制、credits 分清，读 [Codex 用量额度怎么看](../10-配置模型与权限安全/08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)。

## 参考资料

- [Reviewing Work and Codex usage and using Personal Analytics in ChatGPT Desktop](https://help.openai.com/en/articles/20001478-reviewing-work-and-codex-usage-and-using-personal-analytics-in-chatgpt-desktop)（OpenAI 帮助中心）
- [Plugins in ChatGPT](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)（OpenAI 帮助中心）
- [Plugin controls](https://learn.chatgpt.com/docs/enterprise/apps-and-connectors)（ChatGPT Learn）
