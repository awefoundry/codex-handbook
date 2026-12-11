---
id: codex-dev-box-ec2-ssh
title: "Codex dev box 怎么搭：用桌面端通过 SSH 连接远程 Linux 开发机，按官方 EC2 示例配置私有子网、Session Manager 和 Codex"
seo_title: "Codex dev box 搭建：桌面端 SSH 连接私有 EC2 远程开发机"
description: "OpenAI 官方 Set up a dev box 文档说明怎样让 Codex 在远程 Linux 开发机上运行，你在本机用桌面端通过 SSH 连接。本文按文档的私有 Amazon EC2 示例，整理准备条件、实例与网络设置、经 Session Manager 配置 SSH、安装登录 Codex、连接桌面端验证，以及排错和停机后仍会计费的资源。"
lede: "代码、依赖和测试都留在一台常驻的远程 Linux 主机上，本机只负责界面。官方示例用的是没有公网地址的 EC2，SSH 经 Session Manager 走出去。"
url: /guides/codex-dev-box-ec2-ssh
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [App]
difficulty: 进阶
order: 46
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-11
date_modified: 2026-12-11
verified_on: 2026-12-11
official_ref: https://learn.chatgpt.com/docs/environments/dev-box
keywords: [Codex dev box, Codex 远程开发机, Codex SSH EC2, Session Manager Codex, Codex 桌面端 SSH]
related: [codex-remote-control-mac, codex-app-server-remote, cloud-environments]
howto: false
faq:
  - q: dev box 和 Codex Cloud 环境有什么区别？
    a: dev box 文档写的是在你自己管理的远程 Linux 主机上运行 Codex 的远程 app server 和工具，推理交给你配置的模型服务。Cloud 环境由 OpenAI 托管执行，文档把 OpenAI 托管执行指向 Codex Cloud environments。dev box 的机器和运行成本由你自己管理。
  - q: 私有 EC2 需要开放入站 SSH 端口吗？
    a: 不需要。文档写 Session Manager 通过出站连接承载 SSH 流量，所以开发机不需要入站 SSH 规则。示例的安全组没有入站规则，只放行 Systems Manager、Codex 登录、模型服务和开发工具需要的出站 HTTPS。
  - q: 开发机需要 GPU 吗？
    a: 文档写：使用远程托管的推理时，主机不需要 GPU 来运行模型。主机资源按你的构建和测试需要来选。
  - q: 本文实际搭过一台 dev box 吗？
    a: 没有。2026-12-11 只阅读了 Set up a dev box 文档和 Remote connections 文档，并下载了文档链接的 EC2 setup skill 压缩包核对文件列表。没有 AWS 账号操作，没有连接远程主机，没有在桌面端添加 SSH 连接，也没有新增图片。
---

# Codex dev box 怎么搭：用桌面端通过 SSH 连接远程 Linux 开发机，按官方 EC2 示例配置私有子网、Session Manager 和 Codex

> 本文在线版：[codexguide.io/guides/codex-dev-box-ec2-ssh](https://codexguide.io/guides/codex-dev-box-ec2-ssh)

> 核对依据：2026-12-11 打开的 ChatGPT Learn [Set up a dev box](https://learn.chatgpt.com/docs/environments/dev-box)（同一地址加 `.md` 读取正文），以及它链接的 [Remote connections](https://learn.chatgpt.com/docs/remote-connections)。文档链接的 [EC2 setup skill 压缩包](https://cdn.openai.com/devhub/docs/codex/ec2-private-codex-devbox.zip) 当天可以下载，里面有 `private-ec2-development-host/SKILL.md` 和 `references/` 下的两个文件。文档页面没有标注发布日期。没有创建 AWS 资源，没有连接远程主机，没有打开桌面端的 Connections 设置。

这篇给项目需要专用算力、Linux 环境，或者要访问私有网络资源，想把 Codex 放到一台远程开发机上跑的人。桌面端连接 SSH 主机的通用说明见 [Codex 远程连接](./01-Codex远程控制另一台Mac.md)；在终端用 `codex --remote` 连接远程 app server，见 [Codex 远程终端](./31-Codex远程终端-app-server-listen与codex-remote连接.md)。

## dev box 是什么，什么时候用

[Set up a dev box](https://learn.chatgpt.com/docs/environments/dev-box) 的说明是：你在自己电脑上用桌面端，同时让 Codex 在远程 Linux 开发主机上运行。dev box 为仓库、依赖和测试提供一个常驻环境。Codex 的远程 app server 和工具在主机上运行；推理交给你配置的模型服务。

适合用 dev box 的情况：

- 项目需要专用算力；
- 项目需要 Linux 环境；
- 项目要访问私有网络里的资源。

如果要用 OpenAI 托管的执行方式，文档指向 [Codex Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)，站内对应 [Codex Cloud 云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。

| 方式 | 代码和工具在哪 | 站内文章 |
| --- | --- | --- |
| dev box | 你管理的远程 Linux 主机，桌面端经 SSH 连接 | 本文 |
| Codex Cloud | OpenAI 托管的云端环境 | [Codex Cloud 云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md) |
| 手机或另一台电脑控制主机 | 已配对的 Mac / Windows 主机 | [Codex 远程连接](./01-Codex远程控制另一台Mac.md) |
| 终端远程连接 | 服务器上运行的 `codex app-server` | [Codex 远程终端](./31-Codex远程终端-app-server-listen与codex-remote连接.md) |

## 开始前的准备

文档的 EC2 示例需要准备：

- 一个 AWS 账号，以及批准用于 dev box 的区域。
- 一个开启 DNS 解析、并有经批准的出站 HTTPS 路径的私有子网。文档示例里，这个子网把出站 IPv4 流量路由到另一个出网子网里的公网 NAT 网关。如果需要新建网络，先按 [AWS NAT 网关设置说明](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-scenarios.html) 准备。
- 一种经批准的 Codex 登录方式，例如 ChatGPT 登录、OpenAI API Key 或受支持的模型提供商。
- 在运行桌面端的电脑上安装 AWS CLI 和 Session Manager 插件，并有一个被授权连接该实例的 AWS 身份。
- 当前版本的桌面端，以及项目在 Linux 上需要的工具。

## 两种身份的权限

| 身份 | 需要的权限 |
| --- | --- |
| 你电脑上的开发者 | 对目标实例启动和管理 Session Manager 连接，包括 `AWS-StartSSHSession` 文档 |
| EC2 实例角色 | Systems Manager 连接能力。只有所选工作负载或模型提供商需要时，才加其他 AWS 权限 |

文档建议实例角色使用 `AmazonSSMManagedInstanceCore`，只为工作负载需要的 AWS 资源加权限。实例角色和 Codex 登录是两回事。如果推理选择 Amazon Bedrock，按其[设置指南](https://learn.chatgpt.com/docs/amazon-bedrock)准备所需的 AWS 权限。

## 架构：桌面端、Session Manager 与私有 EC2

文档的架构说明是：

- 桌面端提供界面，Codex 的远程 app server 和工具在 EC2 上运行。仓库文件留在实例上，Codex 把任务上下文发给配置的模型服务做推理。
- 开发机没有公网 IP。NAT 网关的弹性 IP 提供出站 IPv4 路径，不会分配给 EC2。
- Session Manager 通过出站连接承载 SSH 流量，所以开发机不需要入站 SSH 规则。
- “私有”描述的是主机的网络暴露情况；这套设计仍然通过 NAT 访问公网服务端点。数据处理和推理位置取决于所选的模型服务和账号配置。

## 启动实例

在 EC2 控制台，于批准的私有子网里启动实例。文档给出的是起点配置，实例规格和存储要按项目调整：

| 设置 | 配置 |
| --- | --- |
| 操作系统 | Amazon Linux 2023，`x86_64` |
| 实例类型 | 按需 `t3.xlarge`；持续构建时检查 CPU 积分设置 |
| 根卷 | 50 GiB gp3，开启加密 |
| 公网地址 | 关闭公网 IPv4 分配；不要分配公网 IPv6 或弹性 IP |
| 安全组 | 没有入站规则；放行 Systems Manager、Codex 登录、配置的模型服务和开发工具所需的出站 HTTPS |
| 实例配置文件 | 审查过的 Systems Manager 角色，只在需要时加工作负载权限 |
| 实例元数据 | 要求 IMDSv2 |
| 关机行为 | 停止 |

选择一个 SSH 密钥对，把私钥留在你的电脑上。终止保护和根卷的“终止时删除”按你的保留要求设置。不要把凭证写进实例用户数据。

默认的 Amazon Linux `ec2-user` 账号可以使用 `sudo`。即使开启 IMDSv2，主机上的进程也可能通过元数据拿到实例角色凭证。如果工作负载需要更强的隔离，文档建议使用受限的执行账号和更窄的权限，并用那个账号验证连接。

## 核对保存的配置

启动后打开实例详情，检查：

1. VPC 和私有子网是否正确。查看子网实际生效的路由表；没有显式关联时，要看主路由表。默认 IPv4 路由必须指向批准的 NAT 网关。
2. 实例没有公网 IPv4、公网 IPv6 或弹性 IP。
3. 检查每一个挂载的安全组。即使 dev box 的安全组没有入站规则，另一个挂载的安全组也可能放行入站访问。组织的自动化可能在首次启动检查之后才挂上安全组，所以连接前要复查。
4. 实例配置文件、IMDSv2 设置和加密的根卷。
5. Systems Manager 显示实例在线，SSH 服务 `sshd` 处于活动状态。

如果组织自动化挂上了带入站规则的托管安全组，使用前要和网络负责人一起审查来源和协议。没有负责人授权，不要为了解决配置不一致去改共享的安全组或路由表。

## 配置经 Session Manager 的 SSH

在你的电脑上先核对工具和将要使用的 AWS 配置：

```bash
aws --version
session-manager-plugin --version
aws sts get-caller-identity --profile devbox-admin --region us-east-1
```

确认返回的是批准的 AWS 账号。在浏览器里登录 AWS 控制台，不会让另一个命令行环境自动登录。SSH 配置里要用同一个配置好的 profile；它可以和 EC2 上推理使用的身份不同。

在 `~/.ssh/config` 里加一个具体的别名。示例里 `devbox-admin` 是本机 AWS profile，私钥在 `~/.ssh/codex-devbox.pem`。实例 ID 和区域从核对过的 EC2 实例详情里取：

```ssh-config
Host codex-devbox
    HostName i-0123456789abcdef0
    User ec2-user
    IdentityFile ~/.ssh/codex-devbox.pem
    IdentitiesOnly yes
    ProxyCommand aws ssm start-session --profile devbox-admin --region us-east-1 --target %h --document-name AWS-StartSSHSession --parameters portNumber=%p
```

限制权限：

```bash
chmod 400 ~/.ssh/codex-devbox.pem
chmod 600 ~/.ssh/config
ssh -G codex-devbox
```

如果桌面端找不到 AWS CLI 或 Session Manager 插件，在 `ProxyCommand` 里写 AWS CLI 的绝对路径，并提供包含插件目录的 `PATH`。不要把凭证写进 SSH 配置。

第一次接受 SSH 主机密钥之前，先打开一个可信的 Session Manager shell，运行 `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`，把 SHA256 指纹和你电脑上 `ssh codex-devbox` 的提示比对。不一致就停下。

连接后运行 `whoami`，这套配置下应是 `ec2-user`。浏览器里的 Session Manager shell 可能使用 `ssm-user`，那是另一个账号。

## 在 EC2 上安装和配置 Codex

在 EC2 上安装 Git 和 Codex CLI：

```bash
sudo dnf install -y git
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

Codex 安装脚本要以 `ec2-user` 身份运行，不要加 `sudo`。按需安装项目的语言运行时和构建工具。在新的登录 shell 里验证：

```bash
command -v codex
codex --version
git --version
```

桌面端会用远程用户的登录 shell 启动 app server，所以远程登录 shell 里要能找到 `codex`。

在 EC2 上用批准的方式登录 Codex。无界面主机上用 ChatGPT 登录时：

```bash
codex login --device-auth
```

你的账号或工作区必须允许设备码登录。如果策略禁止设备码，改用普通浏览器登录，并通过 SSH 转发 localhost 回调。在有浏览器的电脑上新开一个 SSH 会话：

```bash
ssh -L 127.0.0.1:1455:localhost:1455 codex-devbox
```

在这个 SSH 会话里运行 `codex login`，在本机浏览器打开打印出来的登录地址。回调经 SSH 传输，所以 EC2 不需要公网监听或入站规则。API Key 登录和其他方式见[登录文档](https://learn.chatgpt.com/docs/auth)。

凭证要保存在目标远程用户的凭证存储或批准的环境里，不要复制另一台主机的 Codex 登录缓存。使用 Amazon Bedrock 不是用 EC2 dev box 的必要条件。

然后新开一个 CLI 会话，打开 `/status`，确认登录方式、模型提供商和模型，再发一条简短的测试提示。能收到回复本身不能证明是哪个账号或提供商处理的，要同时查看客户端状态。

## 连接桌面端并验证执行

在桌面端打开 **Settings > Connections > SSH**，添加或启用 `codex-devbox`，再选远程主机上的一个项目文件夹。第一次检查可以建一个空文件夹，例如 `/home/ec2-user/codex-smoke`。

为这个文件夹新开一条对话，发送文档给出的只读检查提示：

```text
Run a read-only connection check using only:
pwd
id -un
codex --version
git --version

Report the outputs. Do not change files, make network requests,
or inspect credentials or instance metadata.
```

预期结果是选中的远程目录、`ec2-user`，以及已安装的 Codex 和 Git 版本。确认远程会话的提供商和模型。然后用批准的认证方式选择或克隆真实仓库，完成一个范围明确的改动，运行相关测试，并审查 diff。

## 排错

| 现象 | 检查 |
| --- | --- |
| Session Manager 连不上 | 实例角色、SSM Agent 状态、DNS、NAT 路由、出站 HTTPS，以及开发者的会话权限 |
| 终端 SSH 能连，桌面端连不上 | 具体的主机别名、AWS profile、可执行文件的绝对路径、插件的 `PATH`，以及远程登录 shell 里能否找到 `codex` |
| 会话报告 `ssm-user` | 确认你在 SSH 会话里，别名解析到的是目标 Linux 用户 |
| Codex 登录或模型请求失败 | 所选登录方式、账号权限、模型提供商、模型、远程主机上的凭证是否可用，以及出站连接 |
| 构建或依赖下载失败 | 已安装的工具、存储、DNS、软件源访问和批准的出站控制；先查这些，再考虑放宽权限 |

## 停止或删除 dev box，以及仍会计费的资源

不需要算力时可以停止实例。停止会保留 EBS 卷，也不会移除 NAT 网关或它的公网 IPv4 地址。需要为保留的存储、NAT 可用时间和数据处理、公网 IPv4、数据传输，以及所选模型服务的用量计费做预算。

终止实例之前，先保存需要的仓库改动和数据，并确认终止时会删除哪些卷。只有确认没有其他工作负载在用时，才移除专用网络。共享资源的清理要和负责人协调。

## 可选：Computer Use 与 EC2 设置 skill

手动连接成功后，如果桌面端支持 [Computer Use](https://learn.chatgpt.com/docs/computer-use)，以后搭建时可以用它协助查看 AWS 控制台。登录和 MFA 要自己完成，私钥留在你的电脑上。

也可以下载 [EC2 setup skill 压缩包](https://cdn.openai.com/devhub/docs/codex/ec2-private-codex-devbox.zip)，解压到 `~/.agents/skills/` 下，保持 `references` 文件夹和 `private-ec2-development-host/SKILL.md` 在一起。新开一条 Codex 对话，调用 `$private-ec2-development-host` 来引导之后实例的搭建。

文档写明，不使用 Computer Use 或这个 skill，也可以通过 SSH 和 Codex 桌面端项目使用 dev box。

## 相关阅读

- [Codex 远程连接：用手机或另一台电脑控制 Mac / Windows，SSH 远程项目和跨设备交接](./01-Codex远程控制另一台Mac.md)
- [Codex 远程终端：在服务器上跑 codex app-server，本机用 codex --remote 连接](./31-Codex远程终端-app-server-listen与codex-remote连接.md)
- [Codex Cloud 云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)

## 参考资料

- [Set up a dev box](https://learn.chatgpt.com/docs/environments/dev-box)
- [Remote connections](https://learn.chatgpt.com/docs/remote-connections)
- [Codex Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)
- [Authentication](https://learn.chatgpt.com/docs/auth)
