# 自动化与高级工作流

面向已经掌握基础使用方法，希望把 Codex 接入稳定流程的读者。

## 内容范围

- 多 Agent 分工与结果汇总。
- 定时任务和长时间运行的任务。
- 非交互模式和批处理。
- Codex SDK、App Server 和 GitHub Action。
- CI 环境中的认证、权限和结果输出。
- Hooks、Rules、Memories 和高级自定义。
- 自动化失败后的恢复和人工检查点。

## 已上线文章

- [Codex 任务结束时捕捉可复用素材：用 AGENTS.md 规则和 Stop Hook 生成素材候选](./01-Codex在任务结束时捕捉可复用素材.md)
- [Codex 跨会话协作：开新会话交接任务、带上下文派生，不再靠复制粘贴](./02-Codex跨会话协作功能.md)
- [Codex CLI 管理多条任务线：resume 恢复长任务、fork 分支、归档与交接，补上 Agents 总览里搜索、只读查看和恢复已归档对话](./03-CodexCLI管理多条任务线.md)
- [Codex 长任务工作流：主任务定方向，/side 讨论、Subagents 分担、独立审查，最后留交接记录](./05-Codex长任务工作流.md)
- [Codex 任务收尾怎么做：AGENTS.md、Memories 与 Markdown 交接记录各管什么](./06-Codex任务收尾系统.md)
- [Codex 自动化与 CI：0.169 起未信任目录要加 --trust，否则 exec 不会加载项目配置和 MCP](./07-Codex自动化与定时任务-从手动流程到稳定执行.md)
- [Codex Goal 模式怎么跑长任务：补上 /goal 单独启动，以及 exec 等待后续轮次的边界](./08-Codex使用Goal模式运行长任务.md)（补上 CLI 交互启动与 exec 后续轮次边界）
- [Codex 使用 Subagents 并行处理任务：/subagents、继承沙箱，和主会话怎么分工](./09-Codex使用Subagents并行处理任务.md)
- [Codex Worktree 教程：用 Git worktree 并行跑多个任务，并把结果交回本地（Handoff）](./10-Codex用Worktree并行运行多个任务.md)（2026-12-08 按 Worktrees 文档重核。手机不在本地跑 worktree；不能再从项目菜单新建永久 worktree。没有登录桌面端，没有新增图片）
- [Codex Hooks 入门：补上后台 async hook、PreModelRequest／PostModelRequest 和过大输出的处理，再写 PreToolUse 与 Stop](./11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)
- [Codex Memories 记忆功能：开启方式、存储位置（memories 与 memories_v2）、/memories 按对话控制与额度](./12-Codex-Memories记忆功能-开启方式-存储位置与按对话控制.md)
- [Codex Rules 怎么写：用 prefix_rule 设置命令白名单和黑名单](./13-Codex-Rules命令规则-用prefix_rule控制沙箱外命令.md)
- [Codex 访问令牌和服务账号：在 CI 和定时任务里不用浏览器登录运行 codex exec（Business / Enterprise）](./14-Codex访问令牌与服务账号-CI和定时任务免浏览器登录.md)
- [Codex 任务完成通知：0.168 起可选 osc777，审批通知会显示更长的命令预览](./15-Codex任务完成通知-tui.notifications与notify脚本.md)
- [Codex GitHub Action 防提示注入：从 openai/codex 的 Issue 机器人漏洞看 allow-users、safety-strategy 与不可信输入](./16-Codex-GitHub-Action防提示注入-allow-users与safety-strategy.md)
- [Codex Computer History 怎么用：开启条件、记录什么不记录什么、数据存在哪、怎么暂停和清除](./17-Codex-Computer-History怎么用-开启条件-记录什么-本地存储与隐私控制.md)（2026-11-28。按 Computer History 与 Memories 页整理。没有登录桌面端，没有配图）
- [Codex Persistent mode 找不到 ∞ 按钮怎么办：桌面端、CLI 与 IDE 的 /goal 有什么不同](./18-Codex-Persistent-mode怎么用-GPT-6.3-Astra开启无穷按钮-persistent与goal及Resting等待.md)（2026-12-29 加厚，保留原 id、路径、URL、首发日期与 seo_title：按 Long-running work 与桌面端 Slash commands 重核开关默认关闭、Settings > General 开关、选 GPT-6.3 Astra 后点 ∞、推理强度固定；桌面端 `/goal` 与 `/persistent` 在支持的模型上都打开 Persistent mode，CLI 与 IDE 官方只写 `/goal` 启动 Goal mode，不据模型目录推断绝对不支持。区分 Resting 等待与停滞，说明官方未单独写退出方法；按 Models 页补桌面端 Codex 的 Power 滑块→ Advanced 选具体模型或推理强度。`tested_cli_version: 0.177.3` 是 2026-12-12 历史记录；本次未登录桌面端、未重跑 CLI、未开 Persistent mode，没有新增图片）
