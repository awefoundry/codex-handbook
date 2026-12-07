---
id: codex-code-review-rules
title: "Codex Code Review 自定义规则：把仓库里反复出现的审查意见写进 AGENTS.md，审查时按规则指出问题并引用依据"
seo_title: "Codex Code Review 规则：写进 AGENTS.md 并在审查时引用"
description: "有些问题从 diff 上看不出来，但团队已经反复提醒过。本文按 OpenAI 开发者博客和 GitHub 审查说明，把这类约定写成 AGENTS.md 的 Code Review 规则，让 Codex 在审查里指出问题并引用依据。"
lede: "规则要短，写清不能破的约定和还能怎么改。审查负责把问题指出来，人仍然决定改不改。"
url: /guides/codex-code-review-rules
status: published
section: guides
category: D-project-dev
topic: Git 协作与代码审查
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI, Cloud]
difficulty: 进阶
order: 10
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-07
date_modified: 2026-12-07
verified_on: 2026-12-07
official_ref: https://developers.openai.com/blog/custom-code-review-rules-for-codex
keywords: [Codex Code Review 规则, AGENTS.md, Code Review Rules, 自定义审查规则, Codex 代码审查]
related: [codex-local-code-review, agents-md, codex-gitlab-merge-request-review, codex-github-issue-to-pr]
howto: true
faq:
  - q: 规则要写在 AGENTS.md 的哪一节？
    a: GitHub 审查说明写的是增加 ## Code Review Rules，放在离被管代码最近的那份 AGENTS.md 里，相关检查可以用 ### 分组。全仓库的规则放根目录，只约束某一处的规则放更靠近代码的嵌套文件。
  - q: 本地 /review 会不会自动引用这些规则？
    a: 2026-12-07 打开的 Code review 产品文档没有把 AGENTS.md 仓库规则写成 /review 或 codex review 的步骤。博客和 GitHub 审查页写的是 Codex 在做 GitHub 审查时搜索这些规则。本地审查怎么开，见本地代码审查一文。
  - q: 写了规则，是不是就可以少做测试和人工批准？
    a: 不可以。博客和 GitHub 审查页都写，规则是额外的审查者。测试、分支保护和必需的批准仍然负责硬性把关。
  - q: OpenAI 仓库今天的 main 根目录还有博客里的那份规则吗？
    a: 博客链接的提交 5c18cc0 里，根目录 AGENTS.md 从第 85 行起有 Code Review Rules，本文打开后引用的是这一版。2026-12-07 的 main 根目录文件列表里已经没有 AGENTS.md。不要把那一版规则当成今天 clone 下来仍放在仓库根上的文件。
---

# Codex Code Review 自定义规则：把仓库里反复出现的审查意见写进 AGENTS.md，审查时按规则指出问题并引用依据

> 本文在线版：[codexguide.io/guides/codex-code-review-rules](https://codexguide.io/guides/codex-code-review-rules)

> 核对依据：2026-12-07 打开的 [Custom Code Review rules for Codex](https://developers.openai.com/blog/custom-code-review-rules-for-codex)（页面未标注发布日期）、该文链接的 [Code Review quickstart](https://developers.openai.com/codex/third-party/github)（页面标题是 Review GitHub pull requests with Codex），以及 [Code review](https://learn.chatgpt.com/docs/code-review)。博客给出的 [AGENTS.md 提交 5c18cc0](https://github.com/openai/codex/blob/5c18cc0acc3734f0e78e422a7fd94ea4a2be652e/AGENTS.md#L85-L110) 已打开，规则只引用这一版里实际存在的条目。同一提交的 `codex-rs/app-server-protocol/src/protocol/common.rs` 第 1668 行能看到 `rawResponseItem/completed`。同一天用 Git Trees API 看了 `openai/codex` 的 `main`：根目录没有 `AGENTS.md`。没有登录，没有对真实 pull request 跑过审查，没有新增图片。

这篇文章写给已经会让 Codex 看 diff、但总在同一种问题上重复留言的人。本地 `/review` 和 `codex review` 怎么开，见 [Codex 本地代码审查](./07-Codex本地代码审查-review命令与codex-review.md)。从 Issue 走到 Pull Request，见 [Codex 处理 GitHub Issue 并创建 Pull Request](./01-Codex处理GitHub-Issue并创建PR.md)。`AGENTS.md` 的继承和日常编码规则，见 [Codex AGENTS.md 怎么写](../10-配置模型与权限安全/07-AGENTS.md怎么写-项目规则继承关系与验收标准.md)。

## 先说结论

把反复出现、又不能单靠 diff 看出来的约定，写成短的审查规则，放进离相关代码最近的 `AGENTS.md`。

GitHub 审查说明要求的标题是 `## Code Review Rules`。规则里写清要守住的结果，以及还能怎么改。Codex 在 GitHub 审查里可以按覆盖到本次改动的规则指出问题，并在结论里指向这些说明。人仍然决定哪一条要改、哪一条可以留下。测试、分支保护和必需的批准继续负责硬性把关。

博客没有发布日期。文中的「每周 PR 量」是 OpenAI 对自己和其客户的观察，不是行业统计。

## 规则要抓住的是 diff 里看不出来的约定

博客举的三类反复出现的意见是：旧的 API 契约不能破、客户数据不要进日志、不要做一个会弄断另一个服务的重命名。它写，这些检查重要，但上下文如果只在少数审查者手里，就容易漏。

同一篇把 diff 看起来合理、实际上会弄坏旧客户端或越过作者不知道的边界，写成审查变难的原因。它用一个改名做例子：把响应字段改名像是清理，仍依赖旧字段的客户端会断。熟手记得为什么要留着这个名字，第一次碰到这块代码的人或代理不会记得。

博客还写了 OpenAI 自己的观察：在 OpenAI，自 Q4 以来每周 PR 量已经增加了一倍多，他们在许多客户那里也看到类似趋势。页面没有写出是哪一年的 Q4，也没有给出具体倍数以外的数字。本文不补数字，也不把这句话写成全行业的情况。

## 规则写在哪一节，和日常编码规则怎么分开

[Review GitHub pull requests with Codex](https://developers.openai.com/codex/third-party/github) 写：Codex 会在仓库里搜索 `AGENTS.md`，并遵守适用的代码审查规则。加一节 `## Code Review Rules`，放在离这些规则所管代码最近的那份文件里。相关检查可以用 `###` 分组。

全仓库都要守的规则放在根目录的 `AGENTS.md`。只约束某一处的规则放进嵌套文件。该页的例子路径是 `services/experiment_reporting/AGENTS.md`。审查时，Codex 会同时用根上的规则和覆盖到本次改动文件的更具体规则，所以一块无关的改动不必背上另一个服务的上下文。

日常编码时给代理的项目说明，仍然是 `AGENTS.md` 的其他部分。继承顺序、验收标准，以及它和 Memories、Skills 的分工，按 [Codex AGENTS.md 怎么写](../10-配置模型与权限安全/07-AGENTS.md怎么写-项目规则继承关系与验收标准.md)，这里不重写。审查规则解决的是「这次 diff 合进去会不会踩上旧约定」，编码规则解决的是「做任务时默认按什么方式写」。

该页给了一个可以直接照着看结构的例子。主题是实验报表：不要用曝光之后的行为去筛选对照。

```md
## Code Review Rules

### Experiment cohorts

- Do not filter treatment comparisons on post-exposure behavior, including conversion or retention.
  Safe path: build cohorts from assignment or exposure; report conversion as an outcome.
```

这是文档里的示例，不是本文仓库的规则，也没有拿某个实验服务验证过。GitLab 合并请求上的连接方式和同一标题的写法，见 [Codex 审查 GitLab 合并请求](./09-Codex审查GitLab合并请求-自动审查与AGENTS.md审查规则.md)。本文不重写 GitLab 的服务账号和自动审查设置。

## 博客引用的那一版 Codex 仓库里有哪些规则

博客说 Codex 仓库把 Code Review 规则放在 `AGENTS.md` 里，并链到提交 `5c18cc0acc3734f0e78e422a7fd94ea4a2be652e` 的第 85–110 行。2026-12-07 打开这个 permalink，`## Code Review Rules` 从第 85 行开始，到下一节 `## TUI style conventions` 之前结束。这一版里实际有五小节，不多写文件里没有的条目：

**Crate API surface**。 把 crate 的 API 面保持得尽量小。避免增加只给测试用的辅助函数。

**Model visible context**。 Codex 维持一份会送给模型的上下文。这一节有六条：

1. 不重写历史，上下文必须逐步累积。
2. 避免频繁改动上下文，以免缓存失效。
3. 不放入无上限的项。注入模型上下文的内容必须有大小上限。
4. 单项不超过 10K tokens。
5. 新的单项如果可能超过 1k tokens，标成 P0，并额外做一次人工审查。
6. 所有注入片段都要在 `core/context` 里定义成结构体，并实现 ContextualUserFragment。

**Breaking changes**。 在外部集成面上查找破坏性改动。列出的面是：

- app-server API
- raw response item 事件（`rawResponseItem/*`），即使仍是实验性的
- CLI 参数
- 配置加载
- 从已有 rollout 恢复会话

博客摘出来的就是其中第二条。它写，app-server 会发出名为 `rawResponseItem/completed` 的内部通知，Codex Cloud 已经在消费它。同一提交的 `common.rs` 第 1668 行是：

```rust
/// This event is internal-only. Used by Codex Cloud.
RawResponseItemCompleted => "rawResponseItem/completed" (v2::RawResponseItemCompletedNotification),
```

这一行的注释写的是 internal-only、供 Codex Cloud 使用。本文在这一行上没有看到 “experimental” 这个词。博客和上面的审查规则把 `rawResponseItem/*` 写成即使仍处于实验阶段也要保住的集成面。博客接着设想有人把 `"rawResponseItem/completed"` 改成 `"rawResponseItem/done"`：能编译，但还在听旧名字的客户端会收不到通知。它给了一条「审查意见可以怎么写」的示例，大意是保留现有名字，或按 `AGENTS.md` 增加一个向后兼容的事件。这是博客里的设想，本文没有对这个提交跑过审查，没有看到一条真实评论。

**Test authoring guidance**。 代理行为的改动优先写集成测试。集成测试在 `core/suite`，用 `test_codex` 搭一个测试实例。改变代理逻辑的功能必须加集成测试，并列出要覆盖的主要逻辑变化和用户可见行为。如果需要单元测试，放在专门的 `*_tests.rs`。避免在正式实现里放只给测试用的函数。

**Change size guidance (800 lines)**。 除非改动是机械的，变更行数不超过 800 行。复杂逻辑不超过 500 行。更大时，先找出能独立合入的最小一段。

这些是那个提交里 Codex 仓库自己的规则，约束的是 `codex-rs` 的上下文、协议和改动规模。换一个产品仓库，不应该把「单项不超过 10K tokens」或「800 行」原样抄进去，除非你的团队确实要守同一件事。

2026-12-07 查询 `openai/codex` 的 `main` 树，根目录 45 个条目里没有 `AGENTS.md`。仓库里还在的 `AGENTS.md` 是若干子目录说明，本文打开的五份都没有 `## Code Review Rules`，也没有 `rawResponseItem`。所以博客用现在时写的 “the Codex repository itself keeps”，对得上的是它链接的那一版，对不上今天 `main` 的根目录。写你自己的规则时，以 GitHub 审查页要求的标题和写法为准，不要等上游根目录那份文件还在。

## 怎么写得短，并且审查时用得上

博客写，他们用一组包含已知违规和安全反例的评测看过这些规则。在主要那一组里，带规则的变体找回了 98% 应有的自定义发现，对照基线是 58.3%。这是博客报告的数字，本文没有重跑。同一篇还写，规则太宽时容易制造噪音；小而有范围、并且写明安全做法的一组，更能让审查停在真正有用的地方。

博客用来整理结果的四个问题是：改动很杂、规则互相争注意力时，还能不能把该报的违规报出来；干净的改动和合法例外会不会被多报；规则之外的普通 bug 会不会因此漏掉；每条意见有没有指出依据、位置和优先级。

GitHub 审查页把「有用的规则」收成四条，和博客的写法一致：

- 写后果严重、又是这个仓库特有的行为。说明要标出的兼容约束、数据边界或不安全的副作用，以及它为什么重要。
- 写上安全做法或例外，让审查分得清「真有问题」和「本来就该这样」。
- 范围要窄，说法要经得住改名。写结果，少写可能改掉的函数名，并把规则放在它所管的代码旁边。
- 格式、lint 和其他能确定判定的检查留在 CI。

博客补了一条取舍：如果删掉某条规则，审查结果不会变，就不要留着它。从一条审查者反复解释的不变式开始，例如兼容要求或数据边界。先放两三条，再拿三类改动看效果：一条应该触发规则，一条是安全的反例，一条是无关改动。第一条应出现有用的意见，后两条不应制造噪音。本文没有做这三组对照。

GitHub 页还写，在 GitHub 上 Codex 只标记 P0 和 P1，让评论停在高优先级风险上。一条写进文件、但达不到这个优先级的提醒，不一定会变成 pull request 上的评论。本文没有看到一份真实的审查评论来核对这句话。

## 这些规则在哪次审查里被用到

今天打开的页面，把「搜索 `AGENTS.md` 并遵守 Code Review Rules」写在 GitHub 审查说明里，没有写进 [Code review](https://learn.chatgpt.com/docs/code-review) 的本地审查步骤。下面按各页实际写到的入口分开，不把没写的界面补上。

**GitHub 上的 Codex 审查**。 [Review GitHub pull requests with Codex](https://developers.openai.com/codex/third-party/github) 的前提是：仓库已经连到 Codex，你能打开代码审查设置；若要仓库自己的审查说明，再准备 `AGENTS.md`。自动审查需要仓库已连接，并且你有该仓库设置的 GitHub push 或 admin 权限。该页的设置顺序是：

1. 把 GitHub 仓库连到 Codex。
2. 打开 Codex settings。
3. 选中仓库，在 Review code 下打开 **Automatic review**。

手动发起时，在 pull request 评论里写 `@codex review`。该页写 Codex 会先给出 👀 反应，再发一条审查。只想让这一次盯住某件事，可以把说明写在同一条评论里，例如该页的 `@codex review for issues in the database migration`。自动审查在 Codex settings 的 Personal preferences 里打开 Automatic review，再用 Review trigger 选择何时运行；已启用代码审查的仓库不必再写 `@codex review`。

从 Issue 做到 PR 的整段流程仍见 [Codex 处理 GitHub Issue 并创建 Pull Request](./01-Codex处理GitHub-Issue并创建PR.md)。本文没有连接 GitHub，没有发过 `@codex review`。

**桌面端 Code Review 插件里的另一套说明**。 [Code review](https://learn.chatgpt.com/docs/code-review) 写，在 **Review with Codex** 旁边有 Review instructions 齿轮，也可以到 **Settings > Code Review** 里改。那里的说明用于你用 Review with Codex 发起的审查，跨仓库生效，改动要到下一次审查才用上。这是审查者自己的说明，该页没有把它写成仓库里的 `AGENTS.md`。两套可以同时存在：仓库规则跟着代码走，齿轮里的说明跟着你的审查习惯走。本文没有打开这个齿轮。

**本地 `/review` 和 `codex review`**。 同一页写，`/review` 审查 Git 检出里的改动，可以选择相对基准分支或未提交改动，并报告按优先级排列的发现，且不修改工作区。它没有写这些本地审查会读取 `## Code Review Rules`。命令本身见 [Codex 本地代码审查](./07-Codex本地代码审查-review命令与codex-review.md)。在那一篇确认本地入口之前，不要假设本地审查已经按本文的规则引用了 `AGENTS.md`。

**GitLab**。 Code review 页写，GitHub 代码审查已普遍可用，GitLab 合并请求支持仍是预览。用 `@codex review` 或自动审查去审 GitLab，按该页指向的 GitLab 说明。站内步骤在 [Codex 审查 GitLab 合并请求](./09-Codex审查GitLab合并请求-自动审查与AGENTS.md审查规则.md)。

同一页的 Security Review 是另一条更偏向安全问题的审查，研究预览，手动触发写的是 `@codex security review`。它不是本文这组仓库规则的替代品。

## 和测试、人工审查怎么配合

博客和 GitHub 审查页用的是同一句边界：Codex Code Review 仍是额外的审查者。测试、分支保护和必需的批准继续做硬性约束。

规则适合放「审查者不得不再解释一次」的判断。格式和能用程序判定的检查留在 CI。人还要决定这条意见是不是真的要改。人工审查从 PR 要解决的问题看起，而不是从某一行看起，顺序见 [如何做一次高质量 Code Review](./06-如何做一次高质量CodeReview-正确性安全测试与可维护性.md)。

本文没有登录，没有打开审查设置，也没有用一条自造规则请求过审查。规则写进文件，只说明文本放对了地方；某一次审查会不会引用它，要等你在已启用 Code Review 的仓库里看到那条评论。

## 参考资料

- [Custom Code Review rules for Codex](https://developers.openai.com/blog/custom-code-review-rules-for-codex)（2026-12-07 打开，页面未标注发布日期）
- [Review GitHub pull requests with Codex](https://developers.openai.com/codex/third-party/github)（博客所称的 Code Review quickstart）
- [Code review](https://learn.chatgpt.com/docs/code-review)
- 博客引用的规则原文：[AGENTS.md @ 5c18cc0，第 85 行起](https://github.com/openai/codex/blob/5c18cc0acc3734f0e78e422a7fd94ea4a2be652e/AGENTS.md#L85-L110)
- 同一提交中的事件名：[common.rs 第 1668 行](https://github.com/openai/codex/blob/5c18cc0acc3734f0e78e422a7fd94ea4a2be652e/codex-rs/app-server-protocol/src/protocol/common.rs#L1668)
