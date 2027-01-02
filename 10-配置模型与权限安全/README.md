# 配置、模型与权限安全

集中说明 Codex 的配置入口、模型选择和执行边界。

## 内容范围

- config.toml 的位置、优先级和常用字段。
- 模型、推理强度、输出详细程度和配置 profile。
- 身份认证和凭据保存方式。
- 沙箱模式、审批策略和目录权限。
- 网络访问、搜索和外部连接。
- Token、密钥和敏感文件保护。
- 个人、项目和团队配置的区别。

## 已上线文章

- [Codex 模型怎么选：GPT-6.2 Sol 起步、复杂项目试 GPT-6.3 Astra，以及 GPT-5.6 Sol、Terra 退役后旧线程怎么处理](./01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)
- [Codex 与 Claude Code 怎么选：按编码任务、模型入口和上下文比较](./02-Codex与其他编程模型比较.md)（2026-12-28 按 OpenAI Model selection、Models、ChatGPT 帮助页与 Anthropic 模型文档核对：GPT-6.2 Sol 作为多数任务起点，GPT-6.3 Astra 在选择器可见时试复杂项目，日常小修复三档为 Luna Low／Terra Low／Sol Low；Codex 默认窗口分别为 500k／272k，model_context_window 上限为 872k；Claude Code 别名随提供商和版本变化，Anthropic API 当前 Opus／Sonnet 5.6、Haiku 5.5，云商表为 Opus 5.6／Sonnet 5.6／Haiku 4.5，gateway 的 Haiku 先看是否提供 4.5，否则 v2.1.354+ 才取最新可用，文档标明 1M context／128K output；Chat 与 Work 合并在 Pro 和合资格自助 ChatGPT Business，合资格 Enterprise 由所有者 opt-in beta。保留原 id、路径、URL 与首发日期；没有登录、模型请求、账号选择器或真实跑分，没有新增截图）
- [Codex 桌面端设置怎么调：权限模式、个人指令与 Memories、Follow-up behavior](./03-Codex桌面端协作设置.md)
- [Codex config.toml 配置指南：配置层级、-c 临时覆盖、Profile 文件和生效检查](./04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)
- [Codex 沙箱与主机权限风险：git show 白名单逃逸复盘，和现在怎么用权限、Rules、Hooks 防](./05-Codex沙箱与主机权限风险.md)
- [Codex AGENTS.md 怎么写：项目规则继承、验收标准，以及和 Memories、Skills 怎么分工](./07-AGENTS.md怎么写-项目规则继承关系与验收标准.md)
- [Codex 用量额度怎么看：区分 5 小时与每周限制、Fast 倍率和 Business 席位规则](./08-Codex用量额度怎么看-5小时与每周限制-Fast倍率与credits.md)（2026-12-27 按帮助中心与 Pricing 更正，保留原网址、id、SEO title 与发布日期：新建 Business 工作区双倍每周内含的窗口是 2026-11-23 至 12-07，不是 11-30；合资格 Standard／Premium 席位及截至 12-31（含当天）加到该新建工作区的合资格席位适用至 12-31，Standard 的 5 小时限制仍在；Fast 按 Standard 费率是另一条规则，覆盖新、已有和重新激活的工作区，不含 Ultrafast、不是免费，Business 能否用 Ultrafast 要另核资格。Usage limit resets 的 Available 是可兑换的 banked reset、History 只显示过去 30 天的 banked reset 活动（`Reset received`／`Reset used`，不含付费即时重置与 global 重置）；周重置日只在被覆盖的周额度真正被恢复时才可能改变，周额度已满（100%）时 banked reset 不重启周周期（官方周剩 100%、5 小时剩 10% 的例子），此前付费买过的即时重置则立刻刷新覆盖项并影响之后的周重置、购买现已暂停；补上 Help 20001498、11369540 的准确直链；另补 Help 20001730《Support for ChatGPT and Codex usage on personal plans》的个人计划 Support 边界：可解释 Settings → Usage 面板并调查账单或到账问题，不能逐条任务核查消耗超出预期。两张旧图下都有正常渲染的历史图注，首图旧 Chat 不计入当前共享池口径。另更正 Ultrafast 的 credits 3 倍截至 2027-02-28 含当天、闪电图标、即时重置购买暂停、Pro 200 的 ChatGPT Sol Work／Codex Sol 名称、Voice 连接与模型任务分计，以及 Help 12642688 的当前标题；补回 11/24 的 `--help` 历史记录，并同步 10/32 标题与最后 48 小时例外。仅核官方页面，未登录、未消费、未查看 Usage 面板，没有新增截图）
- [Codex Windows 沙箱启动失败怎么查：验证 MXC、读懂退出码，区分旧版设置错误](./09-Codex-Windows沙箱-启用MXC与elevated-unelevated回退.md)（2026-12-25 按 Windows sandbox 文档、rust-v0.180.0 的 mxc-sandbox README 与上游 issue #70459/#70607 补启动失败诊断；本机只在 macOS 核对了 0.179.0 的 `codex sandbox --help`，没有 Windows 实机）
- [Codex Daybreak Blue 怎么用：申请 Trusted Access、App 开关与 CLI 排障](./10-Codex-Daybreak-Blue申请开启与排障.md)（2026-12-23 按 Help Center overview 现行条款复核个人/API 授权边界、Blue/Red 模型表、Responses API 默认计划与 App 开关计划；CLI 专项页、管理员菜单与生效时长未重新实测）
- [Codex 自定义模型提供商：在终端里添加供应商，登录时用设备码对接网关](./11-Codex自定义模型提供商-model_providers与openai_base_url.md)
- [Codex 使用 GPT-6.1 Terra：GPT-6.2 Sol 成为默认后，Terra 还适合哪些任务、怎么切换，额度和 Sol、Astra 怎么比](./14-Codex使用GPT-6.1-Terra-适用任务-切换方法与额度.md)
- [Codex 防范 AGENTS.md 投毒：别在 Downloads 目录启动，5 分钟自查 config.toml 和 MCP](./15-Codex防范AGENTS.md投毒-Downloads目录风险与config.toml自查.md)
- [Codex 提示 API 组织已领取 ChatGPT 赠送额度怎么办：先核对账号，再决定是否取消权益](./16-Codex与ChatGPT订阅API额度-Pro和Business每月额度怎么领能不能用在Codex.md)（2026-12-29 改写，保留原 id、路径、URL、首发日期与 seo_title：按 Help Center、开发者文档与 Authentication 区分 ChatGPT 账号、接收赠额的 API 组织与项目 API Key；官方公开文档没有逐字解释 `this organization cannot be used for Codex usage`，不编对应表。纠正旧文「换组织只能联系客服」的说法：取消前先核对订阅／工作区与新 API 组织的所有权和账单管理权限，余额到 API Platform 的 Credit grants 查、续费日到 ChatGPT 订阅或工作区账单查，续费前 Cancel benefit，本期赠额分配周期结束后才能重新关联，未用赠额立即作废、已购 API 额度与订阅不受影响，年付 Business 可能等到年度续费；补首次领取的两条官方路径。未登录、未领取或取消权益，没有新增截图）
- [Codex 用量上调：Pro 100 和 Pro 500 翻倍、Pro 200 取消降额、Business Premium 也在内，怎么确认你的额度变了](./17-Codex用量上调-Pro100与Pro500翻倍-Pro200取消降额.md)
- [Codex 网页搜索设置：区分交互式 --search 与预发行 exec --web-search，核对四种模式和适用范围](./18-Codex网页搜索设置-cached-indexed-live与allowed_domains.md)（实测稳定版与预发行参数边界；未运行实际搜索）
- [Codex IDE 扩展安全自查：Cursor 扩展市场出现 Claude Code 后门后，怎么确认你装的是官方 openai.chatgpt](./19-Codex-IDE扩展安全自查-确认官方openai.chatgpt与扩展投毒防范.md)
- [ChatGPT 和 Codex 共用额度时，Instant、语音和 dot 任务怎么算？](./20-Codex和ChatGPT用量合并-12月起共用额度按token计算.md)（2027-01-02 原位改写，保留原 id、路径、URL 与首发日期：按帮助中心 20001625、20001733、11369540 分套餐与席位重述共享额度——Plus（共享额度）与合资格自助 Business Standard 看 5 小时 + 每周，Pro 100/200/500 与 Business Premium 只看每周，Legacy Business Codex 席位从首个计费请求起用工作区 credits，不向 Enterprise 外推；Instant 文本含搜索、问上传文件和 Python 不扣，但文件上传与存储限制独立，语音、生图、更高推理和 deep research 可能计入；dot 自身目前不扣，代开 ChatGPT/Codex 任务计。未登录、未查 Usage、非账单实测，没有新增截图）
- [Codex 内置浏览器本地文件读取风险：EMBRACE 漏洞修复前，别打开不可信的本地 HTML](./21-Codex内置浏览器本地文件读取风险-EMBRACE自查与防护.md)
- [Codex 插件和 Hook 自查：第三方应用自动安装后，怎么查 config.toml、信任记录和 MCP](./22-Codex插件与Hook自查-第三方应用自动安装与信任记录.md)
- [Codex 对话会被用来训练吗？个人偏好、反馈和 Daybreak Blue 的例外](./23-Codex对话会被用来训练吗-数据控制与Include-environments.md)（2027-01-02 原位改写，保留原 id、路径、URL 与首发日期：个人 ChatGPT 账号的模型训练偏好适用于 Codex 对话，Improve the model for everyone 与 Privacy Portal 二选一即可，退出只针对新内容、不删除历史；个人主动反馈仍可能让整段对话进入训练；Business/Enterprise/Edu 默认不训练，Enterprise/Edu 另约、Business 需 opt in；个人账号的 Daybreak Blue 模型改进设置单独且默认开启，安全分类器标记的互动仍可能用于改进防护。删去旧版「另关 Include environments」的要求，也不断言该开关已消失。未登录、未改设置，没有新增截图）
- [Codex 用 GPT-6 Cyber 与 Daybreak Red：准入、和 Astra / Blue 的分工，以及安全研究边界](./24-Codex用GPT-6-Cyber与Daybreak-Red-准入与边界.md)
- [Codex 套餐用在第三方工具：Sign in with ChatGPT 连接 OpenCode、Kilo Code、Warp 等，额度怎么算、怎么限额](./25-Codex套餐用在第三方工具-Sign-in-with-ChatGPT与App-limits.md)
- [Codex 网络权限怎么配：permission profiles 的联网开关、network_proxy 域名白名单与本地服务访问](./26-Codex网络权限-network_proxy域名白名单与本地服务访问.md)
- [Codex 常驻 Agent 怎么上锁：照 OpenAI 内部 OpenClaw 部署配 requirements.toml、权限 profile 与 Auto-review](./27-Codex常驻Agent安全加固-照OpenAI的OpenClaw部署配requirements.toml与权限profile.md)
- [Codex 内置浏览器企业策略：用 MDM 下发 Chrome 策略，Windows、macOS、Linux 三种位置与 chrome://policy 核对](./28-Codex内置浏览器企业策略-用MDM下发Chrome策略并在chrome-policy核对.md)
- [Codex 用 GPT-6.2 Astra 和 Sol：怎么选、怎么切换，GPT-6.3 Astra 推出后怎么分工，Ultrafast 与额度怎么算](./29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)（2026-12-13 更新。没有配图）
- [Codex 沙箱怎么工作：拆解 OpenAI 官方《Inside the Codex sandbox》，:workspace 权限 profile 默认放行什么、拦住什么，三个系统分别怎么执行](./30-Codex沙箱怎么工作-拆解OpenAI官方文章-workspace权限profile与三系统实现.md)
- [Codex sandbox 命令：用权限 profile 在沙箱里试跑任意命令，验证 profile 拦不拦得住，并给 MCP 服务器套上沙箱](./31-Codex-sandbox命令-用权限profile测试脚本和MCP服务器的沙箱.md)
- [Codex 额度重置怎么用：banked reset 到期前 48 小时的兑换门槛与刷新时间](./32-Codex额度重置怎么用-banked-reset在哪看怎么兑换与刷新时间变化.md)（2026-12-26 按帮助中心、Developer commands 与 Slash commands 重写，保留原网址、id、SEO title 与发布日期；区分两种免费重置与已暂停的付费即时选项，写明普通时期与最后 48 小时的手动门槛、助手条件、各端入口和覆盖项。未登录或兑换，没有新增图片）
- [Codex Auto-review 怎么用：为本地 exec 恢复指定审批审阅者，分清 user、auto-review 与旧参数冲突](./33-Codex-Auto-review怎么用-哪些审批会交给审阅者-拦什么-被拒绝后怎么办与策略调整.md)（实测预发行旗标及旧旗标冲突；未恢复真实会话）
- [Codex 下线 GPT-5.6 Sol 和 Terra：选择器里已经没有，12 月 23 日起旧线程自动换到 GPT-6.2 Sol 和 GPT-6.1 Terra，怎么提前迁移](./34-Codex下线GPT-5.6-Sol和Terra-12月23日旧线程自动切换与提前迁移.md)（2026-12-04 按 Changelog、Models、Model Release Notes 和 Pricing 整理；2026-12-22 复核退役时间点、映射、例外和标准速度费率，并补回提前迁移的单次验证步骤。Linux 上未登录的 codex-cli 0.173.0 只核对过 -m/--model 的帮助，没有打开选择器，没有发模型请求，没有新增图片）
- [Codex 企业部署怎么选：通过网关还是直连模型提供商，一台试点客户端验证后再用托管配置下发](./35-Codex企业部署怎么选-网关与直连模型提供商试点验证与托管配置下发.md)（2026-12-09 按 Advanced deployments、Connect to a gateway、Roll out a gateway、Gateway compatibility 和 Managed configuration 整理。没有企业网关，没有登录，没有新增图片）
- [Codex 用 GPT-6.3 Astra：在模型选择器或 /model 里切换，CLI 0.177.3 起成为内置默认模型，用量约为 GPT-6.2 Astra 的 3 倍，并支持直接理解音频和视频](./36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)（2026-12-12。依据 OpenAI 发布文、What's new、Models、Pricing 和 GitHub Release rust-v0.177.3。Linux 上未登录的 codex-cli 0.177.3 只核对了内置模型目录，没有登录，没有新增图片）

## 待上线文章

- [Codex 本地会话日志谁能读？Unix 新建文件权限与旧记录核对](./37-Codex本地会话日志权限-Unix新建文件与旧记录核对.md)（2026-12-26 按 openai/codex PR #70646、alpha.23 源码与上游测试断言、Rust 和 Linux 手册整理；区分创建请求、实际权限与逐级访问。未启动真实 Codex 会话，未读取会话内容，没有新增截图）
- [Codex 桌面端 Git diff 公开报告与隐私政策有什么区别？数据发送、分析统计和模型训练](./39-Codex桌面端Git差异报告-遥测与训练偏好的边界.md)（2027-01-02 按 Clark Holton 于 2026-12-31 在 Mooth 博客发表的第三方文章、openai/codex 用户 jimmykane 于 2026-12-31 提交的 issue #71902 与两条 Hacker News 投稿，对照 Configuration Reference 的 analytics.enabled / otel.metrics_exporter、Advanced Configuration 的 Metrics 与帮助中心训练偏好整理；只记报告存在，不述技术细节，不据此推断训练、修复或外推到桌面端全部行为。未复现，没有新增截图）
- [为什么 ChatGPT 能选的模型在 Codex 里看不到？客户端、工作区与 API 项目的权限边界](./40-Codex模型可用性-客户端工作区与API项目的区别.md)（2027-01-02 按 Workspace model availability、Authentication、Models 与 Roles and workspace permissions 整理：模型访问按产品表面与登录方式分别判断，ChatGPT 登录看工作区、角色和具体客户端支持，API key 看对应组织与项目，Codex cloud 是托管工作流；起始默认值不是权限，config.toml 不授予访问，权限 profile 不能授予模型访问，模型访问也不能放宽沙箱和审批。未登录、未调用模型、未复制模型目录，没有新增截图）
