---
id: codex-cli-background-terminal-recovery
title: "Codex CLI 中断后，后台命令还在跑吗？用 /ps、进程和产物判断要不要重跑"
seo_title: "Codex CLI 中断后后台命令还在跑吗：/ps、进程与产物核对"
description: "Codex CLI 断线、退出或恢复对话后，之前放到后台的命令可能在主机上继续跑。/ps 只展示当前会话的后台终端和最多三行最近的非空输出，unified_exec 未启用时还可能为空；工具会话 ID 不是 PID，/stop 与 /clean 会停掉当前会话的全部后台终端。本文说明怎么在主机上只读核对 PID、启动时间和产物进度，为什么后台任务的退出码要靠 wait 或运行器记录，以及怎么区分执行中、成功、失败和证据不足，再决定要不要重跑。"
lede: "中断的是界面，不一定是主机上那条命令。先确认在哪台机器、进程还在不在、产物有没有继续更新，再决定重跑还是接手。"
url: /guides/codex-cli-background-terminal-recovery
status: published
section: guides
category: K-troubleshooting
topic: 故障排查与恢复
content_type: 排障
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 10
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-26
date_modified: 2026-12-26
verified_on: 2026-12-26
official_ref: https://learn.chatgpt.com/docs/developer-commands
keywords: [Codex CLI 后台终端, Codex /ps, Codex /stop, Codex 中断重跑, Codex 后台命令, Codex resume]
related: [cli-manage-multiple-sessions, codex-cli-slash-commands, codex-service-status-recovery]
howto: true
faq:
  - q: "新会话里 /ps 看不到旧的后台终端，是不是说明它已经停了？"
    a: "不一定。/ps 只展示当前会话的后台终端和最近几行非空输出，恢复对话不代表恢复原来的监控；unified_exec 未启用时，/ps 还可能为空。面板里看不到，不等于主机上的进程已经退出，要去主机上看进程和产物。"
  - q: "能用 /stop 试一下还有没有命令在跑吗？"
    a: "不要。/stop 和它的别名 /clean 会停掉当前会话启动的全部后台终端，是破坏性操作，不是探测手段。只想确认状态，用只读的进程和产物检查。"
  - q: "/ps 里显示的会话 ID 能直接拿去 kill 吗？"
    a: "不能。那是 Codex 的工具或终端会话标识，不是操作系统 PID，而且面板也不保证会显示它。要在主机上用 ps 找到真实 PID，核对启动时间、命令行和父进程之后才能操作。"
  - q: "重新 resume 之后就能接着看之前那条命令的输出吗？"
    a: "不保证。resume 恢复的是此前已保存、当前账号可访问的对话记录；之前终端的输出通道能不能接上以实际界面为准。任务是否还在跑，看主机上的进程和它写的文件。"
  - q: "后台命令跑完后 echo $? 看到 0，是不是说明任务成功了？"
    a: "不是。& 之后立刻取到的 $? 不能代表后台任务的退出码；执行过 echo 后再取 $?，拿到的是 echo 自己的状态。要在原 shell 启动后马上存下 $!，在同一个 shell 里 wait 那个 PID，或用运行器记录的结果；就算退出码是 0，也要验收这一轮的产物。"
---

# Codex CLI 中断后，后台命令还在跑吗？用 /ps、进程和产物判断要不要重跑

> 核对依据：2026-12-26 对照 OpenAI 的 [Developer commands](https://learn.chatgpt.com/docs/developer-commands) 里 `/ps`、`/stop`、`/clean` 的说明，Linux 的 [ps(1) 手册页](https://man7.org/linux/man-pages/man1/ps.1.html)，The Open Group 的 [wait 工具说明](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/wait.html)，以及 openai/codex issue [#70770](https://github.com/openai/codex/issues/70770)。#70770 是一位用户提交的个案，本文没有复现，也没有据此推断成普遍故障。本文没有执行 `/stop`，没有终止任何进程。macOS 的 `ps` 参数与 Linux 有差异，以本机 `man ps` 为准。

终端断了、笔记本合上盖子、Codex 退出，或者你换了一台机器重新 `resume` 一条此前已保存、当前账号可访问的对话，这时候最容易做的动作是“再跑一遍”。先别急。你要回答的其实是三个问题：

1. 那条命令是在**哪台机器**上跑的？
2. 它的**进程**还在不在？
3. 它的**产物**有没有继续前进？

`/ps` 只回答其中一小部分：它展示当前会话的后台终端和最近输出（文档写的是最多三行非空输出），不是系统进程表；`unified_exec` 没启用时，`/ps` 还可能为空。界面上那个工具会话 ID 也不是 PID。恢复对话，不代表恢复了原来的监控。

## 先确认主机和任务

第一步不是敲 `ps`，是先确认在哪儿看。

- 命令是 Codex CLI 在本机终端里执行的，还是你 SSH 到某台服务器、在服务器上启动 Codex 后执行的？后者要去服务器上看。
- 是在容器、开发机还是另一台远程主机里？在笔记本上跑 `ps` 看不到服务器上的进程。
- 任务原本的命令、工作目录、开始时间、预期产物或日志路径，还记得吗？记不得就先从对话记录或日志里找，别凭印象重跑。

把下面四项写在纸上或临时文件里，后面每一步都用得上：

| 项目 | 例子（示意） |
| --- | --- |
| 主机 | `devbox-01`（SSH 登录，交接前脱敏） |
| 目录 | `/srv/app`（示意路径） |
| 原命令 | `./long-task.sh --export --out out/20261226-0910-billing.csv` |
| 预期产物 | `out/20261226-0910-billing.csv`、`out/20261226-0910-billing.log`、`out/20261226-0910-billing.status` |

如果下次希望任务更好查，可以在启动长任务时自己留一份日志，并**马上**记下后台进程号：

```bash
# 每轮用唯一的轮次标识，只用字母、数字和连字符；别让多轮共用日志、状态或产物
run_id=20261226-0910-billing
task_log="out/$run_id.log"
task_status="out/$run_id.status"

# 启动时立刻把 PID 存进变量：$! 是当前 shell 最近一个后台任务的 PID
nohup ./long-task.sh --export --out "out/$run_id.csv" > "$task_log" 2>&1 &
task_pid=$!
printf 'run=%s pid=%s\n' "$run_id" "$task_pid" >> "$task_status"

# 想拿到退出码，要在同一个还活着的 shell 里 wait 这个 PID
task_rc=0
wait "$task_pid" || task_rc=$?   # wait 一返回就立刻取，中间不要再跑别的命令
printf 'run=%s exit=%s\n' "$run_id" "$task_rc" >> "$task_status"
```

`$!` 和 `echo $!` 给出的就是这个后台进程的 PID；这是通用的 shell 做法，不是 Codex 专有功能。Codex 自己启动的后台终端，则要靠主机上的 `ps` 去认。

这段写法有两个容易错的地方：

- **`&` 或 `echo` 之后的 `$?` 不能拿来报任务结果。** 按 [POSIX 2.9.3.1 Asynchronous AND-OR Lists](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html#tag_19_09_03_02)，`&` 后的 `$?` 不能代表后台任务自己的退出码；执行过 `echo` 后再看 `$?`，那是 `echo` 的状态。启动时立刻保存 `$!`，再按 [POSIX `wait`](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/wait.html) 在**原 shell** 里 `wait pid`，或直接读运行器保存的结果。`wait` 只能等当前 shell 的子进程；shell 退出、终端关掉或换了 shell 进程以后，原来那个任务码通常拿不回来，这时只能算证据不足。
- **开了 `set -e` 要当心。** 任务退出码非零时，`wait` 自己也会返回非零；如果把它写成普通命令，脚本可能在记录前就退出。上面先初始化 `task_rc=0`，把 `wait` 放在 `||` 的左侧，非零时立刻赋给 `task_rc`；也可以临时 `set +e`，记录后恢复。

如果任务是用 Codex 的后台终端、CI、任务队列这类运行器启动的，优先用运行器自己记录的退出状态；拿不到就老实写“退出码未知”。不管退出码从哪里来，`0` 只说明进程没有报错退出，**这一轮的产物还要另验**。

## resume 与 /ps 的边界

先把几个容易混的东西分开：

- **`resume`**（`codex resume` 或会话里的 `/resume`）：恢复的是**此前已保存、当前账号可访问的对话记录**，让你接着同一段上下文聊。它不承诺把中断前后台终端的输出通道重新接回来，也不保证你能接管原来的进程。
- **`/ps`**：Developer commands 里的说明是列出后台终端及其最近输出。它只覆盖**当前会话**，不是全机进程表；展示的是后台终端和最多三行最近的非空输出。`unified_exec` 没启用时，`/ps` 可能为空——看不到不代表没有在跑。
- **工具或终端会话 ID**：Codex 界面里用来标识某个终端会话的标识，不是操作系统里能 `kill` 的 PID；面板也不保证会把它显示出来。
- **`/stop`（别名 `/clean`）**：停掉当前会话启动的**全部**后台终端。它会改变机器状态，**不要拿它当探测工具**。

所以“新会话里 `/ps` 看不到”有几种可能：任务已经结束；终端属于上一个会话，恢复后没有重新挂上；`unified_exec` 没启用，`/ps` 本来就是空；或者任务在另一台机器、另一个容器里。不能只看这一眼就下结论。

会话恢复、fork、归档和交接的完整做法见 [Codex CLI 管理多条任务线：resume 恢复长任务、fork 分支、归档与交接](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md)；`/ps`、`/stop` 这组斜杠命令在 [Codex CLI 斜杠命令与快捷键](../01-安装与首次使用/14-斜杠命令与快捷键.md) 里也有速查表。

## 到主机上核对 PID、启动时间和进度

到了对的那台机器，先只读地看。

```bash
# 按命令行里的关键词找候选进程；只看，不结束
ps -axo pid,ppid,lstart,etime,stat,command | grep -F "long-task" | grep -v grep

# 对某个候选再单独看一眼：把 4242 换成上一步查到的 PID
ps -p 4242 -o pid,ppid,lstart,etime,stat,pcpu,command
```

每一项都有用：

- `lstart`：进程的启动时间。把它和你当初开始任务的时间对一下；差得太远，可能是别人起的同名进程，或者是你后来重跑的那一份。
- `etime`：进程已经运行了多久。可以用来反推它是不是中断前那一次。
- `ppid`：父进程。父进程是 shell、终端复用器还是别的管理器，能帮你判断它属于哪个会话。
- `stat`：状态码。按 `ps(1)` 手册页，`R` 是可运行或正在运行，`S` 是可中断睡眠，`D` 是不可中断睡眠，`T` 是已停止，`Z` 是僵尸。**进程还在，不等于任务有进度**：它可能正卡在网络或磁盘等待上。

然后看产物有没有前进。不要只看一次，隔一会儿再看第二次；下面沿用上面的示例轮次，换成你自己的 `run_id`：

```bash
ls -l out/20261226-0910-billing.log out/20261226-0910-billing.csv
tail -n 20 out/20261226-0910-billing.log
```

判断依据是“有没有变化”：日志文件的大小或行数在增长、产物文件的时间在更新、输出目录出现新文件、远端清单里多出了新条目。只有 CPU 占用或“进程存在”一条，不够下结论。

顺带提醒：看日志和贴日志是两件事。日志里可能有令牌、内网地址或客户数据，发给别人或贴进对话前要先脱敏。

## 四种状态，对应四种动作

| 判定 | 证据 | 接下来怎么做 |
| --- | --- | --- |
| 执行中 | PID 还在（不是 `T`/`Z`），日志或产物在两次查看之间明显增长 | 不重跑。等它跑完，或者在原处继续读产物和日志 |
| 成功 | 进程已退出，退出码为 0（来自同一个 shell 的 `wait` 或运行器记录），**并且**这一轮产物完整、验收通过 | 验收产物。不要为了“确认一下”再跑一遍 |
| 失败 | 进程已退出，退出码非 0，或运行器明确报告失败 | 先修原因，再从失败点重跑；有副作用的步骤先确认做没做过 |
| 证据不足 | `/ps` 为空或没有、找不到 PID、没记录退出码、日志没更新，或几项证据互相矛盾 | 不重跑。先补齐主机、目录、日志、产物几项证据 |

“退出码为 0”需要你当时用 `wait` 或在运行器里把结果记了下来；终端断了之后这个值通常已经丢了。别拿 `&` 后面或 `echo` 后面的 `$?` 当任务退出码。没记下退出码时，可以用产物是否完整、日志是否写到结束标记来佐证，但这仍然可能不够，属于证据不足就老实按不足处理。

还有两条判断上的边界：

- **日志里出现一条 error，不等于进程已经退出。** 它可能还在重试，也可能已经处理掉了那次错误。要看进程状态和这一轮的产物。
- **退出码是 0，也不等于这一轮的结果正确。** 产物可能没生成、只写了一半，或者验收条件没满足。只有退出码、日志和产物互相印证，才把结论落到“成功”。

证据互相矛盾时先别重跑，把冲突记下来，再按“证据不足”处理。

如果判定要停掉它：只在确认 PID 确实属于这个任务之后，先发普通终止信号，再复查它是否退出。

```bash
# 仅示例：task_pid 必须是前面用 ps 核对过、确认属于本任务的 PID
printf '将向 %s 发送 TERM\n' "$task_pid"
kill -TERM "$task_pid"
ps -p "$task_pid" -o pid,lstart,stat,command
```

不要把示例里的数字、`/ps` 面板里的会话标识或命令行关键词直接塞进 `task_pid`。不要一上来就 `kill -9`，也不要按关键词用 `pkill -f` 一把梭，可能误伤同名或同目录的其他任务。`kill` 成功只说明信号发出去了，进程是否真的退出还要再看 `ps`。

## 不能贸然重跑的情况

下面这些情况，重跑的代价可能比多等十分钟大：

- **命令有外部副作用**：发消息或邮件、提交订单、扣费、部署、写外部数据库、调用计费 API。重跑可能重复发、重复扣。
- **多个实例会写同一份输出**：同一个 CSV、同一个数据库表、同一个 checkpoint。旧进程还在跑时再开一份，结果可能互相覆盖或冲突。
- **只看到 `/ps` 空了或 PID 没找到**：证据不足时，重跑只是用一种不确定掩盖另一种不确定。
- **证据互相冲突**：退出码是 0 但产物不完整，或者日志报错但进程还在跑。先把冲突核对清楚，别用重跑“洗掉”现场。
- **任务做了大半天**：先确认它是不是已经接近完成；从头来一遍的时间成本最高。
- **服务端故障导致的中断**：这种要分开看。可以先用 [Codex 服务异常怎么查：读 OpenAI 状态页，确认失败任务有没有留下改动](./08-Codex服务异常-看OpenAI状态页并确认失败任务的改动.md) 的步骤，确认失败前已经改到哪一步，再决定从哪儿继续。

一句话：重跑之前，最好先能一句话说清“上一次要么没跑、要么已经失败、要么停在了哪一步”。

## 验收与交接

决定接手或重跑之前，把状态写成一个短块，留给下一条对话或下一位同事。**先脱敏再交接**：主机名、用户名、绝对路径、原命令和参数、日志里的令牌和请求头、客户数据都要换成占位符，别把原始命令行或日志整段贴出去。下面只是结构示意，不是某次任务的真实记录。

```text
任务：导出某月账单（示意，已脱敏）
主机：<host-A>
目录：<workdir>
原命令：<runner> <已脱敏参数> --out <output-dir>/<run-id>.csv
状态判据：轮次 <run-id>，PID <pid>，lstart 2026-12-26 09:10，<output-dir>/<run-id>.log 在 09:17 和 09:22 两次查看时行数都在增长
产物：<output-dir>/<run-id>.csv 尚未生成
结论：执行中，不要重跑
下一步：10 分钟后只读复查该 PID（ps -p）和日志尾部
```

在此前已保存且当前账号可访问的对话里执行 resume，或从这条可访问的对话 fork 出的线程中，把这段贴给它，并明确说：“先只读核对状态，不要重跑，不要结束进程。” fork 或 resume 都不是重新打开一个终端监控，也不保证接管原来的进程；它只会带着可访问的对话上下文，所以主机、PID 和产物的判断要写出来，最好连“谁在什么时候看到的”一起写明。任选一条新的空对话并不会因此读到旧记录。

一个合格的交接至少包含：主机（脱敏）、目录（脱敏）、原命令（脱敏）、开始时间、PID 与 `lstart`、日志或产物路径、当前判定、下一步，以及“重跑前必须确认什么”。

## 核对清单

- [ ] 已经确认命令跑在哪台主机、哪个目录。
- [ ] 没有把 `/ps` 里的工具会话 ID 当成 PID，也没有假定 `/ps` 一定会显示 ID。
- [ ] 没有用 `/stop` 或 `/clean` 做探测。
- [ ] 核对过 PID、启动时间、状态码和产物进度。
- [ ] 没有把 `&` 后的 `$?` 当成任务退出码，也没有把 `echo` 后的 `$?` 当成任务结果；退出码来自原 shell 的 `wait` 或运行器记录。
- [ ] 退出码为 0 时也验了这一轮的产物。
- [ ] 结论落在“执行中 / 成功 / 失败 / 证据不足”之一。
- [ ] 重跑前确认过副作用不会重复、不会和新进程抢同一份产物。
- [ ] 真要停止时只结束核对过的 PID，先 `TERM`，再复查。
- [ ] 已写出脱敏后的状态块。

## 参考资料

- OpenAI 文档：[Developer commands](https://learn.chatgpt.com/docs/developer-commands)（`/ps`、`/stop`、`/clean` 等命令说明）
- Linux man-pages：[ps(1)](https://man7.org/linux/man-pages/man1/ps.1.html)
- The Open Group：[wait](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/wait.html)
- The Open Group：[POSIX 2.9.3.1 Asynchronous AND-OR Lists](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html#tag_19_09_03_02)
- openai/codex issue [#70770](https://github.com/openai/codex/issues/70770)（用户个案，不是普遍故障的证明）
- [Codex CLI 管理多条任务线：resume 恢复长任务、fork 分支、归档与交接](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md)
- [Codex CLI 斜杠命令与快捷键](../01-安装与首次使用/14-斜杠命令与快捷键.md)
- [Codex 服务异常怎么查：读 OpenAI 状态页，确认失败任务有没有留下改动](./08-Codex服务异常-看OpenAI状态页并确认失败任务的改动.md)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
