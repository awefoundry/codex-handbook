---
id: plugin-development-marketplace
title: "Codex 插件怎么提交到公开目录？从 ZIP 自动检查到人工审核，分清改 Skills 和更新远程 MCP 的流程"
seo_title: Codex 插件开发：plugin-creator、plugin.json 与 marketplace 分发
description: 本地 marketplace 用来测试和分发，公开插件目录另有 ZIP 上传、自动检查、人工审核与发布流程。本文说明如何提交，什么改动需要新 ZIP，哪些远程 MCP 工具变化可以扫描更新，以及当前含 lifecycle hooks 或 apps 引用的包为什么不能提交。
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
    a: "不能按 2027-01-01 的公开提交文档送审。lifecycle hooks 支持手动安装的 Codex 桌面插件；公开 ZIP 当前不接受 lifecycle hooks，也不接受 apps／.app.json 引用。依赖这些能力的插件应另行分发，公开包按清单删除并验证。"
  - q: 个人 marketplace、仓库 marketplace 和公开目录有什么区别？
    a: 公开目录经提交流程上架。仓库级与个人级 marketplace 用于测试／团队分发。官方打包页用桌面端演示本地安装，CLI 也有 marketplace、add 和 /plugins 入口；本文在 CLI 0.179.0 的临时环境核对了一个最小本地包。
---

# Codex 插件怎么提交到公开目录？从 ZIP 自动检查到人工审核，分清改 Skills 和更新远程 MCP 的流程

> 本文在线版：[codexguide.io/guides/codex-plugin-development-marketplace](https://codexguide.io/guides/codex-plugin-development-marketplace)

> 核对依据：2027-01-01 的 [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission)、[Package your plugin](https://developers.openai.com/plugins/build/plugins)，以及前次保留的 [Hooks](https://learn.chatgpt.com/docs/hooks) 与 [Plugins](https://learn.chatgpt.com/docs/plugins) 资料。隔离环境用 `codex-cli 0.179.0` 验证了一份只有 Skills 的无网络最小包：根清单只有 `name` 和 `description`，没有版本；从仓库根的 `.agents/plugins/marketplace.json` 添加 `local-validation` 后，`codex plugin add minimal-notes@local-validation --json` 返回版本 `local`。它只证明本地发现和安装，不是公开可提交包；没有运行 `$plugin-creator`、桌面端、模型或 Skill 执行，也没有公开上传或提交审核。

Skill 适合本机或仓库里把流程写清楚；要给别人一键安装，或把 **Skills + MCP +（可选）Hooks** 捆在一起带走，官方路径是 **插件（plugin）**，再用 **marketplace** 分发。

这篇按一条主线走完：

1. 弄清插件里装什么
2. 用 `$plugin-creator`／`@plugin-creator` 生成脚手架（或手写可移植清单）
3. 写清 `plugin.json`／`mcp.json`，以及和旧版 `.codex-plugin/` 的关系
4. 分清本地扩展、Hooks 与公开 ZIP 的限制
5. 用本地 marketplace 验证，再区分团队分发与公开提交
6. 提交 ZIP、处理自动检查与人工审核，并在发布后选对更新路径

Skill 怎么写、怎么测触发，见姊妹篇《从零创建 Codex Skill》。Hooks 事件与信任审查见 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)。本文写整条本地打包、安装、公开提交与更新流程，其中单列 hooks 的声明位置、信任审查和目前不具备公开提交资格。

## 1. 插件里装的是什么

按官方 Plugins／Package your plugin，一个插件可以把若干能力捆成可安装包：

| 组成部分 | 作用 | 常见落点 |
| --- | --- | --- |
| **Skills** | 可复用工作流说明（及可选脚本／参考资料） | 根目录 `skills/<name>/SKILL.md` |
| **MCP 服务器** | 连外部系统的工具与数据 | 可移植包用根目录 `mcp.json`；兼容脚手架可能生成 `.mcp.json` |
| **资源** | 图标、截图、模板等 | 建议 `./assets/` |
| **Hooks** | 在 Codex 运行时生命周期点执行命令；当前仅适合手动安装 | `hooks/hooks.json` 与脚本；公开 ZIP 不接受，见下文限制 |
| **展示与注册映射** | 显示名、能力说明、已注册 MCP 映射等 | 写在根 `plugin.json` 的 `extensions.com.openai`，或兼容文件 `.codex-plugin/plugin.json` |

还可能出现 **onboarding skill**（`extensions.com.openai.onboardingSkill` 指向包内某份 `SKILL.md`），以及产品侧的浏览器扩展能力——打包细节以提交文档为准。

**公开插件**进入 ChatGPT／Codex **共用通用目录**；**本地／仓库 marketplace** 是测试与团队分发源，和公开目录分开。**IDE 扩展不支持插件**——浏览与安装用桌面端或 CLI 的 `/plugins`。标成 Desktop only 的插件须在桌面端安装。公开提交当前不接受 lifecycle hooks 或 `apps`／`.app.json` 引用，因此插件脚手架能生成本地组件，不等于该目录能原样压缩送审。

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

展示文案、onboarding 等放在根清单的 `extensions.com.openai`，身份字段（`name`／`version`／`description`）留在根上。下面只是**本地结构示意**，用来认字段和层级，不能原样当公开提交包：数值、长度、图标和适用审核材料都按下一段和提交页另补。

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "my-plugin",
  "version": "0.1.0",
  "description": "Reusable skills and MCP servers",
  "extensions": {
    "com.openai": {
      "onboardingSkill": "./skills/setup/SKILL.md",
      "interface": {
        "displayName": "My Plugin",
        "shortDescription": "Reusable skills and MCP tools",
        "developerName": "Your team",
        "category": "Productivity",
        "capabilities": ["Read", "Write"],
        "logo": "./assets/logo.png"
      }
    }
  }
}
```

**两套清单的校验要求不同，别拿上面这段示意直接送审。** 按提交页的 Manifest fields、Listing metadata 与 Icons：

- **Portable（Agent Plugins，根 `plugin.json`）**：`$schema` 必填；`interface` 可省略，基础文案可从根元数据推导；`author` 可省；`capabilities` 可省。`composerIcon`／`logo` 不是上传时的硬条件，可以不带图标上传，但**提交前面板要求一个主应用图标**，把 `logo` 及其图片文件补进包，或在面板里提供图标。
- **Codex 兼容格式（`.codex-plugin/plugin.json`）**：`name`、`version`、`description`、`author.name`、`interface` 必填；`interface` 下的 `displayName`、`shortDescription`、`longDescription`、`developerName`、`category` 都有要求，`capabilities` 也必填（没有就写 `[]`）；`composerIcon` 和 `logo` 指向的实际图片文件都必填。示例里为了短省略了 `longDescription`、`composerIcon` 等，按 Codex 格式校验不能省。
- **公开提交的 listing 上限**：`displayName`、`shortDescription` 各最多 30 字符，`longDescription` 最多 4000 字符，`developerName` 最多 80 字符；`category` 要用面板里的类别标题。上传能通过不等于 listing 达到提交条件，草稿可以接受更长的文字。
- **图标**：PNG、JPEG、WebP 或 SVG，单个不超过 5 MiB；正方形且至少 48×48，位图任一边不超过 4096 像素；路径以 `./` 开头、相对插件根，引用的文件都要在包内。`websiteURL`、`supportURL`、`privacyPolicyURL`、`termsOfServiceURL` 四项只在需要 MCP 公开审核时必填；`defaultPrompt`、品牌色、暗色图标等为可选。

其余字段（`homepage`、`repository`、`license`、`keywords`、`defaultPrompt`、品牌色等）以官方示例为准，不要自造键名。

路径规则：相对插件根，且以 `./` 开头；视觉资源尽量放在 `./assets/`。本地注册式连接可由 `extensions.com.openai.apps` 只指向 `.app.json`；**当前公开提交包不能含 `apps`／`.app.json` 引用**，也不要从公开候选里保留空的 `.app.json` 再指望审核忽略。公开远程 MCP 改在 MCP 配置里声明 URL 与认证。

**与 `.codex-plugin/plugin.json` 的关系（官方明确）：**

- 根目录 `plugin.json` 是可移植入口；OpenAI 也接受遗留／Claude 兼容清单，但新包应优先可移植格式。
- 当 `extensions.com.openai` **作为对象存在**时，它 **整体替换** `.codex-plugin/plugin.json` 作为 OpenAI 专用设置来源，**两者不会合并**。
- 若根清单里没有该内联对象，才由兼容 overlay 提供那些设置。根上的身份与可移植组件始终以根清单／固定路径为准。
- 加 Codex overlay 时：**只有**其 `plugin.json` 放在 `.codex-plugin/` 内；hooks 脚本和 `.app.json` 等仍放在插件根。`hooks` 字段本身写在哪，见下一节，两页官方文档没有写成同一个位置。

### 3.2 捆绑 MCP：`mcp.json`

可移植 MCP 写在根目录 `mcp.json`，带 Agent Plugins MCP schema，并在 `mcpServers` 下命名。公开提交的每个固定 URL 远程服务器都要有公开 HTTPS `url` 和 `extensions["com.openai"].auth.type`；匿名公开工具用 `none`：

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  "mcpServers": {
    "docs": {
      "type": "streamable-http",
      "url": "https://mcp.example.com/mcp",
      "extensions": {
        "com.openai": {
          "auth": { "type": "none" }
        }
      }
    }
  }
}
```

公开提交的 `auth.type` 只接受 `none`、`oauth`、`mixed`：`none` 全公开，`mixed` 的公开工具匿名可用、受保护工具要 OAuth，`oauth` 的每个工具都要登录。需要 OAuth 时还要写 HTTPS `authorizationUrl`、`tokenUrl` 和 `client.mode`：`provided` 另写 `client.clientId`，`dcr` 另写 `registrationUrl`，`cimd` 在 `client` 里写 `mode`。不要把公开 MCP 示例改成 `api_key`；公开远程提交不支持 API Key、固定 bearer token 或非空服务器 `headers`。客户端密钥、私钥、令牌和审核专用登录凭据都只进安全的门户表单，不进 ZIP。一个包可声明多个 MCP 服务器，但每个插件只能连接其中**一个**。安装后可用 `plugins."<plugin>".mcp_servers.<name>` 调 `enabled`、白名单与审批，不必改插件文件。

## 4. 插件里的 hooks：声明位置、环境和重新审查

2026-12-10 同时打开的两页，对「写在哪个清单里」和「能不能进公开目录」没有合成同一句。下面按页分开记。

### 4.1 Package your plugin 仍写的资格

[Package your plugin](https://developers.openai.com/plugins/build/plugins) 在组件列表和 Bundled MCP servers and lifecycle hooks 里仍写：

- Lifecycle hooks are supported for plugins installed manually in Codex desktop.
- Plugins containing lifecycle hooks aren't eligible for the public plugin directory.

同一页后文还写：插件启用后，Codex 运行时可以和用户、项目、托管 hooks 一起加载插件自带的 lifecycle hooks，范围写的是包括 ChatGPT Work 和 Codex。脚本必须已经在执行环境里。在网页上安装插件不会部署这些脚本。企业管理员可以通过 MDM 下发所需脚本。安装或启用不会自动信任 hooks。插件自带的 hooks 是非托管 hooks，在用户审查并信任当前 hook 定义之前，Codex 会跳过它们。

覆盖默认文件时，这一页要你把 `hooks` 放在根目录 `plugin.json` 的 `extensions.com.openai` 里。取值可以是单个路径、路径数组、一份内联 hooks 对象，或内联对象的数组。显式值替换默认发现，不会追加到 `hooks/hooks.json`。遗留包可以直接在 `.codex-plugin/plugin.json` 里声明 `hooks`。路径以 `./` 开头，相对插件根，并且留在根内。

本地要显式声明 hooks 时，也可以把这页写的 `"hooks": "./hooks/hooks.json"` 放进根清单的 `extensions.com.openai`；它不是公开送审包应保留的字段。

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

**我的用法：** 团队内部要在运行时拦住或记录工具调用时，可以按上面的默认路径或清单字段带上 hooks，装好后走审查入口。要提交公开目录时，Package your plugin 仍写含 lifecycle hooks 的插件没有资格；提交文档还把 `apps`／`.app.json` 引用列为当前不能送审的组件。公开包先移除 hooks 和这类引用，再重新核对清单与 ZIP 内容。

## 5. 本地测试：个人 marketplace → 安装 → 新对话

marketplace 是一份 **插件目录 JSON**。可以只挂一个插件做测试，再往同一份目录里继续加条目，变成个人或团队精选列表。

### 5.1 个人或仓库 marketplace

官方桌面示例把个人 marketplace 放在 `~/.agents/plugins/marketplace.json`，插件在 `~/.codex/plugins/my-plugin`；仓库 marketplace 放在 `$REPO_ROOT/.agents/plugins/marketplace.json`，插件在 `$REPO_ROOT/plugins/my-plugin`。注意 `source.path` **相对 marketplace 根，不是相对 `.agents/plugins/`**：个人根的对应路径是 `./.codex/plugins/my-plugin`，仓库根才是 `./plugins/my-plugin`。只写 `./plugins/my-plugin` 却把文件放在 `~/.codex/plugins/my-plugin`，会把宿主指到另一个不存在的目录。

仓库或临时验证根可用下面这份单一清单：

```text
validation-repo/
├── .agents/plugins/marketplace.json
└── plugins/minimal-notes/
    ├── plugin.json
    └── skills/summarize-notes/SKILL.md
```

`.agents/plugins/marketplace.json`：

```json
{
  "name": "local-validation",
  "interface": {
    "displayName": "Local Validation"
  },
  "plugins": [
    {
      "name": "minimal-notes",
      "source": {
        "source": "local",
        "path": "./plugins/minimal-notes"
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

顶层 `name` 标识 marketplace，`interface.displayName` 是界面名称；每条插件带 `policy.installation`、`policy.authentication` 和 `category`。本地 `source` 也可写成字符串 `"./plugins/minimal-notes"`。`installation` 可取 `AVAILABLE`、`INSTALLED_BY_DEFAULT`、`NOT_AVAILABLE`。

另外两个文件按下面逐字写，这份样例就能原样复制：

`plugins/minimal-notes/plugin.json`：

```json
{
  "name": "minimal-notes",
  "description": "Local validation notes skill"
}
```

`plugins/minimal-notes/skills/summarize-notes/SKILL.md`：

```md
---
name: summarize-notes
description: Summarize short notes without tools or network access.
---

Read the notes the user provides and return a short plain-text summary. Do not call tools or access the network.
```

这份根清单只有名称和描述，故意不写版本；Skill 也只有名称、描述和无网络的一句话正文，不把它当成公开上架包。在临时 `HOME`、`CODEX_HOME`、临时缓存和全新 CLI 0.179.0 环境里，从仓库根执行：

```bash
codex plugin marketplace add "$PWD" --json
codex plugin add minimal-notes@local-validation --json
codex plugin list --json
```

前一条返回 `marketplaceName: "local-validation"` 和仓库根；第二条返回 `pluginId: "minimal-notes@local-validation"`、`version: "local"`，安装位置在临时缓存。默认的 `codex plugin list` 只列 PLUGIN／STATUS／VERSION／SOURCE 四栏；加 `--json` 才回读到安装策略 `installPolicy: "AVAILABLE"`、认证策略 `authPolicy: "ON_INSTALL"`，以及已安装、已启用状态。另用一份带 portable schema、`version: "1.0.0"` 和 description 的同类目录复测，返回 `version: "1.0.0"`，缓存路径末级也是 `1.0.0`。因此 `local` 只属于本次无版本最小根清单，不能泛化给所有本地插件；固定清单后回读 `codex plugin list --json` 或 `plugin add --json`。

桌面端做法仍是重启 ChatGPT 桌面端 → Plugins Directory → 选自己的 marketplace → 安装 → 新开对话测试。桌面端也读仓库的 `.agents/plugins/marketplace.json` 和兼容的 `.claude-plugin/marketplace.json`；这只是另一条安装入口，不是 CLI 没有本地安装能力。安装缓存的位置和版本随 marketplace 与清单变化，以命令返回的 `installedPath`、`version` 为准。

### 5.2 仓库内启用／禁用

发现靠 marketplace；是否对本仓库启用，用项目 `.codex/config.toml`（仅 **信任项目** 会加载）：

```toml
[plugins."minimal-notes@local-validation"]
enabled = true
```

键名格式是 `插件名@marketplace顶层name`，这里沿用 5.1 的最小验证清单；换成自己的插件后，`name`、目录名和 marketplace 顶层 `name` 要一起改。`enabled = false` 可先关掉而不卸载；刷新 marketplace 时仍可能安装或刷新文件。这与工作区 Admin 导入的插件策略无关。

本地 0.179.0 实测只覆盖 JSON 可解析、marketplace 添加和 CLI 安装回读。它没有证明桌面显示、`$plugin-creator`、Skill 被模型调用、hooks、MCP 连接或公开审核通过。

### 5.3 维护者还需补的本地安装实拍

本文的 CLI 0.179.0 结果来自一次性隔离环境，仓库里还没有对应的实拍图。若要把这段本地安装作为教程的关键证据，维护者可在一个新的临时目录按 5.1 重建同一份三文件最小样例，只截一张脱敏终端：同一屏能看出目录结构和 `plugin.json` 内容、`codex plugin marketplace add "$PWD" --json` 与 `codex plugin add minimal-notes@local-validation --json` 两条命令，以及返回的 `marketplaceName: "local-validation"`、`pluginId: "minimal-notes@local-validation"`、`version: "local"`。遮掉本地用户名和主目录路径。公开上传、审核和发布不需要为本文补实拍；门户流程可优先引用官方提交页的图并注明来源。

## 6. 分发给团队：仓库 marketplace 与 CLI

### 6.1 仓库级 marketplace

适合跟仓库一起走的团队精选：

1. 插件放在例如 `$REPO_ROOT/plugins/minimal-notes`（沿用 5.1 的示例名）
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

**官方打包页的分工示例：** CLI 命令服务和追踪 marketplace，演示在 ChatGPT 桌面端安装测试本地插件；这不是说 CLI 不能安装。本文已用 0.179.0 的 `plugin add` 核对了本地最小包；交互式 CLI `/plugins` 也可按 marketplace 浏览、安装或卸载，Space 开关已装插件。管理员可在系统或云管 `config.toml` 定义同格式 marketplace。

### 6.3 工作区发布 ≠ 公开目录

工作区管理员可把个人插件 Publish 到本工作区（选角色可见）；这 **不会** 进入公开目录。公开上架走提交门户。可用 `features.plugin_sharing = false` 关掉工作区分享。对话式创建见 [Build plugins](https://learn.chatgpt.com/docs/build-plugins)，与本篇文件级打包互补。

## 7. 提交公开目录：ZIP 只是开始

公开目录面向 ChatGPT 与 Codex 使用者。个人或仓库 marketplace 能把插件装进自己的客户端，工作区发布也只让本工作区成员看见；它们都不等于提交到公开目录。公开流程以 [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission) 为准：

1. **确认权限、发布身份和完整 ZIP。** 提交人须是对应组织的 owner 或获 **Apps Management Write** 的成员；发布到个人或公司名义前，还需完成对应的开发者身份验证。公开包都用语义化版本和稳定 kebab-case 名称；两种清单的必填项不同：portable 的 `interface`、`author`、`capabilities` 都可省，上传可先不带图标，但提交前面板要求主图标（可在面板里补）；Codex 兼容格式则要求 `author.name`、`interface`（含 `displayName`、`shortDescription`、`longDescription`、`developerName`、`category`、`capabilities`）以及 `composerIcon`、`logo` 指向的实际图片文件。当前不能送审含 lifecycle hooks 或 `apps`／`.app.json` 引用的 ZIP。入口在 Plugins 里选 **Upload new or existing plugin**，选已验证的 Developer identity，再选 **Upload plugin** 上传 ZIP；校验失败按提示改包后重新上传。
2. **把公开 MCP 配置放进首次 ZIP。** 每个固定 URL 远程服务器必须有公开 HTTPS `url` 和提交文档允许的 `none`、`oauth` 或 `mixed` 认证；客户端密钥、私钥、测试凭据和审核登录说明不进包。需要公开审核的附属 MCP app 要提供 `websiteURL`、`supportURL`、`privacyPolicyURL`、`termsOfServiceURL` 四个可访问 HTTPS 页面。只含 Skills 的包不必填这四项或 MCP 配置。现有 Skills-only 列表项当前不能直接增加 MCP，首次提交就要规划。
3. **上传后完成分项检查。** 元数据、Skills 与 MCP 分开检查；必需的 Skill 扫描成功，MCP 还要连接、核对域名并扫描工具。上传成功只代表草稿收到 ZIP，不代表可通过提交。修正包内问题要上传新 ZIP，托管工具问题则重新连接或扫描。
4. **只给 MCP 审核准备规定材料。** 初次 MCP 审核要求五个正例、三个反例、演示录像链和发布说明；每个正例附场景、提示、预期工具和结果，并在提交前用测试账号实际跑过，反例说明不应执行什么和应拒绝或安全回退什么。需要登录时，才在 **Review details** 里单独填写专用测试账号、样例数据、登录 URL、工作区或租户与步骤——它和测试用例、录像、发布说明分开录入，凭据不会从包里导入；测试账号不应依赖 MFA 审批、邮件或短信码、魔法链接或私有网络，也不使用真实用户账号。Skills-only 提交不要求 MCP 用例和录像，也不需要这些评审凭据。
5. **提交并跟踪，一次只审一版。** 解决必需的设置和验证错误后，完成政策确认并选 **Submit for review**。其余自动发现可交审核团队判断。同一插件同一时间只能有一项进行中的审核；要替换待审包，先等结论或取消再上传。批准后由作者选择何时发布，发布新包版本会替换旧包版本。

上面的资格来自 2027-01-01 的提交页。只有 Skills 的公开包不要为了“通用”塞入 hooks 或已注册 app 引用；依赖这些本地能力的插件另走手动或工作区分发。

## 8. 发布之后：Skills 改包，MCP 工具改服务器

先看改动到底落在哪里：

| 改动 | 官方流程 | 容易混淆之处 |
| --- | --- | --- |
| 说明文字、图标、Skills 或包内脚本 | 上传新的完整 ZIP，生成新包版本，再走适用的自动检查与审核，批准后发布 | 只改本地插件目录或团队 marketplace，不会更新公开目录 |
| 把现有 Skills-only 插件加成一个带 MCP 的插件 | 当前不支持在原列表项上直接补 MCP | 不能把它当作普通工具扫描，应回到提交文档确认可行的新包路径 |
| 已发布远程 MCP 的同 URL、同认证工具定义变化 | 部署服务器后，手动重扫或等待每日扫描；每个合格工具通过自动检查后可上线 | 不是每次都用新 ZIP 重发 Skills，也不保证被扣住的工具一起切换 |
| 远程 MCP 的 URL、认证、OAuth scope 等连接配置变化（`mixed`／`oauth` 改成 `none` 不支持） | 上传带新配置的新 ZIP，暂存、连接并扫描；Ready to publish 后在 Publish changes 里选发布 MCP 更新（包审中可只发 MCP，已批包可 Publish both） | 发布包本身不会自动切换线上连接；Publish both 时 MCP 先上线、包失败不自动回滚；发布任何暂存 MCP 更新后，OAuth 用户都须重连 |
| 工具更新被自动检查扣住 | 查看 live 与 held 的差异，修正后重扫，或对扣住的变更请求人工复审 | 申诉不覆盖包、认证或共享服务器说明；现有已批准工具可能暂时保留旧定义 |

同 URL、同认证下的普通工具更新会按工具分别处理：新工具在通过前不可用，被扣住的工具保留先前批准的定义，删除在扫描后生效。URL 或认证变化要暂存并发布，但**从 `mixed` 或 `oauth` 切换为 `none` 官方写为不支持**，别把它当成普通改配置。暂存时编辑 MCP 配置，保持 `mcpServers` 下同一个服务器键，并提交**全量配置**：暂存不会继承被省略的项，例如给 `baseScopes` 加 scope 时，要把想保留的 scope 一并写上。**任何暂存 MCP 更新发布后，现有 OAuth 用户都要重连，即使只改了 URL**；旧访问令牌可能在需要刷新前继续有效，届时聊天里的重连组件会提示重新登录，用户不必重装插件。发布 MCP 更新时，所有该次合格且已暂存的工具一起上线，不能只挑其中几个。

如果同一版既改包内容又改 MCP 连接，官方 [Publish your MCP update](https://developers.openai.com/plugins/deploy/submission#publish-your-mcp-update) 一节给了明确的选择和顺序：

- **包还在审核中，可先只发 MCP。** 在插件页顶部选 **Publish**，在 **Publish changes** 里只选该 MCP server，再选 **Publish MCP**；现有列表项保持在线。
- **包已批准时，可两项一起发。** 同时选中 MCP server 和 **Metadata & skills**，再选 **Publish both**。MCP 更新会先上线，即使包发布失败也仍然在线，官方没有说会自动回滚。
- **ZIP 里的 MCP URL 与线上一致，才可只发包。** 此时可以只选 **Publish metadata & skills**；如果 URL 改了，要先发布匹配的 MCP 更新，或把两者一起发布。
- 没有选中的变更保持 pending。发布 MCP 更新会把已有安装切到暂存配置，所有合格且已暂存的工具一起上线；受缓存影响，部分用户可能不会马上看到。要纠正线上 MCP 配置，需再暂存并发布一个受支持的更新。

因此不要把“服务器已经部署”写成“公开目录用户已经可用”，也不要把“Skills 已审核”写成“MCP 连接配置已更新”。

本章是官方流程整理。本文没有 ZIP 上传、发布身份验证、审核账号或真实远程 MCP，未验证门户中的按钮状态和审核耗时。

## 9. 对照官方示例时看什么


公开示例可看官方点名的 Figma、Notion、Build web apps 等包。对照时看：根上是可移植 `plugin.json` 还是 `.codex-plugin/`；`skills/` 与 `mcp.json`（或 `.mcp.json`）如何并列；是否残留 hooks 或 `apps`／`.app.json`。公开资格同时看 Package your plugin 的 lifecycle hooks 警告和提交页的 hooks／app 引用限制。社区多宿主目录并存的仓库可作参考，但字段与命令仍以 OpenAI 文档为准。

## 10. 发布前检查清单

- [ ] 本地样例统一插件名、marketplace 名与路径，按 `plugin list --json` 核对实际版本与策略；公开包另用语义化版本与稳定名称，不能把本地无版本最小包原样送审。portable 清单的 `interface`、`author`、`capabilities` 可省，上传可无图标但提交前面板要主图标；Codex 兼容清单要求 `author.name`、完整 `interface`（含 `longDescription` 与 `capabilities`）、`composerIcon` 和 `logo`
- [ ] 可移植：`plugin.json` + 需要时的 `mcp.json`（含 `type`）；或明确使用兼容布局
- [ ] 勿指望 `extensions.com.openai` 与 `.codex-plugin/plugin.json` 合并；路径一律 `./` 且在根内；密钥不进仓
- [ ] 本地含 hooks 时，默认位置是插件根目录的 `hooks/hooks.json`；覆盖字段的位置按 Package your plugin 与 Hooks 页分别核对。改了打包脚本要重新审查。当前公开 ZIP 不接受 hooks 或 `apps`／`.app.json` 引用
- [ ] marketplace 含 `policy`／`category`；`source.path` 相对 marketplace 根；安装后新会话验证
- [ ] 项目开关用 `plugins."name@marketplace"`（信任项目）；团队 marketplace 或工作区发布都不等于公开上架
- [ ] 提交人具备组织 owner／Apps Management Write，发布身份已核验；必需 Skills 扫描成功。公开 MCP 用允许的 auth，需审核时四个 HTTPS listing URL 齐全，初次审核准备 5 正例（提交前实际试跑）、3 反例、录像和发布说明；需要登录的才在 Review details 填专用测试账号凭据，凭据不进包
- [ ] 公开 ZIP 已移除 lifecycle hooks 与 app 引用、没有密钥；元数据、Skills、MCP 连接和审核材料分别核对；只含 Skills 时不套用 MCP 审核材料；自动检查不等于人工审核或已发布
- [ ] 发布后改了 Skills／元数据就上传新 ZIP；只改同 URL、同认证的远程工具才走按工具扫描
- [ ] 改 URL／认证先暂存（保留同一 `mcpServers` 键并交全量配置；`mixed`／`oauth` → `none` 不支持）；Ready to publish 后在 Publish changes 里选：包审中可只 Publish MCP，已批包可 Publish both（MCP 先上线，包失败不自动回滚），ZIP 的 MCP URL 与线上一致才可只发 Metadata & skills；发布后 OAuth 用户须重连，合格暂存工具一起上线

## 参考资料

- [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission)
- [Publish your MCP update](https://developers.openai.com/plugins/deploy/submission#publish-your-mcp-update)（同一提交页的 MCP 发布顺序）
- [Package your plugin](https://developers.openai.com/plugins/build/plugins)
- [Hooks：Plugin-bundled hooks](https://learn.chatgpt.com/docs/hooks)
- [Plugins](https://learn.chatgpt.com/docs/plugins)
- [Build plugins](https://learn.chatgpt.com/docs/build-plugins)（对话创建／编辑）
- [Codex CLI 0.175.0](../12-官方工具与集成/44-Codex-CLI-0.175-exec-cloud跑Cloud任务输出JSON与plugin-json声明hooks.md)
- [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)
- 姊妹篇：[从零创建 Codex Skill](https://codexguide.io/guides/create-codex-skill)（`create-codex-skill`）

公开提交和发布后更新按 2027-01-01 的官方页面改写。此前关于 Hooks 的声明与审查保留作背景资料；本次只做了隔离的 CLI 本地安装验证，没有上传 ZIP、访问审核门户或运行远程 MCP。
