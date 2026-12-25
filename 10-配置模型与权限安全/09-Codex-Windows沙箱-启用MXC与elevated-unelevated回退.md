---
id: windows-sandbox-mxc
title: Codex Windows 沙箱启动失败怎么查：验证 MXC、读懂退出码，区分旧版设置错误
seo_title: Codex Windows 沙箱：启用 MXC、验证命令与 elevated／unelevated 回退
description: 先用一条无副作用命令验证 Windows 沙箱能否启动，再对照后端、退出码和原始错误，区分 MXC 启动失败、旧版配置失败与子命令报错。
lede: 先跑官方那条只测一次的 MXC 验证命令；起不来时，把后端、exit_code 和原始错误放在一起看，再决定查 MXC、旧版 setup，还是命令自己失败。
url: /guides/codex-windows-sandbox-mxc
status: published
section: guides
category: F-config-model-security
topic: 配置模型与权限安全
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 11
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-25
verified_on: 2026-12-25
tested_cli_version: 0.179.0
official_ref: https://learn.chatgpt.com/docs/windows/windows-sandbox
keywords: [Codex Windows 沙箱, Codex MXC, prefer_mxc, elevated sandbox, unelevated, Codex PowerShell, MXC_OK, windows_mxc, exit_code, orchestrator_helper_exit_nonzero, "0x8007000F", setup helper]
related: [permissions-sandbox-approvals, codex-sandbox-host-trust, codex-sandbox-command, codex-persistent-agent-hardening, codex-sandbox-how-it-works]
howto: true
faq:
  - q: 桌面端要不要手动开 MXC？
    a: 个人（consumer）账户在设备支持时，ChatGPT 桌面端会自动优先 MXC。企业部署或单独用 CLI 时，在 config.toml 写 [features] prefer_mxc = true，与桌面端同一套偏好。
  - q: 验证命令成功了，是不是就等于沙箱永远用 MXC？
    a: 不一定。官方验证命令用 -c windows.sandbox=mxc 只测这一次启动，不改已保存的沙箱选择。日常要靠 prefer_mxc 或明确的 windows.sandbox，并受设备能力与托管策略约束。
  - q: elevated 和 unelevated 该怎么选？
    a: 用不了 MXC 时，官方优先 elevated（需管理员批准的设置，隔离更完整）。unelevated 是次选回退：网络隔离更弱，且不支持禁止读取路径；适合管理员设置被策略挡住时的临时方案。
  - q: allow_mxc = false 会挡住显式指定 mxc 吗？
    a: 会。Windows sandbox 文档写，托管要求里的 windows.allow_mxc = false 会同时挡住自动选择和显式 windows.sandbox = "mxc"。已有的旧版沙箱设置和要求仍然生效。
  - q: 验证命令输出了 MXC_OK，就代表所有命令都能跑了吗？
    a: 只代表这一条命令在 workspace 权限配置文件与托管要求下能启动。其他权限配置、联网、长驻子进程和具体命令仍要分别验证。官方把它当作一次性探测，它不会改已保存的沙箱选择。
  - q: 启动失败时的 exit_code 1000002 是什么意思？
    a: 只在命令事件标明 sandbox_backend 是 windows_mxc 且确实有启动错误时，才按 0.180.0 的 mxc-sandbox README 读：1000001 准备 MXC 请求、1000002 SDK 后端不可用、1000003 策略校验、1000004 请求格式、1000005 其他 SDK spawn 错误、1000006 创建安全环境失败但没有 Win32 HRESULT。1100000–1165535 减 1100000 得到 Win32 码。子进程也可能返回同样的数字，所以只能用来辅助诊断。
  - q: "codex doctor 显示 sandbox provisioning: complete，为什么命令还是起不来？"
    a: "那是配置状态的检查，不代表每次启动都成功。上游 issue #70459 里，Windows 11、0.180.0 的用户 doctor 显示完成，但 Get-Location 仍报 orchestrator_helper_exit_nonzero: setup helper exited with status Some(1)，日志里反复出现 offline firewall settings changed。报告没有证实根因，不能把这个提示当成 MXC 的 exit_code，也不能说它已经有官方修复。"
  - q: 0x8007000F 是什么错误？
    a: "这是 Win32 的 ERROR_INVALID_DRIVE。issue #70607 里，桌面端内置 0.179.0-alpha.5.1 的机器每次 MXC 启动都失败，报 CreateProcessSecurityEnvironment failed (HRESULT = 0x8007000F)；报告者认为与 App-V 虚拟盘 Q: 的卷根目录拒绝访问有关。这是单个用户的案例与源码推断，不是 0.180.0 的复现，也不是官方修复。"
  - q: orchestrator_helper_exit_nonzero 和 exit_code 是一回事吗？
    a: 不是。前者是 0.180.0 用户报告里启动前 setup helper 失败的提示（setup helper exited with status Some(1)）；后者是 mxc-sandbox README 定义的、sandbox_backend 为 windows_mxc 的命令事件里的诊断值。先分清是哪一条路径失败。
---

# Codex Windows 沙箱启动失败怎么查：验证 MXC、读懂退出码，区分旧版设置错误

> 本文在线版：[codexguide.io/guides/codex-windows-sandbox-mxc](https://codexguide.io/guides/codex-windows-sandbox-mxc)

> 核对依据：learn.chatgpt.com《[Windows sandbox](https://learn.chatgpt.com/docs/windows/windows-sandbox)》（2026-12-25 通读），以及同一天的 [Managed configuration](https://learn.chatgpt.com/docs/enterprise/managed-configuration)、[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference) 里的 `requirements.toml`，和 [Permissions](https://learn.chatgpt.com/docs/permissions) 的 deny-read 一节。2026-12-25 还核对了 GitHub Release [rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0) 与该 tag 的 [`codex-rs/mxc-sandbox/README.md`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/mxc-sandbox/README.md) 的 Launch contract，以及上游 issue [#70459](https://github.com/openai/codex/issues/70459)、[#70607](https://github.com/openai/codex/issues/70607)。2026-12-25 在 Apple 芯片 Mac 上用 `codex-cli 0.179.0` 只核对了 `codex sandbox --help`，仍能看到 `--include-managed-config` 与 `-P, --permission-profile`。**本文没有 Windows 11 真机，没有运行过文中的 PowerShell，也没有复现 issue 里的报错**；2026-12-03 的上一版同样只在 Linux 核对了帮助文本。文中「我的用法」是操作顺序建议，不是官方强制规定。没有新增图片。

Codex 在 Windows 上可以用 **ChatGPT 桌面端、CLI 或 IDE 扩展**运行。桌面端支持并行聊天、worktree、定时任务、Git、内置浏览器、文件预览、插件与 Skills 等核心流程；更关键的是——**可以原生跑在 PowerShell 里，用 Windows 沙箱约束文件与网络权限，而不必先装 WSL 或虚拟机**。

沙箱本身不替你决定「要不要问人」：它执行的是**当前生效的权限配置文件（permission profile）**所划定的读写与联网边界；**审批策略（approval policy）**另管何时向你要更多权限。概念分工见姊妹篇《[权限、沙箱与审批](https://codexguide.io/guides/codex-quan-xian-sha-xiang-yu-shen-pi)》。

本文讲 Windows **原生沙箱**怎么选、怎么开、怎么验、怎么回退；以及**启动失败时怎么把 MXC 启动错误、旧版设置错误和命令自己的失败分开**。沙箱在三个系统上分别怎么执行，见 [Codex 沙箱怎么工作](./30-Codex沙箱怎么工作-拆解OpenAI官方文章-workspace权限profile与三系统实现.md)。用 `codex sandbox` 在本机试一条命令，见 [Codex sandbox 命令](./31-Codex-sandbox命令-用权限profile测试脚本和MCP服务器的沙箱.md)。

## 先说结论

2026-12-25 对照官方文档、0.180.0 的 MXC README 和两份上游报告之后，要先知道这几件事：

- 设备与策略支持时用 MXC；否则优先 `elevated`；`unelevated` 是次选。这个顺序没有变。
- 托管要求里的 `windows.allow_mxc = false` 会同时挡住自动选择和显式 `windows.sandbox = "mxc"`。
- MXC 的兼容性写明：Microsoft 在 Windows 11 24H2（build 26100.9278）和 25H2（build 26200.9278）引入 MXC 进程隔离。版本号对上，也不等于这台机器已经有 MXC。
- CLI 0.162.0 及以后，可以用官方那条只测一次的验证命令。期望输出是 `MXC_OK`，退出码 `0`。成功只证明这一条命令能启动。本文没有 Windows，没有跑这条命令。
- 0.180.0 的 `mxc-sandbox` README 给了 MXC 启动失败的 `exit_code` 诊断表：只适用于 `sandbox_backend = windows_mxc` 的命令事件，而且子进程也可能返回同样的数字，所以只能用于诊断。
- `codex doctor` 显示 `sandbox provisioning: complete` 不等于启动成功。上游 issue #70459 的 `orchestrator_helper_exit_nonzero` 也不是那张 MXC `exit_code` 表里的码。
- MXC 允许到宿主回环的连接。托管网络要求有效的 `allow_local_binding = true`。代理域名规则仍作用于经代理的流量，代理侧额外的私网目的地检查被去掉。
- 0.173.0 的发布说明里有提交 `#62593`，标题是 “Explain Windows sandbox logon policy failures”。本文不据此推断 1385 或其他登录失败的新行为。
- MXC 和 `elevated` 都在每个沙箱进程启动时展开 deny-read 通配符。之后新建的匹配文件，对该运行中进程仍可读（其他权限允许时）。快照只跟这个进程的寿命，不是整段 Codex 会话。

## 1. 三种实现：mxc、elevated、unelevated

官方列出三种 Windows 沙箱实现：

| 实现 | 定位 | 要点（按官方表述） |
| --- | --- | --- |
| **`mxc`** | 兼容设备上的**推荐**方案 | 使用原生进程隔离；**不需要**管理员批准的设置、额外的 Windows 账户或本机防火墙规则 |
| **`elevated`** | MXC 不可用或被关掉时的**首选旧版回退** | 需要管理员批准的设置；沙箱内命令**不以管理员权限**运行 |
| **`unelevated`** | elevated 设置不可用、且组织策略允许时的**次选旧版回退** | 网络隔离弱于 `elevated`；**不支持**禁止读取路径（denied read paths） |

官方选型顺序可以记成一句话：

**设备与策略支持时用 MXC；否则优先 elevated；unelevated 只做次选回退。**

两种旧版实现默认还会使用 **private desktop**，以加强 UI 隔离。

## 2. 你的电脑能不能用 MXC

### 系统版本与 MXC 能力

MXC 依赖本机已具备的 **Microsoft Execution Containers（MXC）**能力。官方写明：Microsoft 在 **Windows 11 24H2（build 26100.9278）** 与 **25H2（build 26200.9278）** 引入了 MXC 进程隔离。能力由微软向 Windows 11 设备滚动发布——**版本矩阵里的「Windows 11 推荐」并不自动等于「这台机器已有 MXC」**。

Windows 版本矩阵（官方，与「能不能开 MXC」是两层问题）：

| Windows 版本 | 支持级别 | 说明 |
| --- | --- | --- |
| Windows 11 | 推荐 | 企业标准化部署的最佳基线 |
| 近期、已充分更新的 Windows 10 | 尽力支持 | 不如 Windows 11 可靠；实践上需 **1809 或更新**（依赖现代控制台／ConPTY 等） |
| 更旧的 Windows 10 | 不推荐 | 更容易缺 ConPTY 等组件，企业环境更易失败 |

额外环境假设（官方）：

- 建议本机有 **`winget`**；没有则先更新 Windows 或安装 Windows Package Manager，再设 Codex。
- 旧版 **`elevated`** 依赖管理员批准的设置。
- 部分企业托管设备即使 OS 版本合格，也会挡住必要的设置步骤。
- **MXC 还要额外的原生能力**（见上）；版本矩阵**不能**单独证明某台设备可用 MXC。

在「设置 → 系统 → 关于」里核对 Windows 版本与 OS 内部版本号，对照 **26100.9278 / 26200.9278** 门槛。真正「这台机能不能跑 MXC」以下一节的**官方验证命令**为准，不要只凭版本号口头判断。

### MXC 的兼容性边界（官方）

即便 MXC 能启动，官方还标了几条边界：

1. **托管网络**：需要有效的 `allow_local_binding = true`。MXC 允许与主机 loopback 服务互通；代理域名规则仍作用于经代理流量，但会去掉代理侧对私网目的地的额外检查。
2. **子进程**：前台命令退出后，残留子进程会停下——依赖脱离开发服务器的流程要单独测。
3. **禁止读取的 glob**：每个沙箱进程启动时按当时匹配的文件做快照（与 Linux、WSL 相同）。之后新建的匹配文件不会补进这个进程的拒绝列表；其他权限仍允许时，该进程仍可读。长驻的 shell、脚本、监听和开发服务器在自己的进程寿命内沿用这份快照，不是整段 Codex 会话。新开一个沙箱进程才会重新枚举。Permissions 页的 deny-read 一节与 Windows sandbox 页写的是同一条。

显式 `windows.sandbox = "mxc"` 在原生能力不可用或策略禁止时会失败。

## 3. 启用 MXC

### 桌面端（个人账户）

官方写明：**ChatGPT 桌面端对个人（consumer）账户，在设备支持时会自动优先 MXC。** 多数个人用户不必先改配置；装好支持的 Windows 与 Codex 客户端后，用下一节命令确认即可。

### CLI 与企业：同一偏好开关

企业部署或单独使用 CLI 时，在 `config.toml` 写入：

```toml
[features]
prefer_mxc = true
```

`prefer_mxc = true` 时：设备与策略支持则对 Windows 命令使用 MXC；否则走既有的旧版选择与设置流程。

企业若设备能力或策略不一，可继续把 `windows.sandbox` 设为组织允许的旧版实现（`elevated` 或 `unelevated`）作为回退。管理员可以把上述配置作为默认下发，或通过 `requirements.toml` **强制** `features.prefer_mxc = true`；两种做法都**仍允许**旧版回退。默认值与强制要求的差别，见官方 managed configuration 说明。

### 组织要禁用 MXC

在托管的 `requirements.toml` 中：

```toml
[windows]
allow_mxc = false
```

这会同时挡住**自动优先 MXC**与显式 `windows.sandbox = "mxc"`。既有旧版沙箱设置与要求仍然生效。

## 4. 单次启动怎么验：一条命令，马上看退出码

### 先确认实际后端

在排查之前先分清「配置里的偏好」和「这次实际跑在哪个后端」：

- 个人桌面端在设备支持时自动优先 MXC；CLI 可能由 `prefer_mxc` 或 `windows.sandbox` 决定走哪个实现，也可能从 MXC 回退到旧版。
- `prefer_mxc = true` 是**偏好**：设备与策略不支持时会走旧版流程。它不保证这次一定用了 MXC。
- 显式 `windows.sandbox = "mxc"` 在不支持或被策略禁止时会**失败**，不会悄悄回退。
- 在 CLI 里用 `/status`、`/debug-config` 看生效配置。启动失败时，再看原始错误里的后端标识（如 `windows_mxc`）与错误文本。**配置写着什么，不等于启动成功。**

### 官方那条只测一次的命令

**Codex CLI 0.162.0 及以后**，可以在**不改已保存沙箱选择**的前提下，单独测一次 MXC。在项目目录的 PowerShell 中运行（命令原文来自官方文档）：

```powershell
codex -c windows.sandbox=mxc sandbox --include-managed-config --permission-profile :workspace -- cmd.exe /d /c echo MXC_OK
$LASTEXITCODE
```

**预期**：输出 `MXC_OK`，退出码为 `0`。该检查在 **workspace** 权限配置文件与托管要求下验证命令能否启动。

说明：

- `-c windows.sandbox=mxc` 只影响这次探测，**不会**把日常选择永久改成 MXC。
- `$LASTEXITCODE` 是上一条原生命令的退出码，后面再跑别的命令会把它覆盖；要紧接着看（「我的用法」）。
- 探测失败时，先核对 OS 内部版本／更新、企业是否设了 `allow_mxc = false`、以及 CLI 是否 ≥ 0.162.0；再考虑下一节回退。
- 这条 PowerShell 是官方页上的原文，2026-10-22、2026-12-03 与 2026-12-25 都没有在 Windows 上运行。你本机以实际输出与 `$LASTEXITCODE` 为准。
- 2026-12-25 在 Apple 芯片 Mac、未登录、`codex-cli 0.179.0` 上跑了 `codex sandbox --help`。帮助里仍有 `--include-managed-config`（计入托管要求来解析显式的权限 profile）和 `-P, --permission-profile`（从当前配置栈应用具名权限 profile）。这只说明这两个参数还在这一版的帮助文本里，不能代替 Windows 上的 `MXC_OK`。
- **成功也只覆盖这一条。** 它验证的是 workspace 权限配置文件下的启动；其他权限、联网、长驻子进程和你的具体命令要分别验证。

## 5. 用不了 MXC 时：elevated / unelevated

在 `config.toml` 选择旧版回退：

```toml
[windows]
sandbox = "elevated" # 或 "unelevated"
```

### elevated（首选旧版）

- 专用较低权限沙箱用户、文件系统边界、防火墙规则，以及所需本地策略变更。
- 禁止读取 glob 同样在每个沙箱进程启动时枚举（见官方 deny-read glob timing）。
- 需要**管理员批准的设置**；无本地管理员权限可由 IT 预配（见下）。

### unelevated（次选旧版）

- 用当前用户派生的受限 token，ACL 划文件边界，环境级离线控制代替 elevated 的专用离线用户防火墙规则。
- **网络隔离弱于 elevated**，且**不支持**禁止读取路径。
- 适合管理员设置被策略挡住时的临时回退，不宜当长期企业默认。

### 企业约束旧版实现

管理员可在 `requirements.toml` 限制 Codex 能用的旧版实现，例如：

```toml
[windows]
allowed_sandbox_implementations = ["elevated"]
```

该例只允许 `elevated`、禁止回退到 `unelevated`；MXC 可用时**不**因此被限制。要允许两种旧版就写上两个值；未选定模式时仍优先 `elevated`。要一并禁 MXC，用单独的 `windows.allow_mxc`。

### IT 代员工预配 elevated

员工没有本地管理员权限时，IT 可在员工开始用 Codex 之前，从**提升权限的部署流程**安装 CLI 并预配 elevated：

```powershell
codex sandbox setup --elevated --user 'DOMAIN\alice' --codex-home 'C:\Users\alice\.codex'
```

把身份与路径换成该员工的 Windows 身份与 `CODEX_HOME`。命令会读取对应用户配置、完成沙箱预配，并保存 `windows.sandbox = "elevated"`。之后员工在普通终端即可使用。

## 6. 沙箱、权限配置文件与审批怎么配合

Windows 沙箱**强制执行**当前对命令及其子进程生效的文件系统与网络权限。权限配置文件决定哪些路径可读可写、是否允许网络；审批策略单独决定何时为「更多权限」打断你。官方指向 sandbox and approvals 文档；站内支柱页是《[权限、沙箱与审批](https://codexguide.io/guides/codex-quan-xian-sha-xiang-yu-shen-pi)》。

**不要**把「完全访问」当默认：官方提醒全权限模式下 Codex 不限于项目目录，可能造成无意破坏。更稳妥的是保留沙箱边界，用窄规则开例外。

CLI 用 **`/status`**、**`/debug-config`** 看生效配置。读不到目录时，先查权限配置文件、托管要求与 Windows 文件权限；有托管限制时请管理员审查，而不是关沙箱。

**我的用法**（非官方）：先跑官方 MXC 验证 → 成功则靠桌面端自动优先或 `prefer_mxc = true` → 失败再用 `elevated`；仅当 elevated 被策略挡住时临时 `unelevated`，并请 IT 跟进。

## 7. 启动失败怎么查：后端、exit_code 和原始错误一起看

这一节依据 `rust-v0.180.0` 的 [`codex-rs/mxc-sandbox/README.md`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/mxc-sandbox/README.md) 的 Launch contract。README 写：

- helper 会把子进程的退出码原样传出去。
- 当准备阶段或 SDK 启动失败时，已有的命令事件会在 `exit_code` 里记下诊断值，并标明 `sandbox_backend = 'windows_mxc'`。
- 子进程也可以返回相同的数字，所以这些值**只用于诊断**。
- 等待错误和超时仍然返回 `1`。

| `exit_code` | 启动器失败位置 |
| --- | --- |
| `1000001` | 准备 MXC 请求 |
| `1000002` | SDK 后端不可用 |
| `1000003` | SDK 策略校验 |
| `1000004` | SDK 请求格式不对 |
| `1000005` | 其他 SDK spawn 错误 |
| `1000006` | `CreateProcessSecurityEnvironment` 失败，但没有 Win32 HRESULT |
| `1100000`–`1165535` | `CreateProcessSecurityEnvironment` 返回了 `0x8007xxxx` 形式的 HRESULT；减 `1100000` 得到 Win32 码（例如 `1100005` 是 access denied） |

怎么读这张表：

1. **先确认这次是不是 MXC。** 只有当命令事件明确写着 `sandbox_backend = windows_mxc`、并且确实发生在启动阶段时，才用这张表。普通命令自己失败、子进程返回的码、等待超时（1）都不适用。
2. **把数和原始错误放在一起看。** `1000002` 是 SDK 后端不可用，`1000003` 是策略校验，`1000004` 是请求格式——分别对应不同的事情，不要都当成「重装试试」。
3. **`0x8007xxxx` 可以换算。** 按 README 的公式，`0x8007000F` 会记成 `1100015`：15 是 Win32 的 `ERROR_INVALID_DRIVE`。但这只能说明 Win32 层报了这个码，能不能归因到某块盘还要看原始错误和本机环境。
4. **不要承诺 PowerShell 外层一定显示这些内部事件码。** 它们是命令事件里的诊断值；界面或外层看到的可能只是退出码 1 或一段错误文本。
5. **`1` 不说明沙箱坏了。** 等待错误、超时都是 1，很多子命令失败也会返回 1。

### 两个上游个案：不要并成一个故障

- **issue [#70459](https://github.com/openai/codex/issues/70459)**（2026-12-24 12:35:47，北京时间，Windows 11 `10.0.26300 x64`，`codex-cli 0.180.0`）：普通本地命令 `Get-Location` 在启动前就失败，报 `orchestrator_helper_exit_nonzero: setup helper exited with status Some(1)`。新会话也复现；以管理员 PowerShell 执行 `codex sandbox setup --elevated --current-user --codex-home "$env:USERPROFILE\.codex"` 后仍报同样错误；沙箱日志反复显示 `offline firewall settings changed (stored_ports=[], desired_ports=[9674])`，而 `codex doctor` 显示 `sandbox provisioning: complete`。报告者表示还不能确认根因。**这不是上表的 MXC `exit_code`，也没有证据说明它和 MXC 有关。**
- **issue [#70607](https://github.com/openai/codex/issues/70607)**（2026-12-25 04:57:12，北京时间，Windows 11 Pro，桌面端内置 `codex-cli 0.179.0-alpha.5.1`）：在一台存在 App-V 虚拟盘 `Q:` 的机器上，MXC 每次启动都在子进程开始前失败，报 `CreateProcessSecurityEnvironment failed (HRESULT = 0x8007000F)`。报告者根据源码和移除该盘后的对比，推断是卷根目录返回 `ACCESS_DENIED` 导致。**这是单个用户的案例和推断，不是 0.180.0 的复现，也不是官方修复。**

两份报告的版本、提示和错误都不同。不要把“0.180.0 的 Windows 沙箱启动失败”说成同一个已确认的通用问题；按自己的原始错误和后端找对应分支。

**不建议做的事**：不要按社区或 issue 里的自助绕过删卷、停服务、改 ACL 或防火墙、强行提权或关闭沙箱。先把 `sandbox.log` 和原始错误留好，交给 IT 或上游判断。

## 8. 旧版 setup 失败、1385 与其他常见报错

托管机上先看：**当前沙箱模式、Windows 版本、策略错误**。MXC 查兼容性与网络策略；旧版多查设置、logon rights、文件权限。

### 旧版沙箱设置失败

`elevated` 设不上时，官方常见原因：拒了 UAC／管理员提示；不允许创建本地用户／组；不允许改防火墙；挡住沙箱用户所需 logon rights；或其他企业策略挡住设置。

可再跑一次 elevated 设置并在允许时批准提示；公司本请 IT 确认上述能力；仍失败且策略允许时可暂用 `unelevated`。

### 被切到 unelevated

可能是配置选择，也可能是 elevated 不可用时的回退。仍有 ACL 文件边界，但没有 elevated 的独立沙箱用户边界，网络隔离更弱。企业机先查 MXC；不可用或被禁时请 IT 预配 `elevated`。

### Windows 错误 1385

表示 Windows 拒绝了沙箱用户启动命令所需的登录类型。常见情况是用户已建好，但策略仍禁止启动。请 IT 确认 logon rights；对比组策略／OU；急需继续时可暂用 `unelevated`；反馈附 `CODEX_HOME/.sandbox/sandbox.log`、Windows 版本与简述。

0.173.0 的提交列表里有 `#62593 Explain Windows sandbox logon policy failures`。这里只记录这个标题，不把 1385 的处理步骤改成发布说明没有写出的行为。

### 警告：部分文件夹对 Everyone 可写

路径权限过宽，沙箱保护不充分。审查警告中的文件夹，环境允许时去掉 `Everyone` 写权限，然后重启 Codex 或重跑沙箱设置；不确定就问 IT。

### 沙箱内命令上不了网

有的会话按权限模式故意关出站网络。先确认是否本就不该联网；若预期应联网，重启再试；持续失败则收集沙箱日志，查是否处于不完整或损坏状态。

### 以前能沙箱，现在不行

常见于移动仓库／工作区、改机器权限、改 Windows 策略等。可重启 Codex；MXC 重跑兼容性探测并查网络策略；elevated 再跑设置；策略允许时临时 `unelevated`；收集沙箱日志。

### 向 OpenAI 发诊断时带什么

发送 `CODEX_HOME/.sandbox/sandbox.log`，并尽量附上：在做什么、所选实现（`mxc`／`elevated`／`unelevated`）、应用错误、是否 `1385` 或其他 Windows／PowerShell 错误、Windows 内部版本号、Win11 还是 Win10。

**不要发送** `CODEX_HOME/.sandbox-secrets/` 的内容。

### IDE 扩展已安装但无响应

可能缺 C++ 工具链。官方提到 Visual Studio Build Tools（C++ 工作负载）、MSVC Redistributable（x64）；也可用 `winget install --id Microsoft.VisualStudio.2022.BuildTools -e`。装完后**完全重启** VS Code。

未列出的报错：仍收集 `sandbox.log` 与版本信息反馈，勿直接关沙箱。

## 9. 什么时候改用 WSL

官方建议：**默认用原生 Windows 沙箱**。需要 Linux 原生工具链、工作流已在 WSL2，或原生实现不够用时再考虑 WSL。WSL 不是权限开关；切过去后仍要单独确认工作区、挂载路径与沙箱／审批。安装见知识库《Windows 和 WSL 安装 Codex CLI》《安装登录常见问题》。

## 10. 检查清单

- [ ] 已在「关于」中看过 Windows 版本；对照 MXC 的 24H2／25H2 内部版本门槛（**26100.9278**／**26200.9278**）。
- [ ] CLI ≥ **0.162.0**，已在项目目录跑过官方验证命令，看到 `MXC_OK` 且退出码 `0`（或已记录失败现象）。
- [ ] 个人桌面端：设备支持时依赖自动优先；CLI／企业：按需设置 `prefer_mxc = true`。
- [ ] 组织若禁用 MXC：已确认 `requirements.toml` 中 `allow_mxc`／`allowed_sandbox_implementations`。
- [ ] MXC 不可用时优先 `elevated`；无管理员权限时走 IT 预配命令；仅临时使用 `unelevated`。
- [ ] 启动失败时：确认实际后端（是不是 `windows_mxc`），把 `exit_code`、原始错误和 `sandbox.log` 一起看；别把 `1` 或 `orchestrator_helper_exit_nonzero` 当成 MXC 的专用错误码。
- [ ] 权限边界与审批仍按任务需要配置；未用「完全访问」当默认。
- [ ] 出问题时用 `/status`、`/debug-config`，并按官方清单收集 `sandbox.log`（不发送 `.sandbox-secrets`）。

**需要维护者补的实测（目前没有）**：在合规的 Windows 11 上记录 OS build、CLI 版本、实际后端、最小命令与退出码；可以补一张脱敏的 PowerShell 结果截图（隐藏用户名、机器名与路径里的隐私信息）。

## 参考

- 官方：[Windows sandbox](https://learn.chatgpt.com/docs/windows/windows-sandbox)
- 官方：[Managed configuration](https://learn.chatgpt.com/docs/enterprise/managed-configuration)、[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)、[Permissions](https://learn.chatgpt.com/docs/permissions)
- 源码：[rust-v0.180.0 的 `mxc-sandbox` README](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/mxc-sandbox/README.md)、[rust-v0.180.0 Release](https://github.com/openai/codex/releases/tag/rust-v0.180.0)
- 上游报告：[issue #70459](https://github.com/openai/codex/issues/70459)（setup helper 退出，0.180.0）、[issue #70607](https://github.com/openai/codex/issues/70607)（MXC `0x8007000F`，桌面端内置 0.179.0-alpha.5.1）
- 站内：[权限、沙箱与审批](https://codexguide.io/guides/codex-quan-xian-sha-xiang-yu-shen-pi)（`permissions-sandbox-approvals`）
- 同库：[Codex 沙箱与主机权限风险](./05-Codex沙箱与主机权限风险.md)、[Codex sandbox 命令](./31-Codex-sandbox命令-用权限profile测试脚本和MCP服务器的沙箱.md)、[Codex 常驻 Agent 怎么上锁](./27-Codex常驻Agent安全加固-照OpenAI的OpenClaw部署配requirements.toml与权限profile.md)
- 知识库：[Windows 安装 Codex App](../01-安装与首次使用/03-Windows安装Codex-App.md)、[Codex doctor 自检](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)、[Windows 和 WSL 安装 Codex CLI](../01-安装与首次使用/05-Windows和WSL安装Codex-CLI.md)、[安装登录常见问题](../01-安装与首次使用/13-安装登录常见问题.md)（错误 1385 等安装期问题可交叉查阅）
