---
id: codex-nuxt-mcp-double-fetch
title: "Codex 接入 Nuxt MCP：首屏接口为何请求两次？查清 SSR 和水合，再用 useFetch 验证"
seo_title: "Nuxt MCP 首屏接口请求两次：SSR、水合与 useFetch"
description: "Codex 接入 Nuxt MCP 后，页面接口在首屏请求两次，通常要把 MCP 文档查询与 Nuxt 页面数据请求分开排查。本文核对 Nuxt 4.x 的 X-MCP-Tools、setup 中的裸 $fetch 和 useFetch，并用服务端计数、浏览器网络与响应数据做冷刷新和变参复测。"
lede: "先分清是 Codex 向 MCP 查了两遍文档，还是页面在 SSR 与水合阶段各请求了一次 API。固定同一批数据，分别计数，再看 useFetch 是否把服务端结果交给浏览器复用。"
url: /guides/codex-nuxt-mcp-double-fetch
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 排障
source_tag: 官方功能
entry_tags: [CLI, Nuxt, MCP]
difficulty: 进阶
order: 57
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-31
date_modified: 2026-12-31
verified_on: 2026-12-31
tested_cli_version: 0.179.0
official_ref: https://nuxt.com/docs/4.x/guide/ai/mcp
keywords: [Nuxt MCP, $fetch 两次, useFetch, SSR hydration, X-MCP-Tools]
related: [mcp-getting-started, codex-context7-mcp, codex-playwright-mcp-local-testing]
howto: true
faq:
  - q: "Nuxt 页面在 setup 里调一次 $fetch，为什么网络里会出现两次？"
    a: "在通用渲染下，setup 可能先在服务端执行一次来生成 HTML，再在水合时于浏览器执行一次。裸 $fetch 没有把服务端返回结果自动交给浏览器复用的机制。用 useFetch 或 useAsyncData 把请求和 Nuxt 的数据载荷绑定后，同一次冷加载可以复用服务端结果。"
  - q: "X-MCP-Tools 不传，是不是表示没有工具？"
    a: "不是。Nuxt 的 MCP 文档写明：不传暴露全部工具，传空值才不暴露工具，传入未知工具名会报配置错误。2026-12-31 对公开端点实测时，无此头列出 17 个工具；加上只含两项的头后只剩指定的两项。"
  - q: "改成 useFetch 后就再也不会重复请求吗？"
    a: "不能这样概括。它解决的是同一个首屏数据在服务端取过后由水合复用。参数真正变化、主动 refresh、失效或导航到需要新数据的状态时，仍可能发起新请求。应该按请求键和响应内容核对。"
---

# Codex 接入 Nuxt MCP：首屏接口为何请求两次？查清 SSR 和水合，再用 useFetch 验证

> 本文在线版：[codexguide.io/guides/codex-nuxt-mcp-double-fetch](https://codexguide.io/guides/codex-nuxt-mcp-double-fetch)

> 核对依据是 Nuxt 的 [MCP Server](https://nuxt.com/docs/4.x/guide/ai/mcp)、[useFetch](https://nuxt.com/docs/4.x/api/composables/use-fetch) 和 [Data fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching)，以及 OpenAI Codex 的 [MCP 扩展说明](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)。2026-12-31 用 Node.js 24.21.0、Nuxt 4.7.1 做了本机假接口复测，并在未登录、无凭据的状态下探测了 Nuxt 公开 MCP 端点；没有让已登录的 Codex 会话实际连接或调用 Nuxt MCP，没有发送私有代码，也没有新增截图。下面的计数来自终端日志、浏览器网络记录与响应正文。

这里有两个都像「请求两次」的问题：Codex 查 MCP 文档时，一次问题可能引出多个工具调用；Nuxt 首屏页面请求自己的 `/api/...` 时，也可能是 SSR 与水合各跑了一遍 setup。先按 URL、进程和时间分清它们，再改代码。

## 核对 Nuxt 4.x、端点与工具范围

本文讨论 Nuxt 4.x 的通用渲染。先在项目里记录真正安装的版本，而不是把文档网址里的 `4.x` 当作安装版本：

```bash
npx nuxi --version
node --version
```

Nuxt 官方公开端点是 `https://nuxt.com/mcp`。官方把 `X-MCP-Tools` 定义为可选 HTTP 请求头，值是逗号分隔的精确工具名。只保留「列文档页」和「取文档页」两个工具，可以在 Codex 的 `config.toml` 里写成：

```toml
[mcp_servers.nuxt]
url = "https://nuxt.com/mcp"

[mcp_servers.nuxt.http_headers]
"X-MCP-Tools" = "list-documentation-pages,get-documentation-page"
```

这是给 Nuxt 的第三方服务设置工具范围，不是把 Nuxt MCP 的服务端装进本机。改完配置要新开 Codex 会话，再用 MCP 状态页或工具列表确认 Codex 实际加载的目录。

2026-12-31 的无认证原始 MCP 探测得到：`initialize` 返回服务器 `Nuxt`、版本 `0.3.11`、协议 `2025-06-18`；不带 `X-MCP-Tools` 的 `tools/list` 有 17 项，带上面两个名字时恰好保留两项，空值返回空列表，未知名字使配置被拒绝。因此，对这次探测到的服务不能用「本来只有两个工具」解释过滤结果。文档给出的语义是：不传暴露全部，空值暴露零项，未知名字报错；版本变化后仍应重新以实际目录为准。

工具范围与页面数据是两层。`X-MCP-Tools` 限制 Codex 能从 Nuxt 文档服务看见哪些工具，不会接管你的 Vue setup，也不会把页面对 `/api/tools` 的请求自动去重。

## 查两页文档并回源

可以先让 Codex 查两个具体路径，例如：

> 请使用 Nuxt MCP 的 `get-documentation-page` 分别读取 `/docs/4.x/guide/ai/mcp` 和 `/docs/4.x/api/composables/use-fetch`。先列出实际调用和返回错误；不要把摘要当成全文，再到 nuxt.com 的对应原页核对关键段落。

路径要带前导 `/`。本次探测中，带前导斜线的两个 4.x 路径都能返回正文，去掉前导斜线的一次请求报 `404 Documentation page not found`。`list-documentation-pages` 能帮模型定位页面，但最终仍要看清工具名、参数和返回值。

MCP 返回的是抓取到的说明，可能比原站发布新内容更晚。核对时回到两个原页：MCP 页确认 `X-MCP-Tools` 的三种情况；相关数据获取页确认「setup 中的 `$fetch` 可能在服务端和水合时各执行一次」以及 `useFetch` 把服务端结果放进 payload。若 MCP 与网页不一致，以原页的更新时间、正文和所对应 Nuxt 版本为准，并记录差异。

还要从 Codex 侧核对登记和加载。`codex mcp list` 只能说明配置在列；会话里的 MCP 状态和工具目录才说明当前会话使用哪一项。两者之间隔着配置作用域、会话重启、启动时间和工具筛选，不能只看配置文件就宣称调用成功。

## 服务端计数与浏览器请求对时

用一个不含真实数据的本地接口复现。页面请求同源的 `/api/tools?q=a`，服务端接口再请求本机假上游 `/probe?q=a`，假上游只返回递增序号。这样三个计数不会混：服务端日志记录 HTTP 层收到几次 `/api/tools`，浏览器网络记录客户端真的发出几次，假上游记录实际生成了几次响应。

浏览器端会走错配的一个常见写法是在页面 `setup` 中直接写：

```vue
<script setup lang="ts">
await $fetch('/api/tools', { query: { q: 'a' } })
</script>
```

在测试的 Nuxt 4.7.1 通用渲染里，冷打开页面时，服务端先请求一次。HTML 发到浏览器，水合又执行这段 setup，浏览器再请求一次。浏览器记录到 1 次客户端 `/api/tools` 请求；服务端和假上游各累计 2 次，两个响应序号也不同。这不是用了 `$fetch` 就必然双请求，而是这次裸调用发生在服务端与浏览器都会执行的初始组件数据路径上。

先对齐时间再下结论：

1. 记服务端和假上游的启动时间，只统计本次冷加载窗口。
2. 在浏览器网络面板或自动化浏览器中核对 URL、发起方和作为发起方的文档；区分导航请求、服务端内部转发与浏览器 XHR。
3. 比较返回正文，不只比较路径。假上游的递增序号能证明这是两次真实获取，不只是显示层把同一结果渲染了两次。
4. 再打开一个完全不同的页面或停止测试服务，确认没有旧请求落进窗口。

这篇测的是页面接口。若 Codex 向 Nuxt MCP 查一页文档也发出多个请求，应先检查工具调用轨迹：分页、补取另一页、失败重试或你要求它核对多个来源，都会自然地产生更多调用。

## 换 `useFetch` 冷刷新再变参复测

把初始数据请求交给 `useFetch`，把参数保留为可追踪的响应式值：

```vue
<script setup lang="ts">
const q = ref('a')
const { data, error, status } = await useFetch('/api/tools', {
  query: { q },
})
</script>

<template>
  <p v-if="error">{{ error.message }}</p>
  <p v-else-if="status === 'pending'">加载中</p>
  <p v-else>{{ data }}</p>
</template>
```

官方的数据获取说明指出，`$fetch` 只负责发请求；`useFetch` 通过 `useAsyncData` 和 `$fetch` 把服务端取得的初始数据转交浏览器，水合时复用同一次结果。`/api/tools` 仍由你自己的服务端接口处理，它在 SSR 时再调用假上游；Nuxt 负责的是让这个接口的结果跨服务端与客户端传递，不是替业务接口免掉第一次服务端请求。

用同一个冷加载窗口再测，结果为：

- 服务端收到 1 次 `/api/tools`，假上游生成 1 次响应；
- 浏览器网络没有在水合后再次请求同一个 `/api/tools?q=a`；
- 页面显示与 SSR 返回的正文一致，HTML 的 Nuxt payload 能定位到该请求键及返回数据；
- 完整重新加载页面后，仍只有一次服务端获取，没有水合重复请求。

然后只改变参数，不再重载页面：

```ts
q.value = 'b'
```

此时参数键从 `a` 变为 `b`，浏览器新增一次 `/api/tools?q=b` 请求，假上游也生成一个新的递增序号，页面显示新值。若把所有实验窗口连起来看，累计服务端与上游计数都从 1 增长到 5，说明后续请求没有被全局「只准请求一次」的开关吞掉。新的参数需要新的数据，这是预期行为，不是 `useFetch` 失效。

这篇文章的边界是本地假 GET：没有认证、Cookie、私有文档、写操作或真实 Nuxt MCP。公开 MCP 目录探测和本机 Nuxt 页面实验是分开的，不能互相充当调用成功证据。也未测服务端缓存、CDN、并发失效、浏览器插件和异常重试。需要这些结论时，应保留自己的版本、网络记录和服务端日志再验。

## 常见误区

- **把 MCP 请求和页面 API 混成同一个计数**：看目标主机、调用方和协议，MCP JSON-RPC 与浏览器 XHR 不能只按「两条日志」合并。
- **说 `X-MCP-Tools` 不传等于没有工具**：官方定义刚好相反；空值与不传是不同输入。
- **说 `useFetch` 让接口只请求一次**：它复用首屏服务端数据；新参数、主动刷新和独立页面仍可产生新的实际请求。
- **只看 DOM 文本判断请求次数**：缓存或局部重绘可能显示相同文字，应以服务端、上游和浏览器三层记录交叉核对。

## 相关阅读

- [Codex MCP 入门：分清服务器登记和工具加载，用白名单限制会话能力](https://codexguide.io/guides/codex-mcp-getting-started)
- [Codex 接入 Context7 MCP：先确认库 ID 和依赖版本，再查文档并回原站核对示例](https://codexguide.io/guides/codex-context7-mcp)
- [Codex 接入 Playwright MCP：用隔离浏览器验证本地页面的按钮和状态](https://codexguide.io/guides/codex-playwright-mcp-local-testing)

## 参考资料

- Nuxt：[MCP Server](https://nuxt.com/docs/4.x/guide/ai/mcp)
- Nuxt：[useFetch](https://nuxt.com/docs/4.x/api/composables/use-fetch)
- Nuxt：[Data fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching)
- OpenAI Codex：[Extend Codex with MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
