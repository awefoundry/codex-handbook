# 安装与首次使用

这个栏目从选择安装路线开始，带读者完成安装、登录、打开项目和第一次可验证的修改。

这里以真实操作截图为主。正式文章会在对应环境完成实操和脱敏后发布，不使用 AI 生成的产品界面代替操作证据。

## 首期主线

尚未准备好的读者从本栏目选择一种入口并完成登录；已经能使用 App 或 CLI 的读者直接进入[快速上手：完成第一个本地网页任务](../快速上手/)。本栏目中的环境专文按状态表使用。标记为“待实操与编写”的页面不能当作已验证跟做教程。标记为“未实机验证”的页面可以按官方文档阅读步骤，不能当成已经在对应系统上点过的截图教程。

## 核心路线

| 顺序 | 内容 | 状态 |
|---|---|---|
| 1 | [Codex 安装教程：按 Windows、macOS、Linux 选 App、CLI 或 IDE](./01-安装路线总览.md) | 已发布 |
| 2 | [macOS 安装 Codex App：从官网下载整合了 Codex 的 ChatGPT 桌面端，确认 macOS 14 和芯片要求后再登录进入 Codex](./02-macOS安装Codex-App.md) | 已收入 |
| 3 | [Windows 安装 Codex App：按商店可用性选 winget 或离线 MSIX，装完核对发布者和 Codex 入口](./03-Windows安装Codex-App.md) | 已上线 |
| 4 | [macOS 安装 Codex CLI：官方脚本、npm 或 Homebrew Cask 三选一，装完用 codex update 升级](./04-macOS安装Codex-CLI.md) | 已上线 |
| 5 | [Windows 和 WSL 安装 Codex CLI：签名 PowerShell 安装脚本、npm 与 WSL2 怎么选](./05-Windows和WSL安装Codex-CLI.md) | 已上线（2026-12-08 按 CLI 文档重核到 0.174.0；没有在 Windows 上执行 install.ps1） |
| 6 | [VS Code、Cursor 和 Windsurf 安装 Codex：核对官方扩展 openai.chatgpt、登录与首次设置](./06-VS-Code和兼容编辑器安装Codex.md) | 已上线（2026-12-08 重核 IDE 文档与扩展市场接口；没有在编辑器里重装，原有三张截图保留） |
| 7 | [登录 Codex 该选 ChatGPT 还是 API Key？核对无浏览器环境的设备码登录和工作区访问令牌适用范围](./07-登录Codex.md) | 已上线，**成功登录实拍待维护者补**（2027-01-01 按 Authentication 与 Access tokens 重核；两种方式限定个人使用 OpenAI 模型，设备码仍是 CLI 交互完成 ChatGPT 登录、不是独立计费身份；访问令牌登录会持久化，临时自动化可只注入 `CODEX_ACCESS_TOKEN`，创建权限不等于本地 Codex 权限或 Workspace Agents scope。隔离 CLI 0.179.0 只在一次性临时配置中指定 file 后端，未改用户配置，核对帮助和 Not logged in，没有读取凭据或实登。待补三类各一张，不是任选其一：浏览器授权返回客户端、App／IDE 工作区与退出菜单、脱敏的成功 `codex login status`；不要求企业令牌、验证码或每一种客户端） |
| 8 | [第 3 课：Codex 打开第一个本地项目，在 App、CLI 或 IDE 里选对练习目录，用一条只读提示确认两个文件](./08-打开第一个本地项目.md) | 已上线 |
| 9 | [第 5 课：用 Codex 检查第一次修改的结果，核对文件内容和浏览器页面，改错了怎么安全重来](./09-完成第一次修改并检查结果.md) | 已上线 |

## 扩展路线

| 顺序 | 内容 | 状态 |
|---|---|---|
| 10 | [Xcode 中使用 Codex：Coding Assistant 选 Codex、小范围改代码与验证](./10-Xcode中使用Codex.md) | 已发布（按官方文档整理，未实机验证） |
| 11 | [JetBrains 中使用 Codex：AI Assistant 三种登录、四种操作模式、Plan、Skills 与 MCP](./11-JetBrains中使用Codex.md) | 已上线 |
| 12 | [Codex 怎么更新和卸载：CLI 用 codex update、桌面 App 与 IDE 扩展，按安装来源处理](./12-Codex更新与卸载.md) | 已发布 |
| 13 | [Codex 装不上、登不进、一直 loading 怎么办：安装脚本、登录方式、证书与日志排查](./13-安装登录常见问题.md) | 已上线 |
| 14 | [Codex CLI 斜杠命令与快捷键：补上 0.171 的 /rc 与 /remote 配对码、输入框撤销重做和 MCP 状态栏，按用途分组速查](./14-斜杠命令与快捷键.md) | 已发布 |
| 15 | [从 Claude Code 或 Cursor 迁移到 Codex：用 /import 导入配置，逐条核对 Claude Code Hooks](./15-从Claude-Code或Cursor迁移到Codex-用import导入配置与对话.md) | 已上线（2026-12-09 按 Import 与 Developer commands 改正 daemon／远程服务器读哪台机器；2026-12-25 按 Import 文档、issue #70460 与 rust-v0.180.0 的 hooks_cla.rs 补 Claude Code Hooks 导入核对。没有做端到端导入，没有新增图片） |
| 16 | [Codex 多账号切换：手机端双账号与 CLI 的 CODEX_HOME](./16-Codex多账号切换-手机端双账号与CLI用CODEX_HOME分开登录.md) | 已收入 |
| 17 | [Linux 怎么安装 Codex 桌面端？选对发行版和架构，区分安装失败、Wayland 显示问题与功能限制](./17-Linux安装Codex-App-Ubuntu-Debian-Fedora与Arch.md) | 已上线（2026-12-30 按官方 Linux 文档重核 Ubuntu 24.04/26.04 LTS、Debian 13、Fedora 43/44、全更新 Arch 与 x64/ARM64，分开 XWayland、实验性原生 Wayland 和 Linux 功能限制；恢复「和 CLI 怎么选」，按官方 CLI 文档列出 Linux 安装脚本并标明本次未运行、未登录 CLI；保留 2026-11-03 Ubuntu 24.04.5 安装到登录页的历史实测与截图。没有重装或登录，其他发行版、架构和 Wayland 未测） |
| 18 | [Intel Mac 停止支持后还能用 Codex 吗？检查桌面端、CLI、IDE 和自动化任务](./18-Intel-Mac停止支持后检查Codex桌面端CLI与自动化任务.md) | 已收入（2026-12-25 按 OpenAI 的 Intel Mac 停止支持专页、macOS 下载页与 Release Notes 整理。2027-01-15 起结束支持，不是立即停用；没有 Intel Mac 实机，没有新增图片） |

## 按入口阅读

### 使用 Codex App

1. 先看安装路线总览。
2. 根据系统选择 macOS、Windows 或 Linux 安装教程。
3. 完成登录、打开本地项目和第一次修改。

### 使用 Codex CLI

1. 先看安装路线总览。
2. 根据系统选择 macOS，或 Windows 与 WSL 安装教程。Linux 上的 CLI 安装命令写在 [Linux 版 Codex App](./17-Linux安装Codex-App-Ubuntu-Debian-Fedora与Arch.md) 的“和 CLI 怎么选”一节。
3. 完成登录、打开本地项目和第一次修改。

### 使用 IDE

1. 先看安装路线总览。
2. 根据编辑器选择 VS Code 兼容编辑器、Xcode 或 JetBrains 教程。
3. 完成登录、打开项目和第一次修改。

## 阅读目标

读者能够选择适合自己的入口，完成真实安装和登录，知道 Codex 可以访问哪些文件，并完成一个范围明确、可以检查和回退的小任务。

配图安排见 [安装与首次使用图片规划](../图片素材/01-安装与首次使用/README.md)。
