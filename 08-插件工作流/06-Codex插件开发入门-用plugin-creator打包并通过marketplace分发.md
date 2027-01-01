---
id: plugin-development-marketplace
title: "Codex 插件怎么提交到公开目录？从 ZIP 自动检查到人工审核，分清改 Skills 和更新远程 MCP 的流程"
seo_title: Codex 插件开发：plugin-creator、plugin.json 与 marketplace 分发
description: 本地 marketplace 用来测试和分发，公开插件目录另有 ZIP 上传、自动检查、人工审核与发布流程。本文说明如何提交，什么改动需要新 ZIP，哪些远程 MCP 工具变化可以扫描更新，以及含 lifecycle hooks 的包为什么不能提交。
lede: 先分清是在自己的客户端安装测试，还是要让陌生用户能在公开目录发现它。前者用 marketplace，后者必须走提交、审核和发布。
url: /guides/codex-plugin-development-marketplace
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 5
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2027-01-01
verified_on: 2027-01-01
tested_cli_version: 0.179.0
models: [gpt-6.1-sol, gpt-6-luna, gpt-6-astra]
official_ref: https://developers.openai.com/plugins/deploy/submission
keywords: [Codex 插件开发, plugin-creator, plugin.json, mcp.json, marketplace.json, codex plugin marketplace]
related: [create-codex-skill, hooks-guide, codex-cli-0-175-exec-cloud-json-plugin-hooks]
faq:
  - q: $plugin-creator 和手写 plugin.json 哪个更好？
    a: "@plugin-creator／$plugin-creator 最快，默认出兼容布局并可写本地 marketplace；清楚字段时可手写根目录可移植 plugin.json 与 mcp.json。两者可并存。"
  - q: 带 Hooks 的插件能上公开插件目录吗？
    a: "2027-01-01 打开的 Package your plugin 与 Upload and submit your plugin 都写明：lifecycle hooks 支持手动安装的 Codex desktop 插件，但含 lifecycle hooks 的包目前没有公开目录提交资格。依赖 hooks 的插件应另行手动分发；提交前移除 hooks。"
  - q: 个人 marketplace、仓库 marketplace 和公开目录有什么区别？
    a: 公开目录经提交流程上架。仓库级与个人级 marketplace 用于测试／团队分发。CLI 的 marketplace 命令跟踪源；安装本地插件以桌面端为主。
---

# Codex 插件怎么提交到公开目录？从 ZIP 自动检查到人工审核，分清改 Skills 和更新远程 MCP 的流程

> 本文在线版：[codexguide.io/guides/codex-plugin-development-marketplace](https://codexguide.io/guides/codex-plugin-development-marketplace)

> 核对依据：2027-01-01 的 [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission)、[Package your plugin](https://developers.openai.com/plugins/build/plugins)，以及前次保留的 [Hooks](https://learn.chatgpt.com/docs/hooks) 与 [Plugins](https://learn.chatgpt.com/docs/plugins) 资料。隔离环境用 `codex-cli 0.179.0` 验证了一份只有 Skills 的无网络最小包：JSON 可解析，本地 marketplace 添加成功，`codex plugin add` 安装为本地版本。没有运行 `$plugin-creator`、桌面端或公开上传，也没有提交审核。

Skill 适合本机或仓库里把流程写清楚；要给别人一键安装，或把 **Skills + MCP +（可选）Hooks** 捆在一起带走，官方路径是 **插件（plugin）**，再用 **marketplace** 分发。

这篇按一条主线走完：

1. 弄清插件里装什么
2. 用 `$plugin-creator`／`@plugin-creator` 生成脚手架（或手写可移植清单）
3. 写清 `plugin.json`／`mcp.json`，以及和旧版 `.codex-plugin/` 的关系
4. 加 Hooks 前先看限制
5. 用本地 marketplace 验证，再区分团队分发与公开提交
6. 提交 ZIP、处理自动检查与人工审核，并在发布后选对更新路径

Skill 怎么写、怎么测触发，见姊妹篇《从零创建 Codex Skill》。Hooks 事件与信任审查见 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)。本文只写插件里怎么声明 hooks，以及公开目录那句资格限制现在还在不在。

## 1. 插件里装的是什么

按官方 Plugins／Package your plugin，一个插件可以把若干能力捆成可安装包：

| 组成部分 | 作用 | 常见落点 |
| --- | --- | --- |
| **Skills** | 可复用工作流说明（及可选脚本／参考资料） | 根目录 `skills/<name>/SKILL.md` |
| **MCP 服务器** | 连外部系统的工具与数据 | 可移植包用根目录 `mcp.json`；兼容脚手架可能生成 `.mcp.json` |
| **资源** | 图标、截图、模板等 | 建议 `./assets/` |
| **Hooks** | 在 Codex 运行时生命周期点执行命令 | `hooks/hooks.json` 与脚本；见下文限制 |
| **展示与注册映射** | 显示名、能力说明、已注册 MCP 映射等 | 写在根 `plugin.json` 的 `extensions.com.openai`，或兼容文件 `.codex-plugin/plugin.json` |

还可能出现 **onboarding skill**（`extensions.com.openai.onboardingSkill` 指向包内某份 `SKILL.md`），以及产品侧的浏览器扩展能力——打包细节以提交文档为准。

**公开插件**进入 ChatGPT／Codex **共用通用目录**；**本地／仓库 marketplace** 是测试与团队分发源，和公开目录分开。**IDE 扩展不支持插件**——浏览与安装用桌面端或 CLI 的 `/plugins`。标成 Desktop only 的插件须在桌面端安装。

**我的用法：** 先有至少一个测稳的 Skill（或一个已能连上的 MCP），再打包。空插件只有清单没有内容，安装后也验不出行为。

## 2. 最快路径：`$plugin-creator`／`@plugin-creator`

官方推荐的最快 OpenAI 专用路径是内置 **plugin-creator** skill：

- Codex CLI／桌面 Codex：`$plugin-creator`
- ChatGPT Work：`@plugin-creator`

它会脚手架出一份 **受支持的兼容清单**（`.codex-plugin/plugin.json`），并可生成 **本地 marketplace 条目** 方便测试。已有插件文件夹时，也可以只用它把文件夹挂进本地 marketplace。

### 2.1 脚手架会生成什么

当前 scaffold 用的是 **Codex 兼容布局**，不是可移植 Agent Plugins 布局。若你请求全部可选组件，大致是：

```text
my-plugin/
├── .codex-plugin/
│   └── plugin.json      # 总会生成
├── .mcp.json            # 可选；初始为空的 mcpServers
├── .app.json            # 可选；初始为空的 apps
├── skills/
├── hooks/               # 可选；只建空目录，不含配置与脚本
├── scripts/
└── assets/
```

要点（对照官方 Plugin creator output）：

1. **只有** `.codex-plugin/plugin.json` 是必生成的。
2. 清单里会声明 `skills: "./skills/"`；测技能型插件前，先把技能文件夹放进 `skills/`。
3. 请求 hooks 时 **只创建空的 `hooks/`**，不会自动写出 `hooks.json` 或可执行脚本——要按 Hooks 文档自己补。
4. **不要**把兼容脚手架的 `.mcp.json` 简单改名为 `mcp.json` 就当可移植包：可移植 MCP 格式还要求为每个服务器声明传输 **`type`**。

### 2.2 示例提示词

在 Work 里可以这样说（把 ID／名称换成你的）：

```text
@plugin-creator 用我的 MCP 服务器为 ChatGPT 和 Codex 创建一个插件。
使用 plugin_asdk_app_……，命名为 Acme Support。
请一并创建个人 marketplace 条目，方便我本地测试。
```

若要带已注册 MCP：先在 ChatGPT Plugins 用「Add custom MCP server」建连接，从 URL 复制 `plugin_asdk_app…` ID 交给 creator。生成后核对 `.app.json` 映射、清单里 `apps → ./.app.json`、`skills/` 内容；有个人 marketplace 则刷新后从本地源安装，**新开对话**再测。本预览环境未实跑 creator。

## 3. 手写可移植包：`plugin.json` 与 `mcp.json`

新包建议用 **根目录可移植清单**。官方「先打一个只含 Skill 的最小包」：

```bash
mkdir -p my-first-plugin/skills/hello
```

`my-first-plugin/plugin.json`：

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "my-first-plugin",
  "version": "1.0.0",
  "description": "Reusable greeting workflow"
}
```

`name` 用稳定的 **kebab-case**；宿主用它做插件标识与组件命名空间。可移植包从根目录 `skills/` **自动发现**技能，清单里 **不必**再写 `skills` 字段。

`skills/hello/SKILL.md`：

```md
---
name: hello
description: Greet the user with a friendly message.
---

Greet the user warmly and ask how you can help.
```

完整可移植清单还可含 `author`、`homepage`、`repository`、`license`、`keywords` 等——字段以 Agent Plugins schema 与提交说明为准，**不要自造键名**。

### 3.1 OpenAI 专用扩展：`extensions.com.openai`

展示文案、已注册 MCP 映射、hooks、onboarding 等放在根清单的 `extensions.com.openai`。身份字段（`name`／`version`／`description`）留在根上。示意（字段均来自官方示例）：

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "my-plugin",
  "version": "0.1.0",
  "description": "Reusable skills and MCP servers",
  "extensions": {
    "com.openai": {
      "apps": "./.app.json",
      "hooks": "./hooks/hooks.json",
      "onboardingSkill": "./skills/setup/SKILL.md",
      "interface": {
        "displayName": "My Plugin",
        "shortDescription": "Reusable skills and MCP servers",
        "developerName": "Your team",
        "category": "Productivity",
        "capabilities": ["Read", "Write"],
        "logo": "./assets/logo.png"
      }
    }
  }
}
```

完整 `interface` 还可含 `longDescription`、隐私／条款 URL、`defaultPrompt`、品牌色与截图等——以官方示例为准，不要自造键名。

路径规则：相对插件根，且以 `./` 开头；视觉资源尽量放在 `./assets/`。`apps` 只用于指向 `.app.json` 里的已注册 MCP 映射。

**与 `.codex-plugin/plugin.json` 的关系（官方明确）：**

- 根目录 `plugin.json` 是可移植入口；OpenAI 也接受遗留／Claude 兼容清单，但新包应优先可移植格式。
- 当 `extensions.com.openai` **作为对象存在**时，它 **整体替换** `.codex-plugin/plugin.json` 作为 OpenAI 专用设置来源，**两者不会合并**。
- 若根清单里没有该内联对象，才由兼容 overlay 提供那些设置。根上的身份与可移植组件始终以根清单／固定路径为准。
- 加 Codex overlay 时：**只有**其 `plugin.json` 放在 `.codex-plugin/` 内；hooks 脚本和 `.app.json` 等仍放在插件根。`hooks` 字段本身写在哪，见下一节，两页官方文档没有写成同一个位置。

### 3.2 捆绑 MCP：`mcp.json`

可移植 MCP 写在根目录 `mcp.json`，带 Agent Plugins MCP schema，并在 `mcpServers` 下命名：

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  "mcpServers": {
    "docs": {
      "type": "streamable-http",
      "url": "https://example.com/mcp"
    }
  }
}
```

认证写在各服务器 `extensions["com.openai"].auth`（`none`／`oauth`／`mixed`／`api_key` 等）。清单 **不写密钥**；`clientSecret` 不进包。公开远程端点须 HTTPS。安装后可用 `plugins."<plugin>".mcp_servers.<name>` 调 `enabled`、白名单与审批，不必改插件文件。

## 4. 插件里的 hooks：声明位置、环境和重新审查

2026-12-10 同时打开的两页，对「写在哪个清单里」和「能不能进公开目录」没有合成同一句。下面按页分开记。

### 4.1 Package your plugin 仍写的资格

[Package your plugin](https://developers.openai.com/codex/plugins/build) 在组件列表和 Bundled MCP servers and lifecycle hooks 里仍写：

- Lifecycle hooks are supported for plugins installed manually in Codex desktop.
- Plugins containing lifecycle hooks aren't eligible for the public plugin directory.

同一页后文还写：插件启用后，Codex 运行时可以和用户、项目、托管 hooks 一起加载插件自带的 lifecycle hooks，范围写的是包括 ChatGPT Work 和 Codex。脚本必须已经在执行环境里。在网页上安装插件不会部署这些脚本。企业管理员可以通过 MDM 下发所需脚本。安装或启用不会自动信任 hooks。插件自带的 hooks 是非托管 hooks，在用户审查并信任当前 hook 定义之前，Codex 会跳过它们。

覆盖默认文件时，这一页要你把 `hooks` 放在根目录 `plugin.json` 的 `extensions.com.openai` 里。取值可以是单个路径、路径数组、一份内联 hooks 对象，或内联对象的数组。显式值替换默认发现，不会追加到 `hooks/hooks.json`。遗留包可以直接在 `.codex-plugin/plugin.json` 里声明 `hooks`。路径以 `./` 开头，相对插件根，并且留在根内。

上文 3.1 的示例 `"hooks": "./hooks/hooks.json"` 来自这一页的根清单写法。

### 4.2 Hooks 页的 Plugin-bundled hooks

[Hooks](https://learn.chatgpt.com/docs/hooks) 的 Plugin-bundled hooks 没有再写「不能进公开目录」或「仅桌面端手动安装」。它写的是：

- 默认在插件根目录找 `hooks/hooks.json`。
- 清单可以在 `.codex-plugin/plugin.json` 里用 `hooks` 覆盖这个默认。取值可以是以 `./` 开头的路径、这种路径组成的数组、一份内联 hooks 对象，或内联对象组成的数组。
- 路径相对插件根解析，并且必须留在根目录里面。清单定义了 `hooks` 之后，Codex 使用这些条目，不再使用默认的 `hooks/hooks.json`。
- `PLUGIN_ROOT` 指向已安装插件的根，`PLUGIN_DATA` 指向该插件可写的数据目录。二者是 Codex 自己的环境变量。Codex 同时设置 `CLAUDE_PLUGIN_ROOT` 和 `CLAUDE_PLUGIN_DATA`，用来兼容已有的插件 hooks。
- 审查入口：CLI 里打开 `/hooks`。桌面端在 composer 里选择 Review hooks，或打开 Settings > Hooks。
- 插件更新如果改了打包进去的脚本，即使 hook 定义本身没变，Codex 也要求重新审查。

0.175.0 的发布说明只写了一句：Agent Plugins can now declare hooks in `plugin.json` using the existing hook approval flow。它没有写公开目录资格变了，也没有写这个 `plugin.json` 是根目录那份，还是 `.codex-plugin/plugin.json`。字段位置以你正在照着做的那一页为准，不要把两页合并成一个字段。

[Plugins](https://learn.chatgpt.com/docs/plugins) 把 Hooks 列为插件可以包含的部分，并写：云端编排的 ChatGPT Work 不支持插件 hooks。Synced Work 只支持在 Agent Security 里配置的、由管理员定义的 MCP hooks。网页安装不会部署脚本。这句和 Package your plugin 里「包括 ChatGPT Work 和 Codex」并排保留。本文不删其中一句。

事件、输入和信任记录见 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)。0.175.0 的发布说明见 [Codex CLI 0.175.0](../12-官方工具与集成/44-Codex-CLI-0.175-exec-cloud跑Cloud任务输出JSON与plugin-json声明hooks.md)。本文没有安装带 hooks 的插件，没有在 `/hooks` 里做信任，也没有改一份已信任的脚本再看它会不会重新要求审查。

**我的用法：** 团队内部要在运行时拦住或记录工具调用时，可以按上面的默认路径或清单字段带上 hooks，装好后走审查入口。要提交公开目录时，Package your plugin 仍写含 lifecycle hooks 的插件没有资格，公开包先不要放 hooks。

## 5. 本地测试：个人 marketplace → 安装 → 新对话

marketplace 是一份 **插件目录 JSON**。可以只挂一个插件做测试，再往同一份目录里继续加条目，变成个人或团队精选列表。

### 5.1 个人 marketplace

常见做法：

1. 把插件文件夹放到例如 `~/.codex/plugins/my-plugin`（路径只是示例，以 marketplace 条目为准）。
2. 编辑 `~/.agents/plugins/marketplace.json`：

```json
{
  "name": "local-example-plugins",
  "interface": {
    "displayName": "Local Example Plugins"
  },
  "plugins": [
    {
      "name": "my-plugin",
      "source": {
        "source": "local",
        "path": "./plugins/my-plugin"
      },
      "policy": {
        "installation": "AVAILABLE",
        "authentication": "ON_INSTALL"
      },
      "category": "Productivity"
    }
  ]
}
```

注意：顶层 `name` 标识 marketplace，`interface.displayName` 是桌面显示名；每条插件都要有 `policy.installation`、`policy.authentication`、`category`。`source.path` **相对 marketplace 根**（不是相对 `.agents/plugins/`），以 `./` 开头且不出该根；本地 `source` 也可写成字符串 `"./plugins/my-plugin"`。`policy.installation` 如 `AVAILABLE`、`INSTALLED_BY_DEFAULT`、`NOT_AVAILABLE`。

3. **重启 ChatGPT 桌面端** → Plugins Directory → 选你的 marketplace → 安装。
4. **新开对话**（或 CLI 新会话）再测。改完插件文件后更新指向目录并重启桌面端。

桌面端也会读 `$REPO_ROOT/.agents/plugins/marketplace.json`（及遗留 `.claude-plugin/marketplace.json`）。安装缓存约在 `~/.codex/plugins/cache/$MARKETPLACE_NAME/$PLUGIN_NAME/$VERSION/`；本地版 `$VERSION` 为 `local`。也可用 plugin-creator 直接生成个人 marketplace 条目。

### 5.2 仓库内启用／禁用

发现靠 marketplace；是否对本仓库启用，用项目 `.codex/config.toml`（仅 **信任项目** 会加载）：

```toml
[plugins."my-plugin@local-repo"]
enabled = true
```

键名格式是 `插件名@marketplace顶层name`。`enabled = false` 可先关掉而不卸载；刷新 marketplace 时仍可能安装／刷新文件。这与工作区 Admin 导入的插件策略无关。

本次用临时 `HOME`、`CODEX_HOME` 和本地目录做了一个无网络最小样例：根 `plugin.json` 只声明插件身份，`skills/summarize-notes/SKILL.md` 不含脚本、密钥或外部请求。`codex plugin marketplace add <本地仓库> --json` 识别了仓库内 `.agents/plugins/marketplace.json`，`codex plugin add minimal-notes@local-validation --json` 把插件安装到临时缓存，版本显示为 `local`。这证明该 CLI 能发现和安装这份本地样例，不证明桌面端显示、Skill 执行或公开目录审核通过。

## 6. 分发给团队：仓库 marketplace 与 CLI

### 6.1 仓库级 marketplace

适合跟仓库一起走的团队精选：

1. 插件放在例如 `$REPO_ROOT/plugins/my-plugin`
2. `$REPO_ROOT/.agents/plugins/marketplace.json` 里为每个插件加一条 `source.path`
3. 同事拉取仓库后，重启桌面端，从该 repo marketplace 安装

同一份 marketplace 可挂多个本地插件，或用 Git：`"source": "url"`（仓库根）／`"git-subdir"`（子目录 + `url`／`path`／`ref` 或 `sha`）。解析失败则 **跳过该条目**。也支持 `"source": "npm"`（需本机 npm；不跑 lifecycle scripts；`registry` 为无凭据 HTTPS）。

### 6.2 CLI：`codex plugin marketplace`

用 CLI **添加并跟踪** marketplace 源，而不手改 `config.toml`。官方示例：

```bash
codex plugin marketplace add owner/repo
codex plugin marketplace add owner/repo --ref main
codex plugin marketplace add https://github.com/example/plugins.git --sparse .agents/plugins
codex plugin marketplace add ./local-marketplace-root

codex plugin marketplace list
codex plugin marketplace upgrade
codex plugin marketplace upgrade marketplace-name
codex plugin marketplace remove marketplace-name
```

来源可以是 GitHub 简写（`owner/repo` 或 `owner/repo@ref`）、HTTP(S)／SSH Git URL，或本地 marketplace 根目录。`--ref` 钉住 Git ref；`--sparse PATH` 仅对 Git 源有效，可重复。`list` 会打印 Codex 正在考虑的各 marketplace 及其解析根（含本地默认与已配置快照）。

**官方分工：** CLI 命令服务作者／目录搭建；**安装测本地插件用 ChatGPT 桌面端**。CLI `/plugins` 可按 marketplace 浏览、安装／卸载，Space 开关已装插件。管理员也可在系统或云管 `config.toml` 定义同格式 marketplace。

### 6.3 工作区发布 ≠ 公开目录

工作区管理员可把个人插件 Publish 到本工作区（选角色可见）；这 **不会** 进入公开目录。公开上架走提交门户。可用 `features.plugin_sharing = false` 关掉工作区分享。对话式创建见 [Build plugins](https://learn.chatgpt.com/docs/build-plugins)，与本篇文件级打包互补。

## 7. 提交公开目录：ZIP 只是开始

公开目录面向 ChatGPT 与 Codex 使用者。个人或仓库 marketplace 能把插件装进自己的客户端，工作区发布也只让本工作区成员看见；它们都不等于提交到公开目录。公开流程以 [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission) 为准：

1. **准备完整 ZIP 并选择发布身份。** 打包已经能测试的插件，带齐要保留的组件。用个人或公司身份发布时，需要先完成相应的身份验证。若包声明远程 MCP，初始 ZIP 里要有稳定、公开的 HTTPS 地址与认证配置；不要把客户端密钥、私有密钥或令牌放进去。只含 Skills 的包不需要 MCP 配置。当前文档还写明，不能给已有的 Skills-only 插件直接加 MCP，首次包就要规划好。
2. **上传后先看自动检查。** 元数据、Skills 与远程 MCP 是分开的区域：包里的 Skills 改动要上传新 ZIP，托管服务器上的工具变化可以直接扫描。修正包内问题也通常需要重新上传 ZIP。上传成功只代表草稿收到了文件，不代表已通过审核或已经发布。
3. **连接受信任的测试材料。** 有 MCP 时，连接服务器、完成域名或身份验证并检查工具扫描结果。需要登录测试的凭据放在审核信息区，不写进 ZIP。成功上传检查项，不等于清单所有编辑性说明都已满足。
4. **提交人工审核。** 补全评审能测试的正反例、登录或安装步骤与必要的材料，再选择提交。自动检查有发现并不总是阻止提交；文档要求修复阻塞项，其余发现可交给评审判断。提交后跟踪状态，不重复创建另一个同名插件绕开审核。
5. **批准后自行发布。** 审核通过后仍由作者选择何时发布。发布新版本会替换上一份包版本。公开页出现、账号可安装与特定地区可用也都是不同状态。

官方文档给过一个很重要的边界：包里有 lifecycle hooks 时，目前不能提交公开目录。只有 Skills 的包不要为了“通用”而塞入 hooks；依赖 hooks 的本地工作流另走手动分发。提交前应删掉 hooks，而不是只靠审核说明它有用。

## 8. 发布之后：Skills 改包，MCP 工具改服务器

先看改动到底落在哪里：

| 改动 | 官方流程 | 容易混淆之处 |
| --- | --- | --- |
| 说明文字、图标、Skills 或包内脚本 | 上传新的完整 ZIP，生成新包版本，再走适用的自动检查与审核，批准后发布 | 只改本地插件目录或团队 marketplace，不会更新公开目录 |
| 把现有 Skills-only 插件加成一个带 MCP 的插件 | 当前不支持在原列表项上直接补 MCP | 不能把它当作普通工具扫描，应回到提交文档确认可行的新包路径 |
| 已发布远程 MCP 的同 URL、同认证工具定义变化 | 部署服务器后，让 OpenAI 扫描，或等待每日扫描；符合条件的更新通过检查后可上线 | 不是每次都用新 ZIP 重发 Skills，也不保证所有工具一起切换 |
| 远程 MCP 的 URL、认证、OAuth scope 等连接配置变化 | 上传带新配置的新 ZIP，在门户暂存配置、连接并扫描，确认后发布 MCP 更新 | 发布包本身不会自动切换线上连接；OAuth 用户可能需要重连 |
| 工具更新被自动检查扣住 | 查看 live 与 held 的差异，修正后重扫，或对扣住的变更请求人工复审 | 申诉不覆盖包、认证或共享服务器说明；现有已批准工具可能暂时保留旧定义 |

同 URL、同认证下的普通工具更新会按工具分别处理：新工具在通过前不可用，被扣住的工具可继续用先前批准的定义，删除会在扫描后生效。URL 或认证变化则要经过暂存与发布，现有 OAuth 连接可能需要用户重新授权。因此不要把“服务器已经部署”写成“公开目录用户已经可用”，也不要把“Skills 已审核”写成“MCP 连接配置已更新”。

本章是官方流程整理。本文没有 ZIP 上传、发布身份验证、审核账号或真实远程 MCP，未验证端口中的按钮状态和审核耗时。

## 9. 对照官方示例时看什么


公开示例可看官方点名的 Figma、Notion、Build web apps 等包。对照时看：根上是可移植 `plugin.json` 还是 `.codex-plugin/`；`skills/` 与 `mcp.json`（或 `.mcp.json`）如何并列；有无 hooks。有 hooks 时，公开目录资格仍以 Package your plugin 那句 aren't eligible 为准。社区多宿主目录并存的仓库可作参考，但字段与命令仍以 OpenAI 文档为准。

## 10. 发布前检查清单

- [ ] kebab-case `name`、版本与描述就绪；Skill 在 `skills/<name>/SKILL.md` 且测过触发
- [ ] 可移植：`plugin.json` + 需要时的 `mcp.json`（含 `type`）；或明确使用兼容布局
- [ ] 勿指望 `extensions.com.openai` 与 `.codex-plugin/plugin.json` 合并；路径一律 `./` 且在根内；密钥不进仓
- [ ] 含 hooks：默认是插件根目录的 `hooks/hooks.json`。覆盖时，Package your plugin 写在根清单的 `extensions.com.openai.hooks`，Hooks 页写在 `.codex-plugin/plugin.json` 的 `hooks`。公开目录仍按 Package your plugin：含 lifecycle hooks 没有资格。改了打包脚本后要重新审查
- [ ] marketplace 含 `policy`／`category`；`source.path` 相对 marketplace 根；安装后新会话验证
- [ ] 项目开关用 `plugins."name@marketplace"`（信任项目）；团队 marketplace 或工作区发布都不等于公开上架
- [ ] 公开 ZIP 已移除 lifecycle hooks；包内没有密钥；元数据、Skills、MCP 连接和审核材料分别核对；自动检查通过不等于人工审核或已发布
- [ ] 发布后改了 Skills／元数据就上传新 ZIP；只改同 URL、同认证的远程工具才走扫描；改 URL／认证先暂存 MCP 更新

## 参考资料

- [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission)
- [Package your plugin](https://developers.openai.com/plugins/build/plugins)
- [Hooks：Plugin-bundled hooks](https://learn.chatgpt.com/docs/hooks)
- [Plugins](https://learn.chatgpt.com/docs/plugins)
- [Build plugins](https://learn.chatgpt.com/docs/build-plugins)（对话创建／编辑）
- [Codex CLI 0.175.0](../12-官方工具与集成/44-Codex-CLI-0.175-exec-cloud跑Cloud任务输出JSON与plugin-json声明hooks.md)
- [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)
- 姊妹篇：[从零创建 Codex Skill](https://codexguide.io/guides/create-codex-skill)（`create-codex-skill`）

公开提交和发布后更新按 2027-01-01 的官方页面改写。此前关于 Hooks 的声明与审查保留作背景资料；本次只做了隔离的 CLI 本地安装验证，没有上传 ZIP、访问审核门户或运行远程 MCP。
