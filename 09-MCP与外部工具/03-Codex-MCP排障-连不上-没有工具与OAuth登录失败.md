---
id: mcp-troubleshooting
title: "Codex MCP 看得到工具却调用失败：先验活连接，再分清启动超时、401 和 403"
seo_title: Codex MCP 排障：连不上、没有工具、OAuth 失败排查顺序
description: "MCP 工具出现在目录里，不代表连接仍活着。本文按 Codex 的登记、目录、连接和调用证据分层排查，区分启动与调用超时、缓存就绪和活连接、本地 HTTP helper 的 401／403 刷新、OAuth 的 insufficient_scope，以及临时的 HTTP 启动失败恢复。"
lede: "先确认服务器登记了、工具目录里有它，再验证当前连接还能完成一次只读调用。缓存可以解释工具为何还在，却不能让已经断开的连接直接执行工具；认证、启动和调用也各有不同的停止条件。"
url: /guides/codex-mcp-troubleshooting
status: published
section: guides
category: G-extensions
topic: MCP与外部工具
content_type: 排障
source_tag: 官方功能
entry_tags: [App, CLI, IDE]
difficulty: 进阶
order: 3
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-31
verified_on: 2026-12-31
tested_cli_version: 0.179.0
official_ref: https://learn.chatgpt.com/docs/extend/mcp?surface=cli
keywords: [Codex MCP 排障, startup_readiness, catalog, http_headers_helper, insufficient_scope, startup_timeout_sec]
related: [mcp-getting-started, codex-app-server-mcp-status-connection-reuse]
faq:
  - q: "Codex 能看到 MCP 工具，调用却说连接失败，是目录坏了吗？"
    a: "不一定。缓存目录和活连接是两件事。startup_readiness = \"catalog\" 允许有效缓存满足启动就绪条件，但调用工具仍必须有活连接。日常排查先看当前服务器和连接状态，再做一次无副作用的只读调用；但如果要取证冷启动，查询状态本身也可能影响计数：本次 codex-cli 0.179.0 的另组观察在同一 app-server 进程、服务在线、catalog、required=true 条件下区分线程：线程 A 已在线预热并有连接，指定 A 的 threadId 与 serverName=sample 调用 mcpServerStatus/list，在首次只读调用前后均未见新增启动（+0）；同一进程再开只命中暖目录、尚无连接的 B，建线程 +0，第一次指定 B 的 threadId 与 serverName=sample 调用 mcpServerStatus/list 才 +1，随后只读调用和再查均 +0（版本观察，不是协议保证）。App Server 文档只明确具名发现与连接复用，不把固定启动次数写成协议承诺，所以状态查询应另起一组记录，别把本次 +1 套到已有连接或其他版本。"
  - q: "服务器返回 401 或 403，Codex 会反复提交同一个请求吗？"
    a: "本地 HTTP MCP 使用 http_headers_helper 时，同源 POST 得到 401 或 403 会运行 helper 一次来刷新；只有请求头值发生变化才重试原请求，值不变就停止。OAuth 报告 insufficient_scope 的 403 不触发这条 helper 刷新，应在合法授权流程里补齐所需的最小 scope。"
  - q: "OAuth 登录成功了，当前会话还报 invalid_grant，怎么办？"
    a: "社区有个案报告重新登录成功后，正在运行的会话仍可能持有旧的 refresh token。改完配置或重新认证后先开新会话或重启客户端；这类问题仍要与回调、注册方式和 scope 区分，不要贴出 client_secret、token 或完整请求头。"
  - q: "启动超时和工具调用超时是不是同一个设置？"
    a: "不是。startup_timeout_sec 默认 10 秒，管启动、初始化或发现；tool_timeout_sec 默认 60 秒，管单次工具调用。工具已经能调用后卡住，优先看后者；工具尚未进入目录时不要先延长调用超时。"
---

# Codex MCP 看得到工具却调用失败：先验活连接，再分清启动超时、401 和 403

> 本文在线版：[codexguide.io/guides/codex-mcp-troubleshooting](https://codexguide.io/guides/codex-mcp-troubleshooting)
>
> 核对依据：OpenAI Codex 的 [Extend Codex with MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)、[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)、[Changelog](https://learn.chatgpt.com/docs/changelog) 与 [Troubleshooting](https://learn.chatgpt.com/docs/reference/troubleshooting)。2026-12-31 的本地实验使用 codex-cli 0.179.0、隔离的 `HOME`／`CODEX_HOME`、只用虚构数据的假 stdio／HTTP 服务和只读工具；驱动以最小环境白名单启动自身和 app-server 子进程，不复制父进程的其他环境变量，但这不是操作系统级断网。对 `catalog` 与 `connection` **各新起一个独立的 app-server 进程**，每个进程内按同一顺序开四个线程，记录每个阶段新增的启动次数；假 HTTP 服务每个用例重新建立、重新计数，逐 RPC 记录 401／403 结果。没有真实 OAuth 服务、没有跨模式复用同一进程、没有完整重启后的稳定缓存命中、没有有模型的后续轮次，也没有重放写操作或新增截图。日志只保留阶段、状态码、次数和是否变化，不展示请求头值。

这篇接在 [Codex MCP 入门](https://codexguide.io/guides/codex-mcp-getting-started)之后。入门讲怎么登记和限制工具，这篇处理三类常见故障：连不上、服务器在却没有工具、OAuth 或工具调用失败。它们可能互相掩盖，所以不要一上来就改超时或全部放开权限。

## 先按症状分流

先确定「没有」发生在哪一层，再挑一个最小检查。常见分流如下：

| 症状 | 先查什么 | 不要先做什么 |
| --- | --- | --- |
| `codex mcp list` 没有目标服务器 | 服务器名、`CODEX_HOME`、当前项目是否信任、是否写在插件清单 | 不要把项目级 `.codex/config.toml` 当成已加载 |
| 服务器存在，但启动／初始化就失败 | stdio 的 `command`、PATH、`cwd`、`env`／`env_vars`；HTTP 的 URL、网络与认证；`startup_timeout_sec` | 不要先加 `tool_timeout_sec` |
| 服务器已连上，对话里没有工具 | `enabled`、`enabled_tools`、`disabled_tools`、插件 MCP 路径、审批是否在等、是否新开会话 | 不要先删光所有工具过滤与审批 |
| 工具能列出，一调就要求登录 | 传输类型、OAuth 注册方式、回调 URL／端口、登录后是否开新会话、scope | 不要走 `codex mcp login` 去修 stdio |
| 工具能列出，调用超时或失败 | 失败 RPC 阶段、状态码、耗时、连接状态、是否有副作用 | 不要在结果不明确时重放写操作 |

几个容易漏掉的配置层：

- **项目级配置**：项目内 `.codex/config.toml` 只在项目受信任时加载。没有信任当前项目，就没有读它里面的 MCP 配置；同事的仓库能被 clone，不代表本机已信任。
- **插件 MCP**：插件带的服务器在 `plugins` 配置下管理，不是用户顶层 `mcp_servers` 命令或 URL 直接启动。开关和工具策略可在 `[plugins."sample@test".mcp_servers.sample]` 下写 `enabled`、`enabled_tools` 与审批模式；只查顶层会漏掉它。
- **工具白名单与审批**：先应用 `enabled_tools`，再应用 `disabled_tools`。白名单写错名字、后一名单把白名单清空，或审批弹窗一直等待，都可能表现为「连接了但没有可用工具」。`default_tools_approval_mode` 或单工具 `approval_mode` 应按只读／写入需要设置，不能为了排障把所有工具改成自动批准。
- **STDIO 环境**：`command`、`args`、`cwd` 决定怎样启动；直接值放 `env`，从 Codex 当前环境转发的名字放 `env_vars`。桌面端从图形会话启动时 PATH 可能比交互式终端短，先在相同用户和相近环境的终端核对命令能否运行。不要把 token 写进命令参数、对话或提交到配置。
- **已移除的旧入口**：官方文档已把 `codex mcp-server` 与独立的 `codex-mcp-server` 可执行文件列为移除项（[MCP server 旧入口](https://learn.chatgpt.com/docs/mcp-server)）。要接外部工具请用 `codex mcp`；需要认证、历史、审批和流式事件的深度集成看 [Codex app server](https://learn.chatgpt.com/docs/app-server)，它是另一套 JSON-RPC 协议，不是 MCP。

## 登记、目录与调用证据

先分别回答四件事，不拿一层的结果替代另一层：

| 要确认的事 | 最小证据 | 不能替代它的事情 |
| --- | --- | --- |
| 服务器登记了且启用 | `codex mcp list`、`codex mcp get playwright` 或可信的隔离配置 | 只记得曾配置过 |
| 当前会话选到了工具 | 本次会话的 MCP 状态／工具目录含目标工具名 | `codex mcp list` 只证明登记层 |
| 连接仍可调用 | 当前连接状态，以及一次范围明确的只读调用成功 | 目录或缓存里有名字 |
| 错误发生在哪一层 | 时间、RPC 阶段、传输、状态码、耗时和停止点 | 一条截断的「MCP failed」摘要 |

先查登记。下面是合法命令示例，把示例名 `playwright` 换成列表中自己的服务器名：

```bash
codex mcp list
codex mcp get playwright
```

`list` 看登记及启用状态；`get` 可看命令、参数、URL 或认证配置。**`get` 可能原样显示私有 URL、路径或请求头**，应在自己的终端查看并在分享前脱敏，不要直接贴进公开 issue。CLI 的当前 MCP 状态可在会话里用 `/mcp` 查看；桌面端在 MCP 设置页，IDE 在扩展的 MCP servers 设置；改完配置后按实际产品入口新开会话、重启应用或 **Restart extension**。不要把这些入口名称写成跨版本按钮定论。

官方 Troubleshooting 列出的 macOS 桌面日志与会话还在：

- 应用日志：`~/Library/Logs/com.openai.codex/YYYY/MM/DD`
- 会话：`$CODEX_HOME/sessions`，默认 `~/.codex/sessions`
- 归档会话：`$CODEX_HOME/archived_sessions`
- CLI 可把 `log_dir` 指向隔离目录；明文日志是否可用取决于客户端选项，不保证默认存在。

求助前清理日志里的 token、Authorization、Cookie、个人路径、内部 URL 和业务数据，只留最小时间窗。

`codex mcp get` 和 `/mcp` 能证明配置与当前目录，但「现在能不能调」仍要一次活连接证据。`required = true` 只决定启动失败是否拖累线程或会话；它不是工具授权，也不能让断开的连接凭空可用。查状态本身也可能影响结果：App Server 文档说明了具名发现与连接复用，但没有承诺固定的启动次数；本次 0.179.0 的另组本地观察在同一 app-server 进程中使用在线服务、`catalog` 与 `required = true`：线程 A 在线预热并已有连接，指定 A 的 `threadId` 和 `serverName=sample` 调用 `mcpServerStatus/list`，在首次只读调用前后均为 +0；同一进程再开 B 时只命中暖目录、B 尚无连接，建线程为 +0，第一次指定 B 的 `threadId` 和 `serverName=sample` 调用 `mcpServerStatus/list` 才为 +1，随后只读调用与再查均为 +0。这说明「没有可用目录」与「有目录但尚未连上」要分开，也说明做冷离线或「首次调用才启动」的计数时，不要在调用前先查具名状态，应把状态查询另起一组单独记录；别把本次 +1 套到已有连接，也别外推到其他版本或当成协议保证。

## 缓存命中和符合条件的 stdio 首次启动

Configuration Reference 把启动就绪分成两种：

- `startup_readiness = "connection"` 是默认值：线程启动就绪要求有活连接。
- `startup_readiness = "catalog"`：有效的工具目录也可以满足启动就绪。**工具调用仍需要活连接。**

这个配置只在隔离实验使用。下面给出 `catalog` 模式的字段结构，把 `/你本轮创建的私有目录` 换成自己的绝对路径。本节的复跑脚本会自己在 `mktemp -d` 的临时目录里生成同样的配置，不需要手工建固定路径：

```toml
[mcp_servers.sample]
command = "node"
args = ["/你本轮创建的私有目录/mock_stdio_catalog.mjs"]
required = true
startup_readiness = "catalog"
startup_timeout_sec = 2

[mcp_servers.sample.env]
ACTIVE_FILE = "/你本轮创建的私有目录/active"
LAUNCH_LOG = "/你本轮创建的私有目录/launches.jsonl"
```

假服务 `mock_stdio_catalog.mjs` 没有真实数据，只提供 `read_sample` 只读工具，每次进程启动先在日志追加一行 PID，再检查 `ACTIVE_FILE` 是否存在：

```js
// mock_stdio_catalog.mjs
import fs from "node:fs";
import readline from "node:readline";

fs.appendFileSync(process.env.LAUNCH_LOG,
  JSON.stringify({ at: new Date().toISOString(), pid: process.pid }) + "\n");
if (!fs.existsSync(process.env.ACTIVE_FILE)) process.exit(1);

const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
readline.createInterface({ input: process.stdin }).on("line", (line) => {
  let msg;
  try { msg = JSON.parse(line); } catch { return; }
  if (msg.method === "initialize") {
    send({ jsonrpc: "2.0", id: msg.id, result: {
      protocolVersion: "2025-06-18",
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "stdio-mock", version: "0.1.0" },
    }});
  } else if (msg.method === "tools/list") {
    send({ jsonrpc: "2.0", id: msg.id, result: { tools: [{
      name: "read_sample",
      inputSchema: { type: "object", properties: {} },
    }] }});
  } else if (msg.method === "tools/call") {
    send({ jsonrpc: "2.0", id: msg.id, result: {
      content: [{ type: "text", text: "sample-ok" }], isError: false,
    }});
  } else if (msg.method === "resources/list") {
    send({ jsonrpc: "2.0", id: msg.id, result: { resources: [] } });
  } else if (msg.method === "resources/templates/list") {
    send({ jsonrpc: "2.0", id: msg.id, result: { resourceTemplates: [] } });
  } else if (msg.method === "prompts/list") {
    send({ jsonrpc: "2.0", id: msg.id, result: { prompts: [] } });
  } else if (msg.id !== undefined) {
    send({ jsonrpc: "2.0", id: msg.id, result: {} });
  }
});
```

可复跑的最小驱动如下。`mock_stdio_catalog.mjs` 只是本机假 stdio 服务，不访问外网服务，也没有真实凭据。先在当前终端新建私有目录并进入：

```bash
work="$(mktemp -d /tmp/mcp-stdio-run.XXXXXX)" || exit 1
mkdir -p "$work/tmp" || exit 1
cd "$work" || exit 1
```

把上面的 `mock_stdio_catalog.mjs` 和下面的 `stdio_matrix.py` 保存到当前目录。启动时用 `env -i` 只传入可信 `PATH`、临时 `HOME`／`TMPDIR` 和 locale。`PATH` 开头的目录来自你用 `command -v codex` 查到并确认归属的安装目录，不含当前目录或未核对目录；驱动不读取你现有的 `~/.codex`，并只为 app-server 子进程传入白名单里的 `PATH`、私有 `HOME`／`CODEX_HOME`／`TMPDIR` 和 `LANG`／`LC_ALL`，不复制父进程的其他环境变量。这个实验只访问本地假服务，但没有实施操作系统级断网，不能把它说成完全隔离网络：

```python
# stdio_matrix.py
import json, os, pathlib, queue, subprocess, tempfile, threading, time

base = pathlib.Path(tempfile.mkdtemp(prefix="mcp-stdio-matrix-")).resolve()
home = base / "home"
codex_home = home / ".codex"
codex_home.mkdir(parents=True)
tmp = base / "tmp"
tmp.mkdir()
mock = pathlib.Path(__file__).resolve().parent / "mock_stdio_catalog.mjs"
active = base / "active"
launch_log = base / "launches.jsonl"

def launches():
    if not launch_log.exists():
        return 0
    return len([x for x in launch_log.read_text().splitlines() if x.strip()])

def write_config(mode):
    (codex_home / "config.toml").write_text(f'''[mcp_servers.sample]
command = "node"
args = ["{mock}"]
required = true
startup_readiness = "{mode}"
startup_timeout_sec = 2

[mcp_servers.sample.env]
ACTIVE_FILE = "{active}"
LAUNCH_LOG = "{launch_log}"
''')

def child_env():
    return {
        "PATH": os.environ["PATH"], "HOME": str(home), "CODEX_HOME": str(codex_home),
        "TMPDIR": str(tmp), "LANG": "C", "LC_ALL": "C",
    }

class AppServer:
    def __init__(self):
        env = child_env()
        self.p = subprocess.Popen(["codex", "app-server", "--stdio"], stdin=subprocess.PIPE,
            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1,
            env=env, cwd=base)
        self.q = queue.Queue()
        self.next_id = 0
        threading.Thread(target=self.read, daemon=True).start()

    def read(self):
        for line in self.p.stdout:
            try:
                self.q.put(json.loads(line))
            except ValueError:
                pass

    def send(self, msg):
        self.p.stdin.write(json.dumps(msg) + "\n")
        self.p.stdin.flush()

    def notify(self, method):
        self.send({"method": method})

    def call(self, method, params, timeout=20):
        self.next_id += 1
        rid = self.next_id
        self.send({"id": rid, "method": method, "params": params})
        deadline = time.time() + timeout
        while time.time() < deadline:
            try:
                msg = self.q.get(timeout=0.5)
            except queue.Empty:
                continue
            if msg.get("id") == rid:
                return msg
        return {"timeout": method}

    def close(self):
        self.p.kill()

def step(s, label, allow_call=True):
    before = launches()
    r = s.call("thread/start", {"cwd": str(base)})
    time.sleep(1.5)
    thread_launch = launches() - before
    thread_ok = "result" in r
    tid = r.get("result", {}).get("thread", {}).get("id")
    line = f"{label} thread_ok={thread_ok} thread_launch=+{thread_launch}"
    if allow_call and tid:
        before = launches()
        c = s.call("mcpServer/tool/call", {
            "threadId": tid, "server": "sample", "tool": "read_sample", "arguments": {}})
        time.sleep(1.5)
        line += f" call_ok={'result' in c} call_launch=+{launches() - before}"
    print(line)

def run(mode):
    write_config(mode)
    active.unlink(missing_ok=True)
    launch_log.unlink(missing_ok=True)
    s = AppServer()
    s.call("initialize", {"clientInfo": {"name": "probe", "version": "0"}})
    s.notify("initialized")
    print(f"[{mode}]")
    step(s, "cold_offline")
    active.write_text("1")
    step(s, "warm_online")
    step(s, "online_again")
    active.unlink()
    step(s, "after_unlink")
    s.close()

for mode in ("catalog", "connection"):
    run(mode)
```

保存好两个文件后运行：

```bash
codex_bin="$(command -v codex)" || exit 1
case "$codex_bin" in /*) [ -x "$codex_bin" ] || exit 1 ;; *) exit 1 ;; esac
codex_dir="$(dirname "$codex_bin")"
env -i PATH="$codex_dir:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" \
  HOME="$work" TMPDIR="$work/tmp" LANG=C LC_ALL=C \
  python3 stdio_matrix.py
```

驱动对每个模式各新起一个 `codex app-server --stdio`，每个进程只 `initialize` 一次，再顺序做四步、每步新开一个线程：冷离线（没有 `active` 文件）→ 写入 `active` → 在线状态再开一个线程 → 删除 `active` 后新线程。每一步打印该阶段启动日志新增的行数（`thread_launch`／`call_launch`），**调用前不先查具名 server 状态**；检查的是线程响应、只读调用结果和启动日志，不是读取缓存内部文件。2026-12-31 用 codex-cli 0.179.0 在隔离环境实际运行，脱敏输出如下（临时目录与 PID 省略）：

```text
[catalog]
cold_offline thread_ok=False thread_launch=+2
warm_online thread_ok=True thread_launch=+1 call_ok=True call_launch=+0
online_again thread_ok=True thread_launch=+0 call_ok=True call_launch=+1
after_unlink thread_ok=True thread_launch=+0 call_ok=False call_launch=+2
[connection]
cold_offline thread_ok=False thread_launch=+2
warm_online thread_ok=True thread_launch=+1 call_ok=True call_launch=+0
online_again thread_ok=True thread_launch=+1 call_ok=True call_launch=+0
after_unlink thread_ok=False thread_launch=+2
```

上表对应的阶段增量如下。每个模式是一次独立运行：`run(mode)` 开始时既删除 `active` 标记也清空启动日志，再新起 app-server，所以不能读成同一进程里切换模式；数值是逐阶段增量，不是跨组累计，也不是协议保证的重试次数：

| 条件 | `catalog` | `connection` |
| --- | --- | --- |
| 冷离线，新进程的第一个线程 | 线程阶段 +2 启动，线程启动失败 | 线程阶段 +2 启动，线程启动失败 |
| 写入在线标记后开线程 | 线程 +1 启动；只读调用 +0 且成功 | 线程 +1 启动；只读调用 +0 且成功 |
| 在线状态再开新线程 | 线程 +0；首次只读调用 +1 且成功 | 新线程再 +1 启动；只读调用 +0 且成功 |
| 删除标记后新线程 | 线程 +0 且建立成功；首次只读调用 +2 且失败 | 线程阶段 +2 启动，线程启动失败 |

解读这三件事：第一，`catalog` 的有效目录在这个仍存活的进程里能令新线程建立，但第一次工具调用仍要活连接，所以删除标记后的新线程会在调用阶段尝试拉起假服务再失败——它不是在宣称离线调用成功。第二，默认 `connection` 的就绪条件是活连接，同一个 `required = true` 会在线程阶段暴露失败。第三，假服务只在**启动时**检查一次标记，删除 `active` 并不会结束已经在运行的假进程。本次另开一组同进程探针复核：`catalog` 的在线线程先成功完成一次只读调用，删除 `active` 后在同一线程再调用仍成功且启动日志没有新增（+0）；此时新开线程的首次调用才出现 +2 并失败。这组探针不计入上表。上表只测「删除标记后新开线程」的计数，不要把删标记写成「令假服务退出」或「断开既有连接」；要验证已有线程是否仍可调用，应像这组一样先在线调用，再删标记，在同一线程复调并重新记起点。

官方文档还规定，符合以下条件的 stdio 可以在有可用目录时延迟到第一次工具调用再启动：默认的可选服务器已有可用目录；或设置 `startup_readiness = "catalog"` 的必需服务器已有可用目录。没有有效目录时，线程启动仍会尝试启动它。`features.mcp_lazy_stdio_startup = false` 可关闭符合条件的延迟启动，让服务器随线程启动，便于先拿真实连接状态。上面的离线失败来自假服务在启动阶段主动退出，不代表延迟启动功能失效；判断延迟是否生效，要同时看线程阶段有没有新启动、第一次调用有没有新启动，以及调用是否真的成功。

这次没有测「整个 app-server 重启后仍离线命中缓存」的正向用例，也没有在同一进程里从 `catalog` 切到 `connection`；同进程成功、按模式分别新起进程和跨进程持久命中不能混写。Changelog 中 0.158.0 的 [#47935](https://github.com/openai/codex/pull/47935) 与 0.179.0 的 [#68098](https://github.com/openai/codex/pull/68098) 涉及目录缓存与连接复用，但版本条目不能替代你的客户端、服务器身份和实际启动记录。要验证跨进程缓存，还需同时保留生成目录的在线会话、稳定 server 身份、重启后读取目录的证据，以及首次只读调用能否真正连接。

## 区分启动与调用超时

两个计时器属于不同阶段：

| 设置 | 默认 | 管什么 | 超时后先查 |
| --- | ---: | --- | --- |
| `startup_timeout_sec` | 10 秒 | 进程启动、HTTP 初始化或工具发现尚未完成 | 命令／URL、PATH、网络、认证握手和初始化日志 |
| `tool_timeout_sec` | 60 秒 | 已命名工具本次运行多久 | 工具自身、输入规模、下游服务和是否已有副作用 |
| `mcp_optional_startup_grace_ms` | 1,000 毫秒 | 初始建目录时额外等待可选服务器多久；按前版核对，设为 `0` 时改为各自等满 `startup_timeout_sec` | 可选服务器未就绪是否只是共享等待窗口短 |

```toml
[mcp_servers.slow_docs]
url = "https://example.invalid/mcp"
startup_timeout_sec = 20
tool_timeout_sec = 45
```

字段只是示例，`example.invalid` 不是可连接服务。`initialize` 或 `tools/list` 卡住属于启动／发现，不要先加 `tool_timeout_sec`；工具已经调用后才超时，也不能只延长启动等待。若工具可能写入，超时只说明客户端没等到响应，不说明服务端没执行，结果不明时不能重放。

0.179.0 的 Changelog 还涉及一条单独的恢复路径：后续普通轮次会重试部分临时 HTTP **启动**失败。前版依据上游 [#67948](https://github.com/openai/codex/pull/67948) 的记录列出了 408、429、500、502、503、504；该细目不是本次隔离重测的结论。前版核对还记录了这些边界：在后续普通轮次第一次重新绑定该 MCP 时尝试，失败后进入退避，已经 ready 或 pending 的连接不重启，恢复后的目录不直接写成可跨凭据复用的共享缓存，上游集成测试覆盖过 503 后恢复。本文本次没有跑有模型的后续轮次，也不把上游测试称作本机复现。

这条机制不适用于 stdio 命令不存在或退出、OAuth／Bearer／权限错误、工具过滤为空、明显的永久 HTTP 错误，以及已经加载后的工具调用失败或超时。因此「不是无限重试」不足以判断，必须同时核对传输、阶段、状态码和是否有活连接。

## 401、403、scope 与停止条件

先分清凭证由谁提供，再谈 401／403 的停止条件。HTTP 服务器相关字段（以 Configuration Reference 为准）：

- `bearer_token_env_var`：从指定名字的环境变量读 Bearer token 放进 `Authorization`。
- `http_headers`／`env_http_headers`：静态请求头，或从环境变量取值。
- `http_headers_helper`：本地命令打印 JSON 请求头，供本地 HTTP 连接使用；stdio 与远程执行器路径不执行它。
- `auth`：排在 bearer／头之后的回退项；`oauth`（默认）使用已存的 OAuth 凭据，`chatgpt` 用于受信第一方 ChatGPT 源、再回退 OAuth。
- 没有解析到任何凭证时，Codex 仍可能做无认证连接；确实需要 OAuth 时再单独 `codex mcp login`。

`http_headers_helper` 只用于**发起连接所在本地环境**的 Streamable HTTP MCP，stdio 或远程 executor 的 HTTP 不执行它；这里的「本地」指连接进程的执行环境，不是要求服务器地址一定是 localhost。已经配置显式 bearer token 或有效 OAuth 凭据时，**`Authorization` 优先由它们决定**，helper 再返回同名头不会覆盖它；但不要把这句话扩大成「helper 的所有普通请求头都被忽略」，其他自定义头仍可能按文档合并。只改 helper 不一定能改掉已由 Bearer／OAuth 决定的 `Authorization`。认证字段与 `mcp login` 的完整步骤见 [Codex MCP 入门](https://codexguide.io/guides/codex-mcp-getting-started)。

官方文档与本次假 HTTP 服务共同支持这条有限规则：

1. Codex 为连接调用 helper 并缓存它输出的 JSON 请求头。
2. 同源 POST 返回 401 或 403 后，最多再运行 helper 一次，取得刷新值。
3. 只有请求头值发生变化，才重试原来的请求。
4. 值不变就停止，不循环运行 helper。

隔离实验用同一个只读 `read_status` 工具、假同源 HTTP 服务和带计数的本地 helper 逐 RPC 记录。helper 把虚构的 `X-Demo-Auth` 值打印给调用它的 Codex，假服务读取并比较该值来决定响应；事件日志只记录 `initialize` 或工具调用、状态码、helper 调用数和是否变化，不写入请求头值：

| 服务行为 | helper 调用 | 失败的初始 POST | 头值与重试 | 最终结果 |
| --- | ---: | --- | --- | --- |
| `initialize` 先 401，第二次 helper 换头 | 2 | 1 次 `initialize` 401 | 头改变，重试一次 | 同一次初始化重试 200，连接可用，只读调用成功 |
| `initialize` 先 403，第二次 helper 换头 | 2 | 1 次 `initialize` 403 | 头改变，重试一次 | 重试 200，连接可用，只读调用成功 |
| `initialize` 始终 401，helper 返回同值 | 2 | 仅 1 次失败的 `initialize` POST | 头未变，不重发 | 连接失败 |
| `initialize` 始终 403，helper 返回同值 | 2 | 仅 1 次失败的 `initialize` POST | 头未变，不重发 | 连接失败 |
| 假服务以带 `insufficient_scope` 的 403 challenge 响应 | 1 | 1 次 `initialize` 403 | 不适用，未刷新 | 连接失败 |

最后一组只是本地模拟 `WWW-Authenticate` 的 scope 信号，**不是真实 OAuth 授权**。官方写明 OAuth 的 403 若表示 `insufficient_scope`，不会触发 helper 刷新：凭据可能已经确认身份，却缺少工具要求的范围。应查服务为该工具声明的最小 scope，在合法授权流程里只申请需要的项，再开新会话复测。不要要求所有 scope、反复刷新同一凭据、绕过服务端授权或粘贴 token。

「helper 调用 2 次」也不等于「两个失败 POST」。同值分支要刷新一次才发现值没变，所以只发出一个失败请求；只有换值分支才发生一次失败、一次成功的条件重试。把这两列分开写，才能避免把诊断侧的 helper 次数误记成服务端重试次数。

下面给出可完整复跑的输入，只使用虚构的 `v1`／`v2` 头值和本地回环假服务，不请求真实凭据或写操作；驱动与假服务的日志不展示请求头值。先新建私有目录并进入：

```bash
work="$(mktemp -d /tmp/mcp-http-run.XXXXXX)" || exit 1
mkdir -p "$work/tmp" || exit 1
cd "$work" || exit 1
```

`helper.py` 只做两件事：递增计数文件里的数字，并向调用它的 Codex 打印一个虚构的自定义请求头 `X-Demo-Auth`——第一次给 `v1`，只在“换头”组第二次给 `v2`。它不把这行写进日志；假服务读取、比较这个自定义头来模拟「头值变了没有」，不使用 `Authorization`，所以这组实验测的是 helper 刷新与条件重试，不涉及 OAuth／Bearer 的优先级：

```python
# helper.py；调用时传计数文件路径和 change 或 same
import json, pathlib, sys

count_file = pathlib.Path(sys.argv[1])
case = sys.argv[2]
n = int(pathlib.Path(count_file).read_text()) + 1 if count_file.exists() else 1
count_file.write_text(str(n))
value = "v2" if case == "change" and n >= 2 else "v1"
print(json.dumps({"X-Demo-Auth": value}))
```

驱动用 Python 标准库起一个只监听 `127.0.0.1` 的假 Streamable HTTP 服务，顺序跑五组：`initialize` 先 401／403 再换头、先 401／403 但值不变、以及带 `insufficient_scope` 的 403；**每组**都新建临时 `HOME`／`CODEX_HOME`／`TMPDIR`、配置、计数文件、假服务和 `codex app-server --stdio` 进程，计数互不累计。驱动只为 app-server 传入白名单里的 `PATH`、私有 `HOME`／`CODEX_HOME`／`TMPDIR` 和 `LANG`／`LC_ALL`，不复制父进程的其他环境变量。驱动为每个进程只调用一次 `initialize`，再发 `initialized` 通知、用 `thread/start` 取线程 ID，最后用 `mcpServer/tool/call` 的 `threadId/server/tool/arguments` 调只读工具 `read_status`。假服务会读取并比较 `X-Demo-Auth` 的虚构值来决定响应；事件表只记 RPC 名和状态码，不把请求头值写进日志或打印：

```python
# http_helper_cases.py
import json, os, pathlib, queue, subprocess, tempfile, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parent
HELPER = ROOT / "helper.py"

def child_env(base):
    tmp = base / "tmp"
    tmp.mkdir()
    return {
        "PATH": os.environ["PATH"], "HOME": str(base / "home"),
        "CODEX_HOME": str(base / "home" / ".codex"),
        "TMPDIR": str(tmp), "LANG": "C", "LC_ALL": "C",
    }

CASES = [
    ("401-change", 401, "change", "invalid_token"),
    ("403-change", 403, "change", "invalid_token"),
    ("401-same", 401, "same", "invalid_token"),
    ("403-same", 403, "same", "invalid_token"),
    ("scope", 403, "same", "insufficient_scope"),
]

class Client:
    def __init__(self, env, cwd):
        self.p = subprocess.Popen(["codex", "app-server", "--stdio"], stdin=subprocess.PIPE,
            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1,
            env=env, cwd=cwd)
        self.q = queue.Queue()
        self.next_id = 0
        threading.Thread(target=self.read, daemon=True).start()

    def read(self):
        for line in self.p.stdout:
            try:
                self.q.put(json.loads(line))
            except ValueError:
                pass

    def send(self, msg):
        self.p.stdin.write(json.dumps(msg) + "\n")
        self.p.stdin.flush()

    def notify(self, method):
        self.send({"method": method})

    def call(self, method, params, timeout=25):
        self.next_id += 1
        rid = self.next_id
        self.send({"id": rid, "method": method, "params": params})
        deadline = time.time() + timeout
        while time.time() < deadline:
            try:
                msg = self.q.get(timeout=0.5)
            except queue.Empty:
                continue
            if msg.get("id") == rid:
                return msg
        return {"timeout": method}

    def close(self):
        self.p.kill()

def run_case(name, fail_code, mode, challenge):
    base = pathlib.Path(tempfile.mkdtemp(prefix=f"mcp-http-{name}-"))
    home = base / "home"
    codex_home = home / ".codex"
    codex_home.mkdir(parents=True)
    count = base / "helper-count.txt"
    events = []

    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *args):
            pass

        def reply(self, code, payload=None, extra=()):
            body = b"" if payload is None else json.dumps(payload).encode()
            self.send_response(code)
            if payload is not None:
                self.send_header("content-type", "application/json")
            self.send_header("content-length", str(len(body)))
            for key, value in extra:
                self.send_header(key, value)
            self.end_headers()
            self.wfile.write(body)

        def handle_request(self, verb):
            length = int(self.headers.get("content-length") or 0)
            raw = self.rfile.read(length) if length else b""
            try:
                msg = json.loads(raw or b"{}")
            except ValueError:
                msg = {}
            rpc = msg.get("method")
            if self.headers.get("x-demo-auth") != "v2":
                events.append((rpc or verb, fail_code))
                challenge_header = (f'Bearer error="{challenge}", scope="mcp:read"'
                    if challenge == "insufficient_scope" else 'Bearer error="invalid_token"')
                self.reply(fail_code, {"error": "unauthorized"},
                    [("www-authenticate", challenge_header)])
            elif verb == "GET":
                events.append(("GET", 405))
                self.reply(405, {"error": "GET not supported"})
            elif rpc == "initialize":
                events.append(("initialize", 200))
                self.reply(200, {"jsonrpc": "2.0", "id": msg.get("id"), "result": {
                    "protocolVersion": "2025-06-18",
                    "capabilities": {"tools": {"listChanged": False}},
                    "serverInfo": {"name": "http-mock", "version": "0.1.0"}}},
                    [("mcp-session-id", f"mock-{abs(hash(name)) % 10000}")])
            elif rpc == "notifications/initialized":
                events.append((rpc, 202))
                self.reply(202)
            elif rpc == "tools/list":
                events.append((rpc, 200))
                self.reply(200, {"jsonrpc": "2.0", "id": msg.get("id"), "result": {"tools": [{
                    "name": "read_status", "description": "mock read-only tool",
                    "inputSchema": {"type": "object", "properties": {}}}]}})
            elif rpc == "tools/call":
                events.append((rpc, 200))
                self.reply(200, {"jsonrpc": "2.0", "id": msg.get("id"), "result": {
                    "content": [{"type": "text", "text": "sample-ok"}], "isError": False}})
            else:
                events.append((rpc, 200))
                self.reply(200, {"jsonrpc": "2.0", "id": msg.get("id"), "result": {}})

        def do_GET(self):
            self.handle_request("GET")

        def do_POST(self):
            self.handle_request("POST")

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    server.daemon_threads = True
    port = server.server_address[1]
    threading.Thread(target=server.serve_forever, daemon=True).start()

    (codex_home / "config.toml").write_text(f'''[mcp_servers.mock]
url = "http://127.0.0.1:{port}/mcp"
startup_timeout_sec = 4
http_headers_helper = "python3 {HELPER} {count} {mode}"
''')

    env = child_env(base)
    c = Client(env, base)
    c.call("initialize", {"clientInfo": {"name": "probe", "version": "0"}})
    c.notify("initialized")
    r = c.call("thread/start", {"cwd": str(base)})
    tid = r.get("result", {}).get("thread", {}).get("id")
    tool = {}
    if tid:
        tool = c.call("mcpServer/tool/call", {
            "threadId": tid, "server": "mock", "tool": "read_status", "arguments": {}})
    time.sleep(1)
    c.close()
    server.shutdown()
    calls = int(count.read_text()) if count.exists() else 0
    failed = sum(1 for _, code in events if code in (401, 403))
    print(name, "helper_calls=", calls, "failed_posts=", failed,
          "tool_ok=", "result" in tool, "events=", events)

for case in CASES:
    run_case(*case)
```

把 `helper.py` 与 `http_helper_cases.py` 保存到 `$work` 后，用干净环境运行（`PATH` 的取法同上节）：

```bash
codex_bin="$(command -v codex)" || exit 1
case "$codex_bin" in /*) [ -x "$codex_bin" ] || exit 1 ;; *) exit 1 ;; esac
codex_dir="$(dirname "$codex_bin")"
env -i PATH="$codex_dir:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" \
  HOME="$work" TMPDIR="$work/tmp" LANG=C LC_ALL=C \
  python3 http_helper_cases.py
```

本次脱敏输出（临时目录、PID、端口省略；每组一行）：

```text
401-change helper_calls= 2 failed_posts= 1 tool_ok= True events= [('initialize', 401), ('initialize', 200), ('notifications/initialized', 202), ('GET', 405), ('tools/list', 200), ('tools/call', 200)]
403-change helper_calls= 2 failed_posts= 1 tool_ok= True events= [('initialize', 403), ('initialize', 200), ('notifications/initialized', 202), ('GET', 405), ('tools/list', 200), ('tools/call', 200)]
401-same helper_calls= 2 failed_posts= 1 tool_ok= False events= [('initialize', 401)]
403-same helper_calls= 2 failed_posts= 1 tool_ok= False events= [('initialize', 403)]
scope helper_calls= 1 failed_posts= 1 tool_ok= False events= [('initialize', 403)]
```

对照表里的五行：`401-change` 与 `403-change` 在 `initialize` 失败后换头重试 200，随后 `tools/list` 与 `tools/call` 成功；两个 `*-same` 组只出现一次失败的 `initialize`，没有重发；`scope` 组只有一次失败的 `initialize` 和一次 helper 调用，没有刷新。输出里的 `failed_posts` 数的是状态码为 401 或 403 的请求，`helper_calls` 读的是计数文件最后一次的值。

## OAuth 登录失败：注册方式、回调和旧 token

`codex mcp login` 只适用于 Streamable HTTP。示例服务器名是 `my_server`，应换成 `codex mcp list` 里的真实条目；不要把占位词直接粘进命令：

```bash
codex mcp login my_server
```

TUI 从 CLI 0.161.0 起提供 `/mcp login <server>`（见 [Changelog](https://learn.chatgpt.com/docs/changelog) 的 0.161.0 条目 #49290）；桌面端可用 **Authenticate**，但具体界面随版本变化。stdio 不使用这条 OAuth 登录路径，应改用 `env`／`env_vars` 或服务器自己的本地认证流程。

### 注册方式

Codex 支持 **CIMD**、**DCR** 和预先注册客户端。默认 `auto` 会在授权服务器满足条件时选 CIMD，否则尝试可用的 DCR；一旦配置 `oauth.client_id`，会跳过动态注册。单次登录可临时强制一种注册方式：

```bash
codex mcp login my_server --oauth-client-registration cimd
codex mcp login my_server --oauth-client-registration dcr
```

这个选项只作用本次登录，不会写回 `config.toml`。服务需要预注册 client 时，应使用服务提供的合法 client 信息，或 `codex mcp add` 的 `--oauth-client-id`／`--oauth-client-secret` 参数；按前版核对，secret 会存进 `config.toml` 的 `mcp_servers.<name>.oauth.client_secret`，该文件要当机密保管。不要把 secret 写进命令行历史、聊天或仓库，也不要假设随便导出某个环境变量就会自动成为 client secret：只有文档列出的字段（例如用 `bearer_token_env_var` 指定变量名）才由 Codex 读取。社区 #13200 的 `Dynamic client registration not supported` 是个案症状；它提示核对服务支持的注册方式，不代表每个 OAuth 服务都必须预注册。

### 回调 URL 与监听端口

在配置或 `codex mcp add` 输出里，先核对完整回调 URL，再与提供商后台登记的值逐字对齐。全局可设置 `mcp_oauth_callback_port` 和 `mcp_oauth_callback_url`，单服务器在 `oauth` 表里设置 `callback_url`、`callback_port`。回调 URL 里的端口**不会自动变成监听端口**；需要固定监听时显式填相应字段。

对 `http://127.0.0.1` 且没有显式端口的 loopback callback，Codex 可能在展示或存储时省略监听端口，授权时再插入实际端口；`localhost`、IPv6、HTTPS 或已带端口的 URL 不能套用同一假设。授权响应的 `iss` 校验失败应作为硬失败排查，不要用改 hosts、关闭 HTTPS 或换回调来测试。

### 登录成功，旧会话仍报 `invalid_grant`

社区 #14144 描述过：重新登录显示成功后，仍在运行的会话继续用旧 refresh token，出现 `invalid_grant`；重启应用或新开会话后恢复。它是个案编号，不是对所有客户端内存行为的保证。实务顺序是先确认服务器名、传输和 `enabled`，再看登录错误属于注册、回调、`iss` 还是 token 失效，成功登录后开新会话复测；不要假设 `mcp login` 会热替换已经打开的会话。

## 进程残留、日志与求助清单

社区 #30408 曾报告桌面／app-server 场景中，多线程或归档后留下额外 MCP 子进程、RSS 上升。这是历史社区症状，不是当前所有版本的行为结论。排障时先用系统工具确认具体 Codex／Node／MCP 进程的命令行、父进程和启动时间，不凭进程名批量结束用户其他任务；临时减少并行会话、禁用不用的服务器可以缩小范围。不要把完整进程环境或会话日志发到公开处，它们可能包含 token 和私有 URL。

提交 issue 时按下面清单只保留脱敏事实：

1. 客户端表面（CLI、桌面或 IDE）、完整版本号和 `codex --version`；桌面内置 CLI 版本也可一并记录。
2. 传输是 stdio 还是 Streamable HTTP；`command` 或经打码的 URL。
3. `codex mcp list` 结果里服务器名和 `enabled`；`get` 先本地看，再只分享必要字段。
4. `/mcp` 或设置页显示的状态：连接、目录、审批还是需要认证。
5. 改过哪些字段：`startup_timeout_sec`、`tool_timeout_sec`、`enabled_tools`／`disabled_tools`、`env_vars`、`bearer_token_env_var`、回调字段或注册方式。
6. 是否已新开会话或重启；是否在受信任项目中；是不是插件 MCP。
7. 失败发生在启动、发现还是调用，时间、RPC 名、状态码、退出码和是否只有一次条件重试。
8. 相关日志的脱敏片段，绝不附请求头值、token、Cookie、client secret 或完整会话。

## 最小只读复测

按这个顺序，既能区分连接和目录，也能避免为了排障扩大权限：

1. **固定环境与对象。** 记录客户端版本、隔离 `CODEX_HOME`、服务器名、传输和一个名称明确的只读工具；准备不含真实数据的固定输入。确认将要启动的只是假服务或组织批准的测试服务。
2. **登记与过滤分开看。** 查登记、启用、工具白名单／黑名单、项目信任和审批。改完配置先开新会话；分享 `get` 输出前脱敏。
3. **先建一份已知健康证据。** 在线完成一次只读调用，记录工具目录和成功结果；若使用 stdio，记下启动进程计数的时间点。
4. **验 catalog 就绪，不跳过调用。** 在线预热后，用启动条件不满足（例如删掉假服务的在线标记）让**新拉起**的假进程在启动时退出，再开新线程；线程若能建立，记录第一次 `mcpServer/tool/call` 是否才尝试启动新进程，以及它是否失败。删除标记不会结束已经运行的假进程，别把它写成「令服务退出」或「断开连接」，已有线程仍可继续调用要另列一组。若要做跨进程缓存验证，另重启整个客户端并保留同样的步骤；本次没有拿到稳定的正命中。
5. **验 default connection 对照。** 在 `startup_readiness = "connection"` 下重复在线与离线，确认失败发生在起线程还是工具调用。不要把 `required = true` 当作连接可用。
6. **验认证停点。** 用假 HTTP 服务分别制造 401／403 换头、同值、以及模拟 `insufficient_scope` 响应，逐 RPC 记 helper 次数、失败 POST 次数和最终状态；不要在真实账号上滥试权限。
7. **收尾。** 移除临时登记和假服务，停止测试进程，保留脱敏的结构化输出。若结果不明，先核对时间和对象，不重放可能写入的调用。

### 取证缺口与维护者截图清单

本轮证据是隔离 app-server、假服务和终端／JSON 日志，没有新增真实界面截图。维护者在允许的隔离环境可补拍：① `codex --version` 与 `codex mcp list/get` 的脱敏登记；② `/mcp` 或 MCP 状态页——登记和状态页**另起一组**，不要在这个窗口里查具名状态，免得扰动下面的启动计数；③ 同一个暖组里 `catalog` 的在线预热、首次只读调用、冷离线和删除标记后新线程，再给 `connection` 的同样对照，逐阶段展示启动增量、线程与调用结果；④ 逐 RPC 展示 401／403 换头、同值停止、模拟 `insufficient_scope` 三条分支的阶段、状态码、helper 次数、失败 POST 次数和最终结果。图片应放 `图片素材/09-MCP与外部工具/03-Codex-MCP排障-连不上-没有工具与OAuth登录失败/`，只露工具名、状态码、计数和时间，遮住 URL、用户名、token 与任何请求头值；不拍真实 OAuth、凭据或写操作。不能安全拍到的状态保留文字缺口，不用合成图冒充。

## 相关阅读

- [Codex MCP 入门：分清服务器登记和工具加载，用白名单限制会话能力](https://codexguide.io/guides/codex-mcp-getting-started)
- [Codex App Server 查询完整 MCP 状态：何时复用线程连接](https://codexguide.io/guides/codex-app-server-mcp-status-connection-reuse)

## 参考资料

- OpenAI Codex：[Extend Codex with MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
- OpenAI Codex：[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)
- OpenAI Codex：[Changelog](https://learn.chatgpt.com/docs/changelog)
- OpenAI Codex：[Troubleshooting](https://learn.chatgpt.com/docs/reference/troubleshooting)
- OpenAI Codex：[MCP server（已移除的旧入口）](https://learn.chatgpt.com/docs/mcp-server)、[Codex app server](https://learn.chatgpt.com/docs/app-server)
- OpenAI Codex：[#47935](https://github.com/openai/codex/pull/47935)、[#67948](https://github.com/openai/codex/pull/67948)、[#68098](https://github.com/openai/codex/pull/68098)
- 社区症状参考：[#13200](https://github.com/openai/codex/issues/13200)、[#14144](https://github.com/openai/codex/issues/14144)、[#30408](https://github.com/openai/codex/issues/30408)
