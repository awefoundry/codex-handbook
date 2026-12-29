---
id: codex-cloud-ios-preview
title: "Codex Cloud 如何预览 iPhone 和 iPad 应用：手机打开私有链接，哪些步骤仍需 Xcode"
seo_title: "Codex Cloud 预览 iPhone 和 iPad 应用：私有链接与 Xcode 边界"
description: "Codex Cloud 可以在浏览器里试运行 iPhone 和 iPad 应用预览。本文按 OpenAI 帮助中心整理：哪些账号可以用，怎么在云任务里要一个最小清单应用的预览，手机如何用拥有云环境的账号打开聊天里的私有链接并反馈改动，以及打开链接不等于安装、原生构建签名和安装仍需 Mac 和 Xcode 的边界。"
lede: "手机点开的是聊天里的私有预览链接，不是在手机上装好了应用。要构建、签名并安装原生 App，仍然需要 Mac 和 Xcode。"
url: /guides/codex-cloud-ios-preview
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [App, Cloud]
difficulty: 基础
order: 67
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-29
date_modified: 2026-12-29
verified_on: 2026-12-29
official_ref: https://help.openai.com/en/articles/20001545-using-codex-cloud
keywords: [Codex Cloud iOS 预览, iPhone, iPad, 私有链接, Xcode]
related: [cloud-environments, codex-cloud-preview-ssh]
howto: true
faq:
  - q: "手机点开预览链接，是不是就在手机上装好这个 App 了？"
    a: "不是。帮助中心写明，打开链接不会安装应用。要构建、签名并安装原生 App，需要一台装了 Xcode 的 Mac。"
  - q: "在 iPhone 或 iPad 上预览，需要先在手机上配 Xcode 或云环境吗？"
    a: "不用在手机上配 Xcode。云任务可以从桌面端、网页或手机发起；默认环境可用时，不选仓库也能直接开任务，要复用自己准备的仓库和依赖才在桌面端或网页创建并发布环境。手机登录拥有这个云环境的账号后，打开对话里的私有链接就能试。"
  - q: "Android 应用或 Apple Watch 应用能用这个预览吗？"
    a: "不能。官方写明预览支持 iPhone 和 iPad 应用开发，不支持 Android 和 Apple Watch 预览。"
  - q: "Plus 能用吗？"
    a: "帮助中心写的是在 ChatGPT Plus、Pro 或 Business 上有 Codex Cloud 访问权限的账号可以试。受管工作区里管理员还可以控制 Codex Cloud 访问权限，所以还要看你的工作区设置。"
  - q: "这和 HTTP Previews 是同一个入口吗？"
    a: "官方把两件事写在不同文档里：iPhone／iPad 应用预览在 OpenAI 帮助中心的 Using Codex Cloud（https://help.openai.com/en/articles/20001545-using-codex-cloud）的 “Preview an iPhone or iPad app” 一节；HTTP Previews 和 SSH 在 ChatGPT Learn 的 Cloud environments（https://learn.chatgpt.com/docs/environments/cloud-environments）的 “Preview an app or connect over SSH” 一节。iPhone／iPad 预览只写了在云任务里让 Codex 显示预览、再从对话里打开私有链接，没有要求先去 HTTP Previews 配端口。看不到入口时以你当前界面为准。"
---

# Codex Cloud 如何预览 iPhone 和 iPad 应用：手机打开私有链接，哪些步骤仍需 Xcode

> 核对依据：2026-12-29 阅读 OpenAI 帮助中心 [Using Codex Cloud](https://help.openai.com/en/articles/20001545-using-codex-cloud) 里的 “Preview an iPhone or iPad app” 一节，以及 ChatGPT Learn 的 [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)（默认环境可用时可不选仓库直接开任务；跨任务复用才需要创建并发布环境）。本文没有有权限的 Plus／Pro／Business 账号，没有登录 Codex Cloud，没有创建云任务，也没有在 iPhone 或 iPad 上打开过预览链接；下面按官方文档整理，不附截图。

Codex Cloud 可以在浏览器里试运行 iPhone 和 iPad 应用预览，不用先配好 Xcode。它解决的是「在云端把界面做出来、先在浏览器或手机上点点看，再和 Codex 来回改」这一段；离把 App 真正装到设备上，还差构建、签名和安装。

## 适用账号

帮助中心写的前提是：你在 **ChatGPT Plus、Pro 或 Business** 上有 **Codex Cloud 访问权限**，就可以在浏览器里试 iPhone 或 iPad 应用，而不用先设置 Xcode。

还有两点要额外核对：

- **Codex Cloud 访问权限**本身要看套餐和订阅，也受工作区设置影响。在受管工作区里，管理员还可以控制 Codex Cloud 访问权限；帮助中心 FAQ 也提醒，是所有者或管理员并不等于每个功能都可用。
- **手机打开链接时要登录拥有该云环境的账号。** 帮助中心写的是 “sign in with the account that owns the cloud environment and open the private link from the chat”。换成别人的账号或另一个工作区，不保证能打开。

其他套餐能不能用、自己有没有权限，按官方 [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) 核对，本文不替它下结论。

## 创建最小清单

官方的流程很轻：在云任务里描述你要做的 App，让 Codex 显示预览，在预览里点控件，再告诉 Codex 要改什么。

先说云环境怎么选。官方《Cloud environments》写明：每个云任务在自己的工作区里跑；如果默认环境（Default environment）可用，可以不选仓库直接开任务，没有项目时也可以不选仓库开任务；要跨任务复用仓库、依赖、工具和访问设置，才在桌面端或网页创建并发布一个环境。所以这三步里的「选环境」按你的情况来：

1. 开始一个云任务：默认环境可用就直接用它并描述你的 App；要用已经准备好的设置，就选一个已发布的环境（这种环境在桌面端或网页端创建、发布）。
2. 在云任务里描述你要做的 App，并让 Codex 显示预览。
3. 在预览里试控件，把反馈直接说给 Codex。

文档没有写默认环境是否支持 iPhone／iPad 应用预览，这一节只说在云任务里让 Codex 显示预览。要自带仓库和依赖时，再按官方流程在桌面端或网页准备并发布环境。

下面是一段**示例提示词**：不限定具体技术栈，只把「能点」当成验收目标。实际能不能预览、怎么生成，以 Codex 当时的回复为准。

```text
做一个只有一屏的 iPhone 清单应用：一个标题、三条示例待办、一个「全部完成」按钮。先不要登录、后端或真实数据。完成后在这个云任务里给我看预览，并告诉我哪些控件可以在预览里点。
```

为什么先做最小清单：这一轮要验证的不是完整产品，而是「云任务能不能把界面做出来、预览怎么打开、点控件有没有反应」。小界面更容易分清问题出在预览没打开、按钮本来就没接上，还是你点错了位置。

## 手机打开私链并反馈

要在手机上试，按官方的说法做：

1. 用**拥有这个云环境的账号**登录 Codex。
2. 打开同一个云任务，在对话里点 Codex 给的私有预览链接。
3. 在手机上试控件、看变化，把要改的地方回给同一个任务。

几条边界一起看：

- **这是私有链接。** 官方只说在对话里打开私有链接，没有说要公开分享。不要把私有链接发到公开群或 issue 里。
- **同一个云任务可以跨设备继续。** 官方写环境就绪后，可以在桌面、网页和手机之间继续同一个云任务；如果你用的是已发布环境，手机端也可以选中它继续同一个任务。每个新任务仍从自己的独立工作区开始。在电脑和手机上各开一个新任务，不会变成同一个会话或同一个工作区。
- **反馈回到原任务。** 手机上调出来的问题，直接在同一条任务的对话里说，Codex 才能对着刚才那份工作继续改。

## 核对已有工程目标

如果你手上已经有一个现成的 iPhone 或 iPad 工程，先确认三件事，再让 Codex 显示预览：

- **目标平台对不对。** 预览支持 iPhone 和 iPad 应用开发，不支持 Android 和 Apple Watch 预览。要做 Android 或 Watch，这个入口帮不上忙。
- **云环境里有没有这份工程。** 如果用的是默认环境，官方写没有项目时也能不选仓库开任务，之后可以让 Codex 克隆你有权访问的仓库；要自带仓库、依赖和联网设置，就在桌面端或网页创建并发布一个可复用环境，再在新任务里选它。官方没有单独说明 iOS 预览在默认环境里是否可用，以你当前任务界面为准。
- **你改的是哪一份工作区。** 每个云任务有自己独立的工作文件和改动。先看任务是不是开在你准备的那个环境上，再看改动是不是在这个任务里。

让 Codex 显示预览后，按官方建议先核对改动和测试结果，再决定要不要把改动带出去。官方也写明：发布的环境更新只对新任务生效，已有任务保留自己的状态。

## 何时转 Mac 和 Xcode

把边界记清楚，免得在手机上白等：

| 你想做的事 | 浏览器里的预览链接 | Mac + Xcode |
| --- | --- | --- |
| 在浏览器里试界面、点控件、反馈改动 | 可以 | — |
| 构建、签名并安装原生 iOS／iPadOS App | **不行** | 需要 |
| 把 App 真正装到设备上 | **不行** | 需要 |

帮助中心写得很直接：**打开链接不会安装 App。** 要构建、签名并安装原生 App，需要一台装了 Xcode 的 Mac。

所以：

- 只是在云端看界面、验证交互、和 Codex 来回改，预览就够用；手机只是多了一个查看入口。
- 下一步要是签名、装到真机、走内测或上架，就得把这部分交给 Mac 和 Xcode，不能把「打开了预览链接」当成「装好了 App」。
- 预览的可用性取决于套餐和工作区设置，界面与行为以你当前的客户端为准；官方没有给出逐版本的功能清单。

想看云端 Web 服务预览和 SSH 的完整步骤，见 [Codex Cloud 里预览应用和 SSH 连进云端 VM](./41-Codex-Cloud里预览应用与SSH连接-HTTP-Previews-Desktop查看器与Set-up-SSH.md)；云环境的创建与发布见 [Codex Cloud 云端环境配置](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。

## 常见问题

**手机上必须也登录同一个 ChatGPT 账号吗？**
是。官方的写法是用拥有这个云环境的账号登录，再打开对话里的私有链接。

**预览链接可以只发链接给别人看吗？**
不建议。官方称它是私有链接，只说从对话里打开。要分享演示，用官方支持的方式，不要把私有链接贴到公开场合。

**我打开了预览，为什么找不到「安装」按钮？**
因为浏览器预览本来就不负责安装。安装属于 Mac + Xcode 的原生构建和签名环节。

**Android 或 Apple Watch 可以吗？**
官方写明预览支持 iPhone 和 iPad 应用开发；Android 和 Apple Watch 预览不在支持范围。

## 参考资料

- OpenAI Help Center：[Using Codex Cloud](https://help.openai.com/en/articles/20001545-using-codex-cloud)
- ChatGPT Learn：[Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)
- OpenAI Help Center：[Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)
