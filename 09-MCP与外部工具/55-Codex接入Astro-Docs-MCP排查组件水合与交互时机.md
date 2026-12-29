---
id: codex-astro-docs-mcp
title: "Codex 接入 Astro Docs MCP：组件能显示却点不动，如何选 client:load、client:idle 和 client:visible"
seo_title: "Codex 接入 Astro Docs MCP：组件水合与 client:load、client:idle、client:visible"
description: "Astro 页面里的按钮能显示却点不动，常常是框架组件没有客户端水合。本文说明怎样在 Codex 里接入 Astro Docs MCP 的 search_astro_docs 查公开官方文档，按锁文件里的 Astro 版本区分三种水合时机：client:load、client:idle 的 timeout（4.15.0 起）和 client:visible 的 rootMargin（4.1.0 起），再用隔离样本验证滚动与点击，并说明 GET 405 为什么不是握手成功。"
lede: "按钮能显示却点不动时，先分清是没写 client:* 指令，还是水合时机没到、选项和版本不匹配。用 Astro Docs MCP 查公开文档，按锁文件版本选指令，再到浏览器里点一下验证。"
url: /guides/codex-astro-docs-mcp
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 教程
source_tag: 第三方工具
entry_tags: [CLI, MCP]
difficulty: 进阶
order: 55
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-29
date_modified: 2026-12-29
verified_on: 2026-12-29
tested_cli_version: 0.179.0
official_ref: https://docs.astro.build/en/guides/build-with-ai/
keywords: [Codex Astro Docs MCP, search_astro_docs, Astro 组件水合, client:load, client:idle, client:visible]
related: [mcp-getting-started, mcp-troubleshooting, codex-chrome-devtools-mcp]
howto: true
faq:
  - q: "页面上的按钮显示正常，点击却毫无反应，最可能是什么原因？"
    a: "如果它是 UI 框架组件（React、Vue、Svelte 等），先看模板里有没有 client:* 指令。Astro 默认只把框架组件渲染成 HTML，不带客户端 JavaScript；没有指令，按钮看起来能点，其实没有水合。除此之外也可能是指令用错了地方、水合还没到或页面报错，要接着查。"
  - q: "client:idle 的 timeout 和 client:visible 的 rootMargin，哪个版本才能用？"
    a: "Astro 官方文档标注：client:idle 的 timeout 选项从 astro@4.15.0 起，client:visible 的 rootMargin 从 astro@4.1.0 起。先查锁文件里实际装的版本，低于该版本就别照抄。"
  - q: "client:* 指令可以写在动态标签或 components prop 传进来的组件上吗？"
    a: "官方文档写明不行：client 指令只能用在直接 import 进 .astro 文件的 UI 框架组件上，不支持动态标签和通过 components prop 传进来的自定义组件。"
  - q: "直接用 GET 请求 Astro Docs MCP 的地址返回 405，是不是服务器没握手成功？"
    a: "不是。405 Method Not Allowed 只说明那个地址不接受 GET。本文隔离探测时同一地址的 GET 返回 405、Allow: POST；真正的握手是用 POST 发 initialize，收到 HTTP 200 的 text/event-stream 和 JSON-RPC result。别把 405 当失败，也别把登记成功当调用成功。"
  - q: "Astro Docs MCP 会读我的项目源码吗？"
    a: "不会。它由 Astro 提供、用 kapa.ai 维护 Astro 官方文档的索引，工具 search_astro_docs 检索的是公开官方文档。不要把私有代码、密钥或内部地址作为查询内容发过去。"
---

# Codex 接入 Astro Docs MCP：组件能显示却点不动，如何选 client:load、client:idle 和 client:visible

> 核对依据：2026-12-29 阅读 Astro 官方文档 [Building Astro sites with AI tools](https://docs.astro.build/en/guides/build-with-ai/) 和 [Template directives reference](https://docs.astro.build/en/reference/directives-reference/)，以及 OpenAI 文档 [Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp)。同日在隔离的 `CODEX_HOME` 和临时 Astro 项目里做了 MCP 协议探测与浏览器验证：本机 `codex-cli 0.179.0` 只做了 `codex mcp add`／`mcp get` 登记（frontmatter 的 `tested_cli_version: 0.179.0` 只对应这项登记验证）；没有在已登录的 Codex 交互会话里让模型调用这个工具。临时样本用的是 Astro 7.5.3、`@astrojs/react` 7.1.11、React 19.3.1，选项的最低版本来自官方文档，不是这个样本的版本。文中样本没有截图。

一个 Astro 页面里的按钮在浏览器里看得见、点上去却不动；或者轮播要滚到附近才开始工作。这类现象先要分清两件事：**组件有没有接上客户端 JavaScript**，以及**接上了以后什么时候水合**。前者看有没有 `client:*` 指令，后者看指令和你的 Astro 版本。

## 按钮与轮播

Astro 默认把 UI 框架组件渲染成 HTML 和 CSS，不带客户端 JavaScript。官方文档的原话是：没有 `client:*` 指令时，组件只把 HTML 渲染到页面上，不带 JavaScript。所以「我是用 React 写的按钮，为什么点不动」的第一顺位答案，是它根本没有水合。

如果已经是水合组件，再按位置和优先级选指令：

| 页面上的东西 | 想达到的效果 | 常用指令 |
| --- | --- | --- |
| 首屏的按钮、开关，一进来就要能点 | 页面加载后马上水合 | `client:load` |
| 首屏但不用立刻可交互的组件 | 等页面加载完、浏览器空闲时再水合 | `client:idle` |
| 页尾的轮播、图表这类远离首屏的重组件 | 进入观察范围时加载（`rootMargin` 可提前） | `client:visible` |

还有一个容易被忽略的限制：**`client:*` 指令只能用在直接 import 进 `.astro` 文件的 UI 框架组件上。** 官方写明，动态标签和通过 `components` prop 传进来的自定义组件不支持 client 指令。用 `const Tag = ...; <Tag client:load />` 这种写法，或从 MDX 的 `components` prop 里拿组件来加水合指令，都不是官方支持的用法。

如果指令没有问题，点不动还可能是：组件对应的框架集成没装好、水合还没轮到、还没进入观察范围、页面有 JavaScript 报错。往下按「浏览器验证加载和点击」一节实际点一下。

## 接入与查工具

Astro Docs MCP 是 Astro 官方文档提供的远程 MCP 服务器，不是 OpenAI 官方服务。官方列出的信息：

- 名称：Astro Docs
- 地址：`https://mcp.docs.astro.build/mcp`
- 传输：Streamable HTTP
- 它不是本地进程，用 kapa.ai 的索引维护最新的 Astro 文档；服务器免费、开源、远程运行，本地不需要安装什么。

Astro 文档的 **Codex CLI** 标签页给的是另一种接法：`npx -y mcp-remote https://mcp.docs.astro.build/mcp`（写在 `[mcp_servers.astro-docs]` 里，`command = "npx"`、`args = ["-y", "mcp-remote", "https://mcp.docs.astro.build/mcp"]`）。`mcp-remote` 是第三方桥接包，把远程 Streamable HTTP 服务转成 stdio 给客户端用；那是文档给的兼容路径，不是唯一路径。Codex 把 Streamable HTTP 列为支持的 MCP 服务器类型，可以直接按 URL 登记。本文用的是 Codex 原生登记，没有安装或运行 `mcp-remote`；两条路指向同一个地址，按你的客户端版本选一条，别重复登记。

在 Codex CLI 里用一条命令登记：

```bash
codex mcp add astro-docs --url https://mcp.docs.astro.build/mcp
```

登记后回读配置，确认名字、地址和传输方式：

```bash
codex mcp get astro-docs --json
```

本文 2026-12-29 用本机 `codex-cli 0.179.0` 在隔离的 `CODEX_HOME` 里跑过上面两条：登记的 `transport.type` 是 `streamable_http`，`url` 是 `https://mcp.docs.astro.build/mcp`，没有自定义 header。这条只证明**登记**对了，不证明会话里已经能用。通用核对方法见 [Codex MCP 入门：分清服务器登记和工具加载](./01-Codex-MCP入门-config与mcp-login.md)。

进入会话之后，用 `/mcp` 看连接状态和加载到的工具。这个服务器 2026-12-29 实际只列出**一个工具**：

| 工具 | 输入 | 做什么 |
| --- | --- | --- |
| `search_astro_docs` | 只有一个必填字符串 `query`（schema 里 `additionalProperties: false`） | 检索 Astro 官方框架文档 |

这个工具自己的说明是 “Search the official Astro framework docs”。查询时只放公共问题，比如指令名、选项名、报错原文；不要贴私有代码、密钥或内部地址。

## 查原文和锁文件

MCP 的答案不是终点。搜到之后要两件事：**回原文**，**查你项目里实际装的版本**。

回原文：探测时 `search_astro_docs` 返回的每条结果都带 `source_url` 和 `title`，指向 `docs.astro.build`。点开原文链接，看「Added in」这类最低版本标注，以官网当前页为准。

查版本：先看锁文件，再看安装结果。常见命令：

```bash
node -p "require('astro/package.json').version"
```

或者看你项目的锁文件：`package-lock.json`、`pnpm-lock.yaml`、`yarn.lock`、`bun.lock` 里锁到的 `astro`。如果是 monorepo，别停在仓库根目录：进到实际使用 Astro 的那个应用包目录（例如 `apps/web`）再跑上面的命令，或查锁文件里该包解析到的版本。本文的临时样本是 Astro 7.5.3。

为什么一定要查锁文件：官方文档给选项标了最低版本，但很多项目锁在旧版本上，照抄最新写法不报错也不生效，或者干脆编译不过。

## 三种水合时机

官方文档对三个指令的定位如下。注意「什么时候水合」和「能不能水合」是两回事：后两个只是推迟水合，不是不水合。

### `client:load`

- 优先级：高。
- 适合：一进来就要能交互的首屏元素。
- 行为：页面加载时立即加载并水合该组件的 JavaScript。

```astro
<BuyButton client:load />
```

### `client:idle`

- 优先级：中。
- 适合：不需要立刻可交互、优先级低一些的组件。
- 行为：页面的初始加载完成、`requestIdleCallback` 触发后水合；浏览器不支持 `requestIdleCallback` 时改用 `load` 事件。
- 选项：`timeout`（毫秒），**Astro 4.15.0 起**。含义是最长等待时间：即使页面还没有完成初始加载，到了这个时间也会水合。

```astro
<ShowHideButton client:idle={{timeout: 500}} />
```

### `client:visible`

- 优先级：低。
- 适合：位置很靠下的组件，或者加载成本高、用户可能根本看不到的组件。
- 行为：组件进入观察范围时水合，内部用 `IntersectionObserver` 跟踪可见性。进入观察范围不一定靠滚动：组件本来就在首屏可见范围内，或者设了正的 `rootMargin`，都可能提前触发。
- 选项：`rootMargin`（像素），**Astro 4.1.0 起**。传了以后，是在组件周围这一圈边距进入视口时就水合，而不是等组件本身出现。

```astro
<HeavyImageCarousel client:visible={{rootMargin: "200px"}} />
```

官方说 `rootMargin` 可以减少布局偏移、让慢网络下更早水合、让组件更早可交互。它也是排查「滚到一半才开始好使」时要看的参数：带了 `rootMargin`，组件还没完全进视口就已经开始水合。反过来，如果组件在首屏内、又带正的 `rootMargin`，页面一加载就可能触发水合，不需要滚动。

| 写法 | 官方文档标注的引入版本 | 低于这个版本时 |
| --- | --- | --- |
| `client:idle={{timeout: 500}}` | `astro@4.15.0` | 不要照抄 `timeout` |
| `client:visible={{rootMargin: "200px"}}` | `astro@4.1.0` | 不要照抄 `rootMargin` |

三个基础指令（`client:load`、`client:idle`、`client:visible`）在这两页文档里没有标最低版本，本文不替它编一个。

如果你项目里的版本够新，选了正确的指令，还要确认一件事：**指令写在直接 import 的组件上**，而不是动态标签或 `components` prop 传进来的组件上（见「按钮与轮播」）。

## 浏览器验证加载和点击

文档告诉你该用哪个指令，真正能不能点，要到浏览器里验证。2026-12-29 我做了一个隔离样本：

- 临时目录，Astro 7.5.3、`@astrojs/react` 7.1.11、React 19.3.1。
- 一个直接 import 的 React 计数器组件，加一个同样的静态组件做对照。
- 同一页放了四份：无指令静态组件、`client:load`、`client:idle={{timeout:500}}`、屏外（远下方）的 `client:visible={{rootMargin:"200px"}}`。
- `astro build` 成功；用 headless Chrome（800×720）本地预览，读取组件上的 `data-hydrated`、`data-count` 和 `pageerror`。**`data-hydrated` 是样例自设的属性，不是 Astro 或浏览器自带的**：计数器组件用 React 的 `useState(false)` 和 `useEffect(() => setHydrated(true), [])`，挂载后把 `data-hydrated` 从 `false` 改成 `true`，点击时更新 `data-count`；无指令的静态组件不会执行这段 JS，所以一直是 `false`。

结果（同一轮实跑，不是截图）：

| 时刻 | 观察 |
| --- | --- |
| 初始，滚动位置 0（页面到 `networkidle` 后再等 800 毫秒才采样） | 无指令静态：`data-hydrated=false`；`client:load`：`true`；`client:idle`：这次采样时已是 `true`；屏外 `client:visible`：`false` |
| 点击无指令静态和 `client:load` | 静态按钮 `data-count` 仍是 0（没有水合，点了没反应）；`client:load` 变成 1 |
| 滚到 `client:idle`（滚动位置 965）并点击 | 它此前已水合，点击后 `data-count` 从 0 变成 1；此时 `client:visible` 仍是 `data-hydrated=false` |
| 滚到 `client:visible`（滚动位置 2590）并点击 | `data-hydrated=true`；点击后 `data-count` 变成 1；页面没有 `pageerror` |

几点如实说明：

- 这个样本页面很小；`networkidle` 后再等 800 毫秒，只是这一轮的采样时点。到那时 `client:idle` 已经水合，只能说明「这个时点已水合」；本次**没有**观察到「它比 load 晚」的瞬间，也不能据此推断确切的触发时刻。
- 屏外组件在滚动位置 0 和 965 的采样里都是 `false`，滚到 2590 时才观测到 `true` 并点击成功；但这些只是三个位置上的离散采样，不能据此推断触发的精确边界，也不能说「视口外一定没有 JS 运行」。带正 `rootMargin` 时，组件周围 200 像素的边距进入观察范围就会提前触发；如果组件本来就在首屏，可能不滚动也会水合。本样本没有单独做 `rootMargin` 提前边界或首屏可见 `client:visible` 的对比实验。
- 样本用的是 Astro 7.5.3。`timeout` 的 4.15.0、`rootMargin` 的 4.1.0 是**官方文档的版本标注**，不是在 4.1 和 4.15 的旧版本上跑出来的。

你在自己的项目里可以这样验：

1. 打开页面，先点首屏原本不动的按钮，看状态有没有变化，控制台有没有报错。
2. 对首屏看不见的组件，滚动到它进入观察范围，看它是否加载、点击是否生效；本来就可见或设了正 `rootMargin` 的组件，可能不滚动就已水合。
3. 对照无指令的组件：如果它和加了 `client:load` 的组件都不响应，就先回去查指令有没有写对、组件是不是直接 import。
4. 用 Chrome DevTools 看请求和控制台，需要时接 [Codex 接入 Chrome DevTools MCP](./06-Codex接入Chrome-DevTools-MCP-控制台网络与性能排查.md)。`client:visible` 的组件在进入观察范围前不一定已经加载组件 JS，但这取决于它的位置和 `rootMargin`；别只凭「看不到请求」就断定它没水合。

## 405 与撤除

排查 MCP 本身时，别拿一个错误的方法当结论。2026-12-29 我用一个隔离的 Node 脚本直接发 JSON-RPC 探测（不是 Codex 会话）：

| 请求 | 结果 |
| --- | --- |
| 对地址发 GET | `405 Method Not Allowed`，`Allow: POST` |
| POST `initialize` | HTTP 200，`content-type: text/event-stream`，JSON-RPC `result` 里 `protocolVersion` 为 `2025-06-18`，`serverInfo.name` 为 `Astro Docs server`；响应没有返回 `Mcp-Session-Id`（无状态服务器） |
| POST `notifications/initialized` | HTTP 202 |
| POST `tools/list` | HTTP 200，一个工具 `search_astro_docs` |
| POST `tools/call` 查 `client:visible`、`rootMargin` | HTTP 200，返回的官方文档条目里包含 4.15.0 和 4.1.0 的版本标注 |

所以：

- **GET 405 不是握手失败。** 它只说明服务器不接受用 GET 访问这个地址。说「连上了」要靠 POST `initialize` 返回的结果。
- **HTTP 200 也不自动等于工具可用。** 要看到 `tools/list` 里确实有你要的工具，并且 `tools/call` 能返回内容。
- **配置登记、协议探测、会话调用是三件事。** 本次验证的是登记和协议；没有在已登录的 Codex 交互会话里让模型实际调用 `search_astro_docs`。这一步请在你自己的会话里用 `/mcp` 和一次真实提问确认。

不用了怎么撤掉：

```bash
codex mcp remove astro-docs
```

它会把登记从 Codex 配置里删掉。删完用 `codex mcp list` 或 `codex mcp get astro-docs` 确认；`mcp get` 报 `No MCP server named 'astro-docs' found`，本文在本机运行的默认配置里就看到了这句。MCP 服务器是只在这里登记，不需要本地进程，也不必去改系统。

## 常见问题

**只写 `client:visible`，还没滚动时按钮是不是就永远点不了？**
不一定。`client:visible` 在组件进入观察范围时触发水合：组件本来就在首屏可见范围内，或者设了正的 `rootMargin`（例如 200px），可能不用滚动就已水合。首屏马上要点的按钮还是推荐 `client:load`。

**Astro 版本低于 4.15.0，`client:idle={{timeout: 500}}` 会怎样？**
官方把 `timeout` 标为 `astro@4.15.0` 起。低于这个版本别照抄，先查你的锁文件版本，再决定升级或者用不带选项的写法。

**`rootMargin: "200px"` 是等组件进入视口后 200 像素才水合，还是提前？**
是提前：组件周围 200 像素的边距进入视口时就开始水合，不用等组件本身进视口。

**Astro Docs MCP 能帮我改代码吗？**
它只提供 `search_astro_docs` 一个检索工具，查的是公开官方文档；不读取你的仓库，也不改文件。改代码还是由 Codex 在本地完成。

## 相关阅读

- [Codex MCP 入门：分清服务器登记和工具加载，用白名单限制会话能力](./01-Codex-MCP入门-config与mcp-login.md)
- [Codex MCP 排障：连不上、没有工具与 OAuth 登录失败](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)
- [Codex 接入 Chrome DevTools MCP：读控制台、网络请求和性能轨迹](./06-Codex接入Chrome-DevTools-MCP-控制台网络与性能排查.md)

## 参考资料

- Astro Docs：[Building Astro sites with AI tools](https://docs.astro.build/en/guides/build-with-ai/)
- Astro Docs：[Template directives reference](https://docs.astro.build/en/reference/directives-reference/)
- OpenAI Learn：[Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp)
- Astro Docs MCP 地址：`https://mcp.docs.astro.build/mcp`
