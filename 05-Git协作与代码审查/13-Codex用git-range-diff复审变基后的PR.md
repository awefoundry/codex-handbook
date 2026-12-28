---
id: codex-git-range-diff-review-rebased-pr
title: "用 Codex 和 git range-diff 复审变基后的 PR：找出改写、遗漏和新增的补丁"
seo_title: "用 git range-diff 复审变基后的 PR：改写、遗漏与新增补丁"
description: "用两轮基线与头提交区分换 SHA 和补丁实质变化，补查最终差异及测试。"
lede: "变基后 SHA 全变，不代表补丁内容全变。先记录两轮基线和头提交，再配对旧、新提交，最后重新查看当前 PR 的最终 diff。"
url: /guides/codex-git-range-diff-review-rebased-pr
status: published
section: guides
category: D-project-dev
topic: Git 协作与代码审查
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 13
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-28
date_modified: 2026-12-28
verified_on: 2026-12-28
official_ref: https://git-scm.com/docs/git-range-diff
keywords: [git range-diff, rebase, PR 二次审查, patch series, 变基]
related: [codex-git-status-diff-log-blame, codex-reviewable-commit-pr, codex-local-code-review]
howto: true
faq:
  - q: 所有提交都显示等号，是不是说明变基没有问题？
    a: "只能说明这些旧、新提交已被配成一对，而且比较作者信息、提交说明和补丁之后没有显示差异。它不验证代码行为，也没有看默认忽略的合并提交；还要检查当前 newBase...newTip 的最终 diff、冲突处理和测试。"
  - q: 为什么变基后 SHA 都变了，符号还是等号？
    a: "range-diff 比较的是作者信息、提交说明和补丁差异，不是对象 ID。干净的变基会生成新 SHA，但每条提交的补丁仍足以配成等号；补丁细微改动显示 !，完全删去或新增会显示 < 或 >。"
  - q: 能让 CI 解析 range-diff 输出做门禁吗？
    a: "不应这样做。Git 官方把它定位为供人阅读的 porcelain 输出，并明确说跨 Git 版本不作文本稳定保证。CI 可以保存命令和最终 diff，但把符号或列位置当稳定机器接口会在升级后出错。"
  - q: 一个提交在变基时解决冲突后变化很大，为什么被显示成删除一个、新增另一个？
    a: "匹配是启发式的成本估算，不是身份数据库。改动超过阈值时，它宁可显示旧提交 < 和新提交 >。可以通过 --creation-factor 调整阈值，但最终仍要人读补丁，不能为了得到更多等号而调参数。"
---

# 用 Codex 和 git range-diff 复审变基后的 PR：找出改写、遗漏和新增的补丁

> 核对依据：2026-12-28 打开的 Git 官方 [git-range-diff](https://git-scm.com/docs/git-range-diff) 与 [git-diff](https://git-scm.com/docs/git-diff) 手册、[Code review](https://learn.chatgpt.com/docs/code-review) 页面。本文在 macOS 的 **Git 2.39.5** 临时仓库里按修订步骤验证，覆盖干净变基、改一条提交、整条重写、一拆二、默认忽略合并提交，以及祖先基线时两点／三点 diff 相同、换成已分叉的 main 头后三点 diff 排除主线变化。这里没有打开真实上游 PR，也没有运行 Codex 会话；Git 文档是最新手册，旧本机不支持的选项未被写成实跑结果。没有新增截图。

PR 被变基后，GitHub 的提交列表会换一套 SHA，旧审查意见可能落在已经消失的提交上。只看新提交，容易漏掉“原来那句修复被删了”；只比两个 PR 的最终文件树，又看不出过程中哪条提交被改写。`git range-diff` 补的是这一层：把第一轮补丁系列和第二轮补丁系列配对，再展示补丁之间的差异。

**一句话**：先固定四个提交，用两组范围比较提交补丁；再单独看当前 PR 相对合并基线的最终 diff 和测试。前者回答“变了哪条补丁”，后者回答“现在合进去到底改什么”。

## 何时需要两组范围

这些情况适合用两轮范围复核：

- 队友把 PR rebase 到新 main，并解释“只是换了基线”；
- 处理 review 后，提交被 amend、重排、压缩或拆分；
- 冲突解决后需要确认原来讨论的修复还在；
- Codex 被要求读取旧、新两版补丁，列出实质变化，而不是复述新 SHA。

它不适合代替正常代码审查。`range-diff` 不会执行测试，不证明补丁正确，也不替你判断产品取舍。它默认还忽略合并提交，所以带 merge commit 的 PR 不能只看默认输出。

开始前，旧头提交要能被 Git 找到。常见来源是本地保存的分支名、review 时记下的完整 SHA、`refs/remotes/...` 或 reflog。`@{1}` 只是“这个引用上一次指向哪里”的快捷写法，执行过多次 fetch、checkout 或 rebase 后含义会变。推荐分两次记录：**首审**只记旧一轮的两个端点 `oldBase` 与 `oldTip`；**复审**时再补新一组的 `newBase` 与 `newTip`，这时才凑齐四个值去比较：

```text
首审  oldBase  oldTip
复审  newBase  newTip
```

不要只记分支名，因为分支名会移动；也不要只记 PR 的最终文件树，因为那已经丢掉了逐提交对应关系。

## 记录 SHA：首审两个，复审再补两个

先确认仓库和引用没有明显的未保存状态，再把要比较的端点解析成完整 SHA。下面只有 `rev-parse`、`printf`、`log` 和 `diff`，不会 checkout、fetch、rebase 或修改引用：

```bash
# 首审：只记旧一轮的两个端点
git rev-parse --show-toplevel
git status --short --branch

old_base=$(git rev-parse --verify "REPLACE_WITH_OLD_BASE^{commit}")
old_tip=$(git rev-parse --verify "REPLACE_WITH_OLD_TIP^{commit}")
printf '%s\n%s\n' "$old_base" "$old_tip"

# 复审：为新范围再补两个值
new_base=$(git rev-parse --verify "REPLACE_WITH_NEW_BASE^{commit}")
new_tip=$(git rev-parse --verify "REPLACE_WITH_NEW_TIP^{commit}")
printf '%s\n%s\n' "$new_base" "$new_tip"
```

`git rev-parse --verify` 的输出要赋值保存为 SHA，或当场把完整对象名抄进审查记录和 PR 评论。只打印到屏幕、只留分支名都不够：分支会移动，shell 变量也只在当前会话有效。到了复审那天，能依靠的是当时记下来的四个完整 SHA。

四个身份的含义要分清：

| 名字 | 指向什么 | 常见错误 |
| --- | --- | --- |
| `oldBase` | 旧一轮补丁系列开始前的基线提交 | 拿旧 main 的最新提交，实际包含了别的提交 |
| `oldTip` | 旧 PR 分支头 | 把旧 tag 或另一个分支误当代替 |
| `newBase` | 新一轮补丁系列开始前的基线 | 用 rebase 前的基线，导致范围混入别人的提交 |
| `newTip` | 新 PR 分支头 | 用 rebase 中途的临时 HEAD |

范围 `oldBase..oldTip` 表示从旧基线之后到旧头的提交，`newBase..newTip` 同理。基线应是该轮补丁系列真正的起点，不必强求是两个分支的共同祖先；Git 手册也允许传入一个自己明确的 base。但它必须和该轮提交配套，否则 `range-diff` 比较的就不是两轮 PR 补丁。

先肉眼确认范围里只有本次 PR 的提交：

```bash
git log --oneline --decorate "${old_base}..${old_tip}"
git log --oneline --decorate "${new_base}..${new_tip}"
```

如果提交列表里出现明显不相干的 main 提交，先回到“四个 SHA 选错了”排查，不要继续解释符号。

可以把下面这段只读任务交给 Codex：

```text
只检查 Git 对象，不要 checkout、fetch、pull、rebase、cherry-pick、提交或推送。
读取这四个完整 SHA：……
先用 git log 和 git merge-base 核对两轮的 base/tip。
然后用 git range-diff --no-color oldBase..oldTip newBase..newTip，
列出新增、删除、修改和未变的补丁；对 ! 逐条读差异。
最后用 git diff newBase...newTip 检查当前 PR 的最终差异和受影响测试。
把不确定的配对单独列出，不要按符号自行判定测试通过。
```

它的价值是节省翻找和汇总时间，不是把“Codex 看过”当成合并批准。最终仍由审查者决定是否接受。

## 解读符号与序号

常用命令是：

```bash
git range-diff --no-color \
  "${old_base}..${old_tip}" \
  "${new_base}..${new_tip}"
```

输出的左列属于旧范围，右列属于新范围，顺序主要跟随新范围；没有对应提交的一侧用 `-------` 占位。符号比整行文字更值得先读：

| 符号 | 含义 | 审查动作 |
| --- | --- | --- |
| `=` | 这一对提交已被配成一对，比较作者信息、提交说明和补丁的结果为空（没有差异） | 仍需看最终 diff；默认也不含合并提交 |
| `!` | 两轮提交被配成一对，但细节不同 | 读它下面的 diff-of-diff，确认是改写、冲突解决还是漏改 |
| `<` | 只在旧范围出现，新范围没有合适配对 | 确认是删掉了，还是被大幅重写后无法匹配 |
| `>` | 只在新范围出现，旧范围没有合适配对 | 确认是新增修复、拆分出来的提交，还是误配后的另一端 |

典型的四行关系如下（提交号是示意）：

```text
-:  ------- > 1:  1111111 新的准备提交
1:  aaaaaaa = 2:  bbbbbbb 清理接口
2:  ccccccc ! 3:  ddddddd 修复冲突边界
3:  eeeeeee < -:  ------- 删掉的旧提交
```

这里不是说旧 `aaaaaaa` 对象等于新 `bbbbbbb`；对象 ID 完全不同。`=` 表示：这两个提交被配成了一对，而且比较作者信息、提交说明和补丁之后没有任何差异（比较结果为空）。它不是一个“差异低于阈值就算近似相等”的符号——启发式只负责决定谁和谁配对。一旦作者信息、提交说明或补丁内容出现差异，配上的这一对就显示 `!`，并在下面展开具体差在哪里。

如果只是 rebase 到新主线，而每条补丁及其消息、作者都没变，应看到对应项为 `=`。如果你还改了一条边界检查，配上的这一对会显示 `!` 并展开差异；改到无法配对时则拆成 `<` 和 `>`。不要只看数字是否 1 对 1：交错的提交号、未配对项和重新排序，正是需要人工核对的地方。

最后注意输出定位。Git 手册把它定义为供人阅读的 porcelain，并明确说不保证跨版本文本稳定，不能用它作为稳定机器格式。CI 若要保留证据，保存完整输出供人读即可；自动门禁应检查真正可执行的测试和明确的文件契约，不要把 `!` 的文字位置写死成解析规则。

## 误配、拆并和冲突解决

配对不是按 patch-id 做严格相等，而是先为旧、新提交两两生成“补丁的补丁”，用差异行数形成成本矩阵，再求总成本较低的匹配。启发式只影响“谁和谁配成一对”；配好之后显示 `=` 还是 `!`，看的是这对提交在作者信息、提交说明和补丁上有没有差异，不是再算一个相似度分数。`--creation-factor` 默认是 60，用来给“彻底删除旧提交、再新增一个新提交”留成本兜底：较大改动可能被判成一对删除和新增，而不是强行配成 `!`；反向也可能把无关补丁配在一起。

因此，常见现象要按语义读：

- **一条提交只改了措辞或一行实现**：可能显示 `!`，下面直接给出消息或 diff 的差异。
- **冲突解决改变了函数结构**：仍可能配成 `!`，但必须看冲突处是否保留两边的意图，尤其要补跑原先讨论过的边界用例。
- **一条拆成两条**：常见结果是一条变成 `!`，又多出一条 `>`；`range-diff` 不知道你的拆分意图，不会自动算出“这两条共同等价于旧一条”。
- **两条压成一条**：可能是一条旧提交配到新提交，另一条显示 `<`。看到 `<` 不应直接断言功能丢失，应结合新提交内容和最终 diff。
- **完全换成另一种实现**：可能显示旧 `<` 和新 `>`。这可能是合理重写，也可能是漏掉原修复，只能读代码判断。
- **两条无关提交被配成一对**：可尝试更小的 `--creation-factor`，看它们是否拆回删除和新增；更大的值则适用于“大改本来是同一条提交”。调参数只是辅助阅读，不是修复历史。
- **只看部分路径**：手册允许在命令末尾加 pathspec，但输出的配对仍基于该限制，可能和完整补丁系列不同；不要把局部路径看到的结果当成全 PR 结论。

合并提交是另一个边界。默认的 `git range-diff` **忽略 merge commits**，因为普通提交范围内可能根本没有它们的独立项。若 PR 含合并提交，应先用 `git log --merges` 找到它们，再逐个与旧、新版本核对合并结果和产生的新增改动。较新的 Git 文档提供了 `--diff-merges=<format>` 与 `--remerge-diff`；但本机 `git version 2.39.5 (Apple Git-154)` 执行 `git range-diff --remerge-diff -h` 时直接报 `error: unknown option 'remerge-diff'`，所以本次只用普通 diff 与提交拓扑作人工对照。你的环境能用这些选项时，也应按 `git help range-diff` 的版本文档确认，不要把新选项发给旧 Git。

还有一个常见误读：把 `git range-diff` 的结果当作“新旧两棵树有没有差异”。它比的是成对提交的补丁，没配对就显示 `<`／`>`，不是最终文件树对比。清理掉一组相互抵消的中间提交，可能让范围符号变化，但 `newTip` 相对 mainline 的净改动没变；反之，符号看起来配对整齐，最终基线变化仍可能带进新的交互问题。

## 最终 diff 与测试

`range-diff` 只回答“两轮补丁怎么变”。在批准或合并前，还要对**这一轮最终提交**重新做普通审查。推荐至少分开看统计和内容：

```bash
git diff --stat "${new_base}...${new_tip}"
git diff --find-renames "${new_base}...${new_tip}"
```

注意这里是三个点 `...`，而 range-diff 的两个范围各自写成两个点 `..`。三点 diff 会先找 `new_base` 和 `new_tip` 的合并基点，再列出从合并基点到 `new_tip` 的差异，比较适合看 PR 实际新增的内容。

两个点 `git diff newBase newTip` 则直接比较两个端点。它和三点的结果是否相同，取决于端点：

- 当 `new_base` 本身就是 `new_tip` 的祖先（例如 `new_base` 就是 PR 所基于的 main 提交，中间没有再分叉），合并基点就是 `new_base`，两点和三点的输出相同。
- 只有当另一个端点换成已经分叉、继续前进的主线头（例如 `git diff mainTip topicTip`）时，两点 diff 才会把 main 上新增的删除或修改也显示成“PR 的差异”；三点 `git diff mainTip...topicTip` 仍从 merge-base 算到 `topicTip`，不会混入主线变化。

所以，看“这个 PR 相对共同基点的净改动”用 `newBase...newTip`；要演示“基线后来动了”的误读，可以把端点换成分叉后的 main 头，再看两点 diff 多出来什么。

两者的用途不能交换：

- `git range-diff oldBase..oldTip newBase..newTip`：按提交配对两轮补丁系列；
- `git diff newBase...newTip`：看当前 PR 相对共同基点的最终净差异；
- `git diff newBase newTip`：比较两个指定端点的树；`newBase` 是祖先时与三点相同，端点分叉后才会混入主线变化。

然后在独立的测试工作树、临时分支或 CI 中运行项目要求的测试，不要为了审查而在有未提交改动的工作区直接切分支。把以下证据一起回报：

1. 四个完整 SHA，以及旧、新范围各自的 `git log --oneline`；
2. `range-diff --no-color` 输出和每个 `!`、`<`、`>` 的解释；
3. 当前 `new_base...new_tip` 的最终 diff／stat，和受影响文件列表；
4. 测试命令、退出码、失败日志或未运行原因；
5. 冲突解决处补了哪个回归用例，合并提交如何单独核对；
6. 仍然未验证的兼容性、性能、数据迁移或人工验收项。

本次临时仓库实跑得到的结果是：干净变基全部显示 `=`；改一条提交显示 `!` 并展开补丁差异；完全改写且超过匹配阈值显示旧 `<` 与新 `>`；一条拆成两条显示一项 `!` 和一项 `>`；默认输出不列出 merge commit。diff 的两种端点也分别测了：以祖先提交为基线时，两点 `git diff base topic` 与三点 `git diff base...topic` 输出相同；把基线换成已分叉并继续前进的 `mainTip` 后，两点 diff 会显示 main 上的删除，而三点 diff 不包含它。它们证明了命令的比较范围，**不代表任何真实 PR 的测试已经通过**。

相关阅读：[读懂 Git 的 status、diff、log 与 blame](./02-Codex如何读懂Git-status-diff-log与blame.md)、[写可审查的 Commit 和 PR](./05-怎样写出可审查的Commit和PR-范围验证证据与风险.md)、[Codex 本地代码审查](./07-Codex本地代码审查-review命令与codex-review.md)。

## 参考资料

- [git-range-diff](https://git-scm.com/docs/git-range-diff)
- [git-diff](https://git-scm.com/docs/git-diff)
- [Code review](https://learn.chatgpt.com/docs/code-review)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
