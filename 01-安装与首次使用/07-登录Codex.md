---
id: deng-lu-codex
title: "登录 Codex 该选 ChatGPT 还是 API Key？核对无浏览器环境的设备码登录和工作区访问令牌适用范围"
seo_title: Codex 怎么登录：ChatGPT 账号与 API Key 两种方式
seo_description: Codex App、CLI 和 IDE 插件都支持 ChatGPT 账号登录和 API Key 两种方式。分入口说明登录步骤，包括 CLI 的 codex login，以及登录失败时的排查方法和凭据安全注意事项。
description: 对个人使用 OpenAI 模型，ChatGPT 登录与 API Key 对应不同的用量和权限；无浏览器的设备码登录仍是一种 ChatGPT 登录流程，不是第三种计费身份。本文另按官方文档说明 Business 与 Enterprise 的 Codex 访问令牌用在哪里、何时保存凭据，并给出隔离的登录帮助与未登录状态检查。
lede: 先判断任务需要 ChatGPT 工作区身份，还是 OpenAI Platform 的按量 API。设备码只改变怎样完成登录；企业访问令牌也不能拿来替代所有 API Key。
url: /guides/deng-lu-codex
status: published
section: guides
category: B-install-login
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI, IDE]
difficulty: 基础
order: 7
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-07-12
date_modified: 2027-01-01
verified_on: 2027-01-01
tested_cli_version: 0.179.0
official_ref: https://learn.chatgpt.com/docs/auth
keywords: [Codex 登录, Sign in another way, API Key 登录, cli_auth_credentials_store, MFA, 工作区]
related: [codex-switch-multiple-accounts, codex-access-tokens-service-accounts, codex-amazon-bedrock, windows-wsl-install-codex-cli]
faq:
  - q: 第一次本地练习用哪种登录？
    a: 用 ChatGPT 登录即可。Authentication 文档写这种方式使用订阅或工作区里的 Codex 权限。API Key 按 OpenAI Platform 的用量计费，留给你确实要按量付费或写进 CI 的时候。
  - q: CLI 和 IDE 扩展要登录两次吗？
    a: Authentication 文档写 CLI 和扩展共用同一份缓存。从其中一边退出后，下次再开 CLI 或扩展都要重新登录。桌面应用有自己的账号菜单。
  - q: /status 一定会显示工作区名字吗？
    a: CLI 0.166.0 的发布说明包含 #57366：在 /status 里显示当前选中的 ChatGPT 工作区。2026-11-08 的斜杠命令页仍把 /status 的预期输出写成模型、审批策略、可写根和 token 用量。本文没有登录，没有看到工作区那一行。
  - q: 为什么这篇没有登录截图？
    a: 本轮只在隔离环境检查了 CLI 帮助和未登录状态，没有真实账号、桌面端或成功授权，所以不能拿空的登录页或“Not logged in”冒充登录完成。维护者仍需补三类最小证据，每类一张：浏览器授权后返回客户端的已登录界面、App 或 IDE 的资料菜单（可见工作区与退出入口）、脱敏的 codex login status 成功输出。三类不是任选其一；每类用 App、CLI 或 IDE 中合适的入口即可，不要求每种客户端都重走，也不需要展示企业令牌、验证码或密钥。
---

# 登录 Codex 该选 ChatGPT 还是 API Key？核对无浏览器环境的设备码登录和工作区访问令牌适用范围

> 本文在线版：[codexguide.io/guides/deng-lu-codex](https://codexguide.io/guides/deng-lu-codex)

> 核对依据：2027-01-01 打开的 [Authentication](https://learn.chatgpt.com/docs/auth) 与 [Access tokens](https://learn.chatgpt.com/docs/enterprise/access-tokens)，并保留 [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)、[Sample Configuration](https://learn.chatgpt.com/docs/config-file/config-sample) 中的凭据存储背景。隔离环境只写临时 `CODEX_HOME/config.toml` 的 `cli_auth_credentials_store = "file"`，清空临时 HOME、缓存且不传 API Key 或访问令牌：`codex-cli 0.179.0` 的 `--version` 与 `login --help` 退出 0，帮助列出 `status`、`--with-api-key`、`--with-access-token`、`--device-auth`；`codex login status` 输出 `Not logged in`、退出 1，目录中没有生成 `auth.json`。没有读取现有凭据、访问钥匙串、提交密钥或开始任何登录。

本课只处理认证：选一个你已经安装好的入口，确认它认得出你的账号或 API Key。打开练习目录、读文件和改代码是下一课。Codex Cloud 的任务仍要 ChatGPT 登录，本课不把 Cloud 当作练习入口。

## 先看结论

**个人使用 OpenAI 模型时**，Authentication 文档列出 ChatGPT 与 API Key 两条本地认证路线。先按身份、权益与账单来选，不按按钮外观来选：

- **Sign in with ChatGPT**：使用 ChatGPT 订阅或工作区提供的权限。用量遵守该工作区的权限、角色和 Enterprise 的保留与驻留设置。
- **API Key**：按 OpenAI Platform 的 API 价格计费。用量遵守 API 组织的保留和数据共享设置，不使用 ChatGPT 套餐内的额度。

本地的 ChatGPT 桌面应用、Codex CLI 和 IDE 扩展都支持这两种。Codex Cloud，以及依赖 ChatGPT 工作区访问的部分能力，不能靠 API Key 或 Codex 访问令牌补齐。“两种方式”不是所有模型提供商、网关、Bedrock 或组织部署的总分类；这些部署另用下文列出的官方资料核对。

## 成功截图还要补什么

本轮没有真实登录，仓库里也没有可证明当前流程完成的成功截图。维护者在授权的测试账号上亲自完成后，**三类各补一张**脱敏实拍（不是从三类里任选一张）：

1. 浏览器授权后返回任一客户端，显示登录后的实际界面。
2. App 或 IDE 的资料菜单，能核对所进工作区及退出入口。
3. 只截终端的 `codex login status` 成功结果；不要带桌面、邮箱、账号标识、本地路径、验证码、一次性码、密钥或令牌。

第 1、2 类用 App 或 IDE 中你实际使用的一个入口即可，第 3 类在终端完成；不要求同一人把每种客户端都走一遍，也不要求展示企业访问令牌或 MFA 设置。现有网页入口图只说明授权页样子，不能代替这些结果。

## 设备码是不是第三种登录身份？

不是。设备码认证（beta）是 CLI 的一种交互式登录流程，用于无浏览器、远程环境或 localhost 回调受阻时完成 **Sign in with ChatGPT**。终端给出自己这次登录发起的一次性码，用户在浏览器打开该次流程给出的可信链接、登录并输入码；不要求另有一台电脑，也可在本机浏览器完成。一次性码不要转给别人，也不要从陌生消息里的链接开始。它最后仍使用 ChatGPT 身份，仍看该账号或工作区的 Codex 权益、权限和用量规则；它不是第三种计费身份，也不是 API Key 的别名。

需要先在个人账号的 ChatGPT 安全设置，或由工作区管理员在权限中启用设备码登录。然后在交互页面选择 **Sign in with Device Code**，或运行 `codex login --device-auth`。后一个选项出现在 0.179.0 的帮助里，只能证明这个客户端版本接受了该选项；本文没有完成设备授权，不能用帮助文本证明某个账号已经允许或登录成功。

桌面应用在未登录屏幕上，ChatGPT 登录是 **Continue to sign in**。API Key 是 **Sign in another way**，输入密钥后选 Continue。0.167.0 发布说明把 API Key 和云厂商选项放在 “Sign in another way” 下面，并写可以通过启用 `gcp_setup_wizard` 用应用默认凭证或凭证文件配置 Google Cloud Vertex AI。云厂商的具体向导见 [Codex 接入 Amazon Bedrock](../12-官方工具与集成/16-Codex接入Amazon-Bedrock-登录向导与配置.md) 和 [Codex 接入 Google Cloud Vertex AI](../12-官方工具与集成/13-Codex接入Google-Cloud-Model-Garden.md)。本文没有打开这个子菜单。

IDE 扩展的文档用词不同：ChatGPT 登录是 **Sign in with ChatGPT**，API Key 是 **Use API Key**，输入后选 OK。

CLI 不带参数的 `codex login` 打开浏览器。API Key 从标准输入读入，不在命令行参数里出现。

## App：浏览器完成 ChatGPT 登录

文档里的桌面应用步骤：

1. 在未登录屏幕选择 **Continue to sign in**。
2. 在打开的浏览器里完成 ChatGPT 登录。官方文档只承诺浏览器会完成登录并把凭据交回 Codex，没有保证每条 OAuth 或组织 SSO 跳转都只停在 `chatgpt.com`；核对实际打开的地址和组织登录域名是否合乎你的预期，不凭一个固定主机名判断整条流程。
3. 浏览器把凭据交回应用。回到原来的窗口。
4. 打开头像或资料菜单，确认当前账号和工作区。

文档写：浏览器登录完成后，凭据回到 Codex，再确认账号和工作区。按钮位置会随版本变化。当前仍缺上面的授权返回和工作区菜单实拍，不能拿旧的入口图代替。

API Key 登录按文档是同一屏幕上的 **Sign in another way**。密钥从 [OpenAI 仪表板](https://platform.openai.com/api-keys) 获取。不要把密钥拍进截图。

## CLI：codex login

在已经安装 CLI 的终端里：

```bash
codex login
```

不带参数时，这是文档写的默认路径：打开浏览器做 ChatGPT OAuth。0.179.0 的 `codex login --help` 把这条命令写成 “Manage login”，并列出 `status` 子命令。

登录后：

```bash
codex login status
```

命令文档写：有凭据时退出码为 0。本轮隔离的 0.179.0 未登录输出是 `Not logged in`、退出码 1（2026-11-08 的此前记录相同）。有凭据只说明这台机器存着登录信息，不说明它已经可以读任意项目目录。

退出：

```bash
codex logout
```

命令文档写这个命令会清掉 API Key 和 ChatGPT 两套已保存凭据，并且没有自己的旗标。当进程改用工作负载身份时，文档写 Codex 会拒绝 `codex login` 和 `codex logout`，因为认证由进程环境决定。本文没有配工作负载身份，没有看到这条拒绝。

### API Key

```bash
printenv OPENAI_API_KEY | codex login --with-api-key
```

0.179.0 的帮助把 `--with-api-key` 说明为从标准输入读密钥，示例与上面相同。不要把密钥写进命令行历史、仓库、提示词或截图。没有 API Key 需求时跳过这一节。

API Key 登录可以做本地 Codex 流程。依赖 ChatGPT 工作区或云服务的功能会受限或不可用，文档让读者到功能对照表里看套餐差异。CLI 和桌面应用里，API Key 可以使用受支持的 OpenAI 精选插件；有些插件的连接需要 API Key 登录所没有的 OAuth，那些插件不可用。见 [插件入口](../08-插件工作流/04-Codex插件入口与工作流.md)。

### 企业访问令牌

ChatGPT **Business 与 Enterprise** 工作区可为获准成员开启创建 Codex access token 的权限。它是带工作区身份的 Codex 凭据，适合受信任的非交互本地工作流，例如定时任务、私有 CI runner 或 app-server 自动化；普通 OpenAI API 调用仍用 Platform API key。不是把 ChatGPT 登录换成按 API 计费，也不是允许把令牌带进不受信任的公共 CI、fork PR 或共享机器。

创建者最好通过官方控制台的 Access tokens 页面管理令牌；创建权限、本地 Codex 权限、过期时间与可撤销状态都要核对。把令牌交回 CLI 时，官方文档的输入示例是：

```bash
printenv CODEX_ACCESS_TOKEN | codex login --with-access-token
```

不要把令牌值写在命令行、仓库、聊天或截图里。这个管道命令虽然从标准输入读，`codex login --with-access-token` 仍会把 agent identity 凭据保存进 CLI 配置的认证存储，不是天然不落盘。只想给受信任的临时自动化注入、不持久化的流程，可按官方示例只在该进程环境设置 `CODEX_ACCESS_TOKEN` 后运行 Codex。`--with-access-token` 的帮助存在，不会证明令牌有效或当前账号有权限。

“允许创建访问令牌”只控制创建权限，不授予桌面应用、CLI 或 IDE 的使用权，也不改变席位、工作区内置角色或本地 Codex 运行时权限配置；令牌认证的 CLI 仍要有该用户的本地 Codex 权限。若对话框出现 **Scopes**，自动化触发已发布的工作区 Agent 要选 **Workspace Agents**，仅 Codex 范围为 codex-only，不能触发它；只给流程真正需要的范围。普通 API 仍用 Platform key。服务账号与轮换步骤另见 [Codex 访问令牌与服务账号](../11-自动化与高级工作流/14-Codex访问令牌与服务账号-CI和定时任务免浏览器登录.md)。

## IDE 扩展

在已安装的扩展里打开 Codex 侧栏：

- ChatGPT：选择 **Sign in with ChatGPT**，完成浏览器授权后回到编辑器。
- API Key：选择 **Use API Key**，输入密钥，选择 OK。

登录之后，侧栏从登录按钮变成可以输入任务的对话，才算这个入口可用。扩展的安装和按钮以 [IDE 扩展文档](https://learn.chatgpt.com/docs/codex/ide) 为准。本文没有打开 VS Code、Cursor 或 Windsurf。

Authentication 文档写：CLI 和 IDE 扩展共用缓存。从其中一边退出，下次启动另一边也要重新登录。

## 凭据存在哪：cli_auth_credentials_store

文档写，用 ChatGPT 或 API Key 登录桌面应用、CLI 或 IDE 扩展后，登录信息会缓存并复用。缓存位置是明文文件 `~/.codex/auth.json`，或操作系统的凭据存储。ChatGPT 会话在使用中会自动刷新令牌，所以持续使用时通常不必再次打开浏览器。

用 `cli_auth_credentials_store` 指定 CLI 的存储位置。Authentication 页的四个值是：

```toml
# file | keyring | auto | ephemeral
cli_auth_credentials_store = "keyring"
```

| 值 | 文档中的行为 |
| --- | --- |
| `file` | 存在 `CODEX_HOME` 下的 `auth.json`。`CODEX_HOME` 默认是 `~/.codex` |
| `keyring` | 存在操作系统凭据存储；存储不可用时失败 |
| `auto` | 有系统凭据存储就用它，否则回到 `auth.json` |
| `ephemeral` | 只留在当前进程的内存里 |

示例配置的注释把 `file` 标成 default，示例值也是 `"file"`。那一行注释只写了 `file | keyring | auto`，没有写 `ephemeral`。`ephemeral` 出现在 Authentication 页和配置参考里。本文没有修改用户配置；开头写的是在一次性隔离目录的临时 `config.toml` 里指定 `file` 后端。没有对比四种存储的实际文件。

使用 `file` 时，把 `~/.codex/auth.json` 当成密码：里面有访问令牌。不要提交到 Git，不要贴进 Issue 或聊天。怀疑 API Key 泄露时，到 OpenAI Platform 撤销并重新生成。

管理员可以通过本地认证要求强制 `cli_auth_credentials_store` 和 `chatgpt_base_url`。用户不能用 `config.toml` 或 CLI 覆盖这些要求。配置参考里，这条强制项来自本机系统要求文件或 macOS MDM；云托管的值会被忽略。

还可以限制登录方式和工作区：

```toml
forced_login_method = "chatgpt" # 或 "api"
forced_chatgpt_workspace_id = "00000000-0000-0000-0000-000000000000"
```

当前凭据不符合时，文档写 Codex 会登出并退出。本文没有设置这两项。

直接运行 `codex login` 时，文档写会在配置的日志目录里写 `codex-login.log`，用来排查浏览器登录和设备码失败。公司代理使用私有根证书时，在登录前设置 `CODEX_CA_CERTIFICATE` 指向 PEM 包；未设置时回退到 `SSL_CERT_FILE`。

个人号和公司号要在 CLI 里完全分开时，用不同的 `CODEX_HOME`，见 [Codex 多账号切换](./16-Codex多账号切换-手机端双账号与CLI用CODEX_HOME分开登录.md)。

## MFA

Authentication 文档把 Codex Cloud 的多因素认证写成单独一节，因为云端会直接接触代码仓库。

- 使用 Google、Microsoft 或 Apple 社交登录时，不要求在 ChatGPT 账号上再开 MFA，可以在该社交登录提供商处设置。
- 通过 SSO 进入时，文档说组织的 SSO 管理员应为所有用户强制 MFA；这句话是管理员应做的配置，不代表每个启用 SSO 的工作区都已确认强制。
- 使用邮箱和密码登录时，必须先在账号上设置 MFA，才能访问 Codex Cloud。
- 账号若同时支持多种登录方式，且其中一种是邮箱和密码，则在访问 Codex 之前必须设置 MFA。文档的原句包括 “even if you sign in another way”。这里的 “another way” 是 MFA 那一节的条件，和桌面端按钮 “Sign in another way” 写在不同的小节里。

本文没有触发 MFA 设置页。

## 查看当前账号和工作区

| 入口 | 文档写的查看方式 |
| --- | --- |
| ChatGPT 网页 | 打开资料菜单，确认账号和工作区；Log out 结束该浏览器里的会话 |
| 桌面应用 | 资料菜单显示当前账号或 API Key 状态；Log out 清除当前凭据 |
| CLI | `codex login status` 显示当前认证方式 |
| IDE 扩展 | 资料菜单显示当前账号或 API Key 状态；Log out 清除当前凭据 |

交互会话里，斜杠命令 `/status` 用来看会话配置。2026-11-08 的斜杠命令页写：查看当前模型、审批策略、可写根和 token 用量；TUI 连到远程时，还会显示远程地址和服务器版本。

0.166.0 发布说明的 #57366 是 “Show the selected ChatGPT workspace in `/status`”。发布说明和斜杠命令页的用词没有并成同一张字段表。本文没有登录，没有 `/status` 的输出，因此不描述工作区名字长什么样。需要换工作区或换账号时，用上面的资料菜单，或按多账号一文分开 `CODEX_HOME`。

## 登录失败时怎么排查

| 现象 | 先检查什么 |
| --- | --- |
| 没有打开浏览器 | 默认浏览器、弹窗拦截、网络和代理 |
| 浏览器成功，客户端仍未登录 | 回到原来的窗口；看 `codex-login.log`；必要时重新打开登录面板 |
| CLI 仍要求登录 | 在运行 Codex 的那个终端里执行 `codex login status`。Windows 原生和 WSL 的家目录默认各有一份配置，见 [Windows 和 WSL 安装 Codex CLI](./05-Windows和WSL安装Codex-CLI.md) |
| 设备码不可用 | 个人安全设置或工作区权限里是否已打开；`--device-auth` 的帮助文字在 0.179.0 上仍未写说明，以 Authentication 页为准 |
| API Key 失败 | 密钥是否有效、组织是否允许调用。把密钥撤销后重发，不要把密钥发给别人排查 |
| 能登录但不能发起任务 | 工作区是否有 Codex 权限、额度是否用完。认证成功不等于产品权限已经打开 |
| 凭据立刻消失 | `cli_auth_credentials_store` 是否为 `ephemeral`；`keyring` 在系统凭据存储不可用时会失败 |

更完整的安装和网络症状见 [安装登录常见问题](./13-安装登录常见问题.md)。切换账号时用客户端的退出，再重新登录。不要为了换账号删掉整个配置目录。

## 完成检查

- [ ] 只登录了准备使用的那一个入口。
- [ ] 浏览器授权后回到了原来的 App、CLI 或 IDE。
- [ ] 资料菜单不再停在登录页，或 `codex login status` 退出码为 0。
- [ ] 知道凭据存在 `auth.json` 还是系统钥匙串，并且没有把令牌提交进 Git。
- [ ] 知道「已登录」和「可以读这个项目目录」是两件事。

完成后进入 [打开第一个本地项目](./08-打开第一个本地项目.md)。

## 参考资料

- [Authentication](https://learn.chatgpt.com/docs/auth)
- [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)
- [Command line options](https://learn.chatgpt.com/docs/developer-commands)
- [IDE extension](https://learn.chatgpt.com/docs/codex/ide)
- [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)
- [Sample Configuration](https://learn.chatgpt.com/docs/config-file/config-sample)
- [Slash commands：/status](https://learn.chatgpt.com/docs/cli/slash-commands)
- [Access tokens](https://learn.chatgpt.com/docs/enterprise/access-tokens)
- [rust-v0.167.0](https://github.com/openai/codex/releases/tag/rust-v0.167.0)
- [rust-v0.166.0](https://github.com/openai/codex/releases/tag/rust-v0.166.0)
