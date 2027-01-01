# 官方工具与集成

整理 OpenAI 官方提供、维护或明确收录的 Codex 工具和集成。

## 内容范围

- GitHub、Slack、Linear 等官方工作流。
- Notion、Figma、Sentry 等官方插件或集成。
- Codex Security 相关能力。
- 官方 Skills、插件和文档工具。
- 安装、认证、权限、适合场景和已知限制。

文章必须附官方来源，并说明适用范围和已知限制。官方未明确认定的项目不能新放入本栏目。已有的飞书一篇是第三方开源桥，正文和条目里已经标明，不把它写成 OpenAI 或飞书官方集成。

## 已上线文章

- [Codex CLI 的 Working 行：区分流式回复、计划流与中断提示](./55-Codex-CLI-Working行区分流式输出计划流与中断状态.md)
- [Codex 远程连接怎么保持安全？Mac、Windows、手机配对与 SSH 项目核对](./01-Codex远程控制另一台Mac.md)
- [Codex 浏览器操作与登录态：内置浏览器、浏览器扩展和 Computer Use 怎么选](./02-Codex浏览器操作与登录态功能.md)
- [Codex Computer Use 在当前对话不可用怎么办？核对 Any App、系统授权和前台窗口](./03-Codex使用Computer-Use操作桌面应用.md)（2026-12-30 按 Computer Use 文档和单个用户报告 #71639 重核：区分入口不见、单对话不可用、Any App 与单应用授权、系统权限及管理员策略，Windows 活动会话和 Mac locked use（手动解锁，不是手动接管）；补明受支持地区、思考强度须高于 Instant（不包含 Instant）；视觉难任务建议 GPT-6.3 Astra，建议不等于授权；账号、协议、登录和授权改为人来决定的建议。正文保留 2026-10 的三张历史截图（插件页与两张 macOS 权限）；原第四张任务记录图已从正文撤掉嵌入和链接，文件仍在仓库未删除，不宣称均已脱敏；没有新增截图，没有复做授权或实测）
- [Codex 连接 Sentry 排查线上错误：官方插件、远程 MCP 和自建 Sentry 三种接法](./04-Codex连接Sentry排查线上错误.md)
- [Codex 桌宠怎么用：桌面端悬浮宠物、终端宠物和网页宠物怎么选，/pet 开关、状态提示和自制 hatch-pet 宠物](./05-Codex创建自定义桌宠.md)
- [Codex 定时任务（Scheduled tasks）怎么用：创建、查看结果，以及和 codex exec + cron 怎么分工](./06-Codex-Automations定时任务.md)
- [Codex 桌面端任务工作流：在 ChatGPT 桌面应用里用项目、并行对话、审查和定时任务](./08-Codex桌面端任务工作流.md)（2026-11-26 补了「集成终端和 Actions」一节。官方两页不够单独成篇，没有另建 12/37）
- [Codex CLI 安装、登录与多入口配置：ChatGPT 登录、API Key 登录、IDE 扩展与第三方模型](./09-CodexCLI国内使用与多入口配置.md)
- [Codex 接入飞书：用 feishu-codex-bridge 在群里派任务，安装、三档权限和后台服务](./10-Codex飞书集成实战.md)（第三方项目 feishu-codex-bridge，不是 OpenAI 或飞书官方集成；文章保留在本目录）
- [Codex 常用功能清单：先学会改设置、中途纠偏，再补上终端开 Cloud 对话和标签页 /status](./11-Codex常用功能清单.md)
- [Codex Cloud 云端环境配置：发布可复用环境、设置联网与网络密钥](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)
- [Codex Cloud 云端环境配置：默认环境免仓库起步，GitLab 仓库、Tailscale TCP 与 OIDC 短期凭据怎么配](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)（2026-12-10 把终端一节改为 `codex --cloud` 与 `codex exec --cloud`。环境创建、联网、密钥、Tailscale 和 OIDC 仍按 2026-12-01 的阅读。没有登录，没有新增图片）
- [Codex 接入 Google Cloud Vertex AI：终端登录现在默认给出引导设置，按官方专页完成项目、区域和凭证](./13-Codex接入Google-Cloud-Model-Garden.md)
- [Codex 接入 Google Cloud Vertex AI：0.165.0 内置 gcp provider，项目、区域、gcloud 凭证怎么配](./13-Codex接入Google-Cloud-Model-Garden.md)
- [Codex Composer Predictions 怎么用：桌面端 Tab 接受下一步提示、Settings 开关，以及为什么不占用量额度](./14-Codex-Composer-Predictions桌面端Tab提示.md)（2026-12-09 按帮助中心重核套餐、模型和移动端空格。没有登录桌面端，没有新增图片）
- [Codex CLI /presets 预设与内联 /model、/permissions：0.164.0 一条命令切换模型、推理强度和权限](./15-Codex-CLI-presets预设与内联model-permissions命令.md)
- [Codex 接入 Amazon Bedrock：Runtime 与 Mantle 怎么选、Global／Geo 跨区域推理、Daybreak 模型与 AWS 凭证配置](./16-Codex接入Amazon-Bedrock-登录向导与配置.md)
- [Codex SDK 入门：用 TypeScript 或 Python 在自己的程序里启动、继续和恢复 Codex 线程](./17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)（2026-12-09 按 SDK 文档和 0.174.0 的包签名补了 ExternalMessage、include_turns 和 turn_service_tier。没有安装新版，没有重跑 2026-10-27 的事件输出，没有新增图片）
- [Codex Appshots：同时按两侧 Command 或 Alt，把当前应用窗口发给对话，以及权限、发送目标和隐私边界](./18-Codex-Appshots-把当前应用窗口发给对话.md)
- [Codex Images 2.6：在 Codex 里生成 GIF、overlay 圈选编辑，全套餐可用](./19-Codex-Images-2.6-GIF生成与overlay编辑.md)
- [OpenAI 收购 Pierre：Codex 里的 Trees、Diffs 和即将并入的 Code Storage 意味着什么](./20-OpenAI收购Pierre-Codex里的Trees-Diffs与Code-Storage.md)
- [Codex 与 Dot：在 iOS 通知里回复、分享照片，并继续 Codex 任务](./21-Codex与Dot-iOS通知回复与分享继续任务.md)
- [Codex CLI 0.167.0：用 codex agents 打开命令中心，本机图片预览、跨后端会话切换与 GCP 登录](./22-Codex-CLI-0.167-agent命令中心本机图片与GCP登录.md)
- [Codex 语音怎么用：补上 CLI 0.170 的 /voice 与 F8 实时通话，以及 mute、stop 和 settings](./23-Codex语音-ChatGPT-Voice指挥任务与语音听写.md)
- [Codex 与 dot 连接多台电脑：指定在哪台电脑上跑本地 Codex 任务](./24-Codex与dot-连接多台电脑-指定电脑运行本地Codex任务.md)
- [Codex CLI 0.169.0：侧边对话多标签页、任务搜索、折叠回合详情，以及在终端连接 Cloud](./25-Codex-CLI-0.169-侧边对话标签页任务搜索与终端Cloud连接.md)
- [Codex 在 Cloudflare Durable Objects 上跑：用 ContainerHarness 保持和本机一样的 CLI，会话写进对象存储](./26-Codex在Cloudflare-Durable-Objects上运行-ContainerHarness与会话持久化.md)（Cloudflare 的实验能力，不是 OpenAI 托管的 Codex Cloud）
- [Codex 终端工作区：0.171 起默认开启，侧栏能预览文档和图片、打开子代理记录，并排 side chat 与多标签页照常用](./27-Codex终端工作区-并排side-chat多标签页与重启后恢复.md)（2026-12-24 按 rust-v0.180.0 与 PR #68566/#68986/#68987 更新 split view 文件链接、pane-local、按文件类型分流和 WSL/无桌面边界；0.180.0 的 TUI 未实测，保留原 URL 与 SEO 字段）
- [Codex 给 dot 设自定义指令：和 ChatGPT 自定义指令分开，还能用自定义规则决定哪些事要先问你](./28-Codex给dot设自定义指令与自定义规则.md)
- [Codex CLI 0.170.0：终端实时语音用上 WebRTC，同名 MCP 可按环境分开，Cloud 断线会自动重连](./29-Codex-CLI-0.170-TUI实时语音-同名MCP与Cloud重连.md)
- [Codex CLI 0.171.0：GPT-6.2 Sol 成为默认模型，终端工作区默认开启，codex exec 也能用 --remote 连已有 app server](./30-Codex-CLI-0.171-默认GPT-6.2-Sol-终端工作区默认开启与exec-remote.md)
- [Codex 远程终端：在服务器上跑 codex app-server，本机用 codex --remote 连接，0.171 起 codex exec 也能接上](./31-Codex远程终端-app-server-listen与codex-remote连接.md)
- [Codex 接入 Linear：把 issue 指派给 Codex、在评论里 @Codex，用 Triage 规则自动分配，本地再接 Linear MCP](./32-Codex接入Linear-指派issue-评论提及Codex与Triage规则自动分配.md)（按官方文档整理。Linear 集成仍走计划弃用的 Codex Cloud（Legacy）。没有 Linear 工作区，没有配图）
- [Codex 在 Slack 里怎么用：@Codex 换成 @ChatGPT，仓库任务交给 Codex Cloud，共享环境、审批卡片和跟进怎么处理](./33-Codex在Slack里委派仓库任务-提及ChatGPT交给Codex-Cloud与共享环境.md)（按官方文档整理。只认已发布并共享的 Cloud 环境。没有 Slack 工作区，没有配图）
- [Codex CLI 0.172.0：斜杠命令按 Tab 补全参数，可选 MCP 服务器首次调用才启动，codex exec resume 恢复沙箱权限](./34-Codex-CLI-0.172-斜杠命令Tab补全-MCP按需启动与exec-resume恢复权限.md)（依据更新日志和 GitHub Release rust-v0.172.0。Linux 上 `codex-cli 0.172.0` 核对了帮助、功能开关和配置拒绝信息。没有打开 TUI，没有配图）
- [Codex 桌面端项目怎么用：同名项目核对主文件夹，侧栏找不到对话时先查什么](./35-Codex桌面端项目-ChatGPT项目与本地项目-多文件夹锁定对话与Quick-chat.md)（2026-12-26 按 Projects、Use ChatGPT for Work、Troubleshooting 与锁定对话帮助更新，保留原网址、id、SEO title 与发布日期；补 Instant 入口、Chats 过滤器、主文件夹规则和 Work Cloud 跨设备访问条件。未打开桌面应用或复现 issue #70774/#70776，没有新增截图）
- [用 Codex Sites 建站后怎么看用量？分清编辑消耗、托管流量和存储，核对免费期与计费计划](./36-Codex用Sites做网站并发布-描述需求保存版本设置访问权限与托管计费.md)（2027-01-01 按 Usage and cost 与帮助中心重核：构建和编辑计入 Codex 用量，托管另计量流量、存储、空库基础项、域名和 Enterprise Site–tunnel；空库即使无请求也有 25 积分月基础项，每对 Site–tunnel 按 UTC 日计数。计划 1 月 1 日显示、托管免费到 1 月 31 日含当天、2 月 1 日计划对 Plus／Pro／Business 超额部分收费；Enterprise 当前免运行和托管费但有限额，合同可分积分池或共用同一美元承诺的不同费率。Business 与合资格 Enterprise 默认启用 Sites，Enterprise 公开发布另由管理员开启并授权；Plus／Pro 新建站点是可能有周限。编辑者是在控件可用时检查线上库并发布使用密钥／存储的代码，迁移或代码可能改数据，不等于获直接改库授权；区域托管改已有密钥值可不重发，分析仅站主可见。写明 Settings > Usage 的已知用途、Sites 限额提示和估算器限制；Learn 的 Can view／Can edit 自动保存与帮助中心的 Editor／邀请时确认分列，不拼成一个流程，保留条款窄例外。只核公开文档，没有登录、部署、改密钥、操作估算器、查账号账单或新增配图）
- [Codex 浏览器批注 API：用 oai-annotation 属性让网页里的卡片、文字和 canvas 对象能被精确批注，并带上额外上下文](./38-Codex浏览器批注API-用oai-annotation属性让网页元素可被精确批注.md)（按 Annotations Extensibility、Browser 的 Comment on the page 和 DevDay 2026 的 Website annotations 整理。没有登录桌面端，没有配图）
- [Codex 图片输入：截图和设计稿怎么发给 Codex，App、IDE 按住 Shift 拖入，CLI 用 codex -i 一次传多张，提示词怎么围绕图片写](./39-Codex图片输入-截图和设计稿怎么发给Codex-codex-i与按住Shift拖入.md)（2026-11-28。2026-12-22 补粘贴排查分支：按 0.179.0 Release 的 WSL PNG-only 修复和 PR #69728 的主干空 bracketed paste 检测核对，保留原网址与 SEO 字段。没有在 WSL 或多终端复现粘贴）
- [Codex Micro 怎么用：连上 ChatGPT 桌面端，用 Agent Keys 查看和切换对话，自定义 Command Keys、旋钮和摇杆，常见连接问题怎么排](./40-Codex-Micro怎么用-连接桌面端Agent-Keys切换对话与自定义Command-Keys.md)（按 Codex Micro 功能页整理。没有这块硬件，没有打开桌面应用，没有新增图片）
- [Codex Cloud 里预览应用和 SSH 连进云端 VM：HTTP Previews 私有链接、Desktop 查看浏览器，以及 Set up SSH 怎么配](./41-Codex-Cloud里预览应用与SSH连接-HTTP-Previews-Desktop查看器与Set-up-SSH.md)（2026-12-01。按 Cloud environments、Browser 的云端小节和 Codex Cloud 概览整理。没有登录 Codex Cloud，没有打开桌面端，没有新增图片）
- [Codex CLI 0.173.0：同步 Hook 失败可拦下工具调用，MCP 连接默认共享，管理员能禁用守护进程更新](./42-Codex-CLI-0.173-Hook失败可拦下工具-MCP连接默认共享与管理员禁用守护进程更新.md)（依据更新日志 2026-12-02 和 GitHub Release rust-v0.173.0。Linux 上未登录的 `codex-cli 0.173.0` 核对了 `codex --version`、`codex features list` 和 `codex features disable daemon_updates`。没有打开 TUI，没有在会话里验证 Hook 或 MCP 共享，没有新增图片）
- [Codex CLI 0.174.0：在终端用 codex --cloud 开 Cloud 对话，任务列表可和对话并排，/status 能看实时用量和权限](./43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)（2026-12-05。依据更新日志和 GitHub Release rust-v0.174.0。Linux 上未登录的 `codex-cli 0.174.0` 核对了 `--cloud`、`--env` 和子命令列表。没有打开 Cloud 对话，没有新增图片）
- [Codex CLI 0.175.0：用 codex exec --cloud 跑云端任务并输出 JSON，/diff 看整个 worktree，插件可在 plugin.json 声明 hooks；旧 codex cloud / codex apply 已移除](./44-Codex-CLI-0.175-exec-cloud跑Cloud任务输出JSON与plugin-json声明hooks.md)（2026-12-10。依据更新日志 2026-12-09 和 GitHub Release rust-v0.175.0。Linux 上未登录的 `codex-cli 0.175.0` 核对了 `exec --cloud`、`--json`，以及 `codex cloud` / `codex apply` 已无法调用。没有打开 TUI，没有提交 Cloud 任务，没有新增图片）
- [Codex CLI 的 Agents 总览怎么管理：搜索归档对话，并在 0.179 稳定版置顶 Cloud 任务](./45-Codex-CLI-0.176与0.177-审批默认交回用户-Agents总览搜索归档对话与Cloud插件提及.md)（按 0.179.0 Release 更新 Cloud pin 的稳定版状态；本地只核对 CLI 版本，没有真实 Cloud 账号实测）
- [Codex dev box 怎么搭：用桌面端通过 SSH 连接远程 Linux 开发机，按官方 EC2 示例配置私有子网、Session Manager 和 Codex](./46-Codex-dev-box远程开发机-桌面端通过SSH连接私有EC2并安装配置Codex.md)（2026-12-11。依据官方 Set up a dev box 文档。没有创建 AWS 资源，没有连接远程主机，没有新增图片）
- [Codex CLI 预发行怎么设置推理强度：用 exec 帮助核对 --effort 在本地与 Cloud 的参数边界](./50-Codex-CLI设置推理强度回答详略与推理摘要.md)（在 macOS 核对了预发行和稳定版的帮助与拒绝行为，未运行 Cloud 任务）
- [Codex CLI 卡在 Running hook 怎么查：用 TUI 耗时定位慢钩子，区分主干预览与稳定版](./51-Codex-CLI-Running-hook耗时与报告日志排查.md)（上游主干源码与快照核对；未运行交互式慢 Hook）

## 待上线文章

- [Codex Cloud 如何预览 iPhone 和 iPad 应用：手机打开私有链接，哪些步骤仍需 Xcode](./67-Codex-Cloud预览iPhone和iPad应用-私有链接与Xcode边界.md)（2026-12-29 按 OpenAI 帮助中心 Using Codex Cloud 的 “Preview an iPhone or iPad app” 与 Cloud environments 整理；Plus／Pro／Business 且具备 Codex Cloud 访问权限，手机用拥有云环境的账号打开聊天里的私有链接，打开链接不是安装，原生构建签名安装仍需 Mac 和 Xcode；默认环境可用时可不选仓库直接开任务，可复用环境才创建并发布，文档未说明默认环境是否支持该预览。没有有权限的账号、没有登录 Cloud、没有在手机或平板上打开过预览链接，没有新增截图）
- [Codex TypeScript SDK 文件检查点：如何预览并撤销单轮改动，保留未提交草稿](./65-Codex-TypeScript-SDK文件检查点-预览与恢复单轮文件改动.md)（2026-12-28 按已合并 PR #71114 与固定提交 6c71cc9 的 README、fileCheckpoint.ts、测试核对。稳定版 npm latest 仍是 0.180.0，不带 runWithFileCheckpoint；实际 alpha 为 0.181.0-alpha.32。线程默认要求 Git 仓库（可用 skipGitRepoCheck 绕过），示例用一次性隔离 Git 目录并明确要求 apply_patch。检查点只覆盖成功父轮 file_change 的净变化；restore 没有可选子集参数，普通手改逐项列为冲突，但失败 patch、移动、含糊的 update→add 会让全部待恢复项冲突；写入失败会抛错，回滚也失败时为合并错误；同名 delete→add 能确认身份时不冲突，同一文件的别名按首次拼写只记一次。33 项离线模拟（原 21 项加新增 12 项）用实际 alpha 实现加假 RunResult 验证，未启动真实会话或请求模型，没有新增截图）
- [Codex Python SDK 流式输出为何有文字仍会失败：在 stream_text() 迭代中捕获 TurnFailedError](./66-Codex-Python-SDK-stream_text与TurnFailedError失败处理.md)（2026-12-28 按已合并 PR #71222 与固定提交 2c2394b 的 API 参考、api.py 的 TurnHandle、同步和异步客户端、test_stream_text.py 核对。整个 for／async for 外层捕获失败，error 可为 None；failed 会抛异常，completed 和 interrupted 都可能自然结束，不能据此判断完整成功。stream_text() 在开始迭代时自己发起并消费该轮，要终态必须在开始时改用 thread.run()／handle.run() 的 TurnResult.status，或只消费同一个 handle.stream() 并读 turn/completed 的 payload.turn.status，不能事后再 run 一轮追认。20 项离线模拟（原 6 项加新增 14 项）覆盖首片前失败、部分输出后失败、完成、中断、error 缺失、0.180.0 旧版对照、入口选择与异步 CodexError 分支；PyPI latest 0.180.0 仍不含这个异常分支，未安装主干或运行真实 app-server，没有新增截图）
- [Codex TypeScript SDK 为什么把进度当答案：主干如何选择 finalResponse 并避免流式重复](./63-Codex-TypeScript-SDK如何选择finalResponse与避免流式重复.md)（2026-12-27 按 PR #70977/#70987 与固定提交 19f38c9 的 thread.ts、appServerEvents.ts 核对；对照 0.180.0 与主干，说明有候选时返回待选文本、候选可为空串，只有完全没有候选才用默认空串，全空按 phase 优先级取最后一条、BOM 非空；按 turn/started 清集合并用 item/completed 的 raw.id 只防摘要重放。usage 用 this.total === emptyUsage 的引用判断是否缺失，显式全零更新仍是零用量、不是 null，先 8 后无更新仍为 8。改动尚未进稳定版（npm latest 仍为 0.180.0）；2026-12-27 核对时 npm alpha 渠道为 0.181.0-alpha.25，已含 #70977 的选择与去重以及 #70987 的 BOM 判空与 missingUsage；此前 0.181.0-alpha.24 是历史核验样本（判空仍用 text.trim()、无 missingUsage）。31 条离线模拟断言通过，其中 30 条针对新规则与新增行为、1 条是旧版对照，未安装或运行真实 SDK，没有新增截图）
- [Codex Python SDK 什么时候调用 steer 和 interrupt：等到 turn/started 再控制当前轮次](./64-Codex-Python-SDK等待turn-started再调用steer与interrupt.md)（2026-12-27 按 PR #70998 的 sync.py、async.py 与集成测试核对；只改示例和测试，不是新增 API，等 turn/started 后再 steer 或 interrupt。示例只查 None 并打印终态，failed 也能通过，completed／interrupted／独立后续轮 completed 才是测试断言；缺 started 但有完成会触发守卫，缺 completed 可能一直等待或传输报错。生成类型要求 item，示例 getattr 是防御写法，并导入 ThreadItem。11 条离线模拟断言通过，未启动真实 app-server 或发模型请求，没有新增截图）
- [Codex Sound 怎么用：给视频加音效、环境声和旁白，分清配乐与 MIDI](./62-Codex-Sound视频音效环境声旁白与配乐边界.md)（2026-12-25 按 OpenAI 帮助页、Release Notes 与 Sound System Card 整理。入口与套餐以帮助页为准；没有生成或试听音频，没有新增截图）
- [Codex CLI 怎么控制 service tier 和 Memories：--service-tier、--read-memories 与适用边界](./60-Codex-CLI-0.180-service-tier与read-memories-本地exec和review边界.md)（按 rust-v0.180.0 Release、PR #68914/#68947 与 0.180.0 帮助核对；本地核对 exec/review/fork/resume 帮助与拒绝信息，未登录、未发模型请求）
- [Codex Python SDK 结构化输出：主分支新增的 output_type、Pydantic 本地校验与失败处理](./61-Codex-Python-SDK-0.180-Pydantic结构化输出-output-type与校验.md)（按已合并 PR #70259 与官方 README/API 参考；截至 2026-12-24 PyPI 0.180.0 的 wheel 不含此参数，未安装或运行）
- [Codex Code Mode 工具目录怎么控制体积？主干复用命名空间说明并保留兼容分支](./56-Codex-Code-Mode工具目录命名空间说明去重.md)
- [Codex CLI 0.181.0-alpha.3 预发行版怎么核对：先确认渠道、版本标记与回退条件](./57-Codex-CLI-0.180.0-alpha.13预发行版核对与测试.md)（2026-12-23 按 rust-v0.181.0-alpha.3 与稳定版 rust-v0.180.0 的 Release 更新；Release 正文无功能说明，未安装 alpha）
- [Codex 本地 TUI 如何安全引用 Cloud 任务：检查设备选择记录与同一账号和工作区](./58-Codex-CLI本地对话提及Cloud任务与读取历史的授权边界.md)
- [GPT-Ada 与 OpenAI Voyager 是什么：合作准入、Codex 使用边界与官方披露范围](./59-GPT-Ada与Codex-Voyager漏洞研究流程与准入.md)（2026-12-21 官方介绍页；常青解释文，官方未披露的准入与公开调用信息按未确认处理，未实测）
- [Skydive 怎么用：在 Mac 上用语音或文字控制应用，并在动作进行时接管和纠偏](./47-Skydive怎么用-Mac桌面端语音文字控制应用并实时接管.md)（2026-12-15 按 OpenAI Skydive 文档整理。没有登录桌面端，没有实际操作，没有新增图片）
- [Windows 用 Codex CLI 打开 Cloud 对话：在实验性 /agents 入口选任务，并用 $ 区分三类 Skills](./48-Codex-CLI-Windows用agents打开Cloud对话并选择Skills.md)（Windows Cloud 账号与 TUI 待实测）
- [Codex CLI 0.178 的 exec --json 怎么接：区分工具事件、warning 和失败，不把中间输出当最终结果](./49-Codex-CLI-0.178-exec-JSONL工具事件警告与失败怎么区分.md)（已用合成 JSONL 检查解析与退出逻辑）
- [Codex CLI 0.179 的转录选择模式怎么用：Vim 式复制、整行 yank 与 Enter 打开链接](./52-Codex-CLI-0.179-转录选择模式Vim复制与链接打开.md)（Release 与上游实现核对；未完整实测跨页 yank 与外部链接打开）
- [Codex CLI 云端会话怎么分叉：按 ID 或最近会话开分支，新线程打不开时用 resume 恢复](./53-Codex-CLI云端会话分叉-查找会话与恢复新线程.md)（对比稳定版与预发行的命令入口；未连接真实 Cloud 会话）
- [Codex CLI 怎么导出完整对话：用 /export 保存或复制，并检查长会话分页有没有漏段](./54-Codex-CLI导出完整对话-export保存复制与分页检查.md)（按标签源码和上游测试核对分页修复；未运行交互导出）
