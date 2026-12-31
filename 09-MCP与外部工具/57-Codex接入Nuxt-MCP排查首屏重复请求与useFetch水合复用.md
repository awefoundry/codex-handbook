---
id: codex-nuxt-mcp-double-fetch
title: "Codex 接入 Nuxt MCP：首屏接口为何请求两次？查清 SSR 和水合，再用 useFetch 验证"
seo_title: "Nuxt MCP 首屏接口请求两次：SSR、水合与 useFetch"
description: "Codex 接入 Nuxt MCP 后，页面接口在首屏请求两次，通常要把 MCP 文档查询与 Nuxt 页面数据请求分开排查。本文核对 Nuxt 4.x 的 X-MCP-Tools、setup 中的裸 $fetch 和 useFetch，并用处理器、假上游、浏览器网络与响应数据做冷刷新和变参复测。"
lede: "先分清是 Codex 向 MCP 查文档，还是页面在 SSR 与水合阶段各执行了一次获取。分别记录 Nitro 处理器、外部上游和浏览器请求，再看 useFetch 是否把服务端结果交给水合复用。"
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
official_ref: https://nuxt.com/docs/4.x/guide/ai/mcp
keywords: [Nuxt MCP, $fetch 两次, useFetch, SSR hydration, X-MCP-Tools]
related: [mcp-getting-started, codex-context7-mcp, codex-playwright-mcp-local-testing]
howto: true
faq:
  - q: "Nuxt 页面在 setup 里调一次 $fetch，为什么会出现两次获取？"
    a: "在通用渲染下，setup 可能先在服务端执行一次来生成 HTML，再在水合时于浏览器执行一次。裸 $fetch 没有把服务端返回结果自动交给浏览器复用的机制。用 useFetch 或 useAsyncData 把请求和 Nuxt 的数据载荷绑定后，同一次冷加载可以复用服务端结果。"
  - q: "X-MCP-Tools 不传，是不是表示没有工具？"
    a: "不是。Nuxt 的 MCP 文档写明：不传暴露全部工具，传空值才不暴露工具，传入未知工具名会报配置错误。2026-12-31 对公开端点实测时，无此头列出 17 个工具；加上只含两项的头后只剩指定的两项。"
  - q: "改成 useFetch 后就再也不会重复请求吗？"
    a: "不能这样概括。它解决的是同一个首屏数据在服务端取过后由水合复用。参数真正变化、主动 refresh、失效或导航到需要新数据的状态时，仍可能发起新请求。应该按请求键和响应内容核对。"
---

# Codex 接入 Nuxt MCP：首屏接口为何请求两次？查清 SSR 和水合，再用 useFetch 验证

> 核对依据是 Nuxt 的 [MCP Server](https://nuxt.com/docs/4.x/guide/ai/mcp)、[useFetch](https://nuxt.com/docs/4.x/api/composables/use-fetch)、[Data fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching) 和 [$fetch](https://nuxt.com/docs/4.x/api/utils/dollarfetch)，以及 OpenAI Codex 的 [MCP 扩展说明](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)。2026-12-31 在 Node.js 24.21.0、Nuxt 4.7.1、Playwright Chromium 141.0.7390.37 中做了本机假 GET 复测，并匿名探测了 Nuxt 公开 MCP 端点；没有在已登录的 Codex 会话中实际调用 Nuxt MCP，没有发送私有代码，也没有新增截图。下面的计数来自终端日志、浏览器网络记录和响应正文。

这里有两个都像「请求两次」的问题：Codex 查 MCP 文档时，一次问题可能引出多个工具调用；Nuxt 首屏页面请求自己的 `/api/...` 时，也可能是 SSR 与水合各跑了一遍组件 setup。先按调用方、URL 和阶段分清它们，再改页面代码。

## 核对 Nuxt 4.x、端点与工具范围

`4.x` 是文档与兼容性范围，不是安装版本。`nuxi` 是独立 CLI，`nuxi --version` 报的也是 CLI 版本，不能拿来证明 Nuxt 框架版本。2026-12-31 的隔离样本中：

```text
$ npm ls nuxt @nuxt/cli --depth=0
bu3-probe@ /private/tmp/bu3-app
└── nuxt@4.7.1

$ node -p "require('./package-lock.json').packages['node_modules/nuxt'].version"
4.7.1

$ node -p "require('./package-lock.json').packages['node_modules/@nuxt/cli'].version"
4.2.0
```

Nuxt 官方公开端点是 `https://nuxt.com/mcp`，第三方服务由 Nuxt 维护。官方把 `X-MCP-Tools` 定义为逗号分隔的工具名请求头。只保留列文档页与取文档页，可以在 Codex 的 `config.toml` 里写：

```toml
[mcp_servers.nuxt]
url = "https://nuxt.com/mcp"

[mcp_servers.nuxt.http_headers]
"X-MCP-Tools" = "list-documentation-pages,get-documentation-page"
```

这是给 Nuxt 的第三方远程服务限定工具范围，不是把服务装进本机。改完配置后开新 Codex 会话，再核对本次会话实际加载的服务器和工具目录；只看到配置文件不能证明会话已经完成握手。

本次匿名探测得到 `initialize` 200，服务器为 `Nuxt` 0.3.11、协议 `2025-06-18`；工具头缺省时 `tools/list` 有 17 项，传上述两项时只返回两项，显式空字符串返回空列表，未知工具名的原始响应是 HTTP 400。由此可确认，这次看不到全部工具是请求头筛选的结果，不是服务只有两项，也不能说「不传」等于「空值」。版本变化后应重新读取实际目录。

工具范围与页面数据是两层。`X-MCP-Tools` 限制 Codex 能从文档服务看见哪些工具，不会接管 Vue 的 setup，也不会把页面对 `/api/tools` 的请求自动去重。

## 查两页文档并回源

可先让 Codex 查两个具体路径：

> 请使用 Nuxt MCP 的 `get-documentation-page` 读取 `/docs/4.x/guide/ai/mcp` 和 `/docs/4.x/api/composables/use-fetch`。列出实际工具名、参数和错误，再到 nuxt.com 对应原页核对关键段落。

路径要带前导 `/`。本次匿名调用对这两个 4.x 路径都取得了正文；不带前导斜线的请求报工具级 `404 Documentation page not found`。`list-documentation-pages` 可以帮模型找页面，但要保留模型实际调用的工具名、参数和结果，不能把搜索命中当文档正文。

MCP 返回的是已抓取内容，可能相对原站有延迟。回到 MCP 原页确认 `X-MCP-Tools` 的缺省、空值、未知值语义；再读 Nuxt 的 Data fetching 原页确认 setup 裸 `$fetch` 可能执行两次，以及 [useFetch 原页](https://nuxt.com/docs/4.x/api/composables/use-fetch)对 `$fetch`、服务端获取、payload 和参数的反应式更新说明。若两者不同，记录抓取日期与相关版本，以当前原页为核对依据。

这里的“已访问 Nuxt MCP”仅指匿名 HTTP/JSON-RPC 探测；没有在已登录 Codex 会话中通过工具调用它，也没有验证真实问答效果。

## 服务端计数与浏览器请求对时

用不含真实数据的小项目复现页面请求。关键计量点不是含糊的“access log”：浏览器发起的请求和 Nitro 内部的同源 `$fetch` 是不同路径，后者可能直接进入处理器而不经过能让 HTTP 访问日志记一笔的网络层。因此直接在 `/api/tools` 处理器入口计数，再把外部假上游和浏览器 Network 各列一列。

下面是一套最小可运行样例和环境记录。2026-12-31 的实测环境是 Node.js 24.21.0，锁文件中的 Nuxt 为 4.7.1，`@nuxt/cli` 为 4.2.0；问题不需要登录或真实 MCP 服务。

```text
nuxt-probe/
├── package.json
├── nuxt.config.ts
├── app.vue
├── upstream.mjs
├── server/api/tools.get.ts
└── pages/
    ├── bare.vue
    └── usefetch.vue
```

先固定包版本和页面外壳。`package.json` 使用精确的 Nuxt 版本，安装后还要以锁文件核对；`nuxt.config.ts` 只关闭开发工具，避免开发层影响计数：

```json
{
  "name": "nuxt-probe",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "nuxt build",
    "start": "node .output/server/index.mjs"
  },
  "dependencies": {
    "nuxt": "4.7.1"
  }
}
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2026-12-31',
  devtools: { enabled: false },
})
```

```vue
<!-- app.vue -->
<template><NuxtPage /></template>
```

假上游只监听 `127.0.0.1`，每次收到请求递增 `seq`。它把日志写进本轮 `LOG_DIR` 指定的私有目录，不写死固定路径；不接收账号、Cookie 或代码：

```js
// upstream.mjs
import http from 'node:http'
import { appendFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.env.LOG_DIR
if (!dir) throw new Error('LOG_DIR is required')
let seq = 0
http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  const q = url.searchParams.get('q')
  seq += 1
  appendFileSync(join(dir, 'upstream.jsonl'), JSON.stringify({ at: 'upstream', q, seq }) + '\n')
  res.writeHead(200, { 'content-type': 'application/json' })
  res.end(JSON.stringify({ q, seq }))
}).listen(41888, '127.0.0.1')
```

`server/api/tools.get.ts` 一进入就记一笔处理器事件，再调用上述假上游。这里不靠 `Referer` 猜 SSR 或浏览器；两端的次数分别看：

```ts
// server/api/tools.get.ts
import { appendFileSync } from 'node:fs'
import { join } from 'node:path'

export default defineEventHandler(async (event) => {
  const dir = process.env.LOG_DIR
  if (!dir) throw createError({ statusCode: 500, statusMessage: 'LOG_DIR is required' })
  const q = String(getQuery(event).q ?? '')
  appendFileSync(join(dir, 'handler.jsonl'), JSON.stringify({ at: 'handler', q }) + '\n')
  return await $fetch('http://127.0.0.1:41888/tools', { query: { q } })
})
```

首页重复请求的常见写法，是让裸 `$fetch` 直接出现在组件 setup：

```vue
<!-- pages/bare.vue -->
<script setup lang="ts">
const data = await $fetch('/api/tools', { query: { q: 'bare' } })
</script>

<template><pre id="out">{{ data.q }}|{{ data.seq }}</pre></template>
```

第二个页面把初始请求换成 `useFetch`。`q` 是组件内的响应式状态，按钮在水合以后修改它；不要在闭包外的控制台里假装能改这个局部变量：

```vue
<!-- pages/usefetch.vue -->
<script setup lang="ts">
const q = ref('a')
const { data, error, status } = await useFetch('/api/tools', { query: { q } })
</script>

<template>
  <p v-if="error">{{ error.message }}</p>
  <p v-else-if="status === 'pending'">加载中</p>
  <p v-else id="out">{{ data?.q }}|{{ data?.seq }}|{{ status }}</p>
  <button id="next" @click="q = q === 'a' ? 'b' : 'a'">change q</button>
</template>
```

两个页面都写完后再安装依赖、做生产构建并启动。用同一个本轮新建的 `LOG_DIR` 让上游与处理器都写进这个私有目录；`NITRO_HOST` 与 `NITRO_PORT` 让生产服务只监听回环地址，只写 `PORT` 不能保证它不对外监听：

```bash
logdir="$(mktemp -d /tmp/nuxt-probe-logs.XXXXXX)"
npm install
npm run build
LOG_DIR="$logdir" node upstream.mjs > "$logdir/upstream.out" 2>&1 &
LOG_DIR="$logdir" NITRO_HOST=127.0.0.1 NITRO_PORT=4173 npm run start > "$logdir/server.out" 2>&1 &
```

要重做一轮时先停掉这两个进程，再另建一个新的日志目录；连续观察则记清起点，只比较本轮动作前后的新增行数。不要用通配符删除其他日志，也不要把私有目录路径贴进公开记录。从 `http://127.0.0.1:4173/bare` 冷开 `/bare`。浏览器 Developer Tools 的 Network 只筛 `/api/tools`，不要把页面导航、静态资源或上游请求混在一起。

本次生产构建中，冷开 `/bare` 时浏览器 Network 只有 1 次 `/api/tools`，但**处理器进入 2 次、假上游收到 2 次**：一次是 SSR，一次是浏览器水合重新执行 setup。页面显示的 `seq` 从 1 增到 2，说明不是同一结果被渲染两次。按新增行数读两份日志（下面省略了私有目录前缀）：

```bash
wc -l "$logdir/handler.jsonl" "$logdir/upstream.jsonl"
# 2 handler.jsonl
# 2 upstream.jsonl
```

时间对得上仍要排除旧记录：每次核对日志起点与导航窗口，并确认没有另一个标签页在请求同一服务。如果 Codex 向 Nuxt MCP 查文档也产生多个 RPC，应回到工具调用轨迹看分页、补充读取或重试，不能靠页面 `/api/tools` 的日志判断 MCP。

## 换 `useFetch` 冷刷新再变参复测

Nuxt 的 Data fetching 说明，`$fetch` 只负责发请求；`useFetch` 通过 `useAsyncData` 把服务端取得的初始数据放进 Nuxt payload，浏览器水合时复用同一结果。这个复用不等于阻止以后所有请求：`q` 的请求键一变，仍应取新数据。

继续沿用前面已累计 2 次处理器、2 次上游的同一份日志，不清空，直接从地址栏进入 `/usefetch`。下表“本次动作”只算该动作新增，浏览器列只数 `/api/tools`：

| 动作 | 处理器进入 | 假上游 | 浏览器 `/api/tools` |
| --- | ---: | ---: | ---: |
| 冷开裸 `$fetch` 页 | 2 | 2 | 1 |
| 冷开 `useFetch` 页，`q=a` | 1 | 1 | 0 |
| 在水合后点击按钮，把 `q` 改成 `b` | 1 | 1 | 1 |
| 整页重新加载回 `q=a` | 1 | 1 | 0 |

冷开 `/usefetch` 时，服务端生成的 HTML 中 Nuxt payload 含对应 `seq` 和 `q=a`，浏览器水合没有再次调用 `/api/tools`。点击后页面正文显示新的 `q=b` 与递增序号，说明参数变化确实产生了新获取；整页再加载时，服务端又取一次而水合仍复用。累计到重新加载，处理器与假上游各记录 5 次，浏览器 `/api/tools` 共 2 次（冷开 `/bare` 1 次、水合后点按钮 1 次）；并没有一个全局“只准请求一次”的缓存。`useFetch` 消除的是同一初始键在 SSR 后水合再次执行的重复调用。

本文边界是本地假 GET、生产构建和无登录的无头浏览器；没有在 Codex 会话中调用 Nuxt MCP，也没有测 CDN、认证、异常重试和并发失效。若日志与页面正文不一致，先确认浏览器是否访问了同一个端口、构建是否已更新、日志记录起点是否一致，再判断水合行为。

## 取证缺口与维护者截图清单

目前保留的是可复跑的假服务、结构化计数和浏览器自动化输出，未把审阅者或其他人的截图充作自测。维护者补图时应在隔离样例拍：① Nuxt 与 `@nuxt/cli` 各自版本；② `X-MCP-Tools` 缺省／指定两项／空值／未知值的工具目录或错误；③ 裸 `$fetch` 的处理器、上游、浏览器 2／2／1 计数，并同屏展示页面正文 `bare|2` 和 Nuxt 水合时的控制台提示；④ `useFetch` 冷开 1／1／0、点按钮前正文 `a|…` 与点按钮后变成 `b|…` 的 1／1／1、整页重新加载回到 `a` 的 1／1／0，以及冷开时的 Nuxt payload；⑤ 浏览器 Network 面板明确只筛 `/api/tools`。文件放 `图片素材/09-MCP与外部工具/57-Codex接入Nuxt-MCP排查首屏重复请求与useFetch水合复用/`，隐去账号、Cookie 和真实代码；无法在隔离环境拍齐就保持这些文字证据缺口。

## 常见误区

- **把 MCP 请求和页面 API 混成同一个计数**：看目标主机、调用方和协议，MCP JSON-RPC 与浏览器 XHR 不能只按“两条日志”合并。
- **把 `nuxi --version` 当 Nuxt 版本**：它属于 `@nuxt/cli`；用锁文件的真实包版本和构建环境交叉核对。
- **把同源内部调用当外部 HTTP**：直接数 Nitro 处理器入口，再分别数假上游和浏览器；访问日志不保证包含 SSR 的内部调用。
- **说 `X-MCP-Tools` 不传等于空**：官方定义与本次探测都区分这两个输入。
- **说 `useFetch` 让接口只请求一次**：它复用首屏同一请求键的服务端数据；新参数和主动刷新仍可取新值。

## 相关阅读

- [Codex MCP 入门：分清服务器登记和工具加载，用白名单限制会话能力](https://codexguide.io/guides/codex-mcp-getting-started)
- [Codex 接入 Context7 MCP：先确认库 ID 和依赖版本，再查文档并回原站核对示例](https://codexguide.io/guides/codex-context7-mcp)
- [Codex 接入 Playwright MCP：用隔离浏览器验证本地页面的按钮和状态](https://codexguide.io/guides/codex-playwright-mcp-local-testing)

## 参考资料

- Nuxt：[MCP Server](https://nuxt.com/docs/4.x/guide/ai/mcp)
- Nuxt：[useFetch](https://nuxt.com/docs/4.x/api/composables/use-fetch)
- Nuxt：[Data fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching)
- Nuxt：[$fetch](https://nuxt.com/docs/4.x/api/utils/dollarfetch)
- OpenAI Codex：[Extend Codex with MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
