---
id: reconnecting-network-troubleshooting
title: "Codex 一直 Reconnecting 怎么办：用服务状态、短任务和日志定位断线"
seo_title: Codex Reconnecting：WebSocket 128 MB 上限与回退 HTTP
description: "从状态页和不涉及私有数据的短任务开始，判断 Codex 的反复重连更像服务异常、本机网络或代理证书问题，还是特定会话的 WebSocket 回退，并收集可分享的诊断信息。"
lede: 先在状态页查发生时段，再用同账号的无附件短任务缩小范围。查看回退后的结果和脱敏日志，再判断要不要查代理或证书。
url: /guides/codex-reconnecting-network-troubleshooting
status: published
section: guides
category: K-troubleshooting
topic: 故障排查与恢复
content_type: 排障
source_tag: 官方功能
entry_tags: [App, CLI, IDE]
difficulty: 进阶
order: 3
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-17
verified_on: 2026-12-17
tested_cli_version: 0.178.0
official_ref: https://help.openai.com/en/articles/9247338-network-recommendations-for-chatgpt-errors-on-web-and-apps
keywords: [Codex Reconnecting, Codex WebSocket 128 MB, Codex 回退 HTTP, stream disconnected, x-codex-websocket-max-message-bytes]
related: [codex-doctor, codex-cli-0-170-voice-mcp-reconnect, codex-custom-model-provider, cloud-environments, codex-cli-0-169-side-chat-cloud-connection, desktop-crashpad-disk-space, model-at-capacity-usage-reset]
faq:
  - q: 一直 Reconnecting 要先改代理吗？
    a: 先按发生时间查 OpenAI 状态页，再用同账号、同入口的新会话跑无附件短任务。只有特定受信网络反复失败时，再和管理员核对代理、WebSocket 和 CA。
  - q: WebSocket 回退到 HTTPS 说明什么？
    a: 客户端改走另一种传输。要看 HTTPS 回退之后任务有没有完成，不能只靠这一行认定故障已经解决。
  - q: 公司安装了 HTTPS 检查证书怎么办？
    a: 让管理员提供批准的 PEM CA 包。按 OpenAI 环境变量文档核对 CODEX_CA_CERTIFICATE 和 SSL_CERT_FILE，前者优先，不要关闭证书验证。
---

# Codex 一直 Reconnecting 怎么办：用服务状态、短任务和日志定位断线

> 本文在线版：[codexguide.io/guides/codex-reconnecting-network-troubleshooting](https://codexguide.io/guides/codex-reconnecting-network-troubleshooting)

`Reconnecting` 是客户端正在重试；`stream disconnected` 表示某段响应流没有正常结束。先看同一账号、同一入口的新短任务能不能完成。这个结果比先调重试次数更能帮你定位问题。

> 核对范围：2026-12-17 打开 OpenAI 状态页、网络建议和配置文档，在 macOS 独立未登录的 CLI `0.178.0` 运行了网络自检。此次未复现用户会话断线、公司 CA 故障、超限请求或真实 Cloud 重连。

## 先查状态页，再跑一条无附件短任务

1. 打开 [OpenAI 状态页](https://status.openai.com/)，按发生时间查 Codex 或相关组件。若有匹配事件，先记录时间，按[服务异常与恢复](./08-Codex服务异常-看OpenAI状态页并确认失败任务的改动.md)确认原任务是否已留下改动。状态页正常不能排除单个网络或会话的问题。
2. 在同一入口和账号的新会话里，发一句不带附件、不需要工具的短提示，例如“只回答：连接测试”。如果只有旧会话或带附件的任务失败，先查那条会话的请求和回退；不要先清除会话。
3. 新短任务也持续断开时，把客户端和账号保持不变，只换一个组织允许的网络，或在同一网络下对照另一个 Codex 入口。一次只改一项，记下哪个组合成功。App 和 CLI 的版本及网络配置可能不同，不能把一端成功当作两端都正常。

![公开 issue 中已脱敏的 Reconnecting 与 stream disconnected，历史文案示意](../图片素材/15-故障排查与常见问题/03-Codex一直Reconnecting-stream-disconnected排查/图一-Reconnecting与stream-disconnected.png)

## 只有某条任务失败：看回退以后发生了什么

`Falling back from WebSockets to HTTPS transport` 表示客户端改试 HTTPS。若随后收到完整回复，记为“回退后成功”；若仍断开，就按持续故障排查，不要据这行断定是 WebSocket 大小限制。

[0.170.0 发布说明](https://github.com/openai/codex/releases/tag/rust-v0.170.0)记录了过大的 WebSocket 请求会直接回退 HTTP，避免无用重试。[上游实现](https://github.com/openai/codex/pull/60841)读取服务端声明的大小上限；OpenAI 工程师在 [2026-11-20 的公开说明](https://x.com/charliermarsh/status/2123849871480463669)中提到过 128 MB，那不是所有客户端、网络和服务端现在都固定采用的阈值。排查时做“无附件短任务”对照即可，不必专门发送超大请求。

Cloud 另查原任务状态：连接恢复后打开原线程，看旧任务是否完成或在继续，再决定是否另开任务。旧发布说明记录了客户端重连改进，不保证每个断流都能恢复，也不能解释本地 CLI 的全部重试提示。

## 只有某个网络失败：查代理、WebSocket 和公司 CA

先看 VPN、代理或防火墙是否刚有变更，是否仅在公司 Wi-Fi 或办公网络上发生。参照 [OpenAI 网络建议](https://help.openai.com/en/articles/9247338-network-recommendations-for-chatgpt-errors-on-web-and-apps)，把出现问题的域名、时段和入口交给管理员核查 HTTPS、WebSocket 和 TLS 检查；不要在生产网络随意关闭安全策略。

如果 CLI 支持网络自检，可以先跑：

```bash
codex --version
codex doctor --help
codex doctor --network-only --summary
```

本次 `0.178.0` 独立环境里，自检的 `websocket` 报警而进程退出码为 `0`。它说明要读具体检查项，仅凭退出码不能说连接全部正常；这次自检也不等同于重现了某条用户会话。若旧版本没有这些参数，按 [Codex doctor 自检](./04-Codex-doctor自检-安装配置登录与网络排查.md)检查当前帮助和可用选项。

公司确认在做 HTTPS 检查时，只使用管理员提供的 PEM CA 包。按[官方变量文档](https://learn.chatgpt.com/docs/config-file/environment-variables)，`CODEX_CA_CERTIFICATE` 优先于 `SSL_CERT_FILE`，这些证书设置覆盖 HTTPS、登录和 WebSocket 客户端。改完重启实际出问题的客户端；能打开普通网页并不能证明 Codex 的 WebSocket 一定正常，也不要为诊断关掉证书验证。

## 反馈前记录一组可对照的数据

记录发生时间和时区、系统、客户端版本、状态页对应组件、短任务结果和回退是否成功。截取几行必要的错误，从日志中移除账号、令牌、代理凭据、私有路径和对话正文。需要确认日志位置或通过客户端提交反馈时，见 [OpenAI 反馈与日志](https://learn.chatgpt.com/docs/reference/troubleshooting)；登录流程未完成的情况另见 [登录 Codex](../01-安装与首次使用/07-登录Codex.md)。
