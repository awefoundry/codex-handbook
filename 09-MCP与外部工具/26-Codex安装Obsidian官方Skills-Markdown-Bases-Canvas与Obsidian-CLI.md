---
id: codex-obsidian-skills
title: "Codex 安装 Obsidian 官方插件：从目录添加还是从仓库安装，如何核对本地权限"
seo_title: Codex 安装 Obsidian 官方 Skills：Markdown、Bases、Canvas 与 CLI
description: "区分文件格式技能、桌面 CLI 与 Headless 同步发布权限。"
lede: "Obsidian 的 Connectors 是它维护的第三方插件。先分清目录装法和仓库市场，再把技能说明、本机命令权限、Obsidian 账号授权分开核对。"
url: /guides/codex-obsidian-skills
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [CLI, App]
difficulty: 进阶
order: 26
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-18
date_modified: 2026-12-28
verified_on: 2026-12-28
tested_cli_version: 0.169.1
official_ref: https://github.com/obsidianmd/obsidian-skills
keywords: [Obsidian Connectors, Codex 插件目录, obsidian-skills, Obsidian CLI, Obsidian Headless]
related: [codex-plugin-directory-source-permissions-check, create-codex-skill, mcp-getting-started]
howto: true
faq:
  - q: 这是 OpenAI 的内置插件吗？
    a: "不是。插件、七个技能和仓库 obsidianmd/obsidian-skills 由 Obsidian 维护，许可证是 MIT，作者字段为 Obsidian。README 说它能作为 Obsidian 的官方插件用于 ChatGPT、Codex 等宿主，这不等于 OpenAI 官方开发或背书了这个插件。"
  - q: 从 ChatGPT 插件目录添加，和加 obsidianmd/obsidian-skills 仓库市场是一回事吗？
    a: "不是。目录路线是在宿主的插件目录里找 Obsidian；仓库路线先用 codex plugin marketplace add 登记来源，再从宿主目录安装。两条路线不需要先走另一条，命令本身也只登记市场，不会替你安装插件。"
  - q: 插件清单里的 requires_local_executor 是访问授权吗？
    a: "不是。它说明扩展要求宿主有本地执行能力。能否读文件、跑 obsidian 或 ob、访问哪个库，还要看宿主执行环境、会话范围、本机 CLI、Obsidian 账号和订阅权限。"
  - q: 本文这次安装并改写了笔记库吗？
    a: "没有。2026-12-28 只匿名核对了 Obsidian Connectors 帮助页、仓库 README、插件清单与市场清单 1.2.4；写作环境没有 Obsidian 命令，没有安装当前插件、登录、运行 CLI/Headless 或读写笔记库。文中保留的 0.169.1、1.2.0 安装记录是 2026-11-18 的历史验证。"
---

# Codex 安装 Obsidian 官方插件：从目录添加还是从仓库安装，如何核对本地权限

> 本文在线版：[codexguide.io/guides/codex-obsidian-skills](https://codexguide.io/guides/codex-obsidian-skills)

> 核对依据：2026-12-28 匿名读取了 Obsidian 的 [Connectors 帮助页](https://obsidian.md/help/connectors)、仓库 [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) 提交 `43d0e1faa2c671b07264cfd5e2406d6f5745eba5` 的 [README](https://github.com/obsidianmd/obsidian-skills/blob/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/README.md)、[插件清单 plugin.json](https://github.com/obsidianmd/obsidian-skills/blob/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/plugins/obsidian/plugin.json)、[市场清单 marketplace.json](https://github.com/obsidianmd/obsidian-skills/blob/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/.agents/plugins/marketplace.json) 和 [MIT 许可证](https://github.com/obsidianmd/obsidian-skills/blob/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/LICENSE)。插件清单当前版本是 **1.2.4**，作者为 Obsidian，`extensions.com.openai.requires_local_executor` 为 `true`，目录中有 7 个技能；市场清单的 obsidian 条目另写着 `policy.authentication: ON_INSTALL`，该字段的位置见“Headless 是另一档远程权限”。本次没有安装、登录、调用 Obsidian CLI／Headless 或修改笔记库，也没有新增截图。2026-11-18 在 Linux、Codex CLI **0.169.1**、独立 `CODEX_HOME` 的未登录环境里安装过 **1.2.0** 的记录只作为历史证据保留。

这是 **Obsidian 维护的第三方插件与技能包**，不是 OpenAI 的内置笔记功能。它把 Obsidian 的文件格式说明、桌面 CLI 用法，以及独立的同步／发布工具说明交给 agent。宿主能否真正执行这些步骤，取决于它拿到什么本地工具权限；装上插件不会自动获得笔记、账号或远程发布权限。

**一句话**：想在 Codex 里看到 Obsidian，可以先查宿主插件目录，也可以登记仓库市场；安装之后，先确认作者、版本和本地执行要求，再从一个脱敏副本库、一个明确目录、最小操作开始验收。

## Connectors 与 Skills

Obsidian 把这一组可由 agent 调用的能力叫 **Connectors**。Connectors 帮助页说，可以在 agent 应用的插件市场或插件目录里搜索安装，也可以把页面链接发给 agent；页面列出 Claude、ChatGPT、Antigravity、Cursor、GitHub Copilot、Grok Bot、Hermes、Kiro、Muse、OpenClaw、OpenCode 等多个宿主。这里的“支持 Codex”是 Obsidian 对其插件的适配说明，不是 Codex 主程序自带 Obsidian 连接器。

仓库的 README 和插件清单列出以下 7 个 Skill。本文按用途把它们归成四类：

| 类别 | Skill | 作用与本地边界 |
| --- | --- | --- |
| 文件格式 | `obsidian-markdown`、`obsidian-bases`、`json-canvas` | 教 agent 生成和修改 `.md`、`.base`、`.canvas` 的语法。它们本身不提供文件权限，真正读写仍走宿主已有的文件工具 |
| 桌面控制 | `obsidian-cli` | 通过 `obsidian` 命令控制正在运行的 Obsidian 桌面端，要求桌面应用打开、CLI 已开启，并且 agent 能在本机执行命令 |
| 同步与发布 | `obsidian-headless` | 使用独立的 `ob`／Obsidian Headless 工具处理 Sync 或 Publish，不要求桌面端打开，但会涉及账号、订阅和远程状态 |
| 附加工具 | `defuddle`、`knap` | 分别调用独立的网页转 Markdown 工具和模板渲染工具；工具本身不随技能文件一起打包 |

隐私边界也要单独看。Obsidian 的帮助页写明：Connectors 自己不会发送数据；一旦 agent 读取笔记，这些内容会成为对话的一部分，并由你实际使用的 AI 模型处理。装插件不等于把库公开，但也不等于笔记永远留在本机。不要把含有客户数据、密钥或私人记录的库交给不了解处理边界的账号或宿主。

2026-11-18 的历史测试中，未登录的 Linux Codex CLI 0.169.1 只完成了仓库市场和旧版 1.2.0 的安装，缓存里 7 个 `SKILL.md` 都在；当时没有 Obsidian 桌面端、没有笔记库，也没有运行 `obsidian`、`ob`、`defuddle` 或 `knap`。这条记录不能证明当前 1.2.4 在你的主机上也能安装或执行。

## 目录路线

Obsidian Connectors 帮助页的安装说明是：到 agent 应用的插件市场或插件目录搜索 Obsidian，也可以把帮助页链接发给 agent。它的 ChatGPT 小节指向 ChatGPT plugin directory，并说明该插件适用于 ChatGPT、Codex 和 Dots。

目录路线可以理解成下面几步：

1. 在 Codex 或 ChatGPT 桌面端的插件目录里搜索 **Obsidian**。
2. 打开结果，核对开发者是 **Obsidian**、仓库指向 `obsidianmd/obsidian-skills`，不要只认名字里有 Obsidian 的第三方条目。
3. 查看宿主当时显示的版本、说明和权限提示，再决定是否安装。
4. 安装后查看插件是否启用、本地执行器是否可用；若宿主只把它列成安装候选，或要求额外登录，不要把“列表可见”写成“已经安装并授权”。

目录路线不需要先运行仓库市场命令，也不是仓库路线的前置条件。反过来，`codex plugin marketplace add` 也不能证明 ChatGPT 插件目录在这台机器、这个账号或这个工作区已经展示了 Obsidian。目录可见性和版本同步由宿主决定；本文没有登录桌面端，不能提供你账号中的实际列表、按钮位置或安装成功画面。

目录页里的登录、安装或授权提示只能说明当前宿主在要求什么。最终的读库、跑命令和远程发布权限，仍要在本机执行环境和 Obsidian 一侧核对。

## 仓库替代路线

仓库 README 的 Codex 小节给出一条命令：

```bash
codex plugin marketplace add obsidianmd/obsidian-skills
```

这条命令只把 GitHub 仓库登记为一个**市场来源**。README 随后写的是：在 Codex 或 ChatGPT 桌面应用的插件目录里安装 Obsidian。也就是说，它没有给出一个所有版本通用的 `codex plugin install` 命令，也不能把“市场已添加”当作“技能已安装”。

把来源和安装分开记会更清楚：

```text
登记仓库市场 → 宿主插件目录出现 obsidian@obsidian-skills → 在宿主里选择安装 → 核对版本与本地执行器
```

2026-11-18 的历史环境里，旧版 CLI 0.169.1 在独立 `CODEX_HOME`、未登录状态下执行过 `codex plugin marketplace add obsidianmd/obsidian-skills`，随后用当时提供的 `codex plugin add obsidian@obsidian-skills` 装了 1.2.0；`plugin list` 为 installed、enabled，`config.toml` 中出现来源和启用项。这是当时 CLI 的行为，不是当前 1.2.4 或新版 CLI 的重新实测，也不应替换 README 的宿主目录安装步骤。

对于其它支持 Agent Skills 的 agent，README 另有通用入口：

```bash
npx skills add https://github.com/obsidianmd/obsidian-skills
```

也可以按宿主说明手工复制 `plugins/obsidian/skills/` 下的技能目录。这条路线安装的是 Skill 文件，不等同于安装 Codex 插件，更不会自动装入 `obsidian`、`ob`、Defuddle 或 Knap。没有相应命令时，技能里的写文件流程可能仍可用；需要命令的流程会停下来要求额外环境。

## 桌面 CLI 与 Headless

当前清单把两件事写得很明确：

- **Obsidian CLI**：`obsidian-cli` Skill 需要 Obsidian 桌面应用处于运行状态，并且应用内已经打开 CLI；agent 必须能在你的电脑上执行命令。
- **Obsidian Headless**：`obsidian-headless` Skill 不需要桌面端，用独立工具同步或发布库。Connectors 帮助页写明 Headless、Defuddle、Knap 是未随技能打包的独立工具，缺少时技能会先询问，再考虑从 npm 安装；仓库 README 则只在技能表里把这几个 Skill 分别指向 Defuddle、Knap 和 Obsidian Headless。

两者的权限含义不同。桌面 CLI 操作本机当前打开的库，需要文件系统、应用套接字或命令执行权限；Headless 连接 Obsidian 的 Sync／Publish，既需要本机运行 `ob` 的权限，也需要对应账号与有效订阅。能从插件里看到命令说明，不代表你已经登录、付费或拥有发布权限。

### 先确认桌面 CLI

如果目标是控制已经打开的桌面端，先在同一台机器和同一执行环境中运行：

```text
obsidian help
```

命令不存在时，按 Obsidian 的 [CLI 帮助页](https://help.obsidian.md/cli) 检查安装与启用方式。`obsidian` 随 Obsidian 提供，不要改去安装一个只是同名的无关 npm 包。若宿主在沙箱或远程容器里运行，即使你的电脑有 Obsidian，命令也可能找不到应用；这时要缩小任务或在宿主中显式提供它，不能把“Sandbox can't connect”直接当成 Obsidian 坏了。

开始读库前，先说明任务只针对哪个 vault。多库环境里不带 `vault=` 的默认动作可能落到当前或最近使用的另一本库。`vault=<name>` 或 `vault=<id>` 必须是命令前第一个参数，例如 `obsidian vault=Notes daily`，写在子命令后面不算数（见 [Obsidian CLI 帮助页](https://help.obsidian.md/cli)）。先用只读命令确认目标，再让 agent 写一条笔记，最后在编辑器里打开或看文件 diff；退出码为 0 不能单独证明成功，还要回读输出正文或实际执行结果。不要第一次就批量重命名、移动、删除或运行 `eval` 一类开发命令。

### Headless 是另一档远程权限

Headless 的 `ob` 不发桌面命令。它适合在终端、服务器或 CI 中同步、发布，但也因此能改变远程站点或另一台设备看到的状态。先确认工具和账号，再确认库、目标站点与同步方向；发布前用该版本提供的 `--dry-run` 或状态输出预览范围，不要把包含全库的选项当作第一次试验。

不要在同一台设备上让桌面 Sync 和 Headless Sync 同时管理同一个库，也不要替用户输入密码、令牌或双重验证码。Sync 与 Publish 的订阅、站点和可见性由 Obsidian 管理，Codex 不能凭插件安装状态绕过。

清单里有一处容易看错的地方：`policy.authentication: ON_INSTALL` 写在仓库的 [市场清单 marketplace.json](https://github.com/obsidianmd/obsidian-skills/blob/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/.agents/plugins/marketplace.json) 的 obsidian 条目上，不在 `plugins/obsidian/plugin.json` 里。本次核对的 1.2.4 提交 `43d0e1f`，以及 2026-11-18 记录的 1.2.0 提交 `1c3f6df`，两版的市场清单都有这个字段，两版的 plugin.json 都没有 `policy` 字段。它只是市场清单里的声明，本文没有登录或安装，不能据此推断实际会发生什么登录、授权或确认步骤；无论有没有这个字段，都不能把插件安装当作后台发布授权。

当前清单还写有“将来会加入 MCP”的产品说明，但本次核对时看到的是本地插件、Skills 和成熟度不同的 CLI／Headless 路线，不能把它描述成已经可用的 ChatGPT 手机端远程库连接。

## 最小范围验收

建议用下面的顺序验收，而不是先对真实主力库写入：

1. **核来源**：在宿主插件目录或仓库市场确认作者是 Obsidian、仓库是 `obsidianmd/obsidian-skills`、许可证是 MIT、版本是宿主实际安装的版本，并记录清单里是否要求本地执行器。
2. **核执行环境**：确认 Codex 运行在本机还是远程／沙箱；若任务需要 `obsidian`，在同一环境执行 `obsidian help`，打开桌面端并启用 CLI。只做 Markdown、Bases、Canvas 文件格式修改时，不需要假装已经跑过 CLI。
3. **用脱敏副本**：复制一个最小 vault 当副本，先从副本里移除密钥、令牌、私人记录和客户数据，再把副本的路径交给当前会话；不要直接把主力库或未脱敏的备份路径交出去。提示中写清允许读写的目录、禁止的操作和不许访问的文件；先只读总结，再改一篇可以恢复的笔记。
4. **看差异**：让 agent 报告改动文件，打开实际 `.md`、`.base` 或 `.canvas` 核对语法和渲染；如果是 CLI 或文件写入，保留 diff，不要只说“写好了”。
5. **单独验收远程操作**：Headless 先检查账号与订阅、列出库和站点、确认同步方向；发布先用 dry-run 看将新增或修改的页面。得到明确同意后才执行真正的同步或发布，并检查线上结果。
6. **保留未验证项**：目录是否对当前账号可见、宿主有没有弹出授权、Obsidian 桌面版本、CLI 是否启用、Headless 版本和账号订阅都要分别记录。某一步没测，就写“未测”，不要用安装截图代替。

本次只完成了第 1 步的公开资料核对：README、清单和帮助页与上面一致；没有完成第 2 至 5 步，也没有改动任何图片。旧文的历史安装记录仍保留在“仓库替代路线”中，标注了日期和版本。要判断一个目录条目是否可信，可以继续读 [Codex 插件目录第三方来源与权限核查](./49-Codex插件目录第三方来源权限与安装核查.md)；要理解 Skill 文件本身，见 [从零创建 Codex Skill](../07-Skills实战/04-从零创建Codex-Skill.md)；文本模型之外的工具登记与授权，见 [Codex MCP 入门](./01-Codex-MCP入门-config与mcp-login.md)。

## 参考资料

- [Obsidian Connectors](https://obsidian.md/help/connectors)
- [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills)
- [插件清单 plugin.json（固定提交 43d0e1f）](https://github.com/obsidianmd/obsidian-skills/blob/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/plugins/obsidian/plugin.json)
- [市场清单 marketplace.json（固定提交 43d0e1f）](https://github.com/obsidianmd/obsidian-skills/blob/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/.agents/plugins/marketplace.json)
- [Obsidian CLI](https://help.obsidian.md/cli)
- [Obsidian Headless](https://help.obsidian.md/headless)
- [MIT 许可证](https://github.com/obsidianmd/obsidian-skills/blob/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/LICENSE)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
