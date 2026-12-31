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

> 本文在线版：[codexguide.io/guides/codex-git-attribution](https://codexguide.io/guides/codex-git-attribution)

> 核对依据：Git 官方 [git log](https://git-scm.com/docs/git-log)、[git interpret-trailers](https://git-scm.com/docs/git-interpret-trailers)，以及 OpenAI Codex 的 [Code review](https://learn.chatgpt.com/docs/code-review)。2026-12-31 在 macOS、Git 2.39.5 的临时虚构仓库里做了两组对照：第一组作者与提交者不同且带 `Co-authored-by`，第二组两者相同且没有尾注。没有登录或读取真实 PR，没有新增界面截图；下文是脱敏命令与终端记录。

看到「Codex 参与」「与 Codex 共同完成」或 `Co-authored-by: Codex`，能确认的是有人留下了这句话。要回答「谁提交了代码」，需要把几个问题拆开：当前看的到底是哪个提交，Git 记了哪两个身份，提交说明有哪些尾注，哪份测试证据属于这次修订，最后谁承担合并决定。

## 固定 PR 头提交与提交范围

先记完整 SHA，不要只记 PR 号、分支名或页面上的短哈希。分支会移动，页面可能还在显示旧运行；同一个短 SHA 也可能不唯一。`main` 今天的样子和审查时也不一定相同。

下面的 `base` 和 `head` 是你从 PR 页面记录的完整提交 SHA，不是本地同名分支：

```bash
base='<PR 基线提交的完整 SHA>'
head='<PR 头提交的完整 SHA>'

git rev-parse --verify "$head^{commit}"
git show -s --format='%H%nparents: %P%nsubject: %s' "$head"
merge_base="$(git merge-base "$base" "$head")"
printf 'merge-base: %s\n' "$merge_base"
git rev-list --reverse "$merge_base..$head"
git diff --stat "$merge_base...$head"
```

`merge-base` 是两条历史的最近共同祖先；用三点 diff 比较它和头提交，能排除基线分支后来新增、但不在这条 PR 历史里的改动。若 PR 包含合并提交或 GitHub 用临时合并提交生成预览，还要看平台实际审查的是哪个 ref。本文只讨论 PR 自己的提交历史，不把手动合并产生的临时提交当成作者的新工作。

把基线与头提交一起写进工单或审查记录。之后每次重看，都先确认 PR 的 base 与 head 是否还是这两个值。头部一变，身份、diff 和检查都要重新对应；旧的绿色勾不能自动继承。

## 用 `%H` `%an` `%cn` 核对作者与提交者

Git 把同一次提交里的两个身份分开保存：

- **作者（author）**：原改动或补丁的作者字段；`%an` 是作者名，`%ae` 是作者邮箱。
- **提交者（committer）**：创建这次提交对象的身份；`%cn` 是提交者名，`%ce` 是提交者邮箱。
- **提交本身**：`%H` 是完整对象 ID。它覆盖提交内容、父提交、两个身份、时间和提交说明；改了其中任何一项，通常会得到另一个 SHA。

对这段 PR 历史逐条读：

```bash
git log --reverse \
  --format='%H%n  author:    %an <%ae>%n  committer: %cn <%ce>%n  subject:   %s' \
  "$merge_base..$head"
```

虚构对照仓库里有两种提交。第一组的作者名是 `Alice Author`，提交者名是 `Bot Committer`，提交说明最后有共同署名尾注。第二组没有尾注，作者与提交者都记为普通身份。两次 `git log` 都能正常显示完整 SHA，区别只在这些字段和尾注里。这个实验证明怎样把字段分开读，不证明哪一条身份对应现实中的某个人或某个模型。

作者与提交者不同本身不是警报。例如，rebase 会重写提交并把提交者换成执行重写的身份，作者字段可以保留原值；cherry-pick 也保留原作者。补丁经邮件、代码托管平台或机器人重放，同样可能出现两个身份。反过来，名字和邮箱只是提交者或工具写入的文本：Codex 参与不等于必须出现某个保留名字，出现这个名字也不等于每次改行都由它完成。身份字段需要与其他证据交叉核对，不能当成经过认证的账号操作记录。

## 用 `%B` 和 `git interpret-trailers --parse` 读尾注

`Co-authored-by`、`Signed-off-by` 等是提交说明里的 trailer（尾注），不是与 `%an`、`%cn` 同一类的 Git 身份字段。先读完整提交说明，再让 Git 按尾注格式解析：

```bash
git log -1 --format=%B "$head"
git log -1 --format=%B "$head" | git interpret-trailers --parse
```

对照实验的第一组能从尾注中读出 `Co-authored-by: Codex <codex@example.test>`，第二组没有这一行。只想筛选共同署名的值时，也可以用：

```bash
git log -1 --format='%(trailers:key=Co-authored-by,valueonly)' "$head"
```

`git interpret-trailers --parse` 只解析符合格式的尾注，不校验名字、邮箱或贡献程度。写提交的人可以加、删或改这几行；它没有远程签名、会话转录或操作日志作支撑时，只能称为声明。多个共同署名也不能据此计算贡献比例。PR 正文里的「由 Codex 生成」「人工重写」同理，是作者对过程的自述。

要追真实参与，应另找不易由提交者单独撰写的过程证据，例如受控账号下的会话导出、编辑器或代理工具的操作记录、评审中的人工修改及可核对的提交链。分享日志前先脱敏。若组织需要可验证的署名或责任，应约定使用受信平台账号、签名提交和审查批准，而不是只依赖自填的尾注。

## 按最新修订核对测试与人工责任

Git 字段和尾注回答「这次提交被写成了什么」，测试回答「这条补丁在某个环境检查了什么」，人工责任回答「谁在当前版本上同意合入」。三份证据要分别保留：

1. **在 PR 最新 `head` 上记录检查**。写下检查名称、完整或唯一可定位的提交 SHA、触发方式、结果链接和运行环境。截图要能同时看到检查名与 SHA；不要用旧提交的通过结果替新提交背书。
2. **核对检查实际覆盖什么**。单元测试通过不证明没有安全回归；文案修改的拼写检查也不证明实现了功能。只改文档的 PR 可以说测试不适用，但要说明跑了哪项文档检查，不能只写「CI 绿了」。
3. **区分自动检查、Codex 审查和人工批准**。Codex 在对话里审阅 findings、起草评论或总结风险，不会代替批准。OpenAI 的 Code review 文档还说明：提交 review 时由人选择 Comment、Approve 或 Request changes。平台的分支保护和必需审查决定哪些结论能阻止合并。
4. **头部更新后重看责任**。追加提交、强推、改 base 或改了目标分支，都可能让旧 diff、旧测试和旧批准不再对应当前内容。应查看平台是否因新提交使批准失效，并重新检查必须由人承担的决定。

PR 可以明确写成：「`Co-authored-by: Codex` 是本团队对协作方式的记录；受控日志另见……；当前 head 的单元测试和人工批准见……」如果拿不到受控证据，就写「据参与者自述」，不要把它改写成已证实的身份或贡献比例。

## 常见误区

- **把 PR 文案当证明**：文案能说明提交者的说法，不能单独证实实际操作者。
- **把共同署名当 Git 字段**：它通常只是 `%B` 里的尾注；`%an`、`%cn` 不会因为加了尾注自动改变。
- **看到作者和提交者不同就断言谁抄了谁**：先查 rebase、cherry-pick、平台合并或补丁重放，再看是否有操作记录。
- **用测试结果证明署名**：测试结果证明检查状态，不证明谁写了代码，也不代替审批。
- **只追一次最新提交**：PR 是多提交时逐条核对，并特别留意最新追加提交是否改变了前面的范围和检查。

## 相关阅读

- [Codex 读懂 Git：status、diff、log、blame 先固定比较基线，再用 /review 和审查面板核对改动范围](https://codexguide.io/guides/codex-git-status-diff-log-blame)
- [Codex 帮你写可审查的 Commit 和 PR：按主题拆分提交、commit Skill、/review 自查与 PR 描述模板](https://codexguide.io/guides/codex-reviewable-commit-pr)
- [Codex Code Review 自定义规则：把仓库里反复出现的审查意见写进 AGENTS.md，审查时按规则指出问题并引用依据](https://codexguide.io/guides/codex-code-review-rules)

## 参考资料

- Git：[git log](https://git-scm.com/docs/git-log)
- Git：[git interpret-trailers](https://git-scm.com/docs/git-interpret-trailers)
- Git：[git commit](https://git-scm.com/docs/git-commit)
- OpenAI Codex：[Code review](https://learn.chatgpt.com/docs/code-review)
