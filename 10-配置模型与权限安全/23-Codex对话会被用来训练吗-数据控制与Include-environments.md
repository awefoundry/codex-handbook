---
id: codex-data-controls-training
title: "Codex 对话会被用来训练吗？个人偏好、反馈和 Daybreak Blue 的例外"
seo_title: "Codex 对话会被用来训练吗：个人训练偏好、反馈和 Daybreak Blue 的例外"
seo_description: "个人 ChatGPT 账号的模型训练偏好适用于 Codex 对话：关掉 Improve the model for everyone，或在 Privacy Portal 选择不训练，任选其一即可。退出针对新内容、不删除历史，但主动反馈仍可能让整段对话进入训练；组织默认不训练，个人账号的 Daybreak Blue 模型改进设置单独且默认开启。"
description: "个人 ChatGPT 账号的模型训练偏好适用于 Codex 对话：关掉 Improve the model for everyone，或在 Privacy Portal 选择不训练，任选其一即可；退出针对新内容，不删除历史。个人主动反馈仍可能让整段对话进入训练；组织默认不训练，要另签协议或主动 opt in；个人账号的 Daybreak Blue 有单独的模型改进设置且默认开启，安全分类器标记的互动另算。"
lede: "个人账号的训练偏好适用于 Codex 对话；退出训练不删除历史，但主动反馈仍可能关联整段对话。组织默认不训练，另有协议或 opt in 的例外；个人账号的 Daybreak Blue 有自己的模型改进设置，也单列安全分类器例外。"
url: /guides/codex-data-controls-training
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [App, CLI, Web]
difficulty: 入门
order: 23
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-04
date_modified: 2027-01-02
verified_on: 2027-01-02
official_ref: https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt
keywords: [模型训练, 数据控制, Include environments, 反馈, Daybreak Blue]
related: [codex-daybreak-blue, codex-unix-session-log-permissions, codex-desktop-git-diff-analytics]
faq:
  - q: "关了 Improve the model for everyone，Codex 还要另外关 Include environments 吗？"
    a: "现行官方文档没有这项要求。帮助中心写明个人 ChatGPT 账号的 ChatGPT model-training preference 适用于 Codex 对话；关掉 Improve the model for everyone，或在 Privacy Portal 选 Do not train on my content，两者选一就够。旧版文章要求另关 Include environments，本版已删去；这也不等于断言该设置项已从界面消失。"
  - q: "退出训练会把以前的对话删掉吗？"
    a: "不会。帮助中心明确说关掉 Improve the model for everyone 不会删除或隐藏已保存的对话；要删内容得单独删对话或删账号。退出只针对新的对话与任务，文档也没有承诺追溯删除此前的内容。"
  - q: "我已经退出了训练，主动给回复点赞还算不算是例外？"
    a: "算。对个人计划，即使已退出训练，主动提交反馈（如赞或踩）仍可能让与那条反馈相关的整段对话被用于改进模型。"
  - q: "公司账号也是同一个规则吗？"
    a: "不是。Business、Enterprise、Edu 默认不使用工作区内容训练；Enterprise/Edu 要组织另签协议，Business 要组织主动 opt in 才行，主动反馈本身不会授权训练。"
  - q: "Daybreak Blue 的对话有什么不同？"
    a: "在个人账号上，Daybreak Blue 的模型改进设置是单独的一项，默认开启，可以关闭，按账号级生效；关闭后，被安全分类器标记的互动仍可能用于改进系统级与模型级防护。"
---

# Codex 对话会被用来训练吗？个人偏好、反馈和 Daybreak Blue 的例外

> 本文在线版：[codexguide.io/guides/codex-data-controls-training](https://codexguide.io/guides/codex-data-controls-training)

> 核对依据：2027-01-02 重读 OpenAI 帮助中心 [Data controls in ChatGPT](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt)（页面标示 2026-12-31 07:45 北京时间更新）与 [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance)（2026-12-29 02:08 更新），并参照 [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)。本文只解释文档里的政策口径：没有登录账号，没有修改任何设置或验证界面，没有截图。
>
> 2027-01-02 改写：旧版曾要求到 Codex 设置里另找 Include environments 并单独关闭。现行两篇帮助页写明，个人 ChatGPT 账号的模型训练偏好适用于 Codex 对话；本文删去这项额外开关要求，也不断言那个设置项是否已从界面消失。

「Codex 里的对话会不会被拿去训练？」答案并不只取决于一个开关。官方现行的文字把问题分成几层：你是谁（个人账号还是组织工作区）、你处在什么场景（普通对话还是 Daybreak Blue 这类 Trusted Access）、你有没有主动点反馈。这几层的默认值和例外各不相同。

一句话结论：**对个人 ChatGPT 账号，ChatGPT 的模型训练偏好同样管 Codex 对话**——在 ChatGPT 的 Data controls 里关掉 Improve the model for everyone，或在 Privacy Portal 选 Do not train on my content，任选其一即可；退出只影响新内容，不删除历史。个人若主动提交反馈，与该反馈相关的整段对话仍可能被用于训练。组织（Business、Enterprise、Edu）默认不训练，Enterprise/Edu 要另签协议、Business 要主动 opt in；个人账号的 Daybreak Blue 模型改进设置单独且默认开启，安全分类器标记的互动仍可能用于改进防护。

## 个人偏好覆盖什么

帮助中心 [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance) 的 Codex 一节把这条规则写得很明确：**「When you use Codex with a personal ChatGPT account, your ChatGPT model-training preference applies to your Codex conversations.」** Data controls 帮助页也给出同一路径：在 ChatGPT 的 Data controls 里调整 Improve the model for everyone，决定你的对话是否帮助训练模型。

具体看几条官方的说法：

- **默认值。** 个人工作区（ChatGPT Free、Plus、Pro）默认开启数据共享。
- **两种退出方式等效。** 在 ChatGPT 的 Settings > Data controls 关掉 **Improve the model for everyone**，或在 OpenAI 的 Privacy Portal 选择 **Do not train on my content**——官方明确说「Either option is sufficient for ChatGPT conversations and Codex tasks. You don't need to do both.」
- **退出后管什么。** 退出之后，新的对话不会被用于改进模型；官方 FAQ 补充，这既包括新对话，也包括它们衍生的数据（如基于你的对话生成的合成数据或推理链）。
- **不管什么。** 主动提交的反馈是例外（见下文）；个人账号的 Daybreak Blue 有单独的模型改进设置；语音模式另有一个独立的数据共享开关。临时对话在保持临时状态时不用于改进模型，保存后变成普通对话，跟随账号设置。

另外，登录状态下 Improve the model for everyone 会作用于你账号的网页与移动设备。旧版曾把「到 Codex 设置里另找 Include environments 并单独关闭」列为必需动作；现行两篇帮助页都把个人 ChatGPT 账号的训练偏好直接用于 Codex 对话，不再要求额外关闭某一项 Codex 设置。本文因此删去这一要求。但文档没有说明该设置项现在是否还存在，我们也不写「界面上已经没有它」。

## 退出训练会不会删除历史

不会。Data controls 帮助页在「What happens to saved chats」里写得很直接：**关闭 Improve the model for everyone 不会删除或隐藏已保存的对话。**

- 普通对话留在历史里，归档的仍在归档里；锁定的对话仍被保存，只是从常规侧栏、搜索、最近记录、通知和预览中隐藏；
- 项目里的对话仍在项目中；
- **归档一个对话不改变它能不能用于训练**，训练与否仍看你的 Improve the model for everyone 设置；
- 想删内容要另外删对话或删账号，这是另一件事。

也不要把「退出」理解成「把过去抹掉」：帮助中心说的是退出后不会用你的**新**对话改进模型，并没有承诺追溯删除此前的内容或撤回已经发生的训练。

顺便说清临时对话：保持临时状态时，它不出现在历史里，不创建或更新记忆，也不用于改进模型，但可能为安全目的保留最多 30 天；一旦保存，它就变成普通对话，按账号的模型改进设置处理。

## 反馈和组织政策如何改变答案

**个人账号：主动反馈是例外。** 帮助中心写得很清楚——即使你已经退出训练，「if you submit feedback on a response—for example, by selecting thumbs up or thumbs down—we may use the entire conversation associated with that feedback to improve our models, even if you have opted out of model training.」换句话说，点赞或点踩会让**与那条反馈相关的整段对话**可能被用于改进模型，而不是只涉及你点反馈的那一条回复。

**组织账号：默认不训练，例外要另约或 opt in。**

- **Business、Enterprise、Edu** 默认不使用工作区内容训练模型。
- **Enterprise 和 Edu** 只有在组织另签协议允许时才可能使用提示、回复和文件；**Business** 则需要组织主动接受适用条款 opt in。
- 对 Enterprise 和 Edu，提交回复反馈不会授权 OpenAI 用相关对话训练——除非组织已另签允许的协议；对 Business，除非组织已 opt in，否则反馈同样不会授权。管理员可以在 Admin Console 的 Workspace settings > Allow response feedback 里开关回复反馈。
- **API**：默认 API 的输入输出不用于训练基础模型；另有一项独立用途——对部分未启用修改留存、也不由销售团队管理的 API 客户，OpenAI 可能用 API 内容训练安全分类器并做安全评估，这类用途不需要 opt in。API 组织所有者可以开启数据共享，之后成员可以选择分享反馈和当前的 API Playground 对话。但并非所有组织都能开启：开启需要组织所有者，启用了 Zero Data Retention 的账号不能 opt in 到数据共享机制，还有部分组织与设置不提供该选项。

## Daybreak Blue 为什么单列

帮助中心把这一节放在**个人账号**的 Trusted Access 下。Daybreak Blue 面向更敏感的工作，在个人账号的训练设置上**单独列了一条**，而不是沿用 Improve the model for everyone：

- **个人账号的 Daybreak Blue 模型改进设置默认开启**；关闭后可以退出「用你的 Daybreak Blue 互动改进模型」。
- 这个设置位于 Data controls，**按个人账号级别生效**，不按每个应用的安装分别设置。
- 你的 Improve the model for everyone 设置，在不处于 Daybreak Blue 会话时仍适用于其他活动。
- **安全分类器例外**：为了让高级防御能力保持可用，OpenAI 需要识别滥用同时尽量减少对正当安全工作的误拒。因此，**被安全分类器标记的互动，即使在该设置关闭时，也可能被用于改进系统级与模型级的防护措施**。

这里说的是个人账号上的 Daybreak Blue 模型改进设置默认开启，不是说 Daybreak Blue 功能本身默认开启，也不能外推到组织工作区或 API。

Daybreak Blue 的申请、开关与排障另见 [Codex Daybreak Blue 怎么用](./10-Codex-Daybreak-Blue申请开启与排障.md)。

## 常见问题

**关了 Improve the model for everyone，Codex 还要另外关 Include environments 吗？** 现行官方文档没有这项要求。帮助中心写明个人 ChatGPT 账号的 ChatGPT model-training preference 适用于 Codex 对话；关掉 Improve the model for everyone，或在 Privacy Portal 选 Do not train on my content，两者选一就够。旧版文章要求另关 Include environments，本版已删去；这也不等于断言该设置项已从界面消失。

**退出训练会把以前的对话删掉吗？** 不会。帮助中心明确说关掉 Improve the model for everyone 不会删除或隐藏已保存的对话；要删内容得单独删对话或删账号。退出只针对新的对话与任务，文档也没有承诺追溯删除此前的内容。

**我已经退出了训练，主动给回复点赞还算不算是例外？** 算。对个人计划，即使已退出训练，主动提交反馈（如赞或踩）仍可能让与那条反馈相关的整段对话被用于改进模型。

**公司账号也是同一个规则吗？** 不是。Business、Enterprise、Edu 默认不使用工作区内容训练；Enterprise/Edu 要组织另签协议，Business 要组织主动 opt in 才行，主动反馈本身不会授权训练。

**Daybreak Blue 的对话有什么不同？** 在个人账号上，Daybreak Blue 的模型改进设置是单独的一项，默认开启，可以关闭，按账号级生效；关闭后，被安全分类器标记的互动仍可能用于改进系统级与模型级防护。

## 下一步

- 想了解 Daybreak Blue 的申请、Trusted Access 与开关，读 [Codex Daybreak Blue 怎么用](./10-Codex-Daybreak-Blue申请开启与排障.md)。
- 想分清「本地会话日志的读取权限」和「对话是否外发、是否用于训练」，读 [Codex 本地会话日志谁能读？](./37-Codex本地会话日志权限-Unix新建文件与旧记录核对.md)。
- 想对照一份第三方桌面端报告与官方统计、训练文档的边界，读 [Codex 桌面端 Git diff 公开报告与隐私政策有什么区别？](./39-Codex桌面端Git差异报告-遥测与训练偏好的边界.md)。

## 参考资料

- [Data controls in ChatGPT](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt)（OpenAI 帮助中心）
- [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance)（OpenAI 帮助中心）
- [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)（OpenAI 帮助中心）
- [Sharing feedback, evaluation and fine-tuning data, and API inputs and outputs with OpenAI](https://help.openai.com/en/articles/10306912-sharing-feedback-evaluation-and-fine-tuning-data-and-api-inputs-and-outputs-with-openai)（OpenAI 帮助中心）
