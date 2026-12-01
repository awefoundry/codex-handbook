---
id: cloud-environments
title: "Codex Cloud 云端环境配置（2026-12 更新）：默认环境免仓库起步，GitLab 仓库、Tailscale TCP 与 OIDC 短期凭据怎么配"
seo_title: Codex Cloud 云端环境：创建发布、联网、网络密钥与 codex apply
description: "Codex Cloud 让编程任务在云端继续跑。本文按 2026-12-01 的官方文档说明默认环境、GitLab.com 仓库、Tailscale 连接 TCP 服务和 OIDC 短期凭据，并保留发布环境、联网、网络密钥，以及用 CLI 把 diff 拉回本地的做法。"
lede: "选择器里如果有默认环境，可以先不选仓库。要复用仓库、依赖、联网和短期云凭据时，再创建并发布一份环境。"
url: /guides/codex-cloud-environments
status: published
section: guides
category: H-automation
topic: 自动化与多任务协作
content_type: 教程
source_tag: 官方功能
entry_tags: [App, Cloud, CLI]
difficulty: 进阶
order: 12
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-01
verified_on: 2026-12-01
tested_cli_version: 0.172.0
official_ref: https://learn.chatgpt.com/docs/environments/cloud-environments
keywords: [Codex Cloud, 云端环境, cloud environments, 默认环境, GitLab, Tailscale, OIDC, 网络密钥, codex cloud, codex apply]
related: [codex-cloud-preview-ssh, codex-slack-cloud-delegation, worktree-parallel-chats]
howto: true
faq:
  - q: "Codex Cloud（Legacy）和现在的云端环境是一回事吗？"
    a: "不是同一套联网页。Legacy 继续支持 Code Review 以及 Linear、GitHub 等集成，官方计划弃用。其 Internet access 页写明那些设置只适用于 Legacy。现行体验以 Cloud environments 的 Connect to services 为准。"
  - q: "不选仓库可以开工吗？"
    a: "选择器里如果出现 Default environment，官方写可以不选仓库就描述任务。桌面端项目带上的自动设置只含 GitHub.com 仓库。GitLab 仓库不在这套自动设置里。"
  - q: "环境变量和网络密钥该怎么选？"
    a: "程序必须直接读到的值用环境变量。只应出现在对某 HTTPS 服务请求里的凭据用网络密钥：进程里是替换记号，由代理在允许域名、443 端口的 HTTPS 上替换。保存环境级网络密钥还会把其目的地加入受限联网策略。"
  - q: "改了已发布环境，旧任务会自动换上新文件系统吗？"
    a: "不会。Edit 之后让 Codex 准备并测试，再 Republish。新任务才用更新后的快照。已有任务保留自己的工作区，包括未提交改动和已装工具。"
---

# Codex Cloud 云端环境配置（2026-12 更新）：默认环境免仓库起步，GitLab 仓库、Tailscale TCP 与 OIDC 短期凭据怎么配

> 本文在线版：[codexguide.io/guides/codex-cloud-environments](https://codexguide.io/guides/codex-cloud-environments)

> 核对依据：2026-12-01 打开的 [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)、[Codex Cloud](https://learn.chatgpt.com/docs/cloud)、[Browser](https://learn.chatgpt.com/docs/browser) 的云端小节、[Codex Cloud（Legacy）：internet access](https://learn.chatgpt.com/docs/cloud/internet-access)、[DevDay 2026](https://learn.chatgpt.com/docs/whats-new/devday-2026) 的 Reusable cloud environments，以及 [Developer commands](https://learn.chatgpt.com/docs/developer-commands)。同一天在 Linux、`codex-cli 0.172.0`、未登录环境里运行了 `codex cloud --help`、`codex cloud exec --help`、`codex cloud list --help`、`codex cloud status --help`、`codex cloud diff --help`、`codex cloud apply --help`、`codex apply --help` 和 `codex a --help`。没有 Codex Cloud 账号，没有创建或发布环境，没有提交云端任务，没有新增图片。文中「我的用法」是工作流建议。

本地电脑要睡觉、手机上还想推进改动，或希望同事共用同一套装好依赖、开好联网的底座，这是 Codex Cloud 的场景：任务跑在云端，网页、手机或桌面端都能开、都能续。

四种入口怎么选，见 [App、CLI、IDE 和 Cloud 怎么选](../00-从这里开始/05-App-CLI-IDE和Cloud怎么选.md)。在 Slack 里把仓库任务交给云端，见 [在 Slack 里委派仓库任务](./33-Codex在Slack里委派仓库任务-提及ChatGPT交给Codex-Cloud与共享环境.md)。看云端里跑起来的页面、私有预览链接和 SSH，见 [预览应用与 SSH](./41-Codex-Cloud里预览应用与SSH连接-HTTP-Previews-Desktop查看器与Set-up-SSH.md)。

## 先说结论：这次更新后云端环境多了什么

2026-12-01 读到的 Cloud environments 页，和本文 2026-10-22 的版本相比，操作上要按下面这些现行说法来配：

- 选择器里如果有 **Default environment**，可以不选仓库就开工。桌面端项目的自动设置只覆盖你已连接的 **GitHub.com** 仓库，不含 GitLab。
- 仓库选择器里如果出现 GitLab，选的是 **GitLab.com** 连接，再搜索仓库。自建 GitHub Enterprise Server 仍不在支持范围内。
- 公网开关的名字是 **Enable all public internet access**。关掉之后，再用 Package managers 预设或 **Additional allowed domains**。
- Tailscale 仍是目前写明的 VPN。经 Tailscale 到达的目的地，不需要再单独做一套 Codex IP 或域名白名单。数据库和 SSH 这类 TCP，要走 IPv4 路由，并由环境里的 HTTP CONNECT 代理 `proxy:8088` 连出去。
- OIDC 在已保存环境的 **Advanced** > **OIDC**。保存连接之后还要 publish 或 republish，并用一次允许的操作和一次拒绝的操作来试。
- 任务保存的 VM 状态，默认在你最后一次发回合或恢复任务之后，最多 **7** 天可恢复。
- 仓库里的 skills 可以在云端任务使用。本机个人 skills 不会同步到云端环境。
- Browser Use、Computer Use 和 Desktop 查看器并非每个云端任务都有。预览和 SSH 的控件随应用版本、工作区和环境而不同，步骤在 [预览与 SSH](./41-Codex-Cloud里预览应用与SSH连接-HTTP-Previews-Desktop查看器与Set-up-SSH.md)。

DevDay 2026 页仍把可复用云端环境写成：描述开发环境，让 Codex 准备并测试，然后发布；新任务在隔离工作区里使用准备好的文件系统。

## 先对齐：Cloud、Local、Worktree、远程连接

| 方式 | 代码实际跑在哪 | 典型用途 |
| --- | --- | --- |
| **Local** | 你本机当前 checkout | 日常编辑、本机服务、立刻改立刻看 |
| **Worktree** | 本机另一份 Git worktree | 本机并行，不踩前台 Local |
| **远程控制** | 另一台已连接的电脑 | 人在别处，机器仍是那一台 |
| **Codex Cloud** | 云端 VM 里的任务工作区 | 电脑可休眠；网页、手机、桌面端续同一任务 |

本机并行工作树见 [用 Worktree 并行运行多个任务](../11-自动化与高级工作流/10-Codex用Worktree并行运行多个任务.md)。Cloud 的新任务从已发布环境准备好的文件系统起步；仓库访问取决于环境能访问的仓库和跑任务的账号。已有任务继续使用它自己保存的文件。

## 不选仓库也能开工

[Codex Cloud 概览](https://learn.chatgpt.com/docs/cloud) 写：如果默认环境可用，可以不选仓库就开始。也可以要求 Codex 检出已连接的 GitHub 或 GitLab 账号下、Codex 能够访问的仓库。

网页或桌面端：选 **Work in** > **Cloud**。手机：打开 **Codex**。选择器里出现 **Default environment** 时，选中它，再描述任务。

官方把两种「没有事先选仓库」分开写：

- **不带项目。** 可以不选仓库。例如让 Codex 用样本数据写一个脚本并测试。任务后来需要已有代码时，告诉它克隆哪个仓库。
- **桌面端的项目。** 默认环境可以自动使用该项目关联的、托管在 GitHub.com、且你已连接 GitHub 账号的仓库。这套自动项目设置**不含 GitLab 仓库**。

往一个正在跑的任务里加仓库，和这套自动设置是两件事。你可以要求 Codex 克隆环境能够访问的仓库，包括在手机上开工的时候。要通过仓库选择器检出 GitLab.com 仓库，需要在网页或桌面端创建可复用环境。

桌面端里，如果 **Environment** 下的 **Cloud** 旁边出现 **Edit**，可以不离开对话就改这次任务：

1. 选 **Edit**，查看仓库、脚本和访问设置。
2. 选 **Apply to this chat**，把改动用到当前任务。
3. 要从 **Default environment** 的设置里留一份以后再用，选 **Save for future chats**，输入名字，再选 **Save environment**。

之后开工时选择这个有名字的环境。要接着改这次任务的文件，重新打开原来的对话。

Enterprise 工作区使用你有权访问的已发布环境。管理员审查工作区访问的入口，官方放在 [admin setup](https://learn.chatgpt.com/docs/enterprise/admin-setup#step-5-configure-codex-cloud)。

## 新版与 Legacy：别配错联网页

官方并行保留两套体验：

- **现行 Codex Cloud（本文主体）**：可复用环境、Publish／Republish、Connect to services、环境变量和网络密钥、Personal vault、Tailscale、OIDC。文档入口是 [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)。
- **Codex Cloud（Legacy）**：继续支持 Code Review 以及 Linear、GitHub 集成。Cloud environments 页写明计划弃用这套体验。旧环境的创建说明在 [legacy guide](https://learn.chatgpt.com/docs/environments/cloud-environment)。

2026-12-01 打开的 [Internet access](https://learn.chatgpt.com/docs/cloud/internet-access) 页首写：这些设置适用于 Legacy；现行体验看 Connect to services。该页仍写：默认在 agent 阶段拦截互联网；setup 脚本仍可联网，以便安装依赖。按环境打开 agent 联网后，可以用域名白名单和允许的 HTTP 方法收紧。预设包括 **None**、**Common dependencies** 和 **All (unrestricted)**。风险一节列出提示注入、代码或密钥外泄、下载恶意或有漏洞的依赖，以及带许可证限制的内容。这些是 Legacy 页的说法，不要拿去点现行环境里的 **Enable all public internet access**。

## 创建并发布一个可复用环境

用 ChatGPT 账号登录网页或桌面端：

1. 在新任务里选 **Work in** > **Cloud**，打开 **Select environment**，选 **Create environment**。
2. 选择要检出的仓库。按提示连接 GitHub。仓库选择器里如果有 GitLab，选择你的 **GitLab.com** 连接并搜索仓库。
3. 选 **Get started**。Codex 检查仓库、安装依赖和工具，并测试工作流。
4. 缺访问或信息时按提示补上。也可以要求特定版本、命令或服务。
5. 查看 setup report、配置和文件。处理未完成项，保存更改，选 **Publish**。
6. 出现 **Environment published** 之后，选 **Start a new task**，描述要做的事。

也可以从 **Settings** > **Codex Cloud** > **Environments** > **Create environment** 开始。

官方对三个动作的区分：

- **Saving** 保存配置；有些设置会立刻作用到当前正在准备的 setup。
- **Publishing** 捕获准备好的文件系统，供新任务使用。
- **Sharing** 决定谁可以使用这份环境。

**我的用法：** 第一次先用一个小仓库，或 monorepo 里真正要跑的那一部分。报告里依赖装完、关键命令能跑，再 Publish。带 **Unpublished** 徽章的环境还不能拿来开任务。

## Install script 与 Start skill

Codex 从仓库识别运行时、包版本、工具和服务。在对话里把 setup 收紧即可，不必自己先写一整份安装脚本。

测过的 setup 可以记进两个字段：

| 字段 | 作用 |
| --- | --- |
| **Install script** | 安装依赖、准备开发资源的命令 |
| **Start skill** | 启动服务并检查它们就绪的说明 |

[Browser Use 或 Computer Use](https://learn.chatgpt.com/docs/browser#use-the-cloud-browser-or-computer) 可用时，可以要求 Codex 在云端电脑上操作网站或应用。两者都不要求你安装 Playwright。可重复的浏览器测试可以另跑 Playwright，并装上它的浏览器二进制、系统依赖和应用依赖。按钮是否出现，见 [预览与 SSH](./41-Codex-Cloud里预览应用与SSH连接-HTTP-Previews-Desktop查看器与Set-up-SSH.md)。

要改安装或启动逻辑：Edit，让 Codex 准备并测试，保存，再 **Republish**。新任务才使用这次更新。

## 联网：全开，或 Package managers 加额外域名

在环境配置里：

1. 按工作流需要选择公网范围。打开 **Enable all public internet access** 就是完整公网访问。它已经包含 Package managers 和额外域名那两档能覆盖的目的地，因此那两档更窄的控件会被禁用。
2. 要限制公网时，关掉 **Enable all public internet access**，再允许 Package managers，或在 **Additional allowed domains** 里添加主机。关掉完整公网之后，这些被允许的目的地仍然可以访问。
3. 保存，并在 setup 期间测试服务。Publish 或 republish 之后，在**新任务**里再验一次。

公网访问和 VPN 互相独立，可以只用一个，也可以两个一起用。公网设置作用于 Tailscale 之外的连接，即使某条 Tailscale 子网路由使用了公网 IP。限制公网不会关掉已配置的 VPN。

**允许一个目的地，不等于带上了凭据，也不等于在那个服务里有权限。**

2026-12-01 页面上，**Package managers** 预设包含这些主机：

| 类别 | 主机 |
| --- | --- |
| npm and Yarn | `registry.npmjs.org`、`registry.yarnpkg.com` |
| PyPI and PyTorch | `pypi.org`、`files.pythonhosted.org`、`download.pytorch.org`、`download-r2.pytorch.org` |
| Rust | `crates.io`、`index.crates.io`、`static.crates.io`、`static.rust-lang.org` |
| Go | `proxy.golang.org`、`sum.golang.org` |
| Maven and Gradle | `repo.maven.apache.org`、`repo1.maven.org`、`plugins.gradle.org`、`plugins-artifacts.gradle.org`、`services.gradle.org`、`downloads.gradle.org` |
| Bazel | `bcr.bazel.build`、`mirror.bazel.build` |
| Buf | `buf.build` |
| CPAN | `cpan.metacpan.org` |
| Ubuntu and Debian | `archive.ubuntu.com`、`security.ubuntu.com`、`ports.ubuntu.com`、`ppa.launchpadcontent.net`、`deb.debian.org`、`security.debian.org` |
| Vendor repositories | `packages.microsoft.com`、`apt.buildkite.com`、`developer.download.nvidia.com`、`deb.nodesource.com` |
| GitHub source, archives, releases, and LFS | `github.com`、`codeload.github.com`、`github-cloud.githubusercontent.com`、`github-cloud.s3.amazonaws.com`、`release-assets.githubusercontent.com` |
| Other downloads | `dl.google.com`、`pkgconfig.freedesktop.org` |

对已登记的根域，Codex 同时允许对应的 `www` 主机名。其他子域要单独写进 **Additional allowed domains**。

按来源 IP 过滤的公网服务，使用 [agent egress IP feed](https://openai.com/chatgpt-agents.json)。官方要求允许每一个已发布的范围、每天查看这份 feed，并在范围变化时更新对方的白名单。这些范围跨客户共享，服务自己的认证和授权仍要保留。本文没有抄 feed 里的地址段。

Enterprise 工作区里，Agent Security 的要求与环境保存的域名设置一起生效。见 [Agent Security](https://learn.chatgpt.com/docs/enterprise/agent-security)。

**我的用法：** 依赖能从预设主机装到，就保持限制公网，只把私有 registry 和 API 的精确主机名加进去。工作流确实要访问任意网页时再打开完整公网，并接受 Legacy 页已经列出的那类提示注入和外泄风险。

## 环境变量、网络密钥与 Personal vault

Codex 推不出的配置会向你要。在 **Environment variables** 或 **HTTP secrets** 旁边选 **Manage**：

| 类型 | 用途 | 交付方式 |
| --- | --- | --- |
| 环境变量 | 程序必须直接读取的值 | 直接传给环境里的程序 |
| 网络密钥 | 发给特定 HTTPS 服务的凭据 | 程序收到替换记号；代理对允许的目的地替换真值 |

网络密钥要填 **Key**、**Value** 和 **Allowed domains**。Key 不要和任何直接变量撞名。替换作用于 443 端口的 HTTPS，覆盖 setup 和任务期间。它不会把原始凭据放进本地进程或文件。

保存环境拥有的网络密钥，会把它们的目的地加进受限的互联网访问。直接变量和个人值不会因此添加目的地。改完先看已保存的网络策略，再测试。

### Personal vault

Personal vault 保存你自己的环境变量和网络密钥，供工作区里的云端环境使用。

共享环境可以要求每个人用自己的账号提供值。共享出去的是这些要求，不是你的个人凭据。

被提示时，在 **Add personal secrets** 里填入必需的值，再选 **Save and start**。可选值可以保持不设。

事先管理：

1. 打开 **Settings** > **Codex Cloud**，选 **Personal vault**。
2. 选 **Add**，在 **Type** 下选择 **Environment variable** 或 **Network secret**，填入对应的 **Key** 和你的 **Value**。
3. 在 **Applies to** 下选择 **All environments** 或 **Selected environments**，然后 **Save**。

只有被请求的值会进入任务。针对某个环境的值优先于通用默认值。个人网络密钥使用该环境允许的目的地，替换方式与环境级网络密钥相同。

**我的用法：** `APP_MODE` 这类开关用环境变量。只应出现在 HTTPS 请求里的 registry token 用网络密钥。程序必须读到明文字符串时，官方排障节写：把它放到 **Environment variables**。

## 用 OIDC 拿短期云凭据

OpenID Connect（OIDC）让任务向云资源领取短期凭据。组织在云厂商一侧配置信任，并授予这个身份工作流需要的权限。你的个人云账号权限不会转移到这个身份上。

### 配置步骤

1. 打开已保存环境的 **Advanced** > **OIDC**。
2. 选 **Add**，然后选一个已有连接，或对支持的提供商选 **Create connection…**。
3. 新建连接时，填入提供商的身份信息并创建。在提供商一侧，用页面显示的 **Issuer**、**Audience** 和 **Subject**（或 claim 条件）配置信任，并授予资源权限。
4. 确认连接已经挂上，并查看它的 alias。保存，然后 publish 或 republish。
5. 开一个新任务，测试一次允许的操作，再测试一次被拒绝的操作。

只有支持的连接可以挂上。提供商的端点和服务目的地还要另外写进网络策略。允许目的地不会自动带上 OIDC 权限。

挂接或 alias 的更改，保存后在 setup 期间生效；要在新任务里使用，需要 publish 或 republish。编辑一个共享的身份连接，可能影响其他使用它的环境。

下面三张表是 2026-12-01 Cloud environments 页的原文，按提供商列出。表里的 Status 只覆盖该行写明的操作和客户端。本文不另加「可以上生产」或「应该换一种登录」的判断。

### AWS

| Service or workflow | Status | Scope and limitations |
| --- | --- | --- |
| AWS CLI and boto3 | Supported | Authentication and credential renewal. |
| Amazon S3 | Supported | Object reads and uploads, Terraform state, and presigned requests from within the Codex environment. |
| Amazon ECR | Supported | Image pulls and pushes for private registries. |
| AWS CodeArtifact | Supported | npm and Python package installation and publishing. |
| Amazon EKS | Supported | `kubectl`, Helm, logs, exec, and port forwarding. |
| Amazon ECS | Supported | Fargate exec and port forwarding. |
| Amazon Bedrock | Supported | Nova Micro text inference and streaming. Other models are not covered. |
| Amazon RDS IAM database login | Not yet supported | PostgreSQL and MySQL IAM database authentication. |

### Google Cloud

| Service or workflow | Status | Scope and limitations |
| --- | --- | --- |
| `gcloud` and Cloud Storage | Supported | `gcloud`, Terraform state, object reads, and uploads, including resumable uploads. |
| Artifact Registry containers | Supported | Docker image pulls and pushes, tested with layers up to 1 GiB. |
| Artifact Registry packages | Supported | npm, Python, and Maven package installation and publishing. Uploads are limited to 10 MiB. Maven uses `gcloud` credentials. |
| Google Kubernetes Engine (GKE) | Supported | `kubectl`, deployments, logs, exec, and port forwarding. |
| IAM, Secret Manager, and Cloud KMS | Supported | Service account management, secret operations, and KMS encryption and signing. Service account key export is excluded. |
| Cloud SQL IAM database login | Not yet supported | IAM database authentication. |

### Azure

| Service or workflow | Status | Scope and limitations |
| --- | --- | --- |
| Azure CLI and identity profiles | Supported | Authentication and profile selection. |
| Resource Manager, Blob Storage, and ADLS | Not yet supported | OIDC workflows for these services are not yet supported. |
| Container Registry image pulls | Not yet supported | Image pulls are not yet supported. |
| Container Registry image pushes | Not yet supported | Image pushes are unavailable. |

各家控制台里具体点哪一个信任策略字段，官方这一节没有逐步展开。Issuer、Audience、Subject 以环境页上显示的值为准。

## 已保存状态、仓库刷新和 VM 规格

| 场景 | 从哪开始 |
| --- | --- |
| 已发布环境里的新任务 | 该环境准备好的文件系统 |
| 已有任务 | 该任务自己保存的文件，包括未提交改动和已装工具 |
| 仓库刷新 | 在后台自动进行，保留依赖缓存，不重跑安装或启动命令 |

更新可复用底座：**Settings** > **Codex Cloud** > **Environments**，从环境的 **…** 菜单选 **Edit**。描述变更，让 Codex 准备并测试，保存，再选 **Republish**。新任务使用更新。已有任务保留自己的状态。

重要改动请提交，或另行保存你需要的产物。保存的状态不能替代版本控制。

每个云端任务的默认 VM：

| ChatGPT plan | vCPUs | Memory | Disk space |
| --- | ---: | ---: | ---: |
| Plus, Edu Plus | 2 | 8 GiB | 8 GiB |
| Pro, Business, Enterprise | 4 | 16 GiB | 32 GiB |
| Edu, Edu Pro | 4 | 16 GiB | 32 GiB |

默认情况下，任务保存的 VM 状态在你**最后一次开始一个回合或恢复该任务**之后，最多 7 天可恢复。更大的 VM 和自定义规格面向 Enterprise，官方写联系 OpenAI 账户团队了解可用配置和价格。本文不写页面上没有的价格。

## Tailscale：私网、主机名和 TCP

云端任务通过 VPN 访问私网服务。目前写明的提供商是 Tailscale。它使用你配置的私有 DNS、子网路由和访问规则。经 Tailscale 到达的目的地，包括 HTTP、HTTPS 和其他 TCP，不需要单独的 Codex IP 或域名白名单。

1. 在环境配置里，选择 **Tailscale** 旁边的铅笔图标。
2. 填入 VPN 提供商给出的连接凭据。
3. 在 Tailscale 里配好路由、DNS 和访问规则，使环境的 VPN 身份能够到达目标服务。
4. 保存，然后 publish 或 republish。开一个新任务并测试该服务。

创建 Tailscale auth key 时，同时启用 **Reusable** 和 **Ephemeral**。可复用的 key 让新的任务 VM 加入网络。Ephemeral 设备离线后由 Tailscale 移除。其他 VPN 提供商，页面写的是计划支持。

私有 IPv4 子网路由受支持。任务可以用 Tailscale split DNS 和 MagicDNS，按主机名访问私有服务。组织内部 DNS 要在 Tailscale 管理台把该内部域的查询指到你的 DNS 服务器。使用完整主机名，例如 `api.corp.example.com`，并且它必须解析到 **IPv4**。目的地还要通过已配置的 Tailscale 路由，并被 Tailscale 访问规则允许。共享环境上的任务使用该环境配置的 VPN 身份。

### 连数据库、SSH 和其他 TCP

用这条 VPN 连接数据库或 SSH 等 TCP 服务。TCP 目的地必须使用经 Tailscale 路由的 IPv4。主机名解析出来的每一个 IPv4 地址都要走这些路由。平台保护的地址仍然被拦截。

TCP 客户端要通过环境的 HTTP CONNECT 代理 `proxy:8088` 连接，可以直接连，也可以经本地转发工具。主机名目的地要保留主机名，以便代理一侧做 DNS。TCP 隧道不拦截 TLS，也不注入网络密钥：客户端自己提供服务凭据，并在适用时校验 TLS 证书。需要网络密钥替换的请求，必须走配置好的 HTTPS 代理，并符合该密钥的允许域名；替换作用在 443 端口。

改完 VPN 配置后，保存，再 publish 或 republish。官方写：替换正在运行的环境，更新后的 VPN 配置才会用上。然后开新任务测试。从一份草稿上卸下 VPN，不会收回已经存在的连接；要收回访问，替换或终止受影响的环境。

连上了 VPN 但 HTTP 或 HTTPS 服务仍不可达时，官方排障是：确认客户端使用环境配置的 HTTP／HTTPS 代理，用 `curl` 测试时不要加 `--noproxy`；Tailscale 目的地查路由和访问规则，公网目的地查环境允许的域名；能用 IP 不能用主机名时，查 split DNS，确认完整主机名解析到 IPv4。

## 终端：`codex cloud` 与 `codex apply`

不必只在网页里看任务。下面分成「文档页写了什么」和「2026-12-01 的 `codex-cli 0.172.0` 帮助文本印了什么」。没有登录，所以没有提交任务，也没有拿到一份真实的 JSON。

Developer commands 写：

- `codex cloud`：在终端里和 Codex cloud 对话交互。默认打开交互式选择器。`codex cloud exec` 直接提交任务。`codex cloud list` 列出最近的对话，供脚本或快速查看。认证与主 CLI 相同。提交失败时非零退出。
- `codex cloud list` 的纯文本输出是任务 URL 和状态。`--json` 的载荷含 `tasks` 数组和可选的 `cursor`。每个任务包括 `id`、`url`、`title`、`status`、`updated_at`、`environment_id`、`environment_label`、`summary`、`is_review`、`attempt_total`。
- `codex apply`：把某次 Codex cloud chat 的最新 diff 应用到本地仓库。必须已认证，并且对该 chat 有权限。Codex 打印打过补丁的文件；`git apply` 失败（例如冲突）时非零退出。

同一页的成熟度总览是前端表格。这次下载的 Markdown 没有展开那张表，所以这里不把 `codex apply` 或 `codex cloud` 标成 Stable、Beta 或 Experimental，除了 CLI 帮助文本自己印出来的那一行。

`codex-cli 0.172.0` 未登录时，`codex cloud --help` 的首行是：

```text
[EXPERIMENTAL] Browse tasks from Codex Cloud and apply changes locally
```

子命令为 `exec`、`status`、`list`、`apply`、`diff`。`codex cloud-tasks --help` 的开头与此相同。

`codex cloud exec --help` 的用法是 `codex cloud exec [OPTIONS] --env <ENV_ID> [QUERY]`。`--env` 是目标环境标识。`--attempts` 的说明是 assistant 尝试次数（best-of-N），默认 1；帮助文本没有写上限。`--branch` 的说明是在 Codex Cloud 里使用的 Git 分支，默认当前分支。QUERY 在用法里是可选参数。帮助文本没有写省略它之后会不会再追问。

`codex cloud list --help` 有 `--env`、`--limit`（1–20，默认 20）、`--cursor`、`--json`。

`codex cloud status --help` 和 `codex cloud diff --help`、`codex cloud apply --help` 都要求 `TASK_ID`。`diff` 和 `apply` 还有 `--attempt`，说明是 1-based 的尝试序号。

`codex apply --help` 的说明是把 Codex agent 产生的最新 diff 用 `git apply` 打到本地工作树，参数是 `TASK_ID`。`codex a --help` 退出码 0，用法行仍打印 `codex apply`。

同一份 Developer commands Markdown 里，`/cloud` 和 `/cloud-environment` 出现在 **IDE** 的 Available slash commands 表：前者是在云端执行可用时把对话放到云端跑，后者是为对话选择云端环境。这次抓到的 CLI 内置斜杠命令段没有这两条。桌面端按钮名没有打开应用，本文不编。

CLI 段另外写：macOS 和 Linux 上，用 ChatGPT 登录、且符合条件的本地会话，可以在启用 `features.tui_multi_backend` 之后使用实验性的 Cloud 连接，并在第一条提示发出前从 Local 切到 Cloud。这是该页对终端连接的描述。本文没有启用这个开关，也没有登录。

**我的用法：** 云端改完，用网页或 `codex cloud list` 找到任务，再在本地仓库执行 `codex apply <TASK_ID>`，然后本地测试。Cloud 和 Local 是两份工作区。没有登录过的这次环境，没有验证 apply 会打进哪些文件。

## 在 Enterprise 工作区里共享

1. 打开环境配置。
2. 在 **Privacy** > **Who can use** 下选择你的工作区。
3. 保存。如果还没发布，先 Publish。

**Who can use** 选 **Only me**，环境保持私有。每个任务的工作文件是分开的。能使用这份 setup，不等于能看别人的任务，也不等于能编辑这份环境。

共享之前检查准备好的文件和环境拥有的凭据。云身份和 VPN 也可以提供共享的服务访问。仓库访问和个人连接取决于跑任务的账号。

**Use Codex in the cloud** 控制任务访问。**Manage workspace environments** 控制创建和编辑与工作区共享的环境。见 [Roles and workspace permissions](https://learn.chatgpt.com/docs/enterprise/roles-and-workspace-permissions#review-codex-cloud-access-and-environment-administration)。

Slack 或 Microsoft Teams：在启用了 Cloud 委派的 Enterprise 工作区里，用 `@ChatGPT` 处理一个仓库。Codex 用对话上下文选择一份已与工作区共享、且跑任务的账号能够使用的环境。你可以点名偏好的环境，或在提示里加上说明。带 Codex Cloud 角色访问控制的 Slack 工作区，必须同时把 Codex Cloud 访问授给部署的服务账号和发起请求的用户。跟进要来自同一个已连接账号。另一个参与者的请求不会自动续上你的任务。站内步骤见 [Slack 委派](./33-Codex在Slack里委派仓库任务-提及ChatGPT交给Codex-Cloud与共享环境.md)。

## 当前限制

2026-12-01 的 Current limitations：

- Browser Use 和 Computer Use 并非每个云端任务都有。Desktop 查看器的入口也会随应用版本和工作区变化。
- 云端环境不支持自建 GitHub Enterprise Server。
- 仓库里存放的 skills 可以在云端任务中使用。本机个人 skills 不会同步到云端环境。

GitLab.com 的选择方式见上文，不要把「不支持自建 GitHub Enterprise Server」理解成「选择器里也不能出现 GitLab.com」。

## 设置失败时怎么查

**Setup 失败或缺工具。** 看 setup 对话里失败的命令，让 Codex 诊断并在修好之后重跑。例如：「Install pnpm and run the project's tests.」初始 setup 失败时，选 **Try again**，已选仓库会留在那次 setup 里。修复必须改源文件、包清单或 lockfile 时，先在编码任务里改，再回到 setup。Codex 验证通过之后，publish 或 republish。

**包下载或 HTTPS 失败。** 先确认主机名在环境的互联网访问设置里。私有 registry 若是 `packages.example.com`，要检查的就是这个主机名；下载若还使用 `downloads.example.com`，那个主机也要有访问。再查包管理器的 URL 和凭据。允许域名不等于有权下载。网络密钥要把它的 **Allowed domains** 包含目的地，并且请求是 443 上的 HTTPS。Enterprise 里请管理员对照 Agent Security 和环境设置。保存后在 setup 期间测试，publish 或 republish，再在新任务里验证。

**缺值或值不能用。** 程序要直接读的值，例如 `APP_MODE=development`，放在环境变量。发给允许的 HTTPS 服务的凭据放在 **HTTP secrets**。程序如果要读到原始值，改放环境变量。个人值核对 **Key** 是否匹配请求，以及 **Applies to** 是否包含该环境。

**环境或更新在任务里不可用。** 到 **Settings** > **Codex Cloud** > **Environments** 查看。有 **Unpublished** 徽章时，完成 setup 并 **Publish**。已发布环境的变更要走 **Edit**，让 Codex 准备并测试，再 **Republish**。从更新后的环境开**新任务**。旧任务保持自己的工作状态。

## 我的用法：一条可复用清单

1. 选择器里有默认环境、任务又不依赖现成仓库时，先用默认环境把脚本跑通。要固定仓库和工具时，再 Create environment 并 Publish。
2. GitHub.com 仓库可以走桌面端项目的自动设置。GitLab.com 仓库到网页或桌面端的选择器里另建环境。
3. 联网：能限制就关掉完整公网，用 Package managers 加精确主机名。私有 token 优先用网络密钥。个人凭据放 Personal vault。
4. 私网用 Tailscale，auth key 同时开 Reusable 和 Ephemeral。数据库和 SSH 确认走 IPv4，并经过 `proxy:8088`。
5. 云厂商短期凭据走 OIDC。保存后 publish，再用一允许、一拒绝两次操作验收。
6. 改底座：Edit、测通、Republish、新任务验证。
7. 要回本地工作树时用 `codex apply <TASK_ID>`。看到 Internet access、Common dependencies 这类旧文案时，先确认自己是不是还在 Legacy 文档或旧 UI 上。

## 小结

- 默认环境可用时，可以不选仓库开工。自动带上的项目仓库只含 GitHub.com。
- GitLab.com 在仓库选择器可用时单独选择。自建 GitHub Enterprise Server 不在现行限制允许的范围内。
- Publish 捕获新任务使用的文件系统。Saving 保存配置。已有任务保留自己的状态。
- 公网可以全开，或在关掉全开之后使用 Package managers 与额外域名。Tailscale 目的地不靠这张公网名单。
- 环境变量直接交给程序。网络密钥在 443 的 HTTPS 上由代理换成真值。
- OIDC 提供短期云凭据。兼容范围以官方三张表为准。
- 默认 VM 按套餐分三档。已保存的 VM 状态默认可恢复 7 天。
- 仓库内 skills 可用。本机个人 skills 不同步。

## 参考资料

- [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)
- [Codex Cloud](https://learn.chatgpt.com/docs/cloud)
- [Browser：Inspect a web app in Codex Cloud](https://learn.chatgpt.com/docs/browser)
- [Codex Cloud（Legacy）：internet access](https://learn.chatgpt.com/docs/cloud/internet-access)
- [DevDay 2026](https://learn.chatgpt.com/docs/whats-new/devday-2026)
- [Developer commands](https://learn.chatgpt.com/docs/developer-commands)
- [Agent Security](https://learn.chatgpt.com/docs/enterprise/agent-security)
