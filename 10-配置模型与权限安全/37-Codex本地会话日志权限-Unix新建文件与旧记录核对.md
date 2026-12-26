---
id: codex-unix-session-log-permissions
title: "Codex 本地会话日志谁能读？Unix 新建文件权限与旧记录核对"
seo_title: "Codex 本地会话日志谁能读：Unix 0600 新建权限与旧记录核对"
description: "按 2026-12-26 的源码核对，PR #70646 已合入主干：Codex 在 Unix 上新建 rollout 记录和 session_index.jsonl 时请求 0600，新建 rollout 目录请求 0700。创建请求不等于落盘结果：实际权限还受 umask、文件系统和 ACL 影响，能否读取或列名也要逐级看目录的 r/x 与 ACL。旧记录不会被追改；已核过的 0.180.0 与 rust-v0.181.0-alpha.21 未见该模式，alpha.22、alpha.23 有。"
lede: "源码里新文件请求 0600、新 rollout 目录请求 0700；落盘后的实际权限受 umask、文件系统和 ACL 影响，能不能读取或列名还要逐级看目录的 r/x 与 ACL。旧文件和旧目录不会因为升级被追改，先只读核对再决定要不要收紧。"
url: /guides/codex-unix-session-log-permissions
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 解释
source_tag: 官方功能
entry_tags: [CLI, 安全]
difficulty: 进阶
order: 37
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-26
date_modified: 2026-12-26
verified_on: 2026-12-26
official_ref: https://github.com/openai/codex/pull/70646
keywords: [Codex 会话日志, Codex rollout 权限, session_index.jsonl, "0600", "0700", umask, Codex 本地会话记录]
related: [codex-nfs-home-directory, codex-data-controls-training]
howto: true
faq:
  - q: "升级到带 0600 改动的版本，旧会话记录也会自动变成只有我能读吗？"
    a: "不会。新逻辑只作用于新建的文件和新 rollout 目录，已经存在的文件和目录不追改。升级后旧记录的权限停在原样，具体是多少要以当前 ls/stat 为准；上游测试里的 0640/0750 是测试手工设置出来、再验证重开后仍保留的样例，不是旧版本在 umask 022 下的默认结果。"
  - q: "我的 Codex 是 0.180.0 稳定版，新建的记录怎么还是旧权限？"
    a: "截至 2026-12-26 核对，PR #70646 已合入主干；本次核过的 0.180.0 和 rust-v0.181.0-alpha.21 标签里未见这组模式，rust-v0.181.0-alpha.22 和 alpha.23 中都有。具体权限以本机 ls/stat 看到的为准，别把主干改动或预发改动当成 0.180.0 已经包含。"
  - q: "文件是 0600，是不是就没人能读我的会话了？"
    a: "不是。0600 只限制同机其他 Unix 账号；还要看从根目录到文件每一级（包括 CODEX_HOME 的上级）的搜索权限和 ACL。同一账号下运行的程序、root 和特权进程、以及已经复制出去的副本都不受它限制。它也不等于加密，更不决定对话会不会用于训练。"
  - q: "源码写 0600、0700，为什么 ls/stat 看到的不是这个数？"
    a: "源码里是创建时的请求模式，ls/stat 是落盘后的实际权限，还受 umask、文件系统、挂载选项和 ACL 影响。目录的 r 影响能否列名、x 影响能否穿越；要逐级检查到文件，包含 CODEX_HOME 的上级。即使创建时请求 0700，也要先用 ls/stat 确认落盘结果；上级目录是 0755，并不能绕过那个实际只有所有者可进入的 rollout 目录。"
  - q: "Windows 上也这样看权限吗？"
    a: "本文没有核对 Windows。Windows 用另一套 ACL，不看 Unix 的 0600、0700 权限位，不要照搬。"
---

# Codex 本地会话日志谁能读？Unix 新建文件权限与旧记录核对

> 核对依据：2026-12-26 对照 openai/codex 的 [PR #70646](https://github.com/openai/codex/pull/70646)（已合入主干）、提交 [`f8cc658`](https://github.com/openai/codex/commit/f8cc658d4616a071489aa0d2d67a04b57cb20412)、[`rust-v0.181.0-alpha.23` 的 `codex-rs/rollout/src/recorder.rs`](https://github.com/openai/codex/blob/rust-v0.181.0-alpha.23/codex-rs/rollout/src/recorder.rs) 与同目录的 `session_index.rs`、`recorder_tests.rs`，以及 Linux man-pages 的 [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html)、[umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html)。本文只对照源码、上游测试断言和手册页，没有启动真实 Codex 会话，没有读取任何会话内容，也没有在 Windows、NFS、全部配置或模型训练范围上验证；实际权限以本机 `ls`/`stat` 为准。

这篇写给两类人：在多人共用的 macOS 或 Linux 主机上跑 Codex CLI、想知道本地会话记录会不会被别的账号读到的人；以及看到“给会话记录收紧权限”的提交，想确认自己这一版有没有、旧记录怎么办的人。

一句话结论：**PR #70646 已合入 openai/codex 主干。按 2026-12-26 的源码，Unix 上新建 rollout 记录和 `session_index.jsonl` 时请求 `0600`，新建 rollout 目录时请求 `0700`。** 但这是创建请求；落盘后的实际权限以 `ls`/`stat` 为准，还受 umask、文件系统和 ACL 影响。能不能读取内容或列出名字，还要从根目录逐级看目录的 r/x 和 ACL。本次核过的 0.180.0 与 `rust-v0.181.0-alpha.21` 标签里未见该模式，`rust-v0.181.0-alpha.22` 和 `.23` 有；旧记录和旧目录不会因为升级被追改。文件权限只回答“同机其他 Unix 账号能不能读、能不能列名”，不回答“对话会不会用于训练”。

## 记录文件：rollout 和 session_index.jsonl

Codex CLI 会把一次会话的过程写成 JSONL 格式的 rollout 记录，通常放在 Codex home 的 `sessions/` 日期子目录里；同时在 Codex home 里维护一份会话索引 `session_index.jsonl`。两者不是一回事：

- **rollout 记录**：会话过程的记录文件，可能包含你的提示词、命令输出和修改。
- **会话索引 `session_index.jsonl`**：每条记录有 `id`、`thread_name`、`updated_at` 等字段。它不装下整段对话，但会话标题和时间本身也可能值得保护。

Codex home 默认是 `~/.codex`。按 `rust-v0.181.0-alpha.23` 的 `home-dir` 实现，`CODEX_HOME` 未设置或显式为空字符串时都会回退到 `~/.codex`；非空覆盖值必须指向已存在的目录，Codex 会先规范化再使用。本文只讨论 `recorder.rs` 和 `session_index.rs` 这两个写入路径，不把结论扩大到 Codex home 里的其他文件，也不是在说 Codex 的诊断日志目录。

在 Unix（macOS、Linux）上，要分开看三件事：源码请求了什么模式、文件系统实际存了什么模式、当前账号能不能走到并打开它。目录的读权限（r）影响能否列出名字，搜索权限（x）影响能否穿越这一级；从根目录到文件，包含 `CODEX_HOME` 的上级，每一级都要能穿越，最后再看文件的读权限和 ACL。见 [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html)。

| 权限位 | `ls -l` 里的样子 | 含义 |
| --- | --- | --- |
| `0600` | `-rw-------` | 只有文件所有者可读写，同组和其他账号不可读 |
| `0640` | `-rw-r-----` | 所有者可读写，同组可读，其他账号不可读；这是上游重开测试手工设置的样例，不代表所有旧文件 |
| `0700`（目录） | `drwx------` | 只有所有者能进入、列出目录 |
| `0750`（目录） | `drwxr-x---` | 所有者，以及同组，能进入、列出目录；这也是上游重开测试手工设置的样例 |

落盘后文件实际为 `0600`、它所在的 rollout 目录实际为 `0700`，并且路径上没有给其他账号额外放行的 ACL 时，能读到内容的仍然包括：

- 用你这个 Unix 账号运行的程序，例如同步盘客户端、备份工具、编辑器插件，以及同账号下的其他进程。
- `root` 和具备相应特权的进程。
- 之前已经复制走的副本：截图、备份、同步盘里的历史版本，都不受原文件权限约束。

所以“只有文件所有者能读写”说的是文件权限，不等于加密，也不等于只有 OpenAI 能看到。它和“对话是否用于训练”是两套控制，后者见 [Codex 对话会被用来训练吗](./23-Codex对话会被用来训练吗-数据控制与Include-environments.md)。

## 新文件与目录模式：0600、0700 和 umask

PR #70646 已合入主干。按 2026-12-26 核对的源码，Unix 上这几处新建时会请求：

- 新建 rollout 记录文件：请求 `0600`。
- 新建 `session_index.jsonl`：请求 `0600`。
- 新建 rollout 目录：请求 `0700`。

注意，**这是创建时的请求模式，不是 `ls`/`stat` 显示的最终结果**。实际权限还受 umask、文件系统、挂载选项和 ACL 影响，以 `ls`/`stat` 为准。

这里的“请求”是程序调用创建接口时传来的 mode；Rust 的 [`OpenOptionsExt::mode`](https://doc.rust-lang.org/std/os/unix/fs/trait.OpenOptionsExt.html) 和 [`DirBuilderExt::mode`](https://doc.rust-lang.org/std/os/unix/fs/trait.DirBuilderExt.html) 都是创建新对象时的入口。umask 只会在请求模式的基础上**去掉**权限位，不会加回来（见 [umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html)）。所以这组新请求在常见 umask 下落盘不会更松：

| umask | 新建文件（请求 `0600`） | 新建 rollout 目录（请求 `0700`） |
| --- | --- | --- |
| `022` | `0600`，`-rw-------` | `0700`，`drwx------` |
| `077` | `0600` | `0700` |
| `000` | `0600`（不会放宽） | `0700`（不会放宽） |

旧记录不能一概套用这两个数。此前走常规创建的路径时，文件和目录通常请求 `0666`、`0777`；在没有默认 ACL 等因素时，创建时 umask `022` 会留下常见的 `0644`（`-rw-r--r--`）文件、`0755`（`drwxr-xr-x`）目录。这意味着路径可达时，文件甚至不限于同组账号可读。实际仍可能因当时的 umask、ACL、文件系统和之后的修改而不同，要逐项看现状。

上游 [`recorder_tests.rs` 第 201–205 行](https://github.com/openai/codex/blob/rust-v0.181.0-alpha.23/codex-rs/rollout/src/recorder_tests.rs#L201-L205) 的 `0640`/`0750` 是测试调用 `set_permissions` **手工设置**的旧权限样例。测试重开记录后验证模式仍保留，证明的是“不追改已有权限”，不是“旧版在 umask 022 下默认就是 `0640`/`0750`”。

还要注意改动的作用范围：

- 只管新建的文件和新 rollout 目录的创建请求。已经在的 `sessions/`、它的上级目录，以及以前建的文件和目录，都不会因为升级而被 `chmod`。
- 即使 rollout 目录的创建请求是 `0700`，也要看 `ls`/`stat` 的落盘结果。若它实际为 `0700`，上级目录哪怕是 `0755`，其他账号也会在 `0700` 这一级被拦住，**不能因为祖父目录可穿越就认定内容泄露**。列目录里的名字需要这一级的 r，进入并访问其中的文件还需要 x；反之，路径中任何一级缺 x、实际目录不是 `0700`，或者 ACL 另有授权，都要按逐级检查后的有效访问判断。
- 这不是“整个 `~/.codex` 都改了权限”。`config.toml`、认证文件、数据库等不在这次核对的两个写入路径里。

## 重开旧记录：新版本不会回头改旧文件

新逻辑只影响新建。把升级前写下的 rollout 或 `session_index.jsonl` 重新打开，文件仍保留原来的权限，旧目录也一样。上游 `recorder_tests.rs` 先手工把样例设成 `0640`/`0750`，再验证重开后保留，支持的正是“已有权限不被新逻辑追改”这一点。

这意味着：

1. 旧记录的权限由它创建时的请求、umask、ACL 和后续改动共同决定，不能只凭版本号推定。常规创建在没有默认 ACL 等因素、umask 为 `022` 时，往往留下 `0644`/`0755`；路径可达时，同组之外的其他账号也可能读。若现状是 `0640`/`0750`，同组账号在逐级可穿越时可读或列目录；仍要查包含 `CODEX_HOME` 上级在内的每一级和 ACL。
2. 即使换成了带改动的版本，旧记录也不会自动收紧：新会话新建的文件和目录是新模式，旧会话仍是旧模式。
3. 新 rollout 目录的创建请求是 `0700`，但实际权限仍以 `ls`/`stat` 为准。若实际为 `0700`，祖父目录 `0755` 不证明它可被访问：别人在 `0700` 那一级缺 x，就碰不到里面的文件。要逐级看从根到目标路径，包含 `CODEX_HOME` 的上级，并看 ACL。

核对时只需要看元数据，不用打开文件读内容。先确认运行 Codex 的进程实际用的是哪个 Codex home：按该版 `home-dir`，`CODEX_HOME` 未设置或为空字符串时都是 `~/.codex`，非空覆盖值则是规范化后的那个目录。再把一个测试 rollout 的完整路径填进去，从该文件一路向上看到根目录，同时看索引文件。下面的示例为了先核对实际路径，只对未设置 `CODEX_HOME` 回退到 `~/.codex`；遇到显式空字符串会主动停检，并要求先确认后填入绝对路径。示例还会拒绝相对路径和无法解析的目录；只有这些检查通过，才进入只读遍历：

```bash
# 1. 示例只在未设置时回退 ~/.codex；显式空字符串也会停检，先确认实际绝对路径。只选一个测试 rollout。
if [ "${CODEX_HOME+x}" = x ]; then
  codex_home="$CODEX_HOME"
elif [ -n "$HOME" ]; then
  codex_home="$HOME/.codex"
else
  codex_home=""
fi
rollout="$codex_home/sessions/YYYY/MM/DD/rollout-把这里换成单个测试文件名.jsonl"

# 2. 先验证；不是绝对路径就停下，避开 dirname . 的死循环和当前目录的误导。
if [ -z "$codex_home" ] || [ "${codex_home#/}" = "$codex_home" ]; then
  printf '%s\n' 'CODEX_HOME 为空或不是绝对路径，已停止。请按启动 Codex 时的工作目录确认实际目录，再填入绝对路径；不要假定当前 shell 的目录就是它。'
elif [ ! -d "$codex_home" ]; then
  printf '%s\n' 'CODEX_HOME 不存在或无法解析为可访问的目录，已停止。'
elif [ -z "$rollout" ] || [ "${rollout#/}" = "$rollout" ]; then
  printf '%s\n' '测试 rollout 为空或不是绝对路径，已停止。'
elif [ ! -f "$rollout" ]; then
  printf '%s\n' '测试 rollout 不存在或不是普通文件，已停止。'
else
  # 3. 只在验证成功后，沿绝对路径逐级看元数据。
  p="$rollout"
  while :; do
    ls -ld "$p"
    case "$p" in
      /|//) break ;;
    esac
    parent=$(dirname "$p") || break
    if [ -z "$parent" ] || [ "$parent" = "$p" ]; then
      printf '父路径没有前进，停止：%s\n' "$p" >&2
      break
    fi
    p="$parent"
  done

  # 4. 只读：看同目录中那份索引的元数据。
  ls -ld "$codex_home/session_index.jsonl"
fi

# macOS / BSD 可用：stat -f '%Sp %N' <路径>
# GNU/Linux 可用：stat -c '%A %a %n' <路径>
```

上面的检查通过后，才会从文件向上列出日期目录、`sessions`、`CODEX_HOME` 以及它的每一级上级，遇到 `/` 或 `//` 就停止，并由父路径必须前进这一检查兜底。不要拿通配符批量打印其他会话。相对路径（例如 `CODEX_HOME=.codex`）会在示例第一步被拒绝：当前 shell 的目录未必是启动 Codex 时的目录，而且 `dirname .` 会一直是 `.`。遇到这种情况，请按原启动工作目录或进程启动记录确认绝对路径，或取得并解析出绝对路径后再核对。还要分清示例和产品：Codex 的 [`home-dir` 实现](https://github.com/openai/codex/blob/rust-v0.181.0-alpha.23/codex-rs/utils/home-dir/src/lib.rs#L13-L60) 会过滤空字符串，`CODEX_HOME` 未设置或显式为空时都回退到 `~/.codex`，非空覆盖值必须是存在且可规范化的目录；示例则对显式空串也停检，目的是先确认实际绝对路径。若原环境里的 `CODEX_HOME` 是显式空字符串，请先确认启动用户对应的 `~/.codex` 绝对路径再检查，不要为了绕过停检直接在当前 shell 清空变量。

如果路径中有符号链接，还要按 `path_resolution(7)` 检查链接目标上的各级目录。macOS 上如果 `ls -ld` 的结果尾巴带一个 `+`，说明还叠了 ACL，模式位看不全；在遍历中对正在核对的每一级路径改用 `ls -lde "$p"`，只看这个目录项本身和它的 ACL。`-d` 让 `ls` 不列出目录内的会话；这时单凭 `0600` 不能下“只有我能读”的结论。

**优先只做只读核对。** 如果确认是旧文件、旧目录，又确实想收紧，先确认目标绝对路径、确认这个目录没有被别的账号或工具共享，再用你核对过的路径逐个处理；不要假定默认目录，也不要对整个 `~/.codex` 递归：

```bash
# 仅示例：路径要换成你核对过的那一个文件和它自己的目录
chmod 600 "/已核对的绝对路径/rollout-....jsonl"
chmod 700 "/已核对的绝对路径/YYYY/MM/DD"
```

想自己观察“新版本新建时是什么模式”，可以另设一个临时 `CODEX_HOME` 做隔离测试，只查看那一个测试 rollout 和它所在目录的元数据，不要把日常默认目录当测试场。

收紧只影响以后。文件在收紧之前已经被谁读过，权限位不会留下记录，也追不回来；已经同步或备份出去的副本要单独处理。

## 权限和版本核对：谁能读，版本里有没有这项改动

PR #70646 已合入 openai/codex 主干，但“主干有”不等于“每个稳定版都有”。2026-12-26 本次核对过的发布标签只有下面这几个：

| 版本或位置 | 有没有这组新建模式 |
| --- | --- |
| 主干（PR #70646 合入之后，见提交 `f8cc658`） | 有：新建文件 `0600`、新 rollout 目录 `0700` |
| 稳定版 `0.180.0` | 没有看到新模式 |
| `rust-v0.181.0-alpha.21` | 没有看到新模式 |
| `rust-v0.181.0-alpha.22` | 有：新建文件 `0600`、新 rollout 目录 `0700` |
| `rust-v0.181.0-alpha.23` | 有：新建文件 `0600`、新 rollout 目录 `0700` |

这张表只列本次核过的标签，不代表其他版本；也不能因为主干已经合入就推断某个稳定版已经包含。要确认自己这一版，回到上面用 `codex --version` 对照，并用 `ls`/`stat` 看实际权限。

自己核对时按这个顺序：

1. 跑 `codex --version`，把版本号和上表对照，别只看“是最新版”。
2. 用实际的 `CODEX_HOME` 找一个**新建**的 rollout 文件和新 rollout 目录，用 `ls`/`stat` 看**落盘结果**是不是 `0600` 和 `0700`。
3. 再找一个**旧**文件或旧目录，直接看它当前保留的模式；不要预设一定是 `0640`/`0750`。
4. 从目标文件向上，用 `ls -ld` 逐级看每一级目录的权限，包含 `CODEX_HOME` 的上级；分别判断 r 能否列名、x 能否穿越，并注意 ACL 标记 `+`。
5. 源码里的请求位不等于实际权限：最终仍受 umask、文件系统、挂载选项和 ACL 影响。

几条边界别越过去：

- **Windows**：没核对，Windows 用 ACL，不是这套 Unix 模式位。
- **全部配置**：只核对了 rollout 与 `session_index.jsonl` 的写入，不代表 Codex home 里的每个文件都这样。
- **训练与数据控制**：文件权限管不了这个，另见上文的训练控制文章。
- **NFS 共享 home**：多台 Linux 主机通过 NFS 共用同一个 Codex home 时，还有 SQLite 写得坏的问题，那是另一条路径，见 [Codex 共享 NFS 主目录怎么配](../15-故障排查与常见问题/07-Codex共享NFS主目录-SQLite损坏风险与migrate-nfs-db迁移.md)。

## 核对清单

- [ ] 先确认实际 `CODEX_HOME`，别在错误目录里看。
- [ ] 核对 `codex --version` 与上表中的标签，不把主干或预发当成稳定版。
- [ ] 分别检查新建文件和新建 rollout 目录，以及旧文件、旧目录。
- [ ] 用 `ls`/`stat` 看落盘后的实际权限，并从文件向上逐级检查目录、`CODEX_HOME` 的上级和 ACL 标记 `+`；分别看 r 和 x。
- [ ] 只查看元数据，不打印文件内容，也不在终端或 Issue 里贴出会话内容。
- [ ] 优先只读；要收紧旧记录时，确认目录归自己、没有共享用途，再用确认过的绝对路径逐个处理。
- [ ] 不把文件权限当成加密，也不当成训练或上传开关。

## 参考资料

- openai/codex [PR #70646](https://github.com/openai/codex/pull/70646)（已合入主干）
- openai/codex 提交 [`f8cc658d4616a071489aa0d2d67a04b57cb20412`](https://github.com/openai/codex/commit/f8cc658d4616a071489aa0d2d67a04b57cb20412)
- `rust-v0.181.0-alpha.23`：[`codex-rs/rollout/src/recorder.rs`](https://github.com/openai/codex/blob/rust-v0.181.0-alpha.23/codex-rs/rollout/src/recorder.rs)、同目录的 `session_index.rs`，以及[保留旧权限样例的 `recorder_tests.rs`](https://github.com/openai/codex/blob/rust-v0.181.0-alpha.23/codex-rs/rollout/src/recorder_tests.rs#L201-L205)
- `rust-v0.181.0-alpha.23`：[`codex-rs/utils/home-dir/src/lib.rs`](https://github.com/openai/codex/blob/rust-v0.181.0-alpha.23/codex-rs/utils/home-dir/src/lib.rs#L13-L60)（`CODEX_HOME` 空值回退、默认目录与存在性检查）
- Linux man-pages：[path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html)、[umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html)
- Rust 标准库：[`OpenOptionsExt::mode`](https://doc.rust-lang.org/std/os/unix/fs/trait.OpenOptionsExt.html)、[`DirBuilderExt::mode`](https://doc.rust-lang.org/std/os/unix/fs/trait.DirBuilderExt.html)
- [Codex 对话会被用来训练吗](./23-Codex对话会被用来训练吗-数据控制与Include-environments.md)
- [Codex 共享 NFS 主目录怎么配](../15-故障排查与常见问题/07-Codex共享NFS主目录-SQLite损坏风险与migrate-nfs-db迁移.md)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
