---
id: codex-git-attribution
title: "PR 写着 Codex 参与，谁提交了代码？对照 Git 作者、提交者和共同署名，另查测试证据"
seo_title: "Codex PR 署名：核对 Git 作者、提交者与共同署名"
description: "PR 文案写着 Codex 参与，不等于能证明谁写了代码。本文在固定同一提交的前提下，用 git log 的作者与提交者字段、提交说明尾注和 Co-authored-by 核对署名，再把测试证据对到最新头提交，分清自动检查与人工批准。"
lede: "先固定 PR 的头提交，再分别读 Git 身份字段、尾注、PR 文案和测试结果。它们记录的是不同事实，任何一项都不能单独还原谁在键盘前写了哪几行。"
url: /guides/codex-git-attribution
status: published
section: guides
category: D-project-dev
topic: Git 协作与代码审查
content_type: 排障
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 14
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-31
date_modified: 2026-12-31
verified_on: 2026-12-31
official_ref: https://git-scm.com/docs/git-interpret-trailers
keywords: [Codex PR 署名, Git author committer, Co-authored-by, 测试证据, Git 尾注]
related: [codex-git-status-diff-log-blame, codex-reviewable-commit-pr]
howto: true
faq:
  - q: "Co-authored-by 写着 Codex，就一定是 Codex 写了代码吗？"
    a: "不是。Co-authored-by 是提交说明里的尾注，可由写提交的人添加。它能表达作者愿意记录的共同参与者，不会校验这名参与者是谁、做了多少工作，也不能证明真实操作者。真实操作者要结合工具日志、会话记录和团队流程另行确认。"
  - q: "Git 的 author 和 committer 不同，是代码被篡改了吗？"
    a: "不一定。作者字段记录原补丁的作者，提交者记录生成这次提交对象的操作者或工具。rebase、cherry-pick、补丁维护和平台改提交都可能让两者不同。它值得核对，但不能单独证明篡改或清白。"
  - q: "测试通过能证明 Codex 参与了这次修改吗？"
    a: "不能。测试只说明那条检查在特定提交、环境和输入上得到什么结果，不能证明谁写了代码。反过来，署名也不能代替测试。应把检查结果对到最新头提交，并单独保存审批和人工责任。"
---

# PR 写着 Codex 参与，谁提交了代码？对照 Git 作者、提交者和共同署名，另查测试证据

> 核对依据：Git 官方 [git log](https://git-scm.com/docs/git-log)、[git interpret-trailers](https://git-scm.com/docs/git-interpret-trailers)，以及 OpenAI Codex 的 [Code review](https://learn.chatgpt.com/docs/code-review)。2026-12-31 在 macOS、Git 2.39.5 的临时虚构仓库里做了两组对照：第一组作者与提交者不同且带 `Co-authored-by`，第二组两者相同且没有尾注。没有登录或读取真实 PR，没有新增界面截图；下文是脱敏命令与终端记录。

看到「Codex 参与」「与 Codex 共同完成」或 `Co-authored-by: Codex`，能确认的是有人留下了这句话。要回答「谁提交了代码」，需要把几个问题拆开：当前看的到底是哪个提交，Git 记了哪两个身份，提交说明有哪些尾注，哪份测试证据属于这次修订，最后谁承担合并决定。

## 固定 PR 头提交与提交范围

先记完整 SHA，不要只记 PR 号、分支名或页面上的短哈希。分支会移动，页面可能还在显示旧运行；同一个短 SHA 也可能不唯一。`main` 今天的样子和审查时也不一定相同。

要复跑本文的两条提交，可以在隔离目录建立下面这个不含真实项目的仓库。整个离线练习由两个脚本组成：`build-attribution.sh` 负责建样并调用核验，`verify-attribution.sh` 负责核验。启动前先在一个新建私有目录保存这两个脚本，再用 `env -i` 只传入可信 `PATH`、临时 `HOME`／`TMPDIR` 和 locale 后运行建样脚本，不要 `source` 到日常 shell。脚本自身也会清掉仓库定向变量（如 `GIT_DIR`）和配置注入（如 `GIT_CONFIG_PARAMETERS`、`GIT_CONFIG_COUNT`），在 `git init` **之前**把全局和系统 Git 配置指向空文件并把模板目录设为新建空目录，临时目录先单独赋值、失败即退出，写入前还会核对 Git 根就是隔离目录。固定日期、作者、提交者和文件内容后，本机 Git 2.39.5 会得到同样的 SHA：

```bash
#!/bin/bash
set -euo pipefail
script_dir="$(cd "$(dirname "$0")" && pwd -P)" || exit 1

# 清理父进程可能带入的仓库定向与 Git 配置注入
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_OBJECT_DIRECTORY \
  GIT_ALTERNATE_OBJECT_DIRECTORIES GIT_COMMON_DIR GIT_NAMESPACE \
  GIT_CONFIG GIT_CONFIG_PARAMETERS GIT_CONFIG_COUNT || true
export GIT_CONFIG_NOSYSTEM=1
export GIT_CONFIG_SYSTEM=/dev/null
export GIT_CONFIG_GLOBAL=/dev/null
export GIT_PAGER=cat PAGER=cat

template_dir="$(mktemp -d "${TMPDIR:-/tmp}/codex-attribution-template.XXXXXX")" || exit 1
fixture="$(mktemp -d "${TMPDIR:-/tmp}/codex-attribution.XXXXXX")" || exit 1
export GIT_TEMPLATE_DIR="$template_dir"
cd "$fixture" || exit 1
root="$(pwd -P)"
git init -q -b main
if [ "$(git rev-parse --show-toplevel)" != "$root" ]; then
  echo 'Git 根与隔离目录不一致，停止。' >&2
  exit 1
fi

commit_as() {
  local author_name=$1 author_email=$2 committer_name=$3 committer_email=$4
  local commit_date=$5
  shift 5
  env GIT_AUTHOR_NAME="$author_name" GIT_AUTHOR_EMAIL="$author_email" \
    GIT_COMMITTER_NAME="$committer_name" GIT_COMMITTER_EMAIL="$committer_email" \
    GIT_AUTHOR_DATE="$commit_date" GIT_COMMITTER_DATE="$commit_date" \
    git commit "$@"
}

printf 'base\n' > sample.txt
git add sample.txt
commit_as 'Alice Author' 'alice@example.test' \
  'Alice Author' 'alice@example.test' '2026-12-31T00:00:00Z' \
  -q -m 'base sample'
base="$(git rev-parse HEAD)"

printf 'first\n' >> sample.txt
git add sample.txt
commit_as 'Alice Author' 'alice@example.test' \
  'Bot Committer' 'bot@example.test' '2026-12-31T00:01:00Z' \
  -q -m 'feat: first sample' -m 'Co-authored-by: Codex <codex@example.test>'

printf 'second\n' >> sample.txt
git add sample.txt
commit_as 'Alice Author' 'alice@example.test' \
  'Alice Author' 'alice@example.test' '2026-12-31T00:02:00Z' \
  -q -m 'fix: second sample'
head="$(git rev-parse HEAD)"

verify_script="$script_dir/verify-attribution.sh"
if [ ! -f "$verify_script" ]; then
  echo "找不到同目录的 verify-attribution.sh：$verify_script" >&2
  exit 1
fi
printf 'fixture=%s\nbase=%s\nhead=%s\n' "$root" "$base" "$head"
/bin/bash "$verify_script" "$base" "$head"
```

核验脚本先要求两个输入都是 40 位小写十六进制全长 SHA，再解析对象并核对解析结果与输入相同；任一端缺失、历史不完整或没有唯一共同基线，都应在读取身份和 diff 前停止，不能把后续空输出当成「没有改动」。把它保存为 `verify-attribution.sh`，与建样脚本放在同一目录；真实 PR 审查时不要运行建样脚本，而是在已核对的真实仓库根单独运行这个核验脚本：

```bash
#!/bin/bash
set -euo pipefail

unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_OBJECT_DIRECTORY \
  GIT_ALTERNATE_OBJECT_DIRECTORIES GIT_COMMON_DIR GIT_NAMESPACE \
  GIT_CONFIG GIT_CONFIG_PARAMETERS GIT_CONFIG_COUNT || true
export GIT_CONFIG_NOSYSTEM=1
export GIT_CONFIG_SYSTEM=/dev/null
export GIT_CONFIG_GLOBAL=/dev/null
export GIT_PAGER=cat PAGER=cat

if [ "$#" -ne 2 ]; then
  echo '用法：bash verify-attribution.sh <base-40位SHA> <head-40位SHA>' >&2
  exit 1
fi
base=$1
head=$2

repo_root="$(git rev-parse --show-toplevel 2>/dev/null)" || {
  echo '当前目录不在 Git 工作树内；先进入已核对的仓库根。' >&2
  exit 1
}
if [ "$(pwd -P)" != "$repo_root" ]; then
  echo "先 cd 到仓库根再运行：$repo_root" >&2
  exit 1
fi

resolve_full_sha() {
  local value=$1 resolved
  if [[ ! $value =~ ^[0-9a-f]{40}$ ]]; then
    echo "不是 40 位小写完整 SHA：$value" >&2
    exit 1
  fi
  resolved="$(git rev-parse --verify --quiet "${value}^{commit}")" || {
    echo "不是当前仓库可解析的提交：$value" >&2
    exit 1
  }
  if [[ $resolved != "$value" ]]; then
    echo "输入没有解析为同一个提交：$value → $resolved" >&2
    exit 1
  fi
}
resolve_full_sha "$base"
resolve_full_sha "$head"
git show -s --format='%H%nparents: %P%nsubject: %s' "$head"

if [ "$(git rev-parse --is-shallow-repository)" = true ]; then
  echo '浅历史不足以确认共同基线，先补取历史；停止。' >&2
  exit 2
fi

merge_bases="$(git merge-base --all "$base" "$head")" || {
  echo '找不到共同祖先，无法确定比较基线；停止。' >&2
  exit 1
}
merge_base_count="$(printf '%s\n' "$merge_bases" | sed '/^$/d' | wc -l | tr -d ' ')"
if [ "$merge_base_count" -ne 1 ]; then
  printf '共同基线候选数为 %s，需按平台比较基准核对；停止。\n' "$merge_base_count" >&2
  exit 2
fi
merge_base="$merge_bases"
printf 'merge-base: %s\n' "$merge_base"
git rev-list --reverse "$merge_base..$head"
git diff --stat "$merge_base...$head"

git log --reverse \
  --format='%H%n  author:    %an%n  committer: %cn%n  subject:   %s' \
  "$merge_base..$head"

for sha in $(git rev-list --reverse "$merge_base..$head"); do
  printf '%s\n' "--- $sha"
  message="$(git log -1 --format=%B "$sha")"
  printf '%s\n' '--- message' "$message"
  printf '%s\n' '--- parsed'
  printf '%s\n' "$message" | git interpret-trailers --parse
done
```

在一个新建私有目录里保存这两个脚本，然后按下面方式运行。建样脚本会在末尾自动用刚生成的 `base`、`head` 调用同目录的核验脚本，不需要从一个 shell 复制随机路径或变量到另一个 shell：

```bash
work="$(mktemp -d /tmp/codex-attribution-work.XXXXXX)" || exit 1
mkdir -p "$work/home" "$work/tmp" || exit 1
# 把上面两段分别保存为 "$work/build-attribution.sh" 与 "$work/verify-attribution.sh"
cd "$work" || exit 1
env -i PATH=/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin \
  HOME="$work/home" TMPDIR="$work/tmp" LC_ALL=C \
  /bin/bash ./build-attribution.sh
```

本例会打印随机的 `fixture`、基线 `798e15128cbc36f9a5525c47ecd445db3524b473`、头提交 `e3c24cac115c947a78e96232e603fd6143f6d97d`，随后核验脚本输出 head 摘要、`merge-base`、提交列表和 diff 统计（`fixture` 的实际路径因系统而异）：

```text
fixture=/private/tmp/…/codex-attribution.XXXXXX
base=798e15128cbc36f9a5525c47ecd445db3524b473
head=e3c24cac115c947a78e96232e603fd6143f6d97d
e3c24cac115c947a78e96232e603fd6143f6d97d
parents: 98aaf555874f2d6aff1ed312a0f68508f4f5cfc1
subject: fix: second sample
merge-base: 798e15128cbc36f9a5525c47ecd445db3524b473
98aaf555874f2d6aff1ed312a0f68508f4f5cfc1
e3c24cac115c947a78e96232e603fd6143f6d97d
 sample.txt | 2 ++
 1 file changed, 2 insertions(+)
```

真实 PR 审查时，`base` 和 `head` 要从平台记录完整 SHA，不是本地同名分支；先 `cd` 到已核对的真实仓库根，再单独运行同一个核验脚本并传入这两个值，不必把真实仓混进虚构建样脚本。

`merge-base` 是两条历史的共同祖先；用三点 diff 比较它和头提交，能排除基线分支后来新增、但不在这条 PR 历史里的改动。核验脚本用 `--all` 而不直接取第一条，因为分叉再合并的历史可能有多个最近共同祖先。实际遇到多个时，先确认平台拿哪一个作比较基准；无法对应就不要生成一个看似确定的提交范围。本文只讨论 PR 自己的提交历史，不把手动合并产生的临时提交当成作者的新工作。

把基线与头提交一起写进工单或审查记录。之后每次重看，都先确认 PR 的 base 与 head 是否还是这两个值。头部一变，身份、diff 和检查都要重新对应；旧的绿色勾不能自动继承。

## 用 `%H` `%an` `%cn` 核对作者与提交者

Git 把同一次提交里的两个身份分开保存：

- **作者（author）**：原改动或补丁的作者字段；`%an` 是作者名，`%ae` 是作者邮箱。
- **提交者（committer）**：创建这次提交对象的身份；`%cn` 是提交者名，`%ce` 是提交者邮箱。
- **提交本身**：`%H` 是完整对象 ID。它覆盖提交内容、父提交、两个身份、时间和提交说明；改了其中任何一项，通常会得到另一个 SHA。

核验脚本用 `git log --reverse --format='%H%n  author:    %an%n  committer: %cn%n  subject:   %s' "$merge_base..$head"` 对这段 PR 历史逐条读取。虚构对照仓库里有两种提交。第一组的作者名是 `Alice Author`，提交者名是 `Bot Committer`，提交说明最后有共同署名尾注。第二组没有尾注，作者与提交者都记为普通身份。逐条读取时，两组都能显示完整 SHA，区别只在这些字段和尾注里。本例两条身份记录是：

```text
98aaf555874f2d6aff1ed312a0f68508f4f5cfc1
  author:    Alice Author
  committer: Bot Committer
  subject:   feat: first sample
e3c24cac115c947a78e96232e603fd6143f6d97d
  author:    Alice Author
  committer: Alice Author
  subject:   fix: second sample
```

这个实验证明怎样把字段分开读，不证明哪一条身份对应现实中的某个人或某个模型。作者与提交者不同本身不是警报。例如，rebase 会重写提交并把提交者换成执行重写的身份，作者字段可以保留原值；cherry-pick 也保留原作者。补丁经邮件、代码托管平台或机器人重放，同样可能出现两个身份。反过来，名字和邮箱只是提交者或工具写入的文本：Codex 参与不等于必须出现某个保留名字，出现这个名字也不等于每次改行都由它完成。身份字段需要与其他证据交叉核对，不能当成经过认证的账号操作记录。

## 用 `%B` 和 `git interpret-trailers --parse` 读尾注

`Co-authored-by`、`Signed-off-by` 等是提交说明里的 trailer（尾注），不是与 `%an`、`%cn` 同一类的 Git 身份字段。对**提交范围里的每一个 SHA** 先读完整说明，再让 Git 按尾注格式解析；只解析 `head` 会漏掉前面的提交。核验脚本的尾注段同样沿用同一脚本里的 `merge_base` 和 `head`，本例输出保留了两个提交的原文和解析边界：

```text
--- 98aaf555874f2d6aff1ed312a0f68508f4f5cfc1
--- message
feat: first sample

Co-authored-by: Codex <codex@example.test>
--- parsed
Co-authored-by: Codex <codex@example.test>
--- e3c24cac115c947a78e96232e603fd6143f6d97d
--- message
fix: second sample
--- parsed
```

第一条有共同署名，第二条解析为空。若只对头提交执行这条命令，就会把第二条的「无尾注」误写成整个 PR 没有共同署名。完整 SHA 与身份标签也一起列入取证记录，邮箱可省略；只想筛选共同署名的值时，可以对每个已记下的 SHA 分别运行 `git log -1 --format='%(trailers:key=Co-authored-by,valueonly)' <完整SHA>`。

`git interpret-trailers --parse` 只解析符合格式的尾注，不校验名字、邮箱或贡献程度。写提交的人可以加、删或改这几行；它没有远程签名、会话转录或操作日志作支撑时，只能称为声明。多个共同署名也不能据此计算贡献比例。PR 正文里的「由 Codex 生成」「人工重写」同理，是作者对过程的自述。

要追真实参与，应另找不易由提交者单独撰写的过程证据，例如受控账号下的会话导出、编辑器或代理工具的操作记录、评审中的人工修改及可核对的提交链。分享日志前先脱敏。若组织需要可验证的署名或责任，应约定使用受信平台账号、签名提交和审查批准，而不是只依赖自填的尾注。

## 按最新修订核对测试与人工责任

Git 字段和尾注回答「这次提交被写成了什么」，测试回答「这条补丁在某个环境检查了什么」，人工责任回答「谁在当前版本上同意合入」。三份证据要分别保留：

1. **核对检查实际检出的对象**。PR 最新 `head` 是一个 SHA，检查运行还可能有自己的 `head_sha`、事件 ref 和检出后的 `HEAD`。GitHub Actions 的某些事件检出的是临时合并结果；run 或 check 关联到 PR head，不等于测试进程检出的就是那个 SHA。写下工作流名、run/job 链接、运行时 `git rev-parse HEAD`、`GITHUB_SHA` / `GITHUB_REF` 和是否由平台生成合并提交；确为临时合并对象时，同时记录它的两个父提交并注明对应哪个 PR head。没有这层对应，只能说「某次关联检查通过」，不能写成「这个头提交通过」。
2. **核对检查实际覆盖什么**。单元测试通过不证明没有安全回归；文案修改的拼写检查也不证明实现了功能。只改文档的 PR 可以说测试不适用，但要说明跑了哪项文档检查，不能只写「CI 绿了」。
3. **区分自动检查、Codex 审查和人工批准**。Codex 在对话里审阅 findings、起草评论或总结风险，不会代替批准。OpenAI 的 Code review 文档还说明：在桌面或 Web 的审查界面提交 review 时，由人选择 Comment、Approve 或 Request changes。平台的分支保护和必需审查决定哪些结论能阻止合并。
4. **头部更新后重看责任**。追加提交、强推、改 base 或改了目标分支，都可能让旧 diff、旧测试和旧批准不再对应当前内容。应查看平台是否因新提交使批准失效，并重新检查必须由人承担的决定。

PR 可以明确写成：「`Co-authored-by: Codex` 是本团队对协作方式的记录；受控日志另见……；当前 head 的单元测试和人工批准见……」如果拿不到受控证据，就写「据参与者自述」，不要把它改写成已证实的身份或贡献比例。

## 常见误区

- **把 PR 文案当证明**：文案能说明提交者的说法，不能单独证实实际操作者。
- **把共同署名当 Git 字段**：它通常只是 `%B` 里的尾注；`%an`、`%cn` 不会因为加了尾注自动改变。
- **看到作者和提交者不同就断言谁抄了谁**：先查 rebase、cherry-pick、平台合并或补丁重放，再看是否有操作记录。
- **用测试结果证明署名**：测试结果证明检查状态，不证明谁写了代码，也不代替审批。
- **只追一次最新提交**：PR 是多提交时逐条核对，并特别留意最新追加提交是否改变了前面的范围和检查。

## 取证缺口与维护者截图清单

本次证据是隔离仓库的终端文本和完整 SHA，不是界面上已经测过真实 PR。维护者可在虚构仓库补拍同屏证据：① 基线、diff、两条完整 SHA 及作者／提交者；② 第一条有共同署名、第二条无尾注的原文和解析；③ 把基线改错或留空后脚本在身份与 diff 前停止，以及改正后恢复的对照。若另拍 PR 检查对应关系，只能在获准测试仓亲拍实际 checkout 的 SHA／ref 与 head，离线示例不能代替真实运行。图片保存到 `图片素材/05-Git协作与代码审查/14-Codex参与的PR怎么核对Git作者提交者和共同署名/`，隐去真实邮箱、账号和内部仓库信息。

## 相关阅读

- [Codex 读懂 Git：status、diff、log、blame 先固定比较基线，再用 /review 和审查面板核对改动范围](https://codexguide.io/guides/codex-git-status-diff-log-blame)
- [Codex 帮你写可审查的 Commit 和 PR：按主题拆分提交、commit Skill、/review 自查与 PR 描述模板](https://codexguide.io/guides/codex-reviewable-commit-pr)
- [Codex Code Review 自定义规则：把仓库里反复出现的审查意见写进 AGENTS.md，审查时按规则指出问题并引用依据](https://codexguide.io/guides/codex-code-review-rules)

## 参考资料

- Git：[git log](https://git-scm.com/docs/git-log)
- Git：[git interpret-trailers](https://git-scm.com/docs/git-interpret-trailers)
- Git：[git commit](https://git-scm.com/docs/git-commit)
- OpenAI Codex：[Code review](https://learn.chatgpt.com/docs/code-review)
