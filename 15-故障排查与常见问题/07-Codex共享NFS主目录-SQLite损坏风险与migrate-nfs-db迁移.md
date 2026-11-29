---
id: codex-nfs-home-directory
title: "Codex 共享 NFS 主目录怎么配：为什么会损坏 SQLite，用 codex migrate-nfs-db 迁移，批量任务把数据库放本地"
seo_title: "Codex 共享 NFS 主目录：SQLite 风险与 migrate-nfs-db"
description: "多台 Linux 主机经 NFS 共享 Codex home 时，同时用 WAL 打开 SQLite 会损坏库。本文说明改用 DELETE、用 migrate-nfs-db 迁移，以及批量任务把数据库放在本机目录。"
lede: "交互会话可以继续共用一份 home，但 SQLite 不能在多台机器上同时用 WAL 写。先停掉所有 Codex，再在一台主机上迁移。"
url: /guides/codex-nfs-home-directory
status: published
section: guides
category: K-troubleshooting
topic: 故障排查与恢复
content_type: 排障
source_tag: 官方功能
entry_tags: [CLI, App]
difficulty: 进阶
order: 7
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-29
date_modified: 2026-11-29
verified_on: 2026-11-29
tested_cli_version: 0.172.0
official_ref: https://learn.chatgpt.com/docs/environments/network-file-systems
keywords: [Codex NFS, codex migrate-nfs-db, Codex SQLite, CODEX_SQLITE_HOME, Codex 共享主目录]
related: [codex-cli-commands-cheatsheet, codex-app-server-remote, codex-doctor, codex-config-toml-cheatsheet]
howto: true
faq:
  - q: "只有一台 Linux、家目录在本机磁盘上，要跑迁移吗？"
    a: "官方这篇针对的是多台 Linux 主机通过 NFS 共享同一个 Codex home。本机 ext4 或同类本地文件系统不在那条损坏路径上。2026-11-29 在 ext4 上只看了帮助，并在确认提示处取消，没有改任何数据库。"
  - q: "rollout 的 jsonl 也会一起坏吗？"
    a: "官方写 rollout-*.jsonl 可以放在 NFS 上，因为每个文件一次只有一个进程在写。迁移 SQLite 时这些文件留在原地。它们不能恢复 goals 和记忆处理状态这类只在数据库里的内容。"
  - q: "Skipped logs database 是失败吗？"
    a: "官方写：先看这个日志库在哪。已经在本地盘上就不用再处理。如果它在 NFS 上，确认它已经是 DELETE 日志模式，或者在另一台主机打开 Codex 之前把它挪到本地盘。"
  - q: "批量 codex exec 能不能和交互会话共用同一个 SQLite？"
    a: "官方建议不共用。不需要交互历史时，把任务的 Codex home 放在 worker 的本地盘。会话文件必须留在 NFS 上时，给每个任务单独的 CODEX_SQLITE_HOME，指到该主机的私有本地目录。"
---

# Codex 共享 NFS 主目录怎么配：为什么会损坏 SQLite，用 codex migrate-nfs-db 迁移，批量任务把数据库放本地

> 本文在线版：[codexguide.io/guides/codex-nfs-home-directory](https://codexguide.io/guides/codex-nfs-home-directory)

> 核对依据：OpenAI 文档 [Run Codex with an NFS home directory](https://learn.chatgpt.com/docs/environments/network-file-systems)（2026-11-29 阅读 Markdown 版）。辅助对照同一天的 [Environment variables](https://learn.chatgpt.com/docs/config-file/environment-variables)、[Developer commands](https://learn.chatgpt.com/docs/developer-commands)、[Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)，以及 GitHub Release [rust-v0.166.0](https://github.com/openai/codex/releases/tag/rust-v0.166.0)（`published_at` 为 `2026-10-29T19:47:53Z`）里的 #56552、#57225、#57226、#57357。Linux 上 `@openai/codex@0.172.0` 的 `codex --version` 为 `codex-cli 0.172.0`。`codex migrate-nfs-db --help`、`codex app-server daemon --help`、`codex exec --help` 和空配置下的 `codex features list` 都跑过。迁移命令本身在确认提示处取消。磁盘是本机 ext4，不是 NFS。没有登录，没有配第二台主机，没有新增图片。

多台 Linux 主机通过 NFS 共用一个 Codex home（默认 `~/.codex`）时，如果它们同时用 WAL 打开同一份 SQLite，数据库会被弄坏。交互使用，包括 CLI 和 [经 SSH 使用 Codex app](https://learn.chatgpt.com/docs/remote-connections)，按官方步骤把已有的 home 迁走。互相独立的批量任务则把每台机器的 Codex home 或 SQLite 目录留在本地盘。

命令在速查表里的位置，见 [Codex CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)。`CODEX_HOME` 和 `CODEX_SQLITE_HOME` 的字段说明，见 [config.toml 与环境变量速查](../16-图解与速查/02-Codex-config.toml常用字段与环境变量速查.md)。后台 app server 怎么监听，见 [Codex 远程终端](../12-官方工具与集成/31-Codex远程终端-app-server-listen与codex-remote连接.md)。

## 先说结论

需要看这篇的是：几台 Linux 的家目录或 Codex 状态目录挂在同一块 NFS 上，而且会有人同时开 Codex。单机、数据库文件在本地磁盘上的日常使用，不走这条迁移。

官方给出的处理是四步：核对每台主机的版本和 SQLite 目录，并请存储管理员确认跨主机锁；停掉所有 Codex；只在一台主机上跑 `codex migrate-nfs-db`；到另一台主机上恢复一条熟悉的对话，确认上一轮还在。批量 `codex exec` 如果用不到你的交互历史，就不要去碰这份共享库。

2026-11-29 的 `codex-cli 0.172.0` 帮助里，`migrate-nfs-db` 仍标着 `[experimental]`，说明是把配置的 SQLite 数据库就地迁到 DELETE 模式。本文的工作目录在 ext4 上，`findmnt -T` 显示的文件系统类型是 `ext4`，不是 `nfs` 或 `nfs4`。因此下面引用的迁移输出只说明帮助文本和确认提示，不代表一次 NFS 迁移已经完成。

## 为什么 NFS 会弄坏 SQLite

Codex app 和终端界面用 SQLite 索引来列出对话。这些库还保存 goals 和记忆处理状态。在本地盘上，Codex 通常使用 WAL。WAL 需要进程之间共享一块内存。不同主机上的进程做不到这一点。

Codex 检测到 Linux NFS 时，会用回滚日志模式（`DELETE`）创建数据库。这种模式靠文件锁，而不是靠那块共享内存。已经是 WAL 的库，要在从另一台主机打开之前先迁移。

对话事件另外写在 `rollout-*.jsonl` 里。官方写，这些文件已经可以放在 NFS 上，因为每个 rollout 一次只有一个进程在写。迁移 SQLite 不会搬走它们。官方同时写明：会话 rollout 是分开的文件，不能恢复数据库里的全部状态。

0.166.0 的 Release 说明里，和这条行为对应的四条是：

- #56552：在 NFS 上用 DELETE 日志模式初始化 SQLite
- #57225：为 NFS 上的 DELETE 日志模式增加托管强制
- #57226：在共享文件权限下允许 NFS 数据库迁移
- #57357：NFS 数据库迁移没有找到数据库时要报告

这四条是 2026-10-29 发布的 0.166.0 说明里的标题。NFS 文档把「带有 `codex migrate-nfs-db` 的构建」举例为 Codex CLI 0.166.0。本文核对命令时用的是 0.172.0，子命令还在。

## 迁移前检查

官方的第 1 步：

1. 在每台主机上跑 `codex --version`，包括任何 SSH 后端。使用带 `codex migrate-nfs-db` 的构建。
2. 确认使用这份共享 home 的所有主机，用的是同一个 [SQLite 目录](https://learn.chatgpt.com/docs/config-file/environment-variables#core-locations)。
3. 请存储管理员确认：一台主机上持有的文件锁，会挡住另一台主机上的冲突锁。挂载做不到这一点时，把 SQLite 留在本地。
4. 迁移过程中，不要设置或更改 SQLite home，也不要改日志目录。

环境变量页写：`CODEX_HOME` 的默认值是 `~/.codex`，设置之后该目录必须已经存在。`CODEX_SQLITE_HOME` 决定 SQLite 状态放在哪，默认等于 `CODEX_HOME`；配置项 `sqlite_home` 优先于这个变量。相对路径按当前工作目录解析。

0.172.0 的 `codex migrate-nfs-db --help` 在用法说明之后还有三句：

```text
Stop SQLite clients on every host and keep them stopped through cutover.
The NFS mount must support cross-client POSIX locks (no nolock/local_lock=all).
This command replaces configured databases in place and retains their WAL backups.
```

`nolock` 和 `local_lock=all` 出现在这条帮助里。NFS 文档正文要求管理员确认跨主机锁，没有写这两个挂载选项的名字。核对挂载时，以管理员在你们这套存储上的结论为准，不要只凭帮助里的两个词判断一块已经在用的盘。

`--staging-dir` 的帮助是：使用一个放得下数据库和 WAL 文件的本地目录，默认是系统临时目录，这次帮助印出的默认值是 `/tmp`。文档的 FAQ 写，本地暂存空间不够时，选一个空间够的主机本地目录，用绝对路径传给 `--staging-dir`。

## 停掉所有 Codex

文档把这一步标成必须先做：结束正在进行的回合，关掉 app 和 CLI，停掉使用这份 home 的远程 app server、后台 daemon 和定时任务。在迁移完成之前，每台主机都保持停止。并发写入会损坏数据库，并丢掉对 goals 或记忆的修改。

daemon 模式下，CLI 连到一个在会话之间继续运行的后台服务器。它的 Unix 套接字只在启动它的那台主机上可用。文档建议，主机之间用 NFS 共享 Codex home 时，不要带 daemon 运行 CLI。每台跑着 daemon 的主机上执行：

```bash
codex app-server daemon stop
```

2026-11-29 的 `codex app-server daemon --help` 列出的子命令包括 `start`、`restart` 和 `stop`。`stop` 的说明是停掉本地 app server daemon。本文没有启动过 daemon，所以没有执行 `stop`。

为了不让 CLI 再把它拉起来，在共享的 `config.toml` 里把 `daemon_auto_start` 设为 `false`：

```toml
[features]
daemon_auto_start = false
```

空配置下，0.172.0 的 `codex features list` 有一行 `daemon_auto_start                        stable             true`。本文没有把该键写成 false 再列一次，所以只记录默认有效值是 true。

单次 CLI 会话可以加 [`--no-daemon`](https://learn.chatgpt.com/docs/developer-commands)。文档写这个旗标也会绕过已经在跑的 daemon。0.172.0 的 `codex --help` 对 `--no-daemon` 的说明是：`Run without the shared background server, even if it is already running`。同一份帮助写明 `codex agents` 不支持 `--no-daemon`。`codex remote-control --no-daemon` 是另一条命令上的旗标，文档写它只适用于不带子命令的 `remote-control`，不要和 `start`、`stop`、`pair` 叠在一起。

## 跑迁移并验证

只在一台 Linux 主机上、对一份共享 home 跑迁移。用这份 home 的所有者账号和通常的配置。其他主机上的 Codex 保持停止，直到迁移结束。

```sh
codex migrate-nfs-db
```

2026-11-29 在本机 ext4、独立且为空的 `CODEX_HOME` 里不带参数跑了一次。程序先打印：

```text
WARNING: This operation is unsafe under concurrency.
Stop all Codex instances on every host that uses these databases.
Keep them stopped until the migration completes successfully.
Replacement files belong to you; the original owner, group, and extended ACLs are not copied.
This can remove another user's access even when file permissions are 0600.
Original files remain in a private backup directory.
You need write access to the database directory and its migration lock.
Continue? [y/N]:
```

这次没有输入 `y`。结果是 `Error: Migration cancelled. No databases were changed.` 输出里没有出现 `Migrated database:`、`WAL backup:`、`Already in DELETE mode:` 或 `No databases found.`。这是一次在本地盘上取消的确认，不是 NFS 上的成功迁移。

文档写，每份数据库会打印 `Migrated database:` 和 `WAL backup:`，或者 `Already in DELETE mode:`。如果你们依赖组权限或扩展访问规则，在重新打开客户端之前核对这些权限。帮助里的警告也写了：替换后的文件属于执行迁移的人，原来的 owner、group 和扩展 ACL 不会被复制。

如果输出是 `Skipped logs database`，先看它的位置。日志库已经在本地盘上，就不用再处理。它在 NFS 上时，确认使用 `DELETE`，或者在另一台主机重新打开 Codex 之前把它挪到本地盘。`log_dir` 已经设置过时，命令会跳过日志库。共享那份库之前，同样要确认它是 `DELETE`，或继续放在本地盘。

迁移成功之后，用同一个用户在另一台主机上打开同一个项目。在 app 里恢复一条熟悉的对话，或运行：

```bash
codex --no-daemon resume
```

检查上一轮还在，并且可以继续。本文没有第二台主机，也没有已登录的会话可以恢复。

## 可选：日志放本地

文档把这一步标成迁移之后的可选项，并建议做。诊断日志用来查错误和启动变慢。写到本地可以减少 NFS 上的流量。

在每台主机上建一个只属于该用户、可写的日志目录，把用户 `config.toml` 里的 `log_dir` 设成绝对路径。文档里的例子是：

```toml
log_dir = "/var/local/codex/alice/logs"
```

新日志进这个目录。旧日志留在原地。

如果托管配置里设置了 `sqlite_home`，SQLite 日志库仍留在那个被要求的目录里，即使你另外写了 `log_dir`。细节在[托管配置](https://learn.chatgpt.com/docs/enterprise/managed-configuration)。本文没有写 `log_dir`，也没有 `/etc/codex` 下的托管文件。

## 团队统一强制

要在一批主机上强制日志模式，先停掉使用受影响 home 的所有客户端。设置的名字里带 `unsafe`，是因为在另一台主机还在写的时候转换数据库，会把库弄坏。

客户端都停了之后，在这些主机的 `/etc/codex/requirements.toml` 里加入：

```toml
unsafe_enforce_sqlite_journal_mode = true
```

这项作用于配置所及主机上的每个用户。用户下次打开 Codex 时，它会在 NFS 上为写入而打开现有 WAL 库，并自动迁移。对每一份共享 home，等一台主机上的迁移结束，再让其他主机重新连上。迁移失败时，让其他客户端保持停止，按下面的恢复步骤处理。

本文没有 root 权限去写 `/etc/codex/requirements.toml`，没有启用这个键。

## 批量任务怎么放数据库

无人值守的任务如果不需要你的交互会话历史，用 [`codex exec`](https://learn.chatgpt.com/docs/non-interactive-mode)，并把 Codex home 放在 worker 的本地盘。会话文件必须留在 NFS 上时，为每个任务设置私有的、在该主机本地的 `CODEX_SQLITE_HOME`，避免多个 worker 争同一份数据库。

官方把两种需求分开：

- **要留下对话记录。** 每个任务一个私有、可长期保留的 `CODEX_HOME` 放 rollout，一个私有、在主机本地的 `CODEX_SQLITE_HOME` 放数据库。worker 的索引和你的交互索引是分开的。任务结束后还要查看的话，rollout 留在 `$CODEX_HOME/sessions/`。
- **只要结果。** 把任务 home 放在本地盘，并运行 `codex exec --ephemeral`。它不保存可恢复的会话。用 `-o` 把最终回复写到持久文件，或用 `--json` 把事件流交给任务运行器。

需要 rollout 的任务，由调度器创建两个目录，并为任务 home 准备认证和配置。把示例路径换成这次任务的持久 Codex home，以及 worker 本地的 SQLite 目录。托管或配置里的 `sqlite_home` 优先于 `CODEX_SQLITE_HOME`。

文档中的示例是：

```sh
CODEX_HOME="/mnt/nfs/codex/jobs/job-1234" \
CODEX_SQLITE_HOME="/var/local/codex/jobs/job-1234" \
  codex exec "Summarize this repository's build steps."
```

非交互模式页写，`--ephemeral` 用于不想把会话 rollout 文件持久化到磁盘的时候，并给出：

```bash
codex exec --ephemeral "triage this repository and suggest next steps"
```

同一页写，只要最终消息时用 `-o <path>` / `--output-last-message <path>`，最终消息会写入文件，同时仍打印到标准输出。`--json` 时标准输出变成 JSONL，事件类型包括 `thread.started`、`turn.started`、`turn.completed`、`turn.failed`、`item.*` 和 `error`。

0.172.0 的 `codex exec --help` 对这三项的原文是：`--ephemeral` 为 `Run without persisting session files to disk`；`--json` 为 `Print events to stdout as JSONL`；`-o, --output-last-message <FILE>` 为 `Specifies file where the last message from the agent should be written`。帮助把 `--ephemeral` 说成 session files，文档把同一旗标说成 session rollout files。本文没有对一份已有会话同时比较「帮助说的 session files」和「磁盘上哪些 rollout 还在」，所以不把两句收成一个文件清单。

同一份帮助还写，`--trust` 即使和 `--ephemeral` 一起用也会持久化，并且不会覆盖已经被明确标成不受信任的项目。非交互模式页写默认的 `codex exec` 跑在只读沙箱里。那是权限边界，不是 NFS 路径。本文没有执行 `codex exec`。

## 排障与恢复

**`cannot open source database exclusively`。** 文档写，这条迁移错误表示 Codex 锁不上数据库。另一台客户端在本地盘上也会造成同样的情况。在 Linux 上对受影响数据库的路径运行：

```bash
findmnt -T "$DB_PATH"
```

如果报告 `nfs` 或 `nfs4`，到每台主机上检查还有没有写入者，并请存储管理员确认这块挂载的跨主机锁。停掉剩余客户端后再试。2026-11-29 对测试用的 `CODEX_HOME` 跑 `findmnt -T`，类型是 `ext4`。没有看到这条锁错误。

**`No databases found.`** 文档写，去看拥有这份 home 的用户实际生效的 SQLite 目录。暂存空间不够时用 `--staging-dir`。本文取消在确认提示，没有走到这句。

**迁移失败之后。** 文档的恢复顺序是：让其他客户端保持停止。保存完整错误、数据库路径和打印出来的备份路径。有的库可能已经迁完。把原始数据库和它的附属文件一起留在备份目录里。锁或空间的问题解决之后，在同一台主机上再跑 `codex migrate-nfs-db`。如果是完整性错误，或替换文件不见了，先在副本上工作，再决定要不要还原。会话 rollout 可以帮助重建对话历史。只存在于 SQLite 的状态，包括 goals，需要一份完整的数据库才能恢复。

在另开一个 CLI 会话之前，确认托管存储设置不会把写入再指回受影响的 home。然后在本地盘的临时目录里启动 Codex。新的 home 可能要求重新登录。文档给出的命令是：

```sh
recovery_home=$(mktemp -d /tmp/codex-nfs-recovery.XXXXXXXX) &&
  CODEX_HOME="$recovery_home" CODEX_SQLITE_HOME="$recovery_home" \
  codex --no-daemon --sandbox read-only \
    "Help me recover a failed Codex NFS migration, run `$ codex doctor` to get the information about corrupted databases. Backup paths for databases should be in the original database with `_wal_migration_backup` in the end of the file. Ask user for the original error. Plan a recovery using copies and leave the originals untouched."
```

上面这段按文档原样引用。本文没有制造一次失败的迁移，所以没有执行它。`codex doctor` 能收集安装、配置和登录一类诊断，用法见 [Codex doctor 自检](./04-Codex-doctor自检-安装配置登录与网络排查.md)。它不会把一份已经损坏的 SQLite 自动改回 DELETE 模式。

## 常见问题

**迁移时能不能改 `CODEX_SQLITE_HOME`？** 文档写，迁移过程中不要设置或更改 SQLite home 和日志目录。批量任务用独立的 `CODEX_SQLITE_HOME`，指的是任务开始时就分开，不是在 `migrate-nfs-db` 跑到一半时把路径换掉。

**`Already in DELETE mode:` 还要再迁吗？** 文档把它和 `Migrated database:` 并列，作为每一份库可能打印的结果之一。已经是 DELETE 的库会得到这句，而不是再迁一次。本文没有一份 WAL 库可以对照这句的前后文件。

**共享 home 上还要开 daemon 吗？** 文档的建议是不要。套接字只在启动 daemon 的那台主机上可用，而后台进程会在你以为 CLI 已经退出之后继续碰这份库。交互时用 `--no-daemon`，并在共享配置里把 `daemon_auto_start` 设为 false。远程 app server 如果也使用这份 home，同样要在迁移前停掉。

## 参考资料

- [Run Codex with an NFS home directory](https://learn.chatgpt.com/docs/environments/network-file-systems)
- [Environment variables](https://learn.chatgpt.com/docs/config-file/environment-variables)（`CODEX_HOME`、`CODEX_SQLITE_HOME`）
- [Developer commands](https://learn.chatgpt.com/docs/developer-commands)（`--no-daemon`、daemon、resume）
- [Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)（`--ephemeral`、`-o`、`--json`）
- [rust-v0.166.0](https://github.com/openai/codex/releases/tag/rust-v0.166.0)（#56552、#57225、#57226、#57357）
- [Codex CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)
- [config.toml 与环境变量速查](../16-图解与速查/02-Codex-config.toml常用字段与环境变量速查.md)
- [Codex doctor 自检](./04-Codex-doctor自检-安装配置登录与网络排查.md)
