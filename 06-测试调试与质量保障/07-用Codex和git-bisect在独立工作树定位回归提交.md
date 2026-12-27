---
id: codex-git-bisect-regression
title: "用 Codex 和 git bisect 定位回归：在独立工作树找出第一个出错的提交"
seo_title: "Codex 排查回归：用 git bisect 在独立工作树找第一个出错的提交"
description: "让 Codex 写一份放在检出目录之外的判定器，在单独创建的 git worktree 里做 git bisect：先复验一好一坏两端，再自动二分，用 125 跳过不可测提交，注意 126/127 的误判，最后复测父子提交、留 log、reset 并清理工作树。本文在一台 macOS 的 git 2.39.5 上用离线小仓实际验证了这些步骤。"
lede: "git bisect 只负责缩小范围：先把判定器写到检出目录之外，在独立工作树里确认两端一好一坏，再让 git bisect run 找出第一个出错的提交。"
url: /guides/codex-git-bisect-regression
status: published
section: guides
category: D-project-dev
topic: 开发、测试与代码协作
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 7
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-27
date_modified: 2026-12-27
verified_on: 2026-12-27
official_ref: https://git-scm.com/docs/git-bisect
keywords: [Codex 排查回归, git bisect run, git worktree, 退出码 125, git bisect reset]
related: [codex-git-status-diff-log-blame, worktree-parallel-chats, codex-fix-reproducible-bug]
howto: true
faq:
  - q: git bisect 能直接告诉我哪一行代码坏了、为什么坏吗？
    a: 不能。它按二分查找定位「第一个让判定器从通过变成失败的提交」，相当于把需要检查的提交从一长串缩到一两个；根因还要看这个提交的 diff 和相关代码。本文把它和 Codex 的读代码能力分开写。
  - q: 为什么要另开一个 worktree，直接在原工作区 bisect 不行吗？
    a: 可以，但 bisect 会不断 checkout 旧提交。单独建一个 detached HEAD 的 worktree，原工作区仍停在你自己的分支上，未提交改动也不受影响；结束后把 worktree remove 掉即可。注意同一个分支不能同时在两个 worktree 里被检出。
  - q: 判定器脚本为什么要放在仓库外面？
    a: git-bisect 文档明确建议把 test.sh 和 check_test_case.sh 放在仓库外，避免 bisect 切换提交时和脚本互相干扰。脚本在仓库外，bisect 的 checkout 不会覆盖它，也不需要把它提交进历史。
  - q: 退出码 125、126、127 分别是什么意思？
    a: 按文档：0 是通过（good/old）；1–127 除 125 之外是失败（bad/new）；125 表示这个提交无法判定，会被跳过。126 和 127 在 POSIX shell 里分别代表不可执行和找不到命令：Git 在第一次运行时会拿已知 good 的提交复验，发现同样返回 126/127 会报 bogus exit code 并中止；但如果只在某个中间提交返回 127，它会被当成 bad，导致误判，所以脚本要自己检查依赖并用 125 表态。
  - q: git bisect run 的退出码 0 表示测试全通过了吗？
    a: 不是。它表示 bisect 过程成功结束并给出了 first bad commit。判定器在中间提交上的 0/1 才是单次测试的结论。
---

# 用 Codex 和 git bisect 定位回归：在独立工作树找出第一个出错的提交

> 实测范围：2026-12-27，在 macOS 上用 `git version 2.39.5 (Apple Git-154)`，在 `/tmp` 下新建的离线小仓里完成全部步骤，没有联网、没有碰任何真实项目。小仓的仓库名、提交和输出都来自这次实验；文中引用 git-bisect 与 git-worktree 官方手册，以及 ChatGPT Learn 的 Worktrees 文档。**没有用真实 Codex 会话**去执行这些命令：下面的流程示例是把这份任务交给 Codex 时要求它照做并交付证据的步骤。

## 适用范围

`git bisect` 适合这样的回归：

- 你有一个**已知好**的旧提交和一个**已知坏**的新提交（用分支名、tag 或短 SHA 都行），坏的现象在这段历史里是「从某个提交开始就坏，此后一直坏」；
- 有一个能对任一提交给出通过／失败的自动判定器（测试、构建产物检查、脚本断言都算）；
- 历史大致线性，或者你愿意用 `--first-parent` 只看主干合并。

它做的是二分查找：每次 checkout 一个候选提交、跑一遍判定器，把区间折半，最后报出**第一个**出错的提交（`refs/bisect/bad` 会指向它）。它不负责解释「为什么错」——拿到这个提交后，看它的 diff、读相关代码，才是找根因。

两种常见的不适用：测试是随机的（同一提交时好时坏），或者失败不是单调的（中途坏了后来又修好、或者只在某些环境坏）。这时二分出来的「第一个坏提交」可能没有意义，需要先把判定器稳定下来，或改用别的排查方法。

## 工作树与两端复验

不要把主工作区拿来反复 checkout。先用 `git worktree add` 建一个**临时、detached** 的工作树：

```bash
# 从坏提交处开一个独立的 detached 工作树
git worktree add --detach /tmp/bisect-wt <bad>

# 确认它是独立工作树，不是新分支
git worktree list
git -C /tmp/bisect-wt status -sb
```

git-worktree 文档的说明是：一个仓库有一个主工作树和零个或多个链接工作树，`git worktree add -d <path>` 会以 detached HEAD 建一个「不属于任何分支」的临时工作树，适合做实验和测试而不打扰现有开发。ChatGPT Learn 的 Worktrees 文档也写，Codex 的 worktree 默认就是 detached HEAD，并提醒「同一分支一次只能在一个工作树里检出」。所以这里的临时工作树用 `--detach`，**不要**去检出你正在开发的那个分支。

在主工作区内做动工之前，先**复验两端**，不然二分没有意义：

```bash
cd /tmp/bisect-wt
git checkout <good>   && python3 /tmp/bisect-check.py ; echo "good exit=$?"
git checkout <bad>    && python3 /tmp/bisect-check.py ; echo "bad exit=$?"
```

我这次的小仓里，good 端 `total(100)` 返回 `100`（退出码 0），bad 端返回 `99`（退出码 1）——两端一好一坏，才进入下一步。

## 判定器

判定器是一段能对「当前检出的代码」给出三种结论的脚本：**0 通过、1 失败、125 无法判定**。把它放在**检出目录之外**（例如 `/tmp/bisect-check.py`），由它去读当前工作目录里的代码。

本次实验用的最小判定器（Python 版，只有十几行）：

```python
import importlib.util, os, sys

path = os.path.join(os.getcwd(), "price.py")
if not os.path.exists(path):
    print("SKIP: price.py missing"); sys.exit(125)

spec = importlib.util.spec_from_file_location("price", path)
mod = importlib.util.module_from_spec(spec)
try:
    spec.loader.exec_module(mod)
    got = mod.total(100)
except Exception as exc:
    print("SKIP: import failed:", exc); sys.exit(125)

print("total(100) =", got)
sys.exit(0 if got == 100 else 1)
```

要点：

- 读 `os.getcwd()`（bisect 会在工作树里运行命令），不写死路径；
- 环境缺依赖、模块导入失败 → `125`（跳过），不要被判成「代码错了」；
- 只对「这次要验证的行为」下结论，其余失败不要混进来；
- 文档也建议判定脚本放在仓库外，避免 bisect 切换提交时和脚本互相影响。

交给 Codex 的输入应是：现象、复现命令、期望值与方差（比如「`total(100)` 应返回 `100`」），让它来写并跑这个判定器；而不是让它逐个提交「凭感觉」判断好坏。

## 手动与自动二分

手动模式适合刚开始、想看懂 git 在做什么：

```bash
git bisect start <bad> <good>   # 坏提交在前、好提交在后
# git 会 checkout 一个中间提交，跑判定器
git bisect good   # 若通过（退出码 0）
git bisect bad    # 若失败（1–127，非 125）
git bisect skip   # 若这个提交无法判定
```

想把它记下来用 `git bisect log`；也可在命中后 `git bisect reset [<commit>]` 回到开始前的提交（`git bisect reset bisect/bad` 可停在第一个坏提交）。`git bisect replay <logfile>` 可以把一次日志重放成同样的过程。

自动模式只需一行：

```bash
git bisect start <bad> <good>
git bisect run python3 /tmp/bisect-check.py
```

在本次小仓（7 个提交）里，手动确认两端后用 `git bisect run` 跑了两次判定（c3 返回 bad，c2 返回 good）。下面是整理后的输出，判定脚本的路径统一写作前文的 `/tmp/bisect-check.py`：

```text
running  'python3' '/tmp/bisect-check.py'
total(100) = 99
Bisecting: 0 revisions left to test after this (roughly 1 step)
running  'python3' '/tmp/bisect-check.py'
total(100) = 100
b70007f7c24060bd1672f044b9983f0dcb0a8632 is the first bad commit
commit b70007f7c24060bd1672f044b9983f0dcb0a8632
    c3 regression: off by one
```

注意 `git bisect run` 本身退出码是 0 —— 这只说明二分完成，并不表示测试都通过。

使用 `--no-checkout` 时 bisect 不 checkout 文件，只更新 `BISECT_HEAD` 引用（适合判定不需文件树的场景）；`--first-parent` 只沿第一父提交走，用于「合并本身是好的，但被合并分支里有坏提交」的情况。

## 不可测与多候选

**125 跳过**。在第二个离线小仓里，我把 c2 设计成「模块被挪走，判定器找不到 `price.py`」。判定器按约定 exit 125 后，bisect 记下 `# skip: ... c2 untestable`，继续测试 c3（good），最后仍报出正确的 c4：

```text
# bad: [191d96f...] c4 bad A: off by one
# skip: [aa3e096...] c2 untestable: module moved
# good: [149a3d0...] c3 good: module back
# first bad commit: [191d96f...] c4 bad A: off by one
```

**126／127 的防误判**。git 文档写：0 是 good，1–127（除 125）是 bad，其他退出码会中止 bisect；126 和 127 是 shell 表示「不可执行」「找不到命令」的状态。实测 Git 2.39.5 的行为比文档更细：

- 把整个命令换成总会 exit 127 的脚本，第一次运行后 git 会拿已知 good 的提交复验，输出 `error: bogus exit code 127 for good revision` 并中止（退出码 1）；
- 换成不可执行的脚本，同样得到 `error: bogus exit code 126 for good revision`；
- **但是**，如果判定器只在某个**中间提交**返回 127（本次用缺少 `price.py` 时 exit 127 的版本），它会被当成 bad：实验里 bisect 把一个「模块被挪走、无法测试」的 c2 报成了 first bad commit，而不是真正引入回归的 c4。

所以判定器要自己检查依赖（例如 `command -v python3 >/dev/null || exit 125`，或上面的 `except Exception → 125`），不要依赖 shell 的 126/127 来传递「环境坏了」。加上这一句守卫后的判定器再跑，输出恢复为正确的 c4。

**多候选**。如果一个区间里有多个坏提交，bisect 报的是**最早**的那一个：第二个小仓里 c4 与 c7 都坏了，`git bisect start c8 c0` 先报 c4；在 c6 修掉第一个回归（让 c6 成为已知 good）后，再 `git bisect start c8 c6`，才报到 c7。逐个修、逐个复跑，比期待一次 bisect 列出所有问题更实际。跳过太多提交时，bisect 也可能只能把范围缩到一组候选而无法精确到单一提交。

## 父子复测、留 log、reset 与清理

**父子复测**是给结论上保险：拿到 first bad commit `B` 后，回到它的父提交再跑判定器（应为 good），在 `B` 上再跑一次（应为 bad）。本次实验：

```bash
git rev-parse 191d96f^        # -> 149a3d05...（c3）
git checkout 149a3d0 && python3 /tmp/bisect-check.py   # total(100) = 100，退出码 0
git checkout 191d96f && python3 /tmp/bisect-check.py   # total(100) = 99，退出码 1
```

**留 log**：把 `git bisect run` 的输出用 `tee` 存到仓库外，`git bisect log` 也另存一份（里面是可回放的命令）；必要时 `git bisect replay bisect2-first.log` 能重现「跳过 c2、c3 good、c4 first bad」。本次 replay 输出 `We are not bisecting.` 后直接复现到同一个 first bad commit。

**reset 与清理**：

```bash
git bisect reset          # 退出二分，回到 start 前检出的提交
cd <主仓> && git worktree remove /tmp/bisect-wt
git worktree list         # 只剩主工作树
git status --short -b     # 主工作区干净、仍在原分支
```

如果直接删掉了 worktree 目录，可用 `git worktree prune` 清理残留；`git worktree list` 与 `git status` 用来确认没有遗留。本次两个小仓清理后 `worktree list` 都只剩主工作树，`git status -sb` 只显示所在分支，`.git` 下没有 `BISECT_*` 状态文件。

最后一句提醒：判定器和 bisect 会 checkout 并**运行旧提交里的代码**。在独立工作树里做，必要时放进容器；不要在工作区有未提交改动时直接 bisect。

## 相关阅读

- [Codex 如何读懂 Git status、diff、log 与 blame](../05-Git协作与代码审查/02-Codex如何读懂Git-status-diff-log与blame.md)：定位到提交后，再读懂这个提交改了什么。
- [Codex 用 Worktree 并行运行多个任务](../11-自动化与高级工作流/10-Codex用Worktree并行运行多个任务.md)：worktree 在 Codex 里的另一种用法——并行开多条对话。
- [修复一个可复现的 Bug](../04-代码修改与开发实战/04-修复一个可复现Bug-让补丁只解决当前问题.md)：找到引入提交之后再谈修复。

## 参考资料

- [git-bisect 手册（bisect run 的退出码约定、--first-parent、--no-checkout、--reset-when-found、replay 与 reset）](https://git-scm.com/docs/git-bisect)
- [git-worktree 手册（add／list／remove／prune、detached HEAD 用法）](https://git-scm.com/docs/git-worktree)
- [ChatGPT Learn：Worktrees——用 Codex 在独立工作树里并行运行会话](https://learn.chatgpt.com/docs/environments/git-worktrees)
- [Codex 如何读懂 Git status、diff、log 与 blame](../05-Git协作与代码审查/02-Codex如何读懂Git-status-diff-log与blame.md)
