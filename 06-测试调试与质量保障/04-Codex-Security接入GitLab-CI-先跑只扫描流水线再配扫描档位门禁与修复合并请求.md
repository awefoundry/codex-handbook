---
id: codex-security-gitlab-ci
title: "Codex Security 接入 GitLab CI/CD：先跑只扫描的流水线，再按扫描档位、门禁和自动修复合并请求来配置"
seo_title: "Codex Security 接入 GitLab CI：先只扫描，再配门禁"
description: "按 2026-11-30 的官方 GitLab CI 文档，先在受保护的同仓库合并请求上跑只扫描流水线，再按档位、SARIF 和单独门禁扩展。自动修复与草稿合并请求默认关闭。本文没有 runner，也没有跑扫描。"
lede: "密钥放在扫描任务里，部署和无关凭据放在别的 job。先让报告出来，再决定哪一档发现要挡住合并。"
url: /guides/codex-security-gitlab-ci
status: published
section: guides
category: D-project-dev
topic: 开发、测试与代码协作
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 4
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-30
date_modified: 2026-11-30
verified_on: 2026-11-30
official_ref: https://learn.chatgpt.com/docs/security/cli/ci/gitlab
keywords: [Codex Security GitLab, Codex Security CI, Codex 安全扫描 流水线, CODEX_SECURITY_API_KEY]
related: [codex-security-cli, codex-gitlab-merge-request-review, codex-access-tokens-service-accounts, codex-security-plugin]
howto: true
faq:
  - q: "只扫描的示例是不是完全不设门禁？"
    a: "官方第一份流水线不包含全库扫描和自动修复，但扫描命令仍带 --fail-on-severity high。报告 job 先成功退出，codex-security-gate 再按保存的退出码决定过不过。只想出报告、不挡合并时，官方写去掉这个参数。"
  - q: "写上 model 和 cyber-access-program 就有 Daybreak 权限了吗？"
    a: "没有。总览页写：设置模型或计划并不授予访问权。要用已开通 Daybreak Blue、并且能访问所选模型的 API key。GitLab 页的只扫描示例没有这两项。"
  - q: "Fork 上来的合并请求会被扫到吗？"
    a: "官方写 fork 流水线和未受保护的合并请求拿不到扫描凭据。能读到受保护变量的，是同一项目里、源分支和目标分支都受保护、并且启动者有权向目标分支推送或合并的合并请求流水线。"
  - q: "退出码 0 是不是表示整个仓库没有问题？"
    a: "不是。GitLab 页写：一次完成的 diff 扫描只说明这次变更，不说明整个仓库是干净的。FAQ 另写：退出码 0 也不表示每个文件都被审过，覆盖缺口要看 scan-manifest.json。"
---

# Codex Security 接入 GitLab CI/CD：先跑只扫描的流水线，再按扫描档位、门禁和自动修复合并请求来配置

> 本文在线版：[codexguide.io/guides/codex-security-gitlab-ci](https://codexguide.io/guides/codex-security-gitlab-ci)

> 核对依据：2026-11-30 打开的官方文档 [Run Codex Security in GitLab CI/CD](https://learn.chatgpt.com/docs/security/cli/ci/gitlab)、[Codex Security CI/CD overview](https://learn.chatgpt.com/docs/security/cli/ci)、[Run Codex Security in GitHub Actions](https://learn.chatgpt.com/docs/security/cli/ci/github)、[Codex Security CLI FAQ](https://learn.chatgpt.com/docs/security/cli/faq)、[Run bulk security scans](https://learn.chatgpt.com/docs/security/cli/bulk-scans)。文中的 YAML、变量和退出码按这些页面的原文。同一天 `npm view @openai/codex-security version` 为 `0.11.0`（该包 `time.modified` 为 `2026-11-24T18:46:46.658Z`）。没有 GitLab runner，没有 Codex Security 访问权限，没有执行扫描，没有安装这个包，没有新增图片。

本地怎么安装 `codex-security`、怎么做 dry-run，已经写在 [Codex Security CLI 本地扫描](./02-Codex-Security-CLI本地扫描仓库漏洞.md)。那篇的安装记录停在 2026-10-25 的 0.6.0，不要把那边的版本号当成这份 GitLab 示例的钉版本。在 Codex 里交互式看结果，见 [Codex Security 插件](../09-MCP与外部工具/20-Codex-Security插件-Security工作台扫描本地仓库与修复验证.md)。GitLab 合并请求的代码审查是另一条产品线，见 [Codex 审查 GitLab 合并请求](../05-Git协作与代码审查/09-Codex审查GitLab合并请求-自动审查与AGENTS.md审查规则.md)。

## 先说结论

官方总览把 CI 分成三件事：审查 pull 或 merge request，扫描默认分支，以及保存发现和覆盖报告。GitLab 页要求从只扫描开始，确认 runner、发现和凭据边界之后，再打开自动修复。

什么时候放进 CI：变更已经在受保护分支上、你信任将要执行的流水线、并且希望每次合并请求留下 SARIF 和一份可复查的退出码。什么时候继续只在本地跑：还没有 Codex Security 访问权限、runner 不受信任、或这次只是想对一个目录做交互式排查。本地扫描不占用 GitLab 的受保护变量，也没有这篇流水线里的自动修复。

扫描使用 runner 的本地权限，中途不弹审批。总览页因此写：只对可信仓库和可信变更运行，把不相干的凭据和部署步骤放在别的 job。

## 开始前

GitLab 页列出的前提：

- 项目有可信 runner，并且支持 Codex 沙箱的 user namespace。
- 你在该项目是 Maintainer 或 Owner，才能配置 [CI/CD 变量](https://docs.gitlab.com/ci/variables/) 和受保护资源。
- 一把带 Codex Security 访问权的 OpenAI API key。使用平台 API key 的组织可以申请 [Trusted Access for Cyber](https://openai.com/form/enterprise-trusted-access-for-cyber/)。使用 ChatGPT 身份验证的个人走 [个人 Trusted Access 流程](https://chatgpt.com/cyber)。有些账号或仓库做全库扫描时需要这项访问。
- 要让 GitLab 接收 SARIF 2.1.0，需要 GitLab Ultimate 19.2 或更新。
- 合并请求 job 要能算出 merge base，所以需要完整 Git 历史。示例里用 `GIT_DEPTH: "0"`。

密钥不要写进仓库。总览页写：把 OpenAI API key 存成 CI 的 `CODEX_SECURITY_API_KEY`，再映射到扫描进程的 `OPENAI_API_KEY`。GitLab 页写得更具体：建一个 masked、hidden、protected 的变量，环境范围设为 `codex-security/openai`。

Daybreak 的模型设置写在总览页，不在 GitLab 页的 YAML 里。通过 Trusted Access for Cyber 使用 Daybreak Blue 时，总览页写：GitHub Action 的 `model` 设为 `gpt-6-sol`，`cyber-access-program` 设为 `daybreak_blue`；直接跑 CLI 时用 `--model gpt-6-sol` 和 `--cyber-access-program daybreak_blue`。API key 必须来自已经开通 Daybreak Blue、并且能访问所选模型的项目。总览页写明：设置模型或计划并不授予访问权。GitHub 页补充：`cyber-access-program` 还可以是 `daybreak_red` 或 `standard`；省略该输入时使用 CLI 默认。安全拦截导致扫描中止时，Action 会失败，这和 `fail-on-severity` 不是同一件事。GitLab 页的只扫描示例没有这些参数，本文不把它们补进那份 YAML。

[访问令牌与服务账号](../11-自动化与高级工作流/14-Codex访问令牌与服务账号-CI和定时任务免浏览器登录.md) 讲的是 Codex 本身在 CI 里免浏览器登录。这篇流水线用的是另一把 OpenAI API key，按上面的变量名映射，不要混成同一条命令。

## 第一步只扫描的流水线

官方要求先加到一个测试项目。它扫描符合条件的受保护合并请求里已提交的变更，报告 job 成功后发布 SARIF，再在另一个 job 里恢复扫描结果。示例省略了全库扫描和自动修复。改 `.gitlab-ci.yml` 之前先审查，再跑带密钥的 job。

下面这份 YAML 按 2026-11-30 的 GitLab 页原文抄录。

```yaml
stages:
  - security_scan
  - security_gate

.codex-security-merge-request:
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event" && $CI_MERGE_REQUEST_SOURCE_PROJECT_ID == $CI_PROJECT_ID && $CI_MERGE_REQUEST_SOURCE_BRANCH_PROTECTED == "true" && $CI_MERGE_REQUEST_TARGET_BRANCH_PROTECTED == "true"'

codex-security:
  extends: .codex-security-merge-request
  stage: security_scan
  image: node:26-bookworm-slim
  environment:
    name: codex-security/openai
    action: access
  variables:
    GIT_DEPTH: "0"
  before_script:
    - apt-get update -qq
    - apt-get install -y -qq --no-install-recommends ca-certificates git python3 ripgrep
    - npm install --prefix /tmp/codex-security-cli --ignore-scripts --no-audit --no-fund @openai/codex-security@0.8.1
  script:
    - |
      set -eu
      test -n "${CODEX_SECURITY_API_KEY:-}"

      CODEX_SECURITY_BIN="/tmp/codex-security-cli/node_modules/.bin/codex-security"
      RESULTS_DIR="/tmp/codex-security-results-$CI_JOB_ID"
      ARTIFACT_DIR="codex-security-artifacts"
      BASE_REVISION="$(git merge-base \
        "$CI_MERGE_REQUEST_DIFF_BASE_SHA" "$CI_COMMIT_SHA")"
      install -d -m 700 "$RESULTS_DIR" "$ARTIFACT_DIR/results"

      codex_security_api_key="$CODEX_SECURITY_API_KEY"
      unset CODEX_SECURITY_API_KEY
      set +e
      OPENAI_API_KEY="$codex_security_api_key" \
        "$CODEX_SECURITY_BIN" scan . \
          --diff "$BASE_REVISION" \
          --head "$CI_COMMIT_SHA" \
          --auth api-key \
          --output-dir "$RESULTS_DIR" \
          --fail-on-severity high \
          --json
      scan_exit="$?"
      set -e
      unset codex_security_api_key

      case "$scan_exit" in
        0|1) ;;
        *) exit "$scan_exit" ;;
      esac

      "$CODEX_SECURITY_BIN" export "$RESULTS_DIR" \
        --export-format sarif \
        --source-root "$CI_PROJECT_DIR" \
        --output "$ARTIFACT_DIR/results.sarif"
      test -s "$ARTIFACT_DIR/results.sarif"
      cp -R "$RESULTS_DIR"/. "$ARTIFACT_DIR/results/"
      printf '%s\n' "$scan_exit" > "$ARTIFACT_DIR/scan-exit-code.txt"
      exit 0
  artifacts:
    when: always
    access: maintainer
    expire_in: 7 days
    paths:
      - codex-security-artifacts/
    reports:
      sarif: codex-security-artifacts/results.sarif

codex-security-gate:
  extends: .codex-security-merge-request
  stage: security_gate
  image: alpine:3.20
  needs:
    - job: codex-security
      artifacts: true
  script:
    - exit "$(cat codex-security-artifacts/scan-exit-code.txt)"
```

这份示例里，镜像会安装 Node.js 26、Python 3、Git、`rg`，以及钉死的 CLI。包名钉在 `@openai/codex-security@0.8.1`。2026-11-30 查询 npm 的 `latest` 是 `0.11.0`。官方写改钉之前要重测认证、产物、SARIF 摄入和门禁。本文没有改这个钉，也没有比较 0.8.1 和 0.11.0 的差异。

扫描命令把密钥放进一次进程的 `OPENAI_API_KEY`，随后 unset 掉变量。结果目录在 `/tmp`，权限 `700`，不在 Git 工作区里。退出码只有 `0` 和 `1` 才导出 SARIF；其他退出码原样失败。报告 job 最后 `exit 0`，真正的策略结果留在 `scan-exit-code.txt`，交给 `codex-security-gate`。产物 `access: maintainer`，7 天后过期。官方提醒扫描结果里可能有带漏洞的源码片段，要限制谁能下载。

官方页有一张流水线示意图，本文不转载。

## 第二步生产流水线

官方的第二步是下载完整示例 [gitlab.yml](https://learn.chatgpt.com/docs/security/cli/ci/gitlab.yml)，存成仓库根的 `.gitlab-ci.yml`。仓库里已经有流水线时，把示例的 stages、隐藏模板和 jobs 并进去，保留原有的构建、测试和部署。项目若使用 `workflow: rules`，要确认它放行你想扫描的那些事件。本文没有下载后改写这份完整 YAML，阶段名称以下面官方页的说明为准。

示例增加四个阶段：`security_scan`、`security_remediation`、`security_publish`、`security_gate`。只做扫描报告时，仍然只需要 `CODEX_SECURITY_API_KEY`。

扫描 job 默认只跑同一项目、受保护分支之间的合并请求。另外两个开关默认关闭：

- `CODEX_SECURITY_FULL_SCAN_DEFAULT_BRANCH=true`：扫描受保护默认分支上的推送和手动流水线。
- `CODEX_SECURITY_SCHEDULED_DEEP_SCAN=true`：在受保护默认分支上做定时深度扫描，并且要另外给出时间和费用预算。

合并请求流水线要能读到受保护变量和受保护 runner，官方写要同时满足：源分支和目标分支都在同一项目里受保护；项目 [允许合并请求流水线访问受保护变量和 runner](https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/#control-access-to-protected-variables-and-runners)；启动流水线的人能向目标分支推送或合并。Fork 和未受保护的合并请求拿不到扫描凭据。变量做了 mask 和 hide，也不等于不可信的 CI 代码变得安全。

跑一次扫描时，先用小 diff，再考虑付费的全库扫描。打开 `codex-security` job，确认产物里有：

- `results/scan-manifest.json`
- `results/findings.json`
- `results/report.md`
- `results.sarif`
- `scan-exit-code.txt`

然后看流水线的 **Security** 页：摄入警告、发现编号、严重级别和源码位置。默认分支扫描还会建立项目漏洞记录。合并请求上的发现出现在 Security 页或合并请求的安全组件里，不建立项目级漏洞记录。

## 扫描档位怎么选

官方按触发方式选档，本文照表抄录：

| 触发 | 目标 | 模式 | effort |
| --- | --- | --- | --- |
| 受保护的同仓库合并请求 | 已提交的 diff | `standard` | `low` |
| 另行打开的、受保护默认分支推送或手动流水线 | 整个仓库 | `standard` | `high` |
| 另行打开的、受保护默认分支上的定时任务 | 整个仓库 | `deep` | `xhigh` |

合并请求扫描把反馈放在这次已提交的变更上。默认分支扫描看的是合进去之后的仓库。定时深度扫描是更宽的周期性覆盖。一次完成的 diff 扫描只适用于那次变更，不表示整个仓库是干净的。

工作流把 CLI 装在仓库外面，用绝对路径运行。它的 dry-run 预检会用到进程范围内的 API key，但不会开始付费扫描，也不验证 API 认证、Codex Security 访问权、配额或模型是否可用。状态和结果写在工作区外面。CLI 拿到的是一小份明确列出的环境，而不是全部 GitLab 变量。diff 扫描会先算 merge base，并把扫描绑到被审查的 base 和 head。

批量扫描许多仓库是 [bulk scans](https://learn.chatgpt.com/docs/security/cli/bulk-scans) 那一页的事。那一页写：交互式发现仓库需要终端；CI、容器或事先准备好的清单改用 CSV。不要把 GitLab 这份合并请求流水线当成批量活动。

## 报告和门禁分开

GitLab 从成功的报告 job 摄入 SARIF。所以流水线先发布报告，再在 `codex-security-gate` 里恢复扫描器的退出状态。

报告 job 只在退出码 `0` 和 `1` 之后导出发现。其他退出码跳过 SARIF，并让流水线失败。导出失败也会挡住流水线。报告 job 会把执行错误和中断传出去。它成功时，最后的门禁恢复策略结果：

| 退出码 | 含义 |
| --- | --- |
| `0` | 扫描完成，并且通过了策略 |
| `1` | 扫描完成，并且有达到或超过所设阈值的问题 |
| `2` | 输入、运行时、目标完整性或必需输出出错 |
| `130` / `143` | 扫描被中断或终止 |

示例传入 `--fail-on-severity high`，因此 high 和 critical 会让门禁失败。不设严重级别阈值时，完成的扫描默认退出 `0`。在 `results/scan-manifest.json` 里，`scan.scope` 是配置的范围，`scan.review.excludedPaths` 是不参与发现比较的路径。后续工作看 `results/report.md`。FAQ 写：退出码 `0` 也可以在没有审完每个文件时出现，覆盖缺口记在 `scan.scope.limitations`。

总览页建议先用建议性结果：看过有代表性的发现、覆盖、费用和耗时之后，再决定哪一档要挡住合并。严重级别策略只看本次扫描里达到阈值的发现，更早仍开着的发现不影响它。扫描是否完整要分开检查，因为一次不完整的扫描也可以报告零个发现。

自动修复和发布发生在最终门禁之前。一条符合条件的发现，即使门禁稍后让流水线失败，仍可能留下一份已验证的草稿合并请求。

## 已验证修复与草稿合并请求

自动修复是可选项，并且只在受保护的默认分支流水线上跑。修复进程和仓库自己的验证命令拿不到 GitLab 项目访问令牌，也拿不到 runner 注入的凭据。

官方写的顺序是：

1. 当前修订要有一份完成的扫描清单，并且有 `high` 或 `critical` 发现。
2. 确认配置的回归测试在打补丁之前是失败的。
3. 生成补丁，并拒绝改动 CI、凭据、二进制或其他受保护文件。
4. 在没有 OpenAI、GitLab、镜像库、部署或 job token 凭据的情况下跑回归测试。
5. 用 `verify-fix` 得到 `fixed`、`still_vulnerable` 或 `inconclusive`。只有结果是 `fixed`、并且验证过程没有改动补丁时，才发布补丁。

要打开修复，设置这些受保护变量：

- `CODEX_SECURITY_ENABLE_REMEDIATION=true`
- `CODEX_SECURITY_VERIFICATION_COMMAND`：一条已有的回归测试，修复前退出 `1`，修复后退出 `0`
- 可选 `CODEX_SECURITY_SETUP_COMMAND`：非交互的依赖安装

回归测试要打在安全不变量上，而不是打在某一种实现细节上。生成的测试和源码改动同样要人看。

发布草稿合并请求时，建一个 Developer 角色、带 `api` 和 `write_repository` 范围的 [项目访问令牌](https://docs.gitlab.com/user/project/settings/project_access_tokens/#create-a-project-access-token)，存成 protected、masked、hidden 的 `GITLAB_REMEDIATION_TOKEN`，环境只限 `codex-security/publish`。再设 `CODEX_SECURITY_CREATE_MR=true`，以及非机密的 `CODEX_SECURITY_MR_TEST_COMMAND`。后者不要标成 protected，否则生成出来的、未受保护的合并请求读不到这条命令。

发布 job 有仓库写权限，没有 OpenAI 凭据。它创建分支 `codex-security/fix-<finding-hash>`，打开草稿合并请求；已有打开的草稿就复用，不另开一份。未受保护的修复分支上的回归测试，以非特权用户、在只有跟踪文件的副本里跑，不带受保护凭据。它不会自动合并。官方写不要用 `CI_JOB_TOKEN` 代替项目访问令牌，那个令牌做不了创建合并请求所需的操作。合并前看补丁、验证证据和发现本身。

高级隔离在官方页的折叠节里：`validate`、`patch`、`verify-fix` 拿到进程范围的 `OPENAI_API_KEY` 并使用 `--auth api-key`。仓库控制的安装和测试命令以另一个非特权用户跑，工作目录是跟踪源文件的可写副本，不含 Git 元数据、子模块内容和已下载产物。那份干净环境只有 `PATH`、`HOME`、`LANG`、`CI`、`CI_PROJECT_DIR`。runner 不能切换用户时，官方写先把验证挪到单独的、没有凭据的 job，再打开修复。

## 可选变量与成本

官方变量表里，和「什么时候才需要」直接相关的是这些（默认行为按该表）：

| 变量 | 何时需要 | 官方写的默认或用途 |
| --- | --- | --- |
| `CODEX_SECURITY_API_KEY` | 每次扫描 | 受保护、masked、hidden，范围 `codex-security/openai` |
| `CODEX_SECURITY_VERSION` | 升级 CLI | 钉在 `0.8.1`，改之前重测 |
| `CODEX_SECURITY_FULL_SCAN_DEFAULT_BRANCH` | 默认分支全库扫描 | 显式打开，默认关 |
| `CODEX_SECURITY_SCHEDULED_DEEP_SCAN` | 定时深度扫描 | 显式打开，默认关 |
| `CODEX_SECURITY_DEEP_MAX_TIME_MINUTES` | 定时深度扫描 | 必需，大于 `0` 且小于 `480` 的分钟预算 |
| `CODEX_SECURITY_DEEP_MAX_COST` | 定时深度扫描 | 必需，大于 `0` 的估计美元护栏 |
| `CODEX_SECURITY_ENABLE_REMEDIATION` | 生成补丁 | 受保护的开关，默认关 |
| `CODEX_SECURITY_VERIFICATION_COMMAND` | 生成补丁 | 受保护的回归测试 |
| `CODEX_SECURITY_SETUP_COMMAND` | 可选的修复前安装 | 受保护的依赖安装 |
| `CODEX_SECURITY_REMEDIATION_EFFORT` | 可选 | `high` |
| `CODEX_SECURITY_MAX_CHANGED_FILES` | 可选的补丁大小限制 | `8`，允许范围 `1` 到 `20` |
| `CODEX_SECURITY_CREATE_MR` | 创建草稿合并请求 | 受保护的开关，默认关 |
| `GITLAB_REMEDIATION_TOKEN` | 创建草稿合并请求 | Developer 项目令牌，范围 `codex-security/publish` |
| `CODEX_SECURITY_GITLAB_INTERNAL_URL` | 可选，自建 GitLab 发布 | runner 能访问的 GitLab 源 |
| `CODEX_SECURITY_MR_TEST_COMMAND` | 发布草稿合并请求 | 必需，非机密，项目自己的回归测试 |
| `CODEX_SECURITY_MR_SETUP_COMMAND` | 可选 | 非机密的依赖安装 |

`CI_*` 由 GitLab 提供。`CODEX_SECURITY_BIN`、`CODEX_SECURITY_EFFORT`、`CODEX_SECURITY_MODE`、`CODEX_SECURITY_STATE_DIR`、`CODEX_SECURITY_TARGET` 由流水线自己管理，不要做成项目变量。

费用上，官方写：合并请求用 diff，默认分支用标准全库扫描，更宽的覆盖用定时深度扫描。两种全库档默认都关。定时深度扫描还要分钟预算和费用护栏，并且 CLI 的时间预算要低于 job 的 8 小时超时。从旧 YAML 迁过来时，把按小时的设置改成分钟。`--max-cost` 是估计护栏，不是硬性账单上限。FAQ 对一般 CLI 的补充是：已经发出的请求可以在超过估计阈值之后才结束；深度扫描若在汇总完已完成的 worker 之后触及限额，CLI 可以保存带预算警告的完成报告，并返回 `0`，或在发现达到严重级别阈值时返回 `1`。GitLab 定时任务的 `<480` 分钟是这一页对流水线的要求，不要和 FAQ 里深度扫描默认、最大 5,760 分钟（96 小时）当成同一个开关。

只出报告、不挡合并时，去掉 `--fail-on-severity high`。阈值等看过有代表性的发现、覆盖、费用和耗时再定。

job 失败时，官方的对照是：没有扫描产物，查配置或 runner；排除项不符合预期，看 `scan-manifest.json` 的范围和审查细节；GitLab 里没有发现，查 SARIF job 是否成功、GitLab 是否接受了报告；修复被跳过，查受保护分支、扫描清单、严重级别、验证命令和开关变量；发布报错，查项目令牌的角色、范围和环境限制。

## 常见问题与参考资料

**这份流水线和 GitHub Action 用同一把密钥名字。** 总览页两边都用 `CODEX_SECURITY_API_KEY`，再映射到 `OPENAI_API_KEY`。GitHub 页把它放在 Actions secret 里；GitLab 页还要求 masked、hidden、protected，以及环境范围。工作流文件不能互相粘贴。

**生产流水线里的完整 YAML 以哪一版为准。** 以你下载当天的 [gitlab.yml](https://learn.chatgpt.com/docs/security/cli/ci/gitlab.yml) 为准。本文只抄了文档页里那份只扫描示例，没有在 runner 上执行。

**和本地 CLI 怎么分工。** 第一次在本机看结果，官方在 CLI 文档里的建议仍是先用插件。终端里重复跑、或要接进 CI 时再用 CLI。本站的本地安装和 dry-run 记录见 [Security CLI](./02-Codex-Security-CLI本地扫描仓库漏洞.md)。

参考资料：

- [Run Codex Security in GitLab CI/CD](https://learn.chatgpt.com/docs/security/cli/ci/gitlab)
- [完整 GitLab 流水线示例](https://learn.chatgpt.com/docs/security/cli/ci/gitlab.yml)
- [CI/CD overview](https://learn.chatgpt.com/docs/security/cli/ci)
- [GitHub Actions](https://learn.chatgpt.com/docs/security/cli/ci/github)
- [CLI FAQ](https://learn.chatgpt.com/docs/security/cli/faq)
- [Bulk scans](https://learn.chatgpt.com/docs/security/cli/bulk-scans)
