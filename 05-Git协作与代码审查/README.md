# Git 协作与代码审查

讲清楚 Codex 如何参与版本控制、团队协作和代码审查。

## 内容范围

- 阅读 `git status`、diff 和提交历史。
- 分支、提交、合并和冲突处理。
- Git worktree 的使用场景。
- 从 Issue 到 Pull Request 的完整流程。
- 使用 Codex Review 检查正确性、安全和测试风险。
- 为提交和 PR 写清楚改了什么、为什么修改。

## 推荐阅读顺序

### 一、先把 Git 现场和隔离方式搞清楚

1. Git 协作前先检查什么：仓库、分支与脏工作区（规划中）
2. [Codex 读懂 Git：status、diff、log、blame 先固定比较基线，再用 /review 和审查面板核对改动范围](./02-Codex如何读懂Git-status-diff-log与blame.md)（2026-11-28 更新）
3. 分支和 Worktree 怎么选：隔离任务、并行工作与恢复现场（规划中）

### 二、从 Issue 走到可审查的 PR

4. [从 Issue 到 Pull Request：一次完整的团队协作闭环](./04-从Issue到PullRequest-一次完整团队协作闭环.md)
5. [Codex 帮你写可审查的 Commit 和 PR：按主题拆分提交、commit Skill、/review 自查与 PR 描述模板](./05-怎样写出可审查的Commit和PR-范围验证证据与风险.md)
6. [如何做一次高质量 Code Review：正确性、安全、测试与可维护性](./06-如何做一次高质量CodeReview-正确性安全测试与可维护性.md)
7. [Codex 本地代码审查：用 /review 与 codex review 审未提交改动、分支和单个 commit](./07-Codex本地代码审查-review命令与codex-review.md)
8. Review 反馈怎么处理：追加提交、修改 PR 与保持讨论清晰（规划中）

### 三、处理合并风险并建立团队门禁

9. Merge、Squash、Rebase 怎么选：合并策略与冲突处理（规划中）
10. 把协作规则自动化：分支保护、Code Owners 与 CI 门禁（规划中）

### 四、让 Codex 进入 Review 环节

11. 让 Codex 参与 Pull Request Review：规则、触发与安全边界（规划中）
12. 实战复盘：Codex 如何把一个 Bug 修复交付成可审查 PR（规划中）

## 每篇文章的最低交付标准

- 有一个明确的 Git 协作问题，而不是命令罗列。
- 有可复制的命令或 Codex 提示词，并写明哪些操作保持只读。
- 有修改前状态、diff、验证结果和未解决事项。
- 有最小验收清单，必要时说明回滚方式。
- 涉及 GitHub 登录态、仓库设置或 Codex Cloud 时，使用测试仓库并由作者亲自截取脱敏画面。

## 章节边界

第 02 节的斜杠命令表只负责入口速查；第 03 节负责 AGENTS.md 基础概念；第 08 节负责 GitHub 插件的具体连接和 Issue→PR 操作；第 06 节负责测试技术。本文只讲 Git 现场、协作过程、审查判断和交付边界。

## 已上线文章

- [Codex 帮你写可审查的 Commit 和 PR：按主题拆分提交、commit Skill、/review 自查与 PR 描述模板](./05-怎样写出可审查的Commit和PR-范围验证证据与风险.md)
- [Codex 本地代码审查：用 /review 与 codex review 审未提交改动、分支和单个 commit](./07-Codex本地代码审查-review命令与codex-review.md)
- [Codex 审查 GitLab 合并请求：@codex review、自动审查、自建 GitLab 服务账号与 AGENTS.md 审查规则](./09-Codex审查GitLab合并请求-自动审查与AGENTS.md审查规则.md)
- [Codex Code Review 自定义规则：把仓库里反复出现的审查意见写进 AGENTS.md，审查时按规则指出问题并引用依据](./10-Codex-Code-Review自定义规则-把仓库约定写进AGENTS.md并在审查时引用.md)（2026-12-07。按开发者博客和 GitHub 审查说明整理。博客引用的 AGENTS.md 是提交 5c18cc0；当天 main 根目录已经没有这份文件。没有对真实 PR 跑过审查，没有新增图片）
- [Codex App 代码审查面板：用个人收件箱找待审 PR，用 Stack 看依赖 PR，并自定义 Review instructions](./11-Codex-App代码审查面板-个人收件箱-Stack与自定义Review-instructions.md)（2026-12-08。按 Code review 文档整理收件箱、Stack、Review instructions 和 Submit review。没有登录，没有打开真实 PR，没有新增图片）

## 待上线文章

- [PR 写着 Codex 参与，谁提交了代码？对照 Git 作者、提交者和共同署名，另查测试证据](./14-Codex参与的PR怎么核对Git作者提交者和共同署名.md)（2026-12-31 按 Git 官方 log、interpret-trailers、merge-base 与 Codex Code review 文档整理。macOS／Git 2.39.5 用 `env -i` 启动成对脚本：建样在 `git init` 前清 `GIT_DIR` 等仓库定向与配置注入、隔离全局／系统配置和模板并核对仓根，临时目录失败即停，末尾调用同目录核验脚本；核验要求输入是解析后仍为自身的 40 位全长 SHA 再校验基线和头对象、拒绝浅历史与多个共同基线，对范围里的每个 SHA 分别读 `%an`、`%cn`、`%B` 原文和尾注解析，得到首条有 `Co-authored-by`、末条为空；另说明检查关联 PR head 与实际检出 SHA／ref 是两回事。身份与尾注不能证明真实操作者或贡献比例，测试不能证明署名；未打开真实 PR，没有新增截图）
- [用 Codex 和 git range-diff 复审变基后的 PR：找出改写、遗漏和新增的补丁](./13-Codex用git-range-diff复审变基后的PR.md)（2026-12-28 按 Git 官方 range-diff、diff 手册和 Code review 文档整理；首审记 oldBase／oldTip，复审再补 newBase／newTip，并把 rev-parse 输出保存为完整 SHA。`=` 是配对后比较作者、说明和补丁无差异，不是阈值近似，启发式只用于配对；newBase 是祖先时两点与三点 diff 相同，换成已分叉的 mainTip 才会混入主线变化。Git 2.39.5 临时仓库验证了等号、改写、整条增删、一拆二、默认忽略合并提交、两种 diff 端点，以及 range-diff --remerge-diff 报 unknown option；没有打开真实 PR 或运行 Codex 会话，没有新增截图）
