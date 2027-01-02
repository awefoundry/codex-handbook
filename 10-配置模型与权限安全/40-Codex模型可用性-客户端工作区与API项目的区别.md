---
id: codex-workspace-model-access
title: "为什么 ChatGPT 能选的模型在 Codex 里看不到？客户端、工作区与 API 项目的权限边界"
seo_title: "为什么 ChatGPT 能选的模型在 Codex 里看不到：客户端、工作区与 API 项目的权限边界"
description: "同一个账号在 ChatGPT 里能选的模型，到了 Codex 里不一定出现。本文按 OpenAI 的 Workspace model availability、Authentication、Models 与 Roles and workspace permissions 说明：模型访问由产品表面和登录方式共同决定——ChatGPT 登录受工作区、角色与具体客户端支持约束；API key 走对应组织和项目；Codex cloud 是托管工作流；默认设置、本地配置与沙箱权限都不能授予模型访问。"
lede: "ChatGPT 能选，不等于 Codex 能选。先分清用的是哪个客户端、用什么身份登录、执行发生在本地还是托管 Cloud；工作区允许只是其中一层，默认值和本地配置都只是默认值，不是权限。"
url: /guides/codex-workspace-model-access
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI, IDE, Cloud]
difficulty: 进阶
order: 40
author: CodexGuide
contributors: [CodexGuide]
date_published: 2027-01-02
date_modified: 2027-01-02
verified_on: 2027-01-02
official_ref: https://learn.chatgpt.com/docs/enterprise/workspace-model-availability
keywords: [Codex 模型不可用, 工作区权限, API 项目, Codex Cloud]
related: [model-reasoning-effort, app-cli-ide-he-cloud-zen-me-xuan, deng-lu-codex]
faq:
  - q: "ChatGPT 里能选这个模型，为什么 Codex CLI 里没有？"
    a: "模型可用性按产品和登录身份分别判断。官方文档说，ChatGPT 工作区的模型设置不会自动适用于桌面端 Codex、Codex CLI、IDE 扩展、Codex cloud 或 OpenAI API；用 ChatGPT 登录时，还要看具体客户端是否支持该模型，以及你的身份在该工作区里的访问。"
  - q: "管理员已为工作区启用了模型，为什么我还是看不到？"
    a: "工作区启用只是一层。文档要求同时看席位、角色、工作区或 API 身份、强制生效的工作区要求，以及正在使用的具体客户端；起始默认值不等于权限，也不能授权不可用的模型。"
  - q: "在 config.toml 里写模型能强制用吗？"
    a: "不能。官方明确写着在本地配置里选择模型不会覆盖工作区控制、也不会授予访问。模型的可用性仍由工作区、身份和客户端决定。"
  - q: "用 API key 登录，模型的可用范围和 ChatGPT 一样吗？"
    a: "不一样。API key 登录时，模型可用性跟随密钥所属的 OpenAI API 组织和项目；在 ChatGPT 工作区里启用某模型，不会因此获得 API 访问。"
  - q: "把沙箱或审批放宽，能解锁模型吗？"
    a: "不能。官方写明权限 profile 不能授予模型访问；模型访问也不能反过来放宽沙箱、审批策略、网络控制或来源系统的权限。"
---

# 为什么 ChatGPT 能选的模型在 Codex 里看不到？客户端、工作区与 API 项目的权限边界

> 核对依据：2027-01-02 对照 ChatGPT Learn 的 [Workspace model availability](https://learn.chatgpt.com/docs/enterprise/workspace-model-availability)、[Authentication](https://learn.chatgpt.com/docs/auth)、[Models](https://learn.chatgpt.com/docs/models) 与 [Roles and workspace permissions](https://learn.chatgpt.com/docs/enterprise/roles-and-workspace-permissions)。本文只比对文档里的授权规则，没有登录或调用任何模型，也没有复制选择器截图或声称复现过某个报错。

同一个 ChatGPT 账号，在 ChatGPT 里能选某个模型，打开 Codex 却看不到。官方文档给出的第一句话就是：**模型可用性取决于产品表面（product surface）和登录方式**；ChatGPT 工作区里的一项模型设置，不会自动适用于桌面端的 Codex、Codex CLI、IDE 扩展、Codex cloud 或 OpenAI API。所以先别急着把原因归到「账号资格」，要拆开看是哪个客户端、哪种登录身份、在哪一层执行。

一句话结论：**ChatGPT 能选而 Codex 看不到，多半是因为模型可用性按「产品表面 × 登录身份」分别判断。** 工作区允许、起始默认值、本地 `config.toml`、权限 profile 是四层不同的东西：默认值不是权限，本地配置不能绕开工作区，沙箱权限也换不来模型资格。

## 身份和执行位置为何重要

按 Authentication 文档，Codex 可以用两种身份登录：**Sign in with ChatGPT**（订阅访问）或 **Sign in with an API key**（按量访问）。桌面端的 ChatGPT App、Codex CLI 和 IDE 扩展在本地工作里都支持这两种登录；**Codex cloud 则必须用 ChatGPT 登录**。登录方式同时决定了适用哪套管理员控制和数据处理政策：ChatGPT 登录跟随 ChatGPT 工作区的权限、基于角色的访问控制（RBAC）以及企业留存与数据驻留设置；API key 跟随 API 组织的留存与数据共享设置。

官方把模型边界的四类情形列得很清楚：

| 使用场景 | 模型访问取决于 |
| --- | --- |
| ChatGPT 工作区 | 工作区计划、成员访问、工作区设置，以及受支持的角色权限 |
| 用 ChatGPT 登录的桌面端 Codex、Codex CLI、IDE 扩展 | 该具体客户端支持的模型，加上已登录 ChatGPT 身份拥有的访问 |
| Codex cloud | 托管 Codex 工作流支持的模型，加上已登录 ChatGPT 身份拥有的访问 |
| 用 API key 登录的桌面端 Codex、Codex CLI、IDE 扩展 | 该 key 关联的 OpenAI API 组织和项目 |

在受管环境里，管理员还可以用 `forced_login_method` 限定只允许 ChatGPT 登录或只允许 API key 登录，用 `forced_chatgpt_workspace_id` 把 ChatGPT 登录限定到指定工作区；凭据不符时 Codex 会登出并退出。文档也提醒不要照抄某份模型清单，或用 ChatGPT 模型选择器里的设置去推断桌面端 Codex、CLI、IDE、Codex cloud 与 API Platform 会有一致效果。

## 工作区允许为何还受客户端限制

工作区管理员确实能做的，是给 Chat 和 Work/Codex 分别设置起始默认值：在受支持的地方选起始模型、推理强度、速度和新会话行为。但官方紧接着写了：**「Treat these choices as defaults, not permissions.」** 起始默认值不授予不可用模型的访问，也不能覆盖既有要求。可用模型仍取决于成员的席位、角色、工作区或 API 身份、强制生效的工作区要求，以及他正在使用的具体产品表面。

这也解释了三个常见落差：

- **同一个工作区，不同客户端看到的模型可能不同。** 用 ChatGPT 登录时，表格里的条件写的是「该客户端支持的模型」加上身份可用的访问——具体客户端得支持才有得选。
- **不同模型的启用方式不同，默认还可能是关的。** 文档按模型分别列出范围和默认值：
  - GPT-6.2 Astra 与 GPT-6.2 Sol 在 Enterprise 和 Edu 发布时默认关闭；GPT-6 Sol 与 GPT-6 Luna 在 Enterprise 发布时默认关闭；GPT-6.1 Sol 在 Enterprise 和 Edu 默认关闭——都要管理员在工作区模型设置里启用。
  - **GPT-6 Astra 是另一个独立模型，不是 GPT-6.3 Astra。** 文档写明它在合资格的 ChatGPT Enterprise 和 Edu 工作区发布时默认关闭，要由工作区所有者通过模型设置给整个工作区或特定角色启用，既有产品资格仍然适用；「启用访问」和「选一个起始模型」是两个决定。
  - 快速模式（Fast）的可用性取决于工作区、产品表面和 `requirements.toml` 里强制生效的 `features.fast_mode`。该设置只是把**受管本地 Codex 客户端**的 Fast 钉住为开或关，不是起始默认值，也不能覆盖工作区或产品的可用性。
  - 文档还说，管理员预览（Admin preview）里 Preview 与 Launch 是两套开关——预览决定谁可以在发布前试用，Launch 决定预览结束后谁有访问。
- **Codex cloud 的默认模型不能改。** 文档写明「Codex cloud doesn't support changing its default model」，工作区里给本地 Codex 设的默认不会自动变成 cloud 的默认。

此外，Models 页还提到，你看到的模型和设置取决于计划、工作区和分批发布（rollout）。所以哪怕工作区同一、客户端同一，文档也没有承诺每个人同一时间看到完全相同的选项。

## API 项目和托管 Cloud 各由谁决定

**API key 登录：看 key 所属的 API 组织和项目。** Models 页写着「With API-key authentication, model availability follows your API organization and project.」Workspace model availability 也提醒：GPT-6 Astra 用 API key 登录时跟随该 key 关联的组织与项目，**在 ChatGPT 工作区里启用 Astra 不会因此获得 API 访问**。API key 登录支持本地 Codex 工作流，但一些依赖 ChatGPT 工作区访问或云服务的功能会受限或不可用；用 API key 时按标准 API 价格计费，而不是消耗 ChatGPT 计划内含的 credits。

**Codex cloud：看托管工作流和你用 ChatGPT 身份能拿到的访问。** 它必须用 ChatGPT 登录；模型要先被托管的 Codex 工作流支持，并且已登录的 ChatGPT 身份拥有相应访问，这两件事同时成立才行。工作区里的席位、角色与模型设置也会参与其中；cloud 的默认模型不能改。

Roles and workspace permissions 的文档把这种关系概括成一句话：**「Giving someone access in one area doesn't automatically give them access in another.」** 一个请求要越过所有适用的边界；拥有工作区访问可以让插件可用，但连接的服务仍会决定该账号能读写什么。同一逻辑套在模型上：ChatGPT 工作区里的访问、Codex cloud 的资格、API 组织与项目的访问，各算各的。

## 默认配置和沙箱不能授予哪些权限

**本地配置只负责「请求哪个模型」，不负责「有没有资格」。** 桌面端 App、Codex CLI 和 IDE 扩展用的是同一份 `config.toml`：写 `model = "…"` 或命令行 `-m` 可以指定模型；不指定时客户端用推荐模型。官方明确说，在本地配置里选模型**不会覆盖工作区控制，也不会授予访问**；如果把同一份配置分享给 IDE 扩展，要选一个你在每个客户端都真的可用的模型。推理强度的选择同理，它改的是模型想多久，不是权限，见 [Codex 模型怎么选：推理强度与切换](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)。

**权限 profile 和沙箱管的是「跑起来之后能做什么」。** 官方原文：「A permission profile can't grant model access. Model access also can't weaken the sandbox, approval policy, network controls, or source-system permissions that apply to a run.」本地权限 profile 可以收紧本地运行时的文件读写、网络与审批，但它不能授权工作区功能或模型；模型可用也不代表可以越出沙箱、审批或来源系统的限制。

**起始默认值、角色权限、席位各管一层。** 管理员设的起始模型、角色能用的功能、席位决定能进入哪些产品表面——任何一层都不替另一层授权。对 Work 和 Codex，Enterprise 管理员还能给受支持的模型设最高推理等级与速度上限，限制成员能选到哪一档，而不必关掉该模型的访问；这是上限，不是起始默认值。用 ChatGPT 登录时还要看当前客户端是否支持该模型；用 API key 时则回到 API 组织和项目。

## 常见问题

**ChatGPT 里能选这个模型，为什么 Codex CLI 里没有？** 模型可用性按产品和登录身份分别判断。官方文档说，ChatGPT 工作区的模型设置不会自动适用于桌面端 Codex、Codex CLI、IDE 扩展、Codex cloud 或 OpenAI API；用 ChatGPT 登录时，还要看具体客户端是否支持该模型，以及你的身份在该工作区里的访问。

**管理员已为工作区启用了模型，为什么我还是看不到？** 工作区启用只是一层。文档要求同时看席位、角色、工作区或 API 身份、强制生效的工作区要求，以及正在使用的具体客户端；起始默认值不等于权限，也不能授权不可用的模型。

**在 `config.toml` 里写模型能强制用吗？** 不能。官方明确写着在本地配置里选择模型不会覆盖工作区控制、也不会授予访问。模型的可用性仍由工作区、身份和客户端决定。

**用 API key 登录，模型的可用范围和 ChatGPT 一样吗？** 不一样。API key 登录时，模型可用性跟随密钥所属的 OpenAI API 组织和项目；在 ChatGPT 工作区里启用某模型，不会因此获得 API 访问。

**把沙箱或审批放宽，能解锁模型吗？** 不能。官方写明权限 profile 不能授予模型访问；模型访问也不能反过来放宽沙箱、审批策略、网络控制或来源系统的权限。

## 下一步

- 想先选对入口：本地桌面端、CLI、IDE 与 Cloud 各适合什么，读 [Codex App、CLI、IDE 和 Cloud 怎么选](../00-从这里开始/05-App-CLI-IDE和Cloud怎么选.md)。
- 想确认自己是以什么身份、哪个工作区登录的，读 [登录 Codex](../01-安装与首次使用/07-登录Codex.md)。
- 想把「模型选哪个」和「推理强度开多高」分开，读 [Codex 模型怎么选](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)。

## 参考资料

- [Workspace model availability](https://learn.chatgpt.com/docs/enterprise/workspace-model-availability)（ChatGPT Learn，2027-01-02 核对）
- [Authentication](https://learn.chatgpt.com/docs/auth)（ChatGPT Learn）
- [Models](https://learn.chatgpt.com/docs/models)（ChatGPT Learn）
- [Roles and workspace permissions](https://learn.chatgpt.com/docs/enterprise/roles-and-workspace-permissions)（ChatGPT Learn）
