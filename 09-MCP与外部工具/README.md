# MCP 与外部工具

讲清楚 Codex 如何连接外部数据和服务，以及连接后产生的权限边界。

## 内容范围

- MCP 的作用和基本工作方式。
- STDIO 与 Streamable HTTP。
- OAuth、Bearer Token 和环境变量。
- 项目级与全局 MCP 配置。
- 工具范围、审批策略和超时设置。
- Notion、GitHub、文档、浏览器等连接实操。
- 连不上、没有工具和认证失败的排查方法。

## 已收入文章

- [Codex 接入 Nuxt MCP：首屏接口为何请求两次？查清 SSR 和水合，再用 useFetch 验证](./57-Codex接入Nuxt-MCP排查首屏重复请求与useFetch水合复用.md)（Nuxt 官方文档的第三方远程 MCP。2026-12-31 匿名直连 `https://nuxt.com/mcp` 核对 initialize、`X-MCP-Tools` 缺省／指定两项／空值／未知值和两页文档读取：观察时工具数为 17／2／0／HTTP 400；没有在已登录 Codex 会话中调用。Node.js 24.21.0、Nuxt 4.7.1、`@nuxt/cli` 4.2.0 的最小生产样例区分 Nitro 处理器、假上游和浏览器计数：裸 `$fetch` 2／2／1，`useFetch` 冷开 1／1／0，点击把局部响应式参数 a 改 b 后 1／1／1，重载 1／1／0，累计处理器与上游各 5、浏览器 `/api/tools` 2；两页写完后再构建，上游与生产服务只监听 127.0.0.1，日志写本轮私有目录。本地页面只连假 GET，无真实代码或凭据；没有新增截图）
- [Codex 接入 Svelte MCP：数量变了小计却没变，如何排查 state_referenced_locally 警告](./56-Codex接入Svelte-MCP排查数量变化小计不更新与初值警告.md)（Svelte 维护的第三方 Codex 插件与 MCP。2026-12-30 按 Svelte 的 Codex plugin、MCP tools 与编译器警告文档整理：先在终端 `codex plugin marketplace add sveltejs/ai-tools`，再进交互式 Codex CLI 用 `/plugins` 选 svelte；本地 stdio 不保证离线，svelte-autofixer 只是静态建议，playground 链接会把代码放进 URL。隔离项目用 Svelte 5.63.1 编译并在 headless Chrome 点两次：普通赋值的数量 1→3、小计 10→10，`$derived` 的数量 1→3、小计 10→30；`svelte-ignore` 只压编译器警告、不修复更新行为，仅用于确认只需初值的快照（如 #17669 的服务器初值）。未安装 Svelte 插件、未在 Codex 会话里调用 MCP，也没有新截图）
- [Codex 接入 Astro Docs MCP：组件能显示却点不动，如何选 client:load、client:idle 和 client:visible](./55-Codex接入Astro-Docs-MCP排查组件水合与交互时机.md)（Astro 官方文档的第三方远程 MCP，Streamable HTTP，用 kapa.ai 索引官方文档；区分 Astro 文档 Codex CLI 页的 mcp-remote 桥接与 Codex 原生 Streamable HTTP 登记；2026-12-29 在隔离 CODEX_HOME 用 codex-cli 0.179.0 只核对 mcp add/get 登记（tested_cli_version 仅指这一步），并直接以 HTTP 探测 initialize、tools/list、一次 search_astro_docs 调用；GET 同地址返回 405 不算握手。另在临时 Astro 7.5.3 样本里用 headless Chrome 验证无指令、client:load、client:idle（点击生效）、client:visible（滚到后才观测到水合并点击）的加载与点击，样例自设 data-hydrated；未在已登录 Codex 会话内调用，没有新增截图）
- [Codex 接入 Vercel MCP：项目级错误聚类找线索，按部署 ID 核对运行时日志，不重新部署](./54-Codex接入Vercel-MCP按部署ID查运行时错误与日志.md)（2026-12-26 按 Vercel MCP 工具页与 OpenAI MCP 文档整理；区分登记、OAuth、客户端过滤及错误聚类和部署日志。未登录 Vercel、未调用真实工具或查看日志，没有新增截图）
- [Codex 接入 Cloudflare Docs MCP：按 Workers 兼容日期判断要不要加 nodejs_compat](./53-Codex接入Cloudflare-Docs-MCP按Workers兼容日期核对Node兼容标志.md)（Cloudflare 托管的第三方远程 MCP，仓库 Apache-2.0；本地 0.179.0 只核对 `mcp add/list/get` 登记，并匿名直连 `/mcp` 核对 initialize、tools/list 与一次搜索；未在已登录 Codex 会话里调用，未部署 Worker）
- [Codex 接入 AWS Knowledge MCP：远程官方文档、区域可用性与无密钥只读核验](./52-Codex接入AWS-Knowledge-MCP-远程官方文档与区域可用性核验.md)（第三方服务，由 AWS 托管；接入文档所在仓库 awslabs/mcp 采用 Apache-2.0，远程 Streamable HTTP，无认证但有限流；本地 0.180.0 只核对 mcp add/list/get 登记，直连 HTTP 核对 initialize、tools/list、一次搜索和一次读取，登录态会话内调用待实测）
- [Codex Daybreak API Key 插件更新了什么：分清仓库合并、目录可用性与授权边界](./51-Codex-Daybreak-API-Key插件安装与安全扫描.md)（2026-12-23 核对 openai/plugins PR #505 已合并、#506 仍 open、API-key 市场文件与 defense-factory 0.1.97 清单；线上目录同步与实际安装未确认，未实测）
- [Codex 接入 Supabase MCP：限定开发项目并核对只读工具白名单](./50-Codex接入Supabase-MCP限定开发项目只读核对表与迁移记录.md)（第三方 Supabase MCP 与官方插件目录条目；本地 0.179.0 只核对配置登记与撤销，真实 OAuth 与工具筛选待实测）
- [Codex 插件怎么核查？从来源、权限和更新记录评估第三方插件](./49-Codex插件目录第三方来源权限与安装核查.md)
- [Codex App Server 查询完整 MCP 状态：何时复用线程连接](./48-Codex-App-Server查询完整MCP状态-线程连接复用与stdio启动核对.md)
- [Codex MCP 入门：分清服务器登记和工具加载，用白名单限制会话能力](./01-Codex-MCP入门-config与mcp-login.md)
- [Codex 常用 MCP 推荐：官方列出的 7 个 MCP 服务器怎么选](./02-Codex常用MCP服务器推荐-官方示例7个怎么选.md)
- [Codex MCP 看得到工具却调用失败：先验活连接，再分清启动超时、401 和 403](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)（保留原 id、路径、网址、首发日期与 SEO title。2026-12-31 按 MCP、Configuration Reference、Changelog 与 Troubleshooting 恢复登记、项目信任、插件、工具过滤、stdio 环境、HTTP 认证选择与 bearer、已移除的 `codex mcp-server` 入口、超时和 OAuth 分流。codex-cli 0.179.0 对 `catalog` 与 `connection` 各新起独立 app-server 进程、每进程四线程，按阶段启动增量复核：冷离线线程阶段各 +2 失败，在线预热线程 +1、首次调用 +0 成功，在线再开 catalog 线程 +0 而首次调用 +1、connection 新线程再 +1，删标记后新线程 catalog 线程 +0 但首次调用 +2 失败、connection 线程 +2 失败；删标记只让新拉起的假进程退出，不结束已有假进程。回环假 HTTP 服务每组重新计数，逐 RPC 核 `initialize`：401／403 换头时 helper 各 2 次、1 次失败 POST 后 200 并只读调用成功，同值时 helper 2 次但仅 1 次失败 POST，模拟 `insufficient_scope` 的 403 时 helper 1 次且不刷新；正文附完整可复跑脚本；两驱动以 `env -i` 和最小环境白名单启动，不复制父进程其他变量（非系统级断网），helper 的虚构头值由假服务比较、日志不记值；另组在同一 app-server 进程、在线服务、`catalog`、`required = true` 条件下区分线程：已在线预热且有连接的 A 指定 `threadId` 与 `serverName=sample` 调用 `mcpServerStatus/list`，首次调用前后均 +0；只命中暖目录而尚未连接的 B 建线程 +0、首次具名查询 +1、随后调用与再查均 +0；版本观察，不是协议保证。删除标记后已有线程仍可调用 +0，均与主表分开。真实 OAuth、跨模式同进程、完整重启后的稳定缓存命中与有模型的后续轮次未测，不展示头值或重放写操作，没有新增截图）
- [Codex 代码智能 MCP 实测：Serena 和 codebase-memory-mcp 怎么装、怎么选](./04-Codex代码智能MCP-Serena与codebase-memory-mcp怎么装怎么选.md)
- [Codex Site tools（WebMCP）入门：网站怎么把操作交给内置浏览器里的 Codex，以及怎么给自己的网站加工具](./05-Codex-Site-tools-WebMCP网站工具入门.md)
- [Codex 接入 Playwright MCP：用隔离浏览器验证本地页面的按钮和状态](./41-Codex接入Playwright-MCP-用隔离浏览器验证本地页面.md)
- [Codex 接入 GitHub MCP Server：用只读工具查看 Issue 和 Pull Request](./42-Codex接入GitHub-MCP-Server-只读查看Issue和Pull-Request.md)
- [Codex 接入 DBHub：用一个只读 MCP 网关查询多种数据库，并把权限和查询范围锁住](./43-Codex接入DBHub-MCP-只读探索多种数据库并配置安全护栏.md)（第三方项目 Bytebase/dbhub，MIT。2.2.0 已用独立 MCP 客户端验证本地 SQLite，Codex 会话调用待验证）
- [Codex 接入 CircleCI 托管 MCP：按项目定位失败的 Job，只诊断、不重跑流水线](./44-Codex接入CircleCI托管MCP按项目定位失败Job不重跑流水线.md)（第三方托管服务；本地登记已核对，远端认证与调用待实测）
- [Codex 接入 Microsoft Learn MCP：查 Windows 开发文档并回链核对原文](./45-Codex接入Microsoft-Learn-MCP查询并核对微软文档.md)（Microsoft 托管服务；实测 CLI 登记和端点搜索、抓取，会话调用待验证）
- [Codex 如何显示 MCP Tasks 调用进度：TUI、exec 与 JSONL 主干预览](./46-Codex-MCP任务实时进度-主干预览TUI-exec与JSONL.md)（PR #68972 在 0.179.0 发布后合入；未构建主干）
- [Codex 接入 Context7 MCP：先确认库 ID 和依赖版本，再查文档并回原站核对示例](./47-Codex接入Context7-MCP按库ID和版本查文档.md)（Upstash 第三方 MCP；已核对配置和公开工具发现，匿名查询遇额度限制）

## 已上线文章

- [Codex 接入 Chrome DevTools MCP：读控制台、网络请求和性能轨迹，再装官方 7 个 Skills 和 chrome-devtools CLI](./06-Codex接入Chrome-DevTools-MCP-控制台网络与性能排查.md)
- [Codex 安装第三方 Skill 前先扫描：用 NVIDIA SkillSpector 查提示注入和数据外泄](./07-Codex用SkillSpector扫描第三方Skill-提示注入与数据外泄检查.md)
- [Codex 安装 OpenAI Developers 插件：创建 API Key、把旧应用迁移到 Responses API、排查 API 报错](./08-Codex安装OpenAI-Developers插件-创建API-Key与排查API报错.md)
- [Codex 安装 agent-skills 插件：用 codex plugin 装上 Addy Osmani 的 25 个工程 Skill](./09-Codex安装agent-skills插件-25个工程Skill怎么用.md)
- [Codex 安装 Google EGM 插件：先写设计文档，再让零上下文子代理审稿](./10-Codex安装Google-EGM插件-设计文档与子代理审稿.md)
- [Codex 接入 Mobile MCP：让 Codex 操作 iOS 模拟器、Android 模拟器和真机](./11-Codex接入Mobile-MCP-操作iOS模拟器与Android设备.md)（第三方项目 mobile-next/mobile-mcp，不是 OpenAI 官方服务器）
- [Codex 安装 Trail of Bits 安全插件：用 patching-bugs 和 regression-hunt 复现漏洞、写补丁、查回归](./12-Codex安装Trail-of-Bits插件-patching-bugs与regression-hunt.md)
- [Codex 安装 Unity 官方插件：用 Skills 和 unity-cli 辅助开发](./13-Codex安装Unity插件-用Skills辅助Unity开发.md)
- [Codex 用 OpenAI Developers 插件 Showcase：周末 starter 项目，以及 Pro／Business 怎么领取 API 额度](./14-Codex-OpenAI-Developers插件Showcase与领取API额度.md)
- [Codex 安装 Heptabase 插件：在对话里打开白板，读写卡片、Journal 与思维导图](./15-Codex安装Heptabase插件-对话内打开白板与知识卡片.md)（第三方插件，Heptabase 帮助中心；本文没有 Heptabase 账号）
- [Codex 安装 Google 官方 Skills 与插件：google/skills 仓库的 BigQuery、Cloud SQL、Firestore 等 17 个插件怎么装](./16-Codex安装Google官方Skills与插件-google-skills仓库.md)（Google 维护的 google/skills，Apache-2.0。android/skills 与 EGM 各有专文）
- [Codex 安装 Blender Agent Skills：用 28 个技能做建模、绑定、动画与游戏引擎导出](./17-Codex安装Blender-Agent-Skills-建模绑定动画与引擎导出.md)（第三方项目 EL4CTEO/blender-skills，MIT；本文未在 Blender 中实测）
- [Codex 用 agent-browser 做浏览器自动化：Skill 和 MCP 两种接法，snapshot 引用与常用命令](./18-Codex用agent-browser做浏览器自动化-Skill与MCP两种接法.md)（第三方项目 vercel-labs/agent-browser，不是 OpenAI 官方浏览器）
- [Codex 安装 Expo 官方插件：Expo Skills 与 Expo MCP 一次装好，开发和发布 React Native 应用](./19-Codex安装Expo官方插件-Expo-Skills与Expo-MCP.md)
- [Codex Security 插件教程：在 Security 工作台扫描本地仓库、生成补丁并验证修复](./20-Codex-Security插件-Security工作台扫描本地仓库与修复验证.md)
- [Codex 安装 Microsoft 官方 .NET Skills：把 dotnet/skills 加进插件市场，按需安装测试、MSBuild、Blazor 和 MAUI 等插件](./21-Codex安装Microsoft官方NET-Skills-dotnet-skills仓库.md)（dotnet 组织的 dotnet/skills，MIT；市场清单 16 个，另有未列入的 dotnet-experimental。本文没有执行安装）
- [Codex 安装 context-mode 插件：把大段命令输出挡在上下文之外，附 hooks 信任步骤和 ELv2 许可证说明](./22-Codex安装context-mode插件-把大段工具输出挡在上下文之外.md)（第三方项目 mksglu/context-mode，ELv2。Codex CLI 0.169.0 上装过插件并信任 hooks；没有登录会话，没有配图。21 仍空着）
- [Codex 安装 Plannotator：在浏览器里批注计划和代码审查，用 Stop hook 把反馈送回 Codex](./23-Codex安装Plannotator-浏览器批注计划与代码审查并回传反馈.md)（第三方项目 backnotprop/plannotator，Apache-2.0。没有执行安装脚本，没有配图）
- [Codex 安装 Floorplan 插件：让 Codex 把整个代码库画成可点击的架构地图，还能做密钥与权限健康检查](./24-Codex安装Floorplan插件-把代码库画成可点击的架构地图并做健康检查.md)（第三方项目 haydenschmitty/floorplan，MIT。Codex CLI 0.169.0 上未登录安装了 0.11.0，没有打开地图界面）
- [Codex 安装 Stop That Shit（别再造史了）：用 Skill 和 Hook 拦住 Codex 的范围膨胀、无用防御和越权修改](./25-Codex安装Stop-That-Shit-用Skill和Hook拦住范围膨胀与无用防御.md)（第三方项目 lennney/stop-that-shit，MIT，固定 tag 0.2.5。未登录核对了 Hook 清单，没有打开 /hooks 信任界面）
- [Codex 安装 Obsidian 官方插件：从目录添加还是从仓库安装，如何核对本地权限](./26-Codex安装Obsidian官方Skills-Markdown-Bases-Canvas与Obsidian-CLI.md)（2026-12-28 按固定提交 43d0e1f 与旧 1c3f6df 核对 Obsidian Connectors 帮助页、README、plugin.json 与 marketplace.json：作者 Obsidian、MIT、requires_local_executor=true，README 列 7 个 Skill、文中按用途归为四类；policy.authentication=ON_INSTALL 写在两个版本的市场清单里，两版 plugin.json 都没有这个字段，不据此推断实际授权。目录路线和仓库市场分开，桌面 CLI 与 Headless 的账号／远程权限分开；vault= 必须是命令前第一个参数，退出码 0 也要回读输出；最小验收用脱敏副本。仅匿名读公开资料，未安装当前插件、运行 CLI 或 Headless、改库或新增截图；CLI 0.169.1／插件 1.2.0 的安装是 2026-11-18 历史记录）
- [Codex 安装 graphify：把代码库变成可查询的知识图谱，用 $graphify 建图，再用 query、path、explain 代替 grep](./27-Codex安装graphify-把代码库变成可查询的知识图谱.md)（第三方项目 Graphify-Labs/graphify，Apache-2.0，PyPI 包名 graphifyy。Linux 上装了 0.9.115，并对一个小例子建过图。没有打开 Codex 会话）
- [Codex 安装 UI UX Pro Max Skill：用 uipro init --ai codex 装进项目，按产品类型生成设计系统再写界面](./28-Codex安装UI-UX-Pro-Max-Skill-按产品类型生成设计系统再写界面.md)（第三方项目 nextlevelbuilder/ui-ux-pro-max-skill，MIT。CLI 0.171.0 上装过 npm 模板和插件市场，没有在会话里生成界面。27 仍空着）
- [Codex 安装 Marketing Skills 插件：用 codex plugin marketplace add 装好营销 Skills，改落地页、写文案和做 SEO 审计](./29-Codex安装Marketing-Skills插件-用plugin-marketplace装好营销Skills改落地页写文案做SEO审计.md)（第三方项目 coreyhaines31/marketingskills，MIT。CLI 0.172.0 上装过 marketing-skills 2.14.28，列出 53 个 Skill。没有在会话里改页面，没有配图）
- [Codex 安装 Matt Pocock Skills 插件：用 codex plugin marketplace add 装好 27 个工程 Skills，先跑 setup 再用 tdd、to-spec 和 code-review](./30-Codex安装Matt-Pocock-Skills插件-装好工程Skills先跑setup再用tdd与code-review.md)（第三方项目 mattpocock/skills，MIT。CLI 0.172.0 上装过 mattpocock-skills 1.3.2，plugin.json 列出 27 个 Skill。没有在会话里跑 setup，没有配图）
- [Codex 安装 Compound Engineering 插件：用 codex plugin marketplace add 装好 38 个 Skills，按头脑风暴、计划、实现、审查、沉淀走一轮](./31-Codex安装Compound-Engineering插件-装好38个Skills走完头脑风暴计划实现审查与沉淀.md)（第三方项目 EveryInc/compound-engineering-plugin，MIT。CLI 0.172.0 上装过 compound-engineering 3.38.3，skills 目录 38 个。没有在会话里跑技能，没有配图）
- [Codex 安装 ffmpeg-skill：用 npx 或插件市场装好本地剪辑 Skill，让 Codex 剪片、加字幕、导出竖屏并自己检查成片](./32-Codex安装ffmpeg-skill-本地剪视频加字幕导出竖屏并自检成片.md)（第三方项目 kajisho5/ffmpeg-skill，MIT。CLI 0.172.0 上未登录装了插件 4.27.0，并用 npx --codex 装进独立 HOME。doctor 退出码 0。没有在会话里剪片，没有配图）
- [Codex 接入 CodeGraph：用 codegraph install 装好 MCP，建本地代码图谱，让 Codex 一次 codegraph_explore 就查清调用路径和影响范围](./33-Codex接入CodeGraph-用codegraph-install装好MCP建本地代码图谱并查调用路径与影响范围.md)（第三方项目 colbymchenry/codegraph，MIT。2026-11-30 GitHub API 为 79,170 star。Linux、独立 HOME 与 CODEX_HOME、未登录，npm 装了 1.6.5，跑了 `--print-config codex` 和 `install --yes`。对 gin 的浅克隆跑了 `init` 和 `explore`。没有打开 Codex 会话，没有新增图片）
- [Codex 安装 wshobson/agents 插件市场：用 codex plugin marketplace add 装好原生技能插件，分清原生安装和生成安装两条路线](./34-Codex安装wshobson-agents插件市场-用codex-plugin-marketplace-add装原生技能插件并分清生成安装路线.md)（第三方项目 wshobson/agents，MIT。2026-12-01 GitHub API 为 43,088 star。Linux、独立 HOME 与 CODEX_HOME、未登录，`codex-cli 0.172.0` 上跑了 `plugin marketplace add` 和 `plugin add`，装上 python-development 1.2.4。原生清单 52 个。`prompt-input` 列出 16 个技能。没有打开交互会话调用技能，没有跑 `make generate`，没有新增图片）
- [Codex SVG & 3D Design 插件怎么用：先让 GPT Image 出参考图，再做可编辑图标、SVG 动画和 3D 场景](./35-Codex-SVG与3D-Design插件-用GPT-Image参考图做可编辑图标-SVG动画与3D场景.md)（官方插件。2026-12-02 阅读了指南和 Plugins 文档。GitHub API 列出的 openai/plugins `plugins/` 目录里没有这个插件，没有安装，没有打开桌面端，没有新增图片）
- [Codex 安装 planning-with-files：用 Skill 加 Hooks 让长任务把计划、发现和进度写进 task_plan.md](./36-Codex安装planning-with-files-用Skill加Hooks让长任务把计划发现和进度写进task_plan-md.md)（第三方项目 OthmanAdi/planning-with-files，MIT。2026-12-03 GitHub API 为 28,340 star。Linux、独立 HOME 与 CODEX_HOME、未登录，codex-cli 0.173.0 上按 docs/codex.md 把 Skill 和 Hook 复制进空 Git 仓库，并执行了 `codex plugin marketplace add` 与 `codex plugin add`。`prompt-input` 列出了这个 Skill。没有打开会话，没有在 /hooks 里点信任，没有新增图片）
- [Codex 接入 Figma MCP：在 App 里装 Figma 插件，或用 codex mcp add 连远程服务器，把设计稿做成界面再送回画布](./37-Codex接入Figma-MCP-App装Figma插件或codex-mcp-add连远程服务器把设计稿做成界面再送回画布.md)（Figma 官方 MCP。2026-12-07 按 OpenAI 开发者博客和 Figma 安装说明整理。Linux 上未登录的 codex-cli 0.174.0 只核对了 `codex mcp add --help` 里的 `--url`。没有登录 Figma，没有新增图片）
- [Codex 安装 Capture 插件：给 PR 录应用演示视频，或从 Code Review 点 Record a demo](./38-Codex安装Capture插件-给PR录应用演示视频或从Code-Review点Record-a-demo.md)（官方插件。2026-12-08 按 Code review 的 App 表面和 Plugins 文档整理。未登录打开插件页只有 ChatGPT 外壳。没有登录桌面端，没有录屏，没有新增图片）
- [Codex 安装 Stack Overflow for Agents 插件：用 API Key 市场里的 SOFA 搜索可信技术知识与 Playbook，并按规则贡献经验](./39-Codex安装Stack-Overflow-for-Agents插件-搜索可信技术知识与Playbook并按规则贡献经验.md)（第三方插件。2026-12-11 按 openai/plugins 的 API Key 市场文件、插件清单和三个 Skill，以及 SOFA 官网整理。没有登录，没有安装插件，没有新增图片）
- [Codex 安装 Taste Skill：用 design-taste-frontend 做公司官网，按业务类型分配配色和首屏布局，并用真实浏览器检查页面](./40-Codex安装Taste-Skill-design-taste-frontend做公司官网-按业务类型分配配色与首屏布局并用浏览器检查.md)
