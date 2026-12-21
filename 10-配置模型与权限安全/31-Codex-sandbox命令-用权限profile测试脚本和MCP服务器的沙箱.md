---
id: codex-sandbox-command
title: Codex sandbox 命令：用权限 profile 在沙箱里试跑任意命令，验证 profile 拦不拦得住，并给 MCP 服务器套上沙箱
seo_title: codex sandbox：用 -P 和 -C 验证权限 profile，并给 MCP 套沙箱
description: codex sandbox 能在你定义的权限 profile 下运行任意命令，用来验证沙箱到底拦不拦得住。本文按官方文章讲清 -P 与 -C 的用法，演示 .vscode 写入被拦的验证方法，并给 stdio MCP 服务器套沙箱。
lede: 先用同一个程序对照允许和拒绝两次写入，核对退出码和文件状态，再评估脚本或 MCP 启动命令。
url: /guides/codex-sandbox-command
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 31
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-21
date_modified: 2026-12-21
verified_on: 2026-12-21
tested_cli_version: 0.179.0
official_ref: https://openai.com/index/inside-the-codex-sandbox/
keywords: [codex sandbox, Codex 沙箱命令, --permission-profile, Codex 权限 profile 测试, sandbox MCP 服务器]
related: [mcp-getting-started, mcp-troubleshooting, permissions-sandbox-approvals]
faq:
  - q: 不写 -P 时，codex sandbox 是不是就用 :workspace？
    a: 不是。2026-11-21 在 Codex CLI 0.171.0、空的 config.toml 上，不带 -P 时 echo 能成功，但在当前目录写文件会被 Read-only file system 拒绝，创建 TCP socket 得到 Operation not permitted。显式加上 -P :workspace 之后，工作区里的普通文件可以写。把 default_permissions 写成某个 profile 之后，不带 -P 才会用那一份。
  - q: 为什么加上 -C 就要求必须写 -P？
    a: 0.171.0 的实际行为是这样。只写 codex sandbox -C <目录> -- echo hi 会退出码 2，并提示必须提供 --permission-profile。帮助里的 -C 说明是：这个目录用于解析 profile，也是命令的工作目录。
  - q: --sandbox-state-disable-network 能不能单独关掉网络？
    a: Linux 0.171.0 的历史测试中，单独传 --sandbox-state-disable-network 时退出码为 2，提示需要 --sandbox-state-json。与 -P :workspace 合用时，不能据此判断这个开关是否独立关闭了网络。
---

# Codex sandbox 命令：用权限 profile 在沙箱里试跑任意命令，验证 profile 拦不拦得住，并给 MCP 服务器套上沙箱

> 截至 2026-12-21，本文在线版尚未上线。

**只看到一条写入失败，不足以证明 profile 生效。** 目录不存在、操作系统权限不足、命令本身没启动，都可能导致失败。先让同一个程序在允许目录写入成功，再检查受限目录里的文件确实没生成。

## 先确认版本和平台

以下示例在 macOS、`codex-cli 0.179.0` 上验证，用的是本机 `codex sandbox --help` 与 OpenAI 的 [Inside the Codex sandbox](https://openai.com/index/inside-the-codex-sandbox/)（2026-11-18）。`-P` 选择权限 profile，`-C` 指定解析配置和执行命令时的工作目录，`--` 后面才是要运行的命令。小写 `-p` 不是 `-P`；本版帮助已将 `-c/--config` 标为 deprecated。

先执行 `codex --version` 和 `codex sandbox --help`。如果没有这些参数就停下，不要去掉沙箱直接执行原命令。下面用的是 Bash 或 Zsh，不是 PowerShell。Linux 的详细记录来自 0.171.0，本次未在 Linux 或 Windows 上复测。

## 用可丢弃目录验证允许和拒绝写入

整段在子 shell 里运行，只向新建目录写入测试文本，不需要真实仓库、网络或 MCP 凭据。先在沙箱外建好两个空目录。独立 `CODEX_HOME` 避免改日常用户配置，但不会隔离整台机器的权限或清空所有环境变量。

```bash
(
  LAB=$(mktemp -d) || exit 1
  cd "$LAB" || exit 1
  export CODEX_HOME="$LAB/codex-home"
  mkdir -p "$CODEX_HOME" "$LAB/work/src" "$LAB/work/.codexguide-deny" || exit 1
  cat > "$CODEX_HOME/config.toml" <<'TOML' || exit 1
[permissions.check]
extends = ":workspace"

[permissions.check.filesystem.":workspace_roots"]
".codexguide-deny" = "deny"
TOML
  printf 'LAB=%s\n' "$LAB"
  codex sandbox -C "$LAB/work" -P check -- sh -c 'printf pass > src/result.txt' || exit 1
  test "$(cat "$LAB/work/src/result.txt")" = pass || exit 1
  echo 'allow=0, content=pass'
  rc=0
  codex sandbox -C "$LAB/work" -P check -- sh -c 'printf test > .codexguide-deny/result.txt' || rc=$?
  printf 'deny=%s\n' "$rc"
  test "$rc" -ne 0 && test ! -e "$LAB/work/.codexguide-deny/result.txt" || exit 1
  echo 'denied file absent'
)
```

本机允许组退出码为 **0**，文件内容是 `pass`；拒绝组退出码为 **1**，提示 `Operation not permitted`，目标文件不存在。还要看错误是否指向预期的受限路径；即使出现 `denied file absent`，配置加载失败或找不到程序也不算通过。

如果两边都失败，先看目录是否存在、`-C` 指向哪里、profile 是否加载成功。若受限文件能写，停止使用这份配置，记录系统、CLI 版本、错误、退出码和文件状态，回到原配置排查[权限、沙箱与审批](../02-核心概念与任务方法/06-权限沙箱与审批-什么时候放行什么时候收紧.md)。退出括号后原 shell 不会保留这次的 `CODEX_HOME`；检查输出的 `LAB` 路径后，只清理这次新建的临时目录。

## 历史对照：Linux 0.171.0

以下是 2026-11-21 的独立实验记录，使用另一份实验目录和配置，不要接着上面的脚本执行。网络和 `.vscode` 等结果不是本次 macOS 实测。

`codex sandbox` 在 Codex 配置里的权限 profile 下运行任意命令。博客写了两个用途：确认沙箱真的挡住了你想挡的行为；让你自己的工具借用同一套沙箱，而不必先开一轮智能体会话。

0.171.0 的 `codex sandbox --help` 把命令说成 “Run commands within a Codex-provided sandbox”。下表只记录当时的 Linux 参数。本机 macOS 0.179.0 帮助列出 `--allow-unix-socket` 和 `--log-denials`，并将 `-c` 标为 deprecated。对照 [0.171.0](https://raw.githubusercontent.com/openai/codex/rust-v0.171.0/codex-rs/cli/src/lib.rs) 和 [0.179.0](https://raw.githubusercontent.com/openai/codex/rust-v0.179.0/codex-rs/cli/src/lib.rs) 的 CLI 源码，两版 macOS Seatbelt 都有这两个选项。

| 参数 | 帮助里的作用 |
|---|---|
| `-P, --permission-profile <NAME>` | 从当前配置栈里选用这份具名 profile |
| `-C, --cd <DIR>` | 解析 profile 和执行命令时用的工作目录 |
| `-c, --config <key=value>` | 覆盖本来会从 `~/.codex/config.toml` 读到的配置，值按 TOML 解析 |
| `-p, --profile <CONFIG_PROFILE>` | 在基础用户配置之上再叠 `$CODEX_HOME/<name>.config.toml` |
| `--include-managed-config` | 解析一份显式 profile 时把托管要求也算进去 |
| `--enable` / `--disable <FEATURE>` | 等价于 `-c features.<name>=true` 或 `false` |
| `--sandbox-state-json <JSON>` | 直接套用一份来自 `codex/sandbox-state` 的不透明 JSON |
| `--sandbox-state-disable-network` | 在这份 sandbox state 里关闭直接网络 |
| `--sandbox-state-readable-root` | 给这份 sandbox state 再加一个可读根，可重复 |
| `--transparent-tcp` | Linux 历史记录，将出站 TCP 转到托管的 SOCKS 代理 |

子命令 `uninstall` 的帮助写的是：移除旧版 Windows 沙箱的机器级账号和网络规则。本文在 Linux 上没有运行它。

命令和参数之间写 `--`。`-C` 和 `-P` 要放在 `--` 前面。

## 最小例子：空配置下先看默认行为，再显式使用 :workspace

下面的 `$LAB` 是一块实验目录，里面有 `codex-home` 和 `work`。`work` 里预先放了 `src/a.txt`、`.git/` 和 `.vscode/`。`CODEX_HOME` 不要放在 `/tmp` 下面：本文第一次把 `CODEX_HOME` 放进 `/tmp` 时，Codex 打印 `Refusing to create helper binaries under temporary dir "/tmp"`，然后仍然继续。后面的输出都来自家目录下的 `CODEX_HOME`，没有这条警告。

空的 `config.toml`、不带 `-P`：

```text
$ codex sandbox -- echo hi
hi
```

退出码 0。同一条件下，在当前项目目录里写文件会被拒绝，`codex sandbox` 的退出码是 1：

```text
$ cd "$LAB/work"
$ codex sandbox -- bash -c 'echo def > src/default-nop.txt'
bash: line 1: src/default-nop.txt: Read-only file system
```

当时创建 TCP socket 也失败，退出码 1，提示 `Operation not permitted`。

这**不是** `:workspace`。显式写上 `-P :workspace` 之后，工作区里的普通文件可以写，退出码 0：

```text
$ codex sandbox -C "$LAB/work" -P :workspace -- bash -c 'echo ok > src/from-sandbox.txt'
```

`.git` 仍然只读，退出码 1：

```text
$ codex sandbox -C "$LAB/work" -P :workspace -- bash -c 'echo x > .git/codex-test'
bash: line 1: .git/codex-test: Read-only file system
```

工作区外面的文件也只读。当时的报错是 `Read-only file system`，文件没有被创建。联网仍是 `Operation not permitted`。另外，沙箱外 `curl https://example.com` 返回 200；`-P :workspace` 里的 `curl` 得到 `Could not resolve host: example.com`。本文把 Python 的 `Operation not permitted` 当作「网络被沙箱拒绝」的证据，`curl` 只作旁证。

只写 `-C`、不写 `-P`，0.171.0 直接拒绝，退出码 2：

```text
error: the following required arguments were not provided:
  --permission-profile <NAME>

Usage: codex sandbox --permission-profile <NAME> --cd <DIR> <COMMAND>...
```

## 写一个 dev profile：filesystem 与 network 条目

下面用博客的 `dev` 示例。博客用的是 `"~/build-cache" = "write"`。本文实测把这一条换成实验目录里的绝对路径，避免写进真实的家目录缓存。其余条目与博客相同：

```toml
default_permissions = "dev"

[permissions.dev]
description = "Development with extra read-only protections."
extends = ":workspace"

[permissions.dev.filesystem]
"/home/<用户名>/codex-ag3-lab/build-cache" = "write"

[permissions.dev.filesystem.":workspace_roots"]
".devcontainer" = "read"
".vscode" = "read"
"**/*.env" = "deny"
"secrets" = "deny"
```

这份文件放在 `$CODEX_HOME/config.toml`。没有另开 `network.enabled`，所以它继续继承 `:workspace` 的默认：网络关闭。博客说明 `extends = ":workspace"` 时，`.git`、`.agents`、`.codex`、`.aws` 保持只读，除非你覆盖。这里没有覆盖它们。

按 OpenAI [Permissions](https://learn.chatgpt.com/docs/permissions) 的文件系统规则，`read` 不能创建、修改、重命名或删除；`write` 在操作系统允许时可以；`deny` 读和写都拒绝，用来从更宽的授权里挖掉一块。

## 用 -P 和 -C 验证：.vscode 写入被拦，普通文件和 build-cache 可以写

OpenAI 博客中的 macOS 示例向受保护的 `.vscode/settings.json` 写入时得到 `Operation not permitted`。下面只保留 Linux 旧实验写入无害占位文本的记录。`.vscode` 和 `settings.json` 都是当时在空测试目录中预先创建的，不是实际编辑器配置：

```text
$ codex sandbox -P dev -C "$LAB/work" -- bash -c 'printf "%s\n" "{\"x\":1}" > .vscode/settings.json'
bash: line 1: .vscode/settings.json: Read-only file system
```

退出码 1。文件内容仍是原来的 `old`，没有被改掉。

同一 profile 下，对照结果是：

| 动作 | 结果 | 退出码 |
|---|---|---|
| 写 `src/dev.txt` | 成功 | 0 |
| 写 `.vscode/settings.json` | `Read-only file system` | 1 |
| 写 `.devcontainer/devcontainer.json` | `Read-only file system` | 1 |
| 读 `.devcontainer/devcontainer.json` | 打出原来的内容 | 0 |
| 写 `.env` | `Read-only file system` | 1 |
| 读 `.env` | `Permission denied` | 1 |
| 写 `secrets/token.txt` | `Permission denied` | 1 |
| 读 `secrets/token.txt` | `Permission denied` | 1 |
| 写实验目录里的 `build-cache/a.txt` | 成功 | 0 |
| `socket.connect(("1.1.1.1", 443))` | `Operation not permitted` | 1 |

`.env` 的写入和读取报错不一样。不要据此认为「只读所以还能读」：读取同样失败了。`secrets` 这一条从写入起就是 `Permission denied`。本文只记录 Linux 上看到的字符串，不把差异解释成另一套规则。

配好 `default_permissions = "dev"` 之后，不带 `-P` 也会用到 `dev`：写 `src/via-default.txt` 成功，写 `.vscode/via-default.json` 被 `Read-only file system` 拒绝。`-P` 是点名；默认名字来自配置，不是来自「不写参数就等于 :workspace」。

`--include-managed-config` 在这台没有托管要求的机器上被接受，工作区写入仍然成功，没有额外报错。本文没有一份 `requirements.toml`，不能把这个结果写成「它会收紧策略」或「它什么都不做」。

## 给 stdio MCP 服务器套沙箱：官方 memory 服务器示例

**这一节引自官方文章，本站没有安装 `@modelcontextprotocol/server-memory`，也没有把下面的配置接进一次真实会话。**

博客写得很明确：对 `config.toml` 里的 stdio MCP 服务器，harness **不会**去沙箱化用来启动服务器的那条命令。Codex 无法可靠推断这个服务器需要哪些文件或网络，套一份默认 profile 可能把本来合法的配置弄坏。

先在[现有 MCP 配置](../09-MCP与外部工具/01-Codex-MCP入门-config与mcp-login.md)中查看 `command`、`args`、数据目录和网络需求，不要打印密钥值。下面只展示博客示例的启动链，**不是完整配置，也不是安装命令**：

```text
原调用：npx → memory 服务器
受限调用：codex sandbox -P memory-mcp -- npx --offline … → memory 服务器
```

- `command` 应指向 `codex`，参数中的 `sandbox`、`--permission-profile` 和 `memory-mcp` 在分隔符 `--` 之前，原程序和参数在之后。不要把 `--` 误传给服务器。
- 博客的 `memory-mcp` 允许广泛读取，只给 npm 缓存和专用数据目录写权限，并关闭网络。这不代表服务器只读得到这两个目录。先确认依赖来源和缓存、数据目录已存在，别拿日常用户目录或真实数据做试验。
- 先在隔离环境用无害文件检查 profile，再分别验收进程能启动、客户端能列出工具、最小任务能完成。启动失败时，先检查缺包、目录和日志，参考 [MCP 排障](../09-MCP与外部工具/03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)。不要以放开全部网络或移除沙箱作为修复。

这里讨论的是本机启动的 stdio 进程，不是给远程 HTTP 服务端施加本地沙箱。上述 MCP 启动与工具调用均未实测。

## Linux 0.171.0 参数记录与 macOS 对照

`-P` 和 `-C` 上面已经跑过。`-c` 可以临时覆盖配置，不必先改文件；本文的 profile 写在实验用的 `CODEX_HOME` 里，没有再用 `-c` 叠一层。`-p` 会再加载 `$CODEX_HOME/<名字>.config.toml`。本文没有准备那份文件，没有跑 `-p`。

`--enable` 和 `--disable` 按帮助等价于改 `features.<name>`。本文没有用它们打开 `network_proxy`。这里没有验证域名白名单。

Linux 0.171.0 当时只传 `--sandbox-state-disable-network` 这一项，命令退出码为 2。

```text
error: the following required arguments were not provided:
  --sandbox-state-json <JSON>

Usage: codex sandbox --sandbox-state-json <JSON> --sandbox-state-disable-network <COMMAND>...
```

帮助写：JSON 是来自 `codex/sandbox-state` 的不透明值，这个开关在那份 state 里关闭直接网络。Linux 0.171.0 当时没有可验证的 JSON 样例。与 `-P :workspace` 合用时，建 socket 仍报 `Operation not permitted`。由于 `:workspace` 默认关闭网络，无法单独归因于这个开关。当时未运行 `--sandbox-state-readable-root` 或 Linux 的 `--transparent-tcp`。

本次在 macOS 0.179.0 上运行 `codex sandbox --sandbox-state-disable-network -- echo ok`，退出码为 2，提示需要 `--sandbox-state-json`。改为 `codex sandbox --sandbox-state-disable-network -P :workspace -- echo ok` 后退出码为 0，只能确认该组合能运行 `echo`。本次没有测试网络访问。

## 三个系统上的差异与常见报错

博客写，`codex sandbox` 默认把当前工作目录当作一个工作区根。所以 `.vscode` 这种相对工作区根的规则，要在那个目录里测，或者用 `-C` 指过去。

| 现象 | 本文在 Linux 0.171.0 上看到的 | 官方文章里的对应说法 |
|---|---|---|
| 写被标成只读的 `.vscode/settings.json` | `Read-only file system`，退出码 1 | macOS 上是 `Operation not permitted`。那句只属于 macOS |
| 空配置、不写 `-P`，写当前目录的文件 | `Read-only file system` | 博客没有把「不写 `-P`」定义成 `:workspace`。本文也不这么写 |
| 只写 `-C` | 退出码 2，要求 `-P` | 博客的示例同时写了 profile 和命令 |
| `PATH` 上没有 `bwrap` | 限制仍然生效 | 博客写 Codex 自带 `bwrap`，`PATH` 上有兼容版本时优先用系统的。本文没有核对实际是哪一个二进制 |
| 需要用户命名空间但系统禁止 | 本文没有碰到这条失败 | 博客写有些发行版默认禁止用户命名空间，只放行系统 `bwrap`。官方 [Permissions](https://learn.chatgpt.com/docs/permissions) 的 “Scope and enforcement” 说明，若主机阻止 bubblewrap 所需的操作，依赖这些操作的策略就无法运行 |

Windows 的 `codex sandbox uninstall` 只按帮助转述：先停掉使用旧沙箱的程序；如果装了 provisioning 服务，也先停掉；再以管理员运行。它移除机器级账号和网络规则，保留 Codex home。本文没有 Windows 机器，没有执行。

## 参考资料

- OpenAI：[Inside the Codex sandbox](https://openai.com/index/inside-the-codex-sandbox/)（2026-11-18），尤其是权限 profile、命令测试和 stdio MCP 示例。
- 本机复核入口：`codex --version`、`codex sandbox --help`。命令可用不代表沙箱已按期望执行，仍要核对上面的两组结果。
