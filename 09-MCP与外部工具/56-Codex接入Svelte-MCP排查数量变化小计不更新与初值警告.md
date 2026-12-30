---
id: codex-svelte-mcp-reactive-state
title: "Codex 接入 Svelte MCP：数量变了小计却没变，如何排查 state_referenced_locally 警告"
seo_title: "Codex Svelte MCP 与 state_referenced_locally：用 $derived 修好小计"
description: "Svelte 5 里把 state 的当前值赋给普通变量，页面可能只在首次渲染时算了小计。本文按 Svelte 官方文档与 Codex 插件页，说明怎样安装 Svelte 维护的第三方插件，区分 MCP 文档查询、svelte-autofixer 静态建议和浏览器运行结果，并用最小数量样例验证 $derived 与一次性快照的取舍。"
lede: "数量能加，小计却停在旧值，通常不是 MCP 没连上，而是这行代码只在一开始读了 state。先用编译器警告找到位置，再用 $derived 让计算结果跟着数量变；确实只需要初值时，才保留快照并说明原因。"
url: /guides/codex-svelte-mcp-reactive-state
status: published
section: guides
category: I-mcp-external-tools
topic: MCP 与外部工具
content_type: 教程
source_tag: 第三方工具
entry_tags: [CLI, MCP]
difficulty: 进阶
order: 56
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-30
date_modified: 2026-12-30
verified_on: 2026-12-30
official_ref: https://svelte.dev/docs/ai/codex-plugin
keywords: [Codex Svelte MCP, Svelte 5, svelte-autofixer, $derived, state_referenced_locally]
related: [mcp-getting-started, mcp-troubleshooting, codex-playwright-mcp-local-testing]
howto: true
faq:
  - q: "svelte-autofixer 已经说代码没问题，为什么页面上的小计还是不动？"
    a: "Svelte 官方工具页说 svelte-autofixer 使用静态分析给代码提供建议，不是浏览器运行结果。它可以提示 state_referenced_locally 和 $derived 的问题，但不能证明点击处理函数、浏览器和依赖都正常。还要编译、运行并在页面上点一下验证。"
  - q: "在终端运行 codex plugin marketplace add sveltejs/ai-tools 就算装好了吗？"
    a: "不算。这条终端命令只是登记 Svelte 市场。Svelte 的 Codex 插件页还要求进入交互式 Codex CLI，输入 /plugins，选择 Svelte 市场里的 svelte 插件并安装。登记市场和插件可用、MCP 工具已加载、模型已经调用工具，是三件事，要逐层核对。"
  - q: "本地 stdio MCP 是不是不联网也能查文档？"
    a: "不能这样推断。stdio 说的是本地进程和客户端之间的传输方式，不代表工具内部不访问网络。Svelte 工具页把 get-documentation 说成直接从 svelte.dev/docs 取最新文档，所以不要把它写成离线文档；是否能离线工作要看具体工具和版本。"
  - q: "能加一个 svelte-ignore 压下 state_referenced_locally 吗？"
    a: "只有在你确实只想要最初值时，才用 // svelte-ignore state_referenced_locally（放在告警那一行上方）并写清原因。它只让编译器不再提示，不会让小计跟着数量更新。要跟着数量更新，就改成 $derived。"
---

# Codex 接入 Svelte MCP：数量变了小计却没变，如何排查 state_referenced_locally 警告

> 核对依据：2026-12-30 阅读 Svelte 文档的 [Codex CLI 插件](https://svelte.dev/docs/ai/codex-plugin)、[MCP 工具](https://svelte.dev/docs/ai/tools) 和 [Compiler warnings：state_referenced_locally](https://svelte.dev/docs/svelte/compiler-warnings#state_referenced_locally)，并查看 Svelte 仓库的 [issue #17669](https://github.com/sveltejs/svelte/issues/17669)。本页的 Svelte MCP 与 Codex 插件由 Svelte 维护，属于第三方生态，不是 OpenAI 官方插件目录条目的声明。
>
> 同日在一个隔离的临时项目中，用 Svelte 5.63.1 编译了教学样例，并在 headless Chrome 里点击两次：只读初值的版本数量变成 3、小计仍是 10；改成 `$derived` 后数量 3、小计 30。没有在真实 `CODEX_HOME` 安装 Svelte 插件，没有在已登录 Codex 会话中调用 Svelte MCP 或 `svelte-autofixer`，也没有生成 playground 分享链接。

数量按钮点得动、小计算得出来，却只在第一次正确。这种症状先看组件源文件里有没有 `state_referenced_locally` 警告。它说的是：某个 `$state` 值后来会更新，但这一行只在初始化那一刻读了它。MCP 可以帮你查到规则、检查生成的代码，真正修好和验证仍要回到编译器和页面。

## 最小例子定位警告

下面的 Svelte 5 样例把数量和单价相乘得到小计：

```svelte
<script>
  let quantity = $state(1);
  const price = 10;
  let subtotal = quantity * price;
</script>

<button onclick={() => (quantity += 1)}>加一件</button>
<p>数量：{quantity}</p>
<p>小计：{subtotal}</p>
```

Svelte 5.63.1 编译它时给出 `state_referenced_locally`，消息为：

```text
This reference only captures the initial value of `quantity`. Did you mean to reference it inside a `$derived(...)` instead?
```

位置指向 `quantity * price` 这一行。`quantity` 是 `$state`，会在点击后改变；`price` 是普通值；`subtotal` 用普通 `let` 声明，所以初次赋值之后再没有代码更新它。点击后 `quantity` 显示 3，`subtotal` 仍是 10 就说得通了。这不是状态变量丢了，而是计算没有保持依赖关系。

修法是让计算成为派生值：

```svelte
<script>
  let quantity = $state(1);
  const price = 10;
  let subtotal = $derived(quantity * price);
</script>
```

`$derived` 表示结果由 `quantity * price` 算出来，数量改变时会重算。实际代码里计算如果有多步，可以用 `$derived.by(() => { ... })`；“更新是否发生”的规则不变，仍不要在计算里塞改数据或发请求的副作用。

## 核对第三方安装和执行权限

Svelte 官方文档把承载 MCP server 代码的仓库 `sveltejs/ai-tools` 也作为 Codex CLI 的插件市场。文档给出的安装路径分两步。先在终端登记市场：

```bash
codex plugin marketplace add sveltejs/ai-tools
```

再启动交互式 Codex CLI，在会话里输入：

```text
/plugins
```

在交互界面里选择 Svelte 市场，再选中 `svelte` 插件并安装。这条路径给的是本地 stdio MCP server、面向 Svelte 5 的技能和一个用于编辑 Svelte 文件的专用 agent。它带来多种执行入口，不只是一个文档搜索按钮。

核对时分开看四件事：

1. **来源**：这是 Svelte 自己维护的第三方仓库和插件。官方插件页能说明作者和安装方法，不等于 OpenAI 已收录、审核或保证安全。
2. **安装状态**：市场已登记不代表插件已安装；插件已安装不代表当前会话已经加载。安装后新开 CLI 会话，用 `/plugins` 或 `/mcp` 的可见状态确认。
3. **进程和权限**：本地 stdio server 和其他 MCP 一样会在本机启动进程，使用当前用户的文件权限。不要把私有代码、密钥或内部地址发给未知服务器；也不要相信 `playground-link` 的临时链接会自动脱敏，它会把代码编码进 URL，分享到外部就视为公开。
4. **网络和版本**：stdio 只是传输方式，不是离线承诺。`get-documentation` 会从 `svelte.dev/docs` 取最新文档，查到的内容随官方页面变化。装到的插件版本也应记录；本文的编译器与浏览器结果是 Svelte 5.63.1，不是 Codex 插件版本。

`plugins` 和 `mcp` 都只是加载层面的观察。看到 MCP 连接或工具列表，只能证明客户端发现了工具，不能证明模型刚才调用了它。

## 查文档与静态建议

Svelte 官方工具页列出了四个工具，用途不同：

| 工具 | 做什么 | 不能代替什么 |
| --- | --- | --- |
| `list-sections` | 列出文档章节 | 不能证明本地代码正确 |
| `get-documentation` | 从 `svelte.dev/docs` 取指定章节的当前正文 | 不能证明你装的是同一版本 |
| `svelte-autofixer` | 对生成代码做静态分析，给出修改建议 | 不能代替浏览器运行和点击 |
| `playground-link` | 用代码生成临时链接，代码放在 URL 里 | 不能用于分享私有或敏感代码 |

排查 `state_referenced_locally` 时，可以让 Codex 先查编译警告章节，确认它说的是「只取初值」，再看自己的代码有没有把派生计算写成一次性赋值。接着让 `svelte-autofixer` 看最小组件，最后仍然跑 `svelte` 编译，检查警告是否消失。

这里容易把「静态工具没有报错」当成「运行已经正确」。`svelte-autofixer` 的官方描述就是给出 suggestions，它不点击按钮，也不验证页面请求或浏览器兼容性。修完警告后，至少要做一次编译检查和一次交互检查。

Svelte 仓库的 issue #17669 是一个具体的设计讨论：有人用服务器传来的初值挂载 Svelte 组件，这些值之后不会变，作者讨论怎样给个别场景关闭 `state_referenced_locally`。它是公开讨论，不是所有组件都该压掉警告的理由。只有你确认那份值本来就不该随状态更新时，才用带原因的忽略注释：

```svelte
<script>
  let quantity = $state(1);
  // svelte-ignore state_referenced_locally
  const initialQuantity = quantity;
</script>
```

`// svelte-ignore state_referenced_locally` 只让编译器不再对这一行报告警告，不会改变运行语义，也不会修复行为：`initialQuantity` 仍然只是初始快照，不会随 `quantity` 更新。选择它时要说清为什么这是一次性快照，例如「服务端给定的初值，挂载后不会再变」；需要响应变化的结果仍用 `$derived`。这份写法在 Svelte 5.63.1 上编译不再报该警告，但 `initialQuantity` 也不会变。不要把这种写法复制到小计上。

## 何时用 $derived、何时保留快照

先问一句：**依赖变了，结果应不应该跟着变？**

| 需求 | 写法 | 理由 |
| --- | --- | --- |
| 数量变了，小计马上重算 | `let subtotal = $derived(quantity * price)` | 保留对 `quantity` 的响应关系 |
| 只用初次值做显示基准、之后故意不变 | 普通值或 `const`，确有必要时加局部 `svelte-ignore` | 明确这是一份快照，不是漏接响应 |
| 把当前 state 交给只读的非响应接口 | 先查这个接口需要什么；不够清楚就显式拷贝或快照 | 函数何时调用、它是否还应观察变化，要由调用方决定 |

`$derived` 适合展示派生结果，不应在里面写 `fetch`、改别的状态或打日志。需要这些副作用就放到事件处理器或 `$effect`，并明确谁会触发它。对本文的数量样例，`$derived(quantity * price)` 是最小、可验证的修法；如果业务只要收到时的初始数量，则保留快照并写清语义，不该“顺便”让它跟着变。

## 浏览器连点与撤除

在隔离样例中，两个版本的 HTML 与点击动作相同，只差 `subtotal` 的声明：

| 组件 | 编译警告 | 初始（数量／小计） | 点两次后（数量／小计） |
| --- | --- | --- | --- |
| 普通赋值 `let subtotal = quantity * price` | `state_referenced_locally` | 1／10 | 3／10 |
| `let subtotal = $derived(quantity * price)` | 无 | 1／10 | 3／30 |

测试环境是 macOS、Node.js，Svelte 5.63.1，headless Chrome。两次点击都由脚本发到真实按钮上，而不是只调用乘法函数。结果说明 `$derived` 修复了教学样例的更新，不说明所有界面问题都来自这一条，也没有验证 Codex 插件或 `svelte-autofixer`。

你要复测自己的页面时，记录四件事：打开的是哪个路由、初始数量和小计、点几次后各是什么、移除或替换哪一行后结果变了。若把 `$derived` 撤回普通赋值，警告可能回来，小计也会停在初值；这是观察到了依赖断掉，不是“浏览器缓存没更新”。若要继续做浏览器端到端检查，可参考 [Playwright MCP 本地验证](./41-Codex接入Playwright-MCP-用隔离浏览器验证本地页面.md)。

## 下一步

先按 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md) 分清服务器登记、连接和工具加载；插件装好但会话不见工具时，看 [Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)。最后把「编译没有警告」和「浏览器点过结果正确」分别记在验收记录里。

## 参考资料

- [Svelte for Codex CLI](https://svelte.dev/docs/ai/codex-plugin)
- [Svelte MCP 工具](https://svelte.dev/docs/ai/tools)
- [Compiler warnings：state_referenced_locally](https://svelte.dev/docs/svelte/compiler-warnings#state_referenced_locally)
- [sveltejs/svelte #17669](https://github.com/sveltejs/svelte/issues/17669)（用户提出的讨论）
