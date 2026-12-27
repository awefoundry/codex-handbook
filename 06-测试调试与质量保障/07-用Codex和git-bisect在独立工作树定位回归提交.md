---
id: codex-git-bisect-regression
title: "用 Codex 和 git bisect 定位回归：在独立工作树找出第一个出错的提交"
seo_title: "Codex 排查回归：用 git bisect 在独立工作树找第一个出错的提交"
description: "让 Codex 写一份放在检出目录之外的判定器，在单独创建的 git worktree 里做 git bisect：先用已解析的 SHA 复验一好一坏两端，再自动二分；脚本直接读源码编译以避免 __pycache__，用 125 跳过缺模块等不可测提交，检查 126/127 的误判，非单调历史要分单调区间各自 start，最后复测父子提交、留 log、reset 并清理工作树。本文在 macOS 的 git 2.39.5 上用离线小仓实际验证了这些步骤。"
lede: "git bisect 只负责缩小范围：先把判定器写到检出目录之外，在独立工作树里确认两端一好一坏，再让 git bisect run 找出第一个出错的提交。它假设历史单调；中间坏了又修好时，要按单调区间分开跑。"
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
    a: 可以，但 bisect 会不断 checkout 旧提交，并在旧代码上运行判定器。单独建一个 detached HEAD 的 worktree，原工作区仍停在你自己的分支上，未提交改动也不受影响；结束后把 worktree remove 掉即可。注意同一个分支不能同时在两个 worktree 里被检出。
  - q: 判定器脚本为什么要放在仓库外面？
    a: git-bisect 文档明确建议把 test.sh 和 check_test_case.sh 放在仓库外，避免 bisect 切换提交时和脚本互相干扰。脚本在仓库外，bisect 的 checkout 不会覆盖它，也不需要把它提交进历史。
  - q: 判定器为什么不直接 import price.py？
    a: 直接 import 会在检出目录里写 __pycache__ 缓存。本次实验里这留下了未跟踪的 __pycache__/，随后 git worktree remove 以 exit 128 拒绝删除。改成用 compile() 加 exec() 直接读源码，就不会写缓存；python3 -B 只能阻止新写 .pyc，不能阻止读取已经存在的缓存，所以不如直接编译源码稳。
  - q: 退出码 125、126、127 分别是什么意思？
    a: 按文档：0 是通过（good/old）；1–127 除 125 之外是失败（bad/new）；125 表示这个提交无法判定，会被跳过。126 和 127 在 POSIX shell 里分别代表不可执行和找不到命令：Git 在第一次运行时会拿已知 good 的提交复验，发现同样返回 126/127 会报 bogus exit code 并中止；但如果只在某个中间提交返回 127，它会被当成 bad，导致误判，所以脚本要自己判断依赖和模块是否存在并用 125 表态。
  - q: 历史中间坏了又修好，git bisect 还能用吗？
    a: 不能直接拿整个区间跑。bisect 假设判定结果只从 good 翻到 bad 一次；本次实验的 G G G B G G G B B 历史里，直接 start c8 c0 报的是 c7，漏掉了更早的 c3。要按已验证的单调区间拆开：先 start c3 c0 报 c3，再 start c8 c6 报 c7，每个区间各自 start 再 run。
  - q: git bisect run 的退出码 0 表示测试全通过了吗？
    a: 不是。它表示 bisect 过程成功结束并给出了 first bad commit。判定器在中间提交上的 0/1 才是单次测试的结论。
---

# 用 Codex 和 git bisect 定位回归：在独立工作树找出第一个出错的提交

> 实测范围：2026-12-27，在 macOS 上用 `git version 2.39.5 (Apple Git-154)`，在 `mktemp -d` 新建的 `/tmp` 临时目录里搭了几个离线小仓，完成全部步骤，没有联网、没有碰任何真实项目。小仓的提交标签、短 SHA 和输出都来自这次实验；文中引用 git-bisect 与 git-worktree 官方手册，以及 ChatGPT Learn 的 Worktrees 文档。**没有用真实 Codex 会话**去执行这些命令：下面的流程示例是把这份任务交给 Codex 时要求它照做并交付证据的步骤。**只在可信的离线仓库或容器里做**：bisect 会 checkout 并运行旧提交里的判定器代码。

## 适用范围

`git bisect` 适合这样的回归：

- 你有一个**已知好**的旧提交和一个**已知坏**的新提交（用完整 SHA、tag 或分支名都行），坏的现象在这段历史里是「从某个提交开始就坏，此后一直坏」；
- 有一个能对任一提交给出通过／失败的自动判定器（测试、构建产物检查、脚本断言都算）；
- 历史大致线性，或者你愿意用 `--first-parent` 只看主干合并；
- **在你要二分的区间里，判定结果单调**：先 good，之后一路 bad，中间不再变回 good。非单调时要拆成单调区间（见下文实验）。

它做的是二分查找：每次 checkout 一个候选提交、跑一遍判定器，把区间折半，最后报出**第一个**出错的提交（`refs/bisect/bad` 会指向它）。它不负责解释「为什么错」——拿到这个提交后，看它的 diff、读相关代码，才是找根因。

两种常见的不适用：测试是随机的（同一提交时好时坏），或者失败不是单调的（中途坏了后来又修好、或者只在某些环境坏）。这时二分出来的「第一个坏提交」可能没有意义，需要先把判定器稳定下来、把区间拆成单调段，或改用别的排查方法。

## 工作树与两端复验

不要把主工作区拿来反复 checkout。先用 `git worktree add` 建一个**临时、detached** 的工作树；用已解析成完整 SHA 的端点，任何一步失败就停下，不要继续：

```bash
# 在要排查的仓库里：先把两端解析成完整 SHA，解析失败就退出
GOOD=$(git rev-parse --verify '<good>^{commit}') || exit 1
BAD=$(git rev-parse --verify '<bad>^{commit}') || exit 1

# 从坏提交处开一个独立的 detached 工作树
git worktree add --detach /tmp/bisect-wt "$BAD" || exit 1

# 确认它是独立工作树，不是新分支
git worktree list
git -C /tmp/bisect-wt status -sb
```

git-worktree 文档的说明是：一个仓库有一个主工作树和零个或多个链接工作树，`git worktree add -d <path>` 会以 detached HEAD 建一个「不属于任何分支」的临时工作树，适合做实验和测试而不打扰现有开发。ChatGPT Learn 的 Worktrees 文档也写，Codex 的 worktree 默认就是 detached HEAD，并提醒「同一分支一次只能在一个工作树里检出」。所以这里的临时工作树用 `--detach`，**不要**去检出你正在开发的那个分支。

开始二分之前，先**复验两端**，不然二分没有意义。要调用判定器，必须先按下一节把它写到检出目录之外（例如 `/tmp/bisect-check.py`）；如果文件不存在，Python 会以 2 退出，不能拿这个结果继续。`cd` 和 `git checkout --detach` 也要检查返回值：失败是环境问题，不能当作 bad 喂给 bisect。

```bash
cd /tmp/bisect-wt || exit 1
git checkout --detach "$GOOD" || exit 1   # 失败就停，不要继续
python3 -B /tmp/bisect-check.py
good_status=$?
echo "good exit=$good_status"
[ "$good_status" -eq 0 ] || { echo "good 端必须是 0，停止"; exit 1; }

git checkout --detach "$BAD" || exit 1
python3 -B /tmp/bisect-check.py
bad_status=$?
echo "bad exit=$bad_status"
[ "$bad_status" -eq 1 ] || { echo "bad 端必须是 1，停止"; exit 1; }
```

本次实验的小仓里（`c0` 是 good，`c4` 是 bad），两端输出是：

```text
total(100) = 100
good exit=0
total(100) = 99
bad exit=1
```

只有 **good 端严格为 0，且 bad 端严格为 1**，才进入下一步。这里不是只排除 0 或 125：缺脚本时 Python 的退出码 2、无法判定时的 125，以及 126、127、128 等其他非零状态，都不能靠 `echo` 后继续或 `|| true` 放行。good 端不是 0，或 bad 端不是 1，就停下检查命令、环境与判定器，修好后重新复验两端，不要开始 bisect。

## 判定器

判定器是一段能对「当前检出的代码」给出三种结论的脚本：**0 通过、1 失败、125 无法判定**。在开始 bisect **之前**就把它写好，放在**检出目录之外**（例如 `/tmp/bisect-check.py`），由它去读当前工作目录里的代码。

本次实验用的最小判定器（Python 版）：

```python
import os
import sys

path = os.path.join(os.getcwd(), "price.py")
if not os.path.isfile(path):
    print("SKIP: price.py not found")
    sys.exit(125)

try:
    with open(path, encoding="utf-8") as f:
        source = f.read()
    ns = {"__name__": "price"}
    exec(compile(source, path, "exec"), ns)   # 直接编译源码：不写 __pycache__
    total = ns["total"]
except Exception as exc:
    print(f"SKIP: cannot load price.py: {exc}")
    sys.exit(125)

got = total(100)          # 这里抛异常时 Python 以 1 退出，按 bad 计
print(f"total(100) = {got}")
sys.exit(0 if got == 100 else 1)
```

要点：

- `git bisect run` 在检出目录的顶层运行命令，所以脚本用 `os.getcwd()` 定位 `price.py`，不要把路径写死；写在脚本里的 CLI 入口也要先 `cd` 成功再跑。
- 环境缺依赖、模块不存在或无法加载 → `125`（跳过），不要被判成「代码错了」。**只检查解释器不够**：本次实验的对照脚本只检查了 `python3` 在不在，然后直接 `open("price.py")`；到「模块被挪走」的 c2 时它抛出 `FileNotFoundError`、以 1 退出，bisect 就把 c2 报成了 first bad（真正引入回归的是 c4）。所以 `price.py` 这份文件在不在、能不能按约定加载，必须由判定器自己判断并返回 125。
- 只对「这次要验证的行为」下结论：本例只把 `total(100)` 的返回值是否等于 100 判成 0/1；`total(100)` 自己抛异常时不兜成 125，让 Python 以 1 退出，因为那很可能正是要抓的回归。
- 不要用 `import`／`importlib` 直接加载仓库里的模块。本次实验里用 `importlib` 的版本在 worktree 留下 `?? __pycache__/`，随后 `git worktree remove` 报 `contains modified or untracked files, use --force to delete it`、以 exit 128 失败。`python3 -B` 只阻止写新的字节码，仍可能读取已有缓存；读源码再 `compile()`／`exec()` 更干净。
- 文档也建议判定脚本放在仓库外，避免 bisect 切换提交时和脚本互相影响。

交给 Codex 的输入应是：现象、复现命令、期望值与方差（比如「`total(100)` 应返回 `100`」），让它来写并跑这个判定器；而不是让它逐个提交「凭感觉」判断好坏。

## 手动与自动二分

手动模式适合刚开始、想看懂 git 在做什么。本次实验实际跑了一遍（小仓的提交按 c0…c4 标记）：

```bash
git bisect start c4 c0            # 坏提交在前、好提交在后；git 先 checkout c2
python3 -B /tmp/bisect-check.py   # total(100) = 100 → 退出码 0
git bisect good                   # 记录 c2 为 good；git 接着 checkout c3
python3 -B /tmp/bisect-check.py   # total(100) = 99 → 退出码 1
git bisect bad                    # 得到 first bad commit = c3
```

这轮手动会话的实际结论是 `ff25044 (c3) is the first bad commit`。如果中途不想继续，用 `git bisect reset [<commit>]` 退出；`git bisect reset bisect/bad` 可以停在第一个坏提交。

想把它记下来：`git bisect log` 会输出这段会话的 `git bisect start/good/bad/skip` 命令。本次把日志存成文件、`git bisect reset` 后再执行 `git bisect replay <logfile>`，输出先提示 `We are not bisecting.`，随后重现同样的 first bad commit（c3）。日志是文本，回放前看一眼里面的提交是不是你要的。

自动模式只需把判定器交给 `git bisect run`：

```bash
git bisect start "$BAD" "$GOOD" || exit 1
git bisect run python3 -B /tmp/bisect-check.py
```

在第一个小仓里（c0 好、c1 好、c2 模块被挪走、c3 好、c4 坏），`git bisect start c4 c0` 后的实际输出（节选；脚本路径统一写作 `/tmp/bisect-check.py`，实验时放在临时目录的 `tools/` 下）：

```text
Bisecting: 1 revision left to test after this (roughly 1 step)
[4d91294b1506d80d3608a96d3171089512350f13] c2: module moved
running  'python3' '-B' '/tmp/bisect-check.py'
SKIP: price.py not found
Bisecting: 1 revision left to test after this (roughly 1 step)
[40a34d5a0366bb32792f44924b67cfe4ffc99fd2] c3: def total(n):
running  'python3' '-B' '/tmp/bisect-check.py'
total(100) = 100
9501e46eb0ec68930b1136e3ea84cbf025d7e16e is the first bad commit
    c4: def total(n):
```

c2 返回 125 后被跳过，c3 判为 good，最后落在 c4。注意 `git bisect run` 本身退出码是 0——这只说明二分完成，并不表示测试都通过。

使用 `--no-checkout` 时 bisect 不 checkout 文件，只更新 `BISECT_HEAD` 引用（适合判定不需文件树的场景）；`--first-parent` 只沿第一父提交走，用于「合并本身是好的，但被合并分支里有坏提交」的情况。

## 不可测、126/127 与多候选

**125 跳过**。上面第一个小仓的 c2 就是模块被挪走、判定器返回 125 的例子；`git bisect log` 里对应一行 `# skip: [4d91294...]`，bisect 继续测试 c3 并报出 c4。跳过太多时也可能定不到单一提交：第二个小仓里 c1、c2 都无法测试、c3 坏，`git bisect start c4 c0` 加 `run` 的实际输出是 `error: bisect run cannot continue any more`（exit 2），接着列出：

```text
There are only 'skip'ped commits left to test.
The first bad commit could be any of:
ebe5fb9116774115c2761696e02b0ab542bcf60e
f5a6059a9692f62c7cd189db3a61fb56dd7028b9
401eb59cfec9c1b826dcac0983ae1a5180bd9db8
We cannot bisect more!
```

这时范围缩到了 c1／c2／c3 三个候选，需要人工补测或换一个能区分它们的判定器。

**126／127 的防误判**。git 文档写：0 是 good，1–127（除 125）是 bad，其他退出码会中止 bisect；126 和 127 是 shell 表示「不可执行」「找不到命令」的状态。本次 Git 2.39.5 的实测：

- 用总会 exit 127 的脚本跑 `git bisect run`，git 会拿已知 good 的提交复验，输出 `error: bogus exit code 127 for good revision` 并中止（退出码 1）；
- 总会 exit 126 的脚本，同样得到 `error: bogus exit code 126 for good revision`；
- 一个不可执行的脚本（126）跑出 `Permission denied`，随后同样是 `error: bogus exit code 126 for good revision` 并中止；
- **但是**，如果判定器只在某个**中间提交**返回 127（本次用缺少 `price.py` 时 exit 127 的版本），它会被当成 bad：实验里 bisect 把一个「模块被挪走、无法测试」的 c2 报成了 first bad commit，而不是真正引入回归的 c4。前面「只检查解释器」的对照脚本返回 1，也同样把 c2 误报成 first bad。

所以判定器要自己检查依赖和模块（例如 `os.path.isfile(path)` 不成立就 `exit 125`，加载失败也 `exit 125`），不要依赖 shell 的 126/127 来传递「环境坏了」。换回带 125 守卫的判定器再跑，输出就恢复为正确的 c4。

**多候选（单调区间内的多个坏提交）**。如果一段单调历史里有多个坏提交，bisect 报的是**最早**的那一个：本次另建 G G G G B B B B B 的小仓，c0–c3 good、c4–c8 bad，`git bisect start c8 c0` 后运行 `git bisect run python3 -B /tmp/bisect-check.py`，实际报 `d942cb2 (c4: regression) is the first bad commit`。先前实验里 c4 坏而 c6 又好的状态不单调，归入下一节，不能拿来充当这里的多坏提交例子；换用不同判定器得到的另一组结论也要明确说明判定器变了，不能混为同一段历史。

## 非单调历史：拆成单调区间分别 start

上面的「最早」只在**单调区间**内成立。本次第四个小仓做成 G G G B G G G B B：c0–c2 good，c3 坏，c4–c6 又好了，c7–c8 再坏。直接对整段跑：

```bash
git bisect start c8 c0
git bisect run python3 -B /tmp/bisect-check.py
```

实际输出里它先测 c4（good）、再测 c6（good）、最后落在 c7，报 `8d6ba58 (c7) is the first bad commit`——**漏掉了更早的 c3（8593d3b）**。因为 bisect 假设「一旦 bad 就不会再变回 good」，这次它正好朝后半段收敛。

正确做法是按已验证的单调区间拆开，每个区间都重新 `start` 后再 `run`。第一段取 c0（good）到 c3（这一段的坏端点），第二段取 c6（good）到 c8（bad）：

```bash
git bisect reset
git bisect start c3 c0               # 区间 [c0, c3]：c0 good、c3 bad；实测 c1、c2 都是 good
git bisect run python3 -B /tmp/bisect-check.py
# 实际报 8593d3b (c3) is the first bad commit

git bisect reset
git bisect start c8 c6               # c6 good、c8 bad
git bisect run python3 -B /tmp/bisect-check.py
# 实际报 8d6ba58 (c7) is the first bad commit
```

判断要不要拆：如果你知道区间里某个坏提交之后又有好提交（或者 bisect 给出的结果和你已知的好提交矛盾），就把每个「一路 good 到一路 bad」的相邻转折当成独立区间，别把整段历史一次跑完。

## 父子复测、留 log、reset 与清理

**父子复测**是给结论上保险：拿到 first bad commit `B` 后，回到它的父提交再跑判定器（应为 good），在 `B` 上再跑一次（应为 bad）。本次实验（第一个小仓，first bad 为 c4）：

```bash
FIRST=$(git rev-parse bisect/bad)
git checkout --detach "$FIRST^" || exit 1
python3 -B /tmp/bisect-check.py      # total(100) = 100，退出码 0
git checkout --detach "$FIRST" || exit 1
python3 -B /tmp/bisect-check.py      # total(100) = 99，退出码 1
```

**留 log**：`git bisect log | tee /tmp/bisect.log` 保存可回放的命令；必要时先 `git bisect reset` 再 `git bisect replay /tmp/bisect.log`。本次 replay 先输出 `We are not bisecting.`，然后重现同一个 first bad commit（c4）。

**reset 与清理**：先看状态，再决定删什么，不要直接强删：

```bash
git status --short                # 先看有没有未跟踪/改动文件；本次为空
git bisect reset                  # 退出二分，回到 start 前检出的提交
cd <主仓> || exit 1
git worktree remove /tmp/bisect-wt
git worktree list                 # 只剩主工作树
git status --short -b             # 主工作区干净、仍在原分支
```

本次实验里如果在 worktree 里用 `importlib` 跑过判定器，`git status --short` 会显示 `?? __pycache__/`，此时 `git worktree remove` 会以 exit 128 拒绝，并提示 `contains modified or untracked files, use --force to delete it`。确认那个 `__pycache__` 是自己刚生成的之后，只删它，再执行 `git worktree remove`；不要养成随手 `--force` 删掉整个 worktree 的习惯。如果直接删掉了 worktree 目录，可用 `git worktree prune` 清理残留；`git worktree list` 与 `git status` 用来确认没有遗留。本次小仓清理后 `worktree list` 都只剩主工作树。

最后再提醒一次：判定器和 bisect 会 checkout 并**运行旧提交里的代码**。只在可信的离线小仓或容器里做，不要在工作区有未提交改动时直接 bisect。

## 相关阅读

- [Codex 如何读懂 Git status、diff、log 与 blame](../05-Git协作与代码审查/02-Codex如何读懂Git-status-diff-log与blame.md)：定位到提交后，再读懂这个提交改了什么。
- [Codex 用 Worktree 并行运行多个任务](../11-自动化与高级工作流/10-Codex用Worktree并行运行多个任务.md)：worktree 在 Codex 里的另一种用法——并行开多条对话。
- [修复一个可复现的 Bug](../04-代码修改与开发实战/04-修复一个可复现Bug-让补丁只解决当前问题.md)：找到引入提交之后再谈修复。

## 参考资料

- [git-bisect 手册（bisect run 的退出码约定、--first-parent、--no-checkout、reset-when-found、replay 与 reset）](https://git-scm.com/docs/git-bisect)
- [git-worktree 手册（add／list／remove／prune、detached HEAD 用法）](https://git-scm.com/docs/git-worktree)
- [ChatGPT Learn：Worktrees——用 Codex 在独立工作树里并行运行会话](https://learn.chatgpt.com/docs/environments/git-worktrees)
- [Codex 如何读懂 Git status、diff、log 与 blame](../05-Git协作与代码审查/02-Codex如何读懂Git-status-diff-log与blame.md)
