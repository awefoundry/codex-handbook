---
id: codex-vscode-install
title: "VS Code、Cursor 和 Windsurf 安装 Codex：核对官方扩展 openai.chatgpt、登录与首次设置"
seo_title: VS Code、Cursor、Windsurf 安装 Codex：核对 openai.chatgpt
description: "在 VS Code、Cursor、Windsurf 和 VS Code Insiders 安装 Codex 前，先核对标识符 openai.chatgpt 和发布者 OpenAI。本文按现行 IDE 文档整理安装入口、登录和打开项目，并写上 2026-12-08 从扩展市场接口读到的版本。"
lede: "搜索结果里会有多个名叫 Codex 的扩展。只装标识符 openai.chatgpt、发布者核对通过的那一个。"
url: /guides/vs-code-jian-rong-bian-ji-qi-an-zhuang-codex
status: published
section: guides
category: B-install-login
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [IDE]
difficulty: 基础
order: 6
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-08-08
date_modified: 2026-12-08
verified_on: 2026-12-08
official_ref: https://learn.chatgpt.com/docs/codex/ide
keywords: [VS Code 安装 Codex, Cursor 安装 Codex, Windsurf Codex, openai.chatgpt, Codex IDE 扩展]
related: [codex-install-path-overview, codex-ide-extension-security-check, codex-ide-extension-settings, deng-lu-codex]
howto: false
faq:
  - q: 官方扩展的标识符是什么？
    a: "openai.chatgpt。Open VSX 与 Visual Studio Marketplace 的 Gallery API 都把显示名写成 Codex – OpenAI’s coding agent。2026-12-08 两边读到的版本号都包括 26.51201.41126，并且该号被标成预发布。Gallery 里还有未标预发布的 26.1201.41126。安装后以编辑器详情里的标识符和版本为准。"
  - q: Windsurf 和 VS Code Insiders 用另一份扩展吗？
    a: "不用。官方 IDE 文档给 Windsurf 的入口是 windsurf:extension/openai.chatgpt，给 Insiders 的链接是同一条 Marketplace 页面 itemName=openai.chatgpt。"
  - q: 装好了但侧栏没有图标？
    a: "官方 IDE 文档写明：在 VS Code、Cursor 或 Windsurf 里打开命令面板，运行 Codex: Open Codex Sidebar。"
  - q: 本文在编辑器里重装过吗？
    a: "没有。2026-12-08 只核对了 IDE 文档和两个市场的接口。仓库里原有的三张截图原样保留，图注按画面写，不把它们当成今天的市场版本。"
---

# VS Code、Cursor 和 Windsurf 安装 Codex：核对官方扩展 openai.chatgpt、登录与首次设置

> 本文在线版：[codexguide.io/guides/vs-code-jian-rong-bian-ji-qi-an-zhuang-codex](https://codexguide.io/guides/vs-code-jian-rong-bian-ji-qi-an-zhuang-codex)

> 核对依据：2026-12-08 打开的 [Codex IDE extension](https://learn.chatgpt.com/docs/codex/ide.md)、[Authentication](https://learn.chatgpt.com/docs/auth.md)、[Projects and chats](https://learn.chatgpt.com/docs/projects.md)、[Open VSX API](https://open-vsx.org/api/openai/chatgpt)、Visual Studio Marketplace 的 Gallery API，以及 [VS Code 扩展市场文档](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace)。没有打开 Marketplace 的网页正文，版本来自 Gallery API。没有在 VS Code、Cursor、Windsurf 或 Insiders 里安装或登录。三张图是仓库里已有的实拍，2026-12-08 只对照了画面和下面的图注。2026-10-31 记录的扩展版本 `26.51021.22027` 不再当作当前版本。

Codex 可以装进 VS Code，以及官方文档列出的 Cursor、Windsurf 和 VS Code Insiders。装之前先认出官方扩展，再登录、打开项目。安装路线总览见 [Codex 安装教程](./01-安装路线总览.md)。

Cursor 扩展市场曾出现被篡改的 Claude Code 扩展。那次事件的范围、自查命令和失陷指标写在 [Codex IDE 扩展安全自查](../10-配置模型与权限安全/19-Codex-IDE扩展安全自查-确认官方openai.chatgpt与扩展投毒防范.md)。本文 2026-12-08 没有重做那次审计。下面的安装步骤只把今天核对过的来源放进每一步。本文没有在编辑器里重装。

## 先说结论

- 官方标识符是 `openai.chatgpt`。Gallery API 里的发布者 displayName 是 OpenAI，domain 是 `https://openai.com`，`isDomainVerified` 为 true。
- 2026-12-08，Open VSX 默认接口的 `version` 是 `26.51201.41126`，`timestamp` 为 `2026-12-04T23:31:43.503195Z`（北京时间 2026-12-05 07:31），`preRelease` 为 true，`versionAlias` 同时包含 `latest` 和 `pre-release`。`engines.vscode` 为 `^1.96.2`，`verified` 为 true。
- 同一天 Gallery API 返回列表最前面的版本也是 `26.51201.41126`，`lastUpdated` 为 `2026-12-05T00:10:26.567Z`（北京时间 2026-12-05 08:10），属性 `Microsoft.VisualStudio.Code.PreRelease` 为 `true`，引擎同样是 `^1.96.2`。同一份结果里还有 `26.1201.41126`，`lastUpdated` 为 `2026-12-05T00:22:31.21Z`，没有看到 PreRelease 属性。
- 本文不把这两个版本号解释成稳定版和预发布版的对应关系。编辑器里点安装之后，详情仍要显示 `openai.chatgpt`，版本以你当时看到的为准。
- 登录可以用 ChatGPT 账号，也可以用 API 密钥。官方认证文档写明，桌面应用、CLI 和 IDE 扩展都支持这两种本地登录。

密钥和令牌不要放进 Codex 的上下文。

## 装之前：怎么认出官方扩展

同时满足下面几项再点安装：

| 核对项 | 2026-12-08 读到的值 |
|---|---|
| 标识符 | `openai.chatgpt` |
| 显示名 | Codex – OpenAI’s coding agent |
| Marketplace 发布者 | OpenAI，domain `https://openai.com`，`isDomainVerified` 为 true |
| Open VSX 默认版本 | `26.51201.41126`，`preRelease` 为 true，同时是 `latest` |
| Gallery 列表中的同号 | `26.51201.41126`，PreRelease 属性为 true |
| Gallery 中另一条同日版本 | `26.1201.41126`，没有 PreRelease 属性 |
| 最低引擎 | `^1.96.2` |

Gallery API 的 `install` 统计是 17524487。Open VSX 的 `downloadCount` 是 14376128。两个数不是同一口径，也都会变，不能用来判断真伪。本文没有打开 Marketplace 网页，所以没有另一份页面上的安装次数。

Open VSX 上命名空间是 `openai`，`verified` 为 true。API 里的 `publishedBy.loginName` 是 `shijie-oai`。看命名空间、verified 和标识符，不要只看显示名。

搜索 “Codex” 会遇到其他扩展。名字像，标识符不是 `openai.chatgpt`，就不要装。

## VS Code

官方 IDE 文档的入口是 `vscode:extension/openai.chatgpt`，对应市场页面：

[https://marketplace.visualstudio.com/items?itemName=openai.chatgpt](https://marketplace.visualstudio.com/items?itemName=openai.chatgpt)

装完后点 Codex 图标。图标不在侧栏时，打开命令面板（Ctrl+Shift+P，macOS 为 Cmd+Shift+P），运行：

```text
Codex: Open Codex Sidebar
```

这是官方 IDE 文档写的命令，VS Code、Cursor 和 Windsurf 共用这一句。

## Cursor

官方入口是 `cursor:extension/openai.chatgpt`。Cursor 有自己的扩展市场。2026-10-29 的安全事件发生在那个市场里的 Claude Code 包上。安装时仍然要看本机详情里的标识符是不是 `openai.chatgpt`。事件本身的核对见安全自查那篇，本文没有重做那次审计。

活动栏的图标有时收在溢出菜单里。下面这张图是仓库里已有的 Cursor 画面，不是 2026-12-08 重拍的。菜单中有一项 Codex，没有版本号。你的版本里，图标可能直接在活动栏上，也可能还在这个菜单里。

![Cursor 活动栏溢出菜单中列出 Codex](../图片素材/01-安装与首次使用/06-VS-Code和兼容编辑器安装Codex/01-Cursor活动栏菜单中的Codex.png)

2026-12-08 对照这张图：菜单项是资源管理器（Ctrl+Shift+E）、搜索（Ctrl+F）、源代码管理（Ctrl+Shift+G）、扩展（Ctrl+Shift+X）和 Codex。找不到时，用上一节的 `Codex: Open Codex Sidebar`，或重启 Cursor 后再看。

## Windsurf 和 VS Code Insiders

官方 IDE 文档把这两个也列在安装入口里：

- Windsurf：`windsurf:extension/openai.chatgpt`
- VS Code Insiders：打开同一条 Marketplace 页面 `itemName=openai.chatgpt`，不是另一个扩展 ID

Windsurf 是否只从 Open VSX 拉取，官方这篇 IDE 文档没有写。无论它打开的是哪一个市场页面，详情里都要看到标识符 `openai.chatgpt`。Open VSX 上的核对项见上一节。

Insiders 和稳定版 VS Code 可以各装一份。VS Code 文档中的命令是 `code --list-extensions`，加上 `--show-versions` 会带上版本。Insiders 若提供 `code-insiders`，可以用同一类参数分开看。本文没有在 Insiders 里执行。

## 登录和首次设置

2026-12-08 的认证文档写明，IDE 扩展支持两种本地登录：

- **ChatGPT**：在未登录画面选择 **Sign in with ChatGPT**，然后在浏览器里完成。用量跟随 ChatGPT 工作区的权限。
- **API 密钥**：在未登录画面选择 **Use API Key**，输入密钥后选 **OK**。密钥从 OpenAI 控制台获取，按 Platform 的 API 用量计费。Codex Cloud 要求用 ChatGPT 登录，API 密钥不能代替这一步。

更完整的登录差异见 [登录 Codex](./07-登录Codex.md)。

下面这张图是仓库里已有的 Cursor 侧栏，不是今天重拍的。画面左下有两个按钮：「通过 ChatGPT 登录」和「使用 API 密钥」，下面还有一行「更多登录选项」。右侧叠着一列命令，能看到「打开聊天」、Show Terminal、「转到文件」、Open Browser、Maximize Chat 和 Add Folder。本文只把前两个按钮对应到认证文档里的 ChatGPT 登录和 API 密钥。第三行以你当前版本的界面为准，不把它写成必须使用的第三种登录方式。文档里的按钮英文是 Sign in with ChatGPT 和 Use API Key；这张图上的中文是当时界面的文字。

![Cursor 中 Codex 侧栏的 ChatGPT 登录和 API 密钥按钮](../图片素材/01-安装与首次使用/06-VS-Code和兼容编辑器安装Codex/02-Cursor登录按钮.png)

点 ChatGPT 登录后，认证文档写浏览器会打开，完成后把凭据交回 Codex。登录没有完成时，不要关掉浏览器或编辑器。本文没有走完这次授权。

侧栏没有出现登录按钮时，先看网络和代理。扩展已经安装，只说明编辑器加载了扩展，不说明登录服务一定连得上。登录失败的其他情况见 [安装登录常见问题](./13-安装登录常见问题.md)。

## 打开项目并添加上下文

官方 IDE 文档写明：打开项目后再开始对话。可以把已经打开的文件、选中的代码或最近的对话放进 composer。改完可以在旁边看摘要和 diff。任务变大时，可以从 IDE 交给 Codex web，再回到可审查的结果。文档还建议在任务前后做 Git checkpoint，方便回退。

VS Code 里从文件菜单打开文件夹。下面这张图是仓库里已有的文件菜单。2026-12-08 对照画面：「打开文件夹…」的快捷键是 Ctrl+K Ctrl+O。高亮的是下一项「从文件打开工作区…」，不要把高亮那一项当成打开文件夹。

![VS Code 文件菜单列出打开文件夹，快捷键为 Ctrl+K Ctrl+O](../图片素材/01-安装与首次使用/06-VS-Code和兼容编辑器安装Codex/03-VS-Code文件菜单打开文件夹.png)

第一次先发一个只读请求，例如解释当前函数，并写明不要修改文件。确认侧栏、上下文和撤销都符合预期之后，再交给它会改文件的任务。本文没有在编辑器里发送这条请求。

Codex 只能读到你打开的工作区。多根工作区时，2026-12-08 的 [Projects and chats](https://learn.chatgpt.com/docs/projects) 仍写明：IDE 扩展把当前打开的文件夹或工作区当作本地项目，要为对话选中工作区根。扩展不提供网页和桌面应用里的 ChatGPT Projects 视图。

编辑器设置、命令快捷键和 `config.toml` 的分工见 [IDE 扩展设置速查](../16-图解与速查/05-Codex-IDE扩展设置速查-编辑器设置-命令快捷键与config.toml分工.md)。那篇记录的扩展版本早于今天的市场版本，设置项以你本机已装的 `openai.chatgpt` 为准。

## 怎么看已装版本、怎么更新

VS Code 文档中的命令：

```bash
code --list-extensions --show-versions
```

输出里应有 `openai.chatgpt`。版本应落在你安装时市场给出的那一号上。标识符不能变成别的。

同一篇 VS Code 文档写明：自动更新由 `extensions.autoUpdate` 控制，也可以在扩展上右键切换 Auto Update。`extensions.autoUpdateDelay` 的默认值是 12 小时，设为 0 会在更新发布后尽快安装。扩展页上的 Update 会立刻安装，不等这 12 小时。这不是「Codex 已受市场投毒影响」的结论。要不要关，见安全自查那篇。更新时仍然只接受标识符为 `openai.chatgpt` 的包。

Cursor、Windsurf 若提供兼容命令行，常见写法是在对应命令上加 `--list-extensions --show-versions`。本文没有在这两款编辑器里执行。

## 常见问题

**安装后没有图标。** 运行 `Codex: Open Codex Sidebar`。仍没有，重启编辑器，并确认扩展列表里是 `openai.chatgpt` 而不是另一个名字里带 Codex 的扩展。

**Windows 提示先完成 Windows 设置。** 这条来自旧文记录的界面提示。2026-12-08 没有在 Windows 上重装，今天的 IDE 文档也没有这句话。若当前界面仍这样提示，按编辑器里的文字做完；提示变了，以当前界面为准。

**浏览器授权完，编辑器仍是未登录。** 回到原来的窗口重新打开侧栏。还是未登录，重启编辑器。不要在授权页没完成时反复点登录。

**Codex 看不到项目文件。** 确认打开的是文件夹或工作区，不是单个文件。需要别的文件时，按侧栏里添加上下文的控件把它加进这一轮。官方文档写的是可以把打开的文件、选区和最近的对话放进 composer。

**市场版本号和本文表里的两个号都不一样。** 以你安装当天详情页的版本为准，标识符仍必须是 `openai.chatgpt`。本文的两个号只是 2026-12-08 的接口结果。

## 下一步

登录方式的差别看 [登录 Codex](./07-登录Codex.md)。装完仍连不上，看 [安装登录常见问题](./13-安装登录常见问题.md)。要核对 Cursor 市场事件和本机扩展，看 [Codex IDE 扩展安全自查](../10-配置模型与权限安全/19-Codex-IDE扩展安全自查-确认官方openai.chatgpt与扩展投毒防范.md)。

## 参考资料

- [OpenAI：Codex IDE extension](https://learn.chatgpt.com/docs/codex/ide)
- [OpenAI：Authentication](https://learn.chatgpt.com/docs/auth)
- [OpenAI：Projects and chats](https://learn.chatgpt.com/docs/projects)
- [Visual Studio Marketplace：openai.chatgpt](https://marketplace.visualstudio.com/items?itemName=openai.chatgpt)
- [Open VSX API：openai/chatgpt](https://open-vsx.org/api/openai/chatgpt)
- [VS Code：Extension Marketplace](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace)
- [Codex 安装教程](./01-安装路线总览.md)
