# 图解与速查

把已经在正文中验证过的概念、步骤和判断整理成便于查阅的图表。

## 内容范围

- App、CLI、IDE 和 Cloud 对比。
- Skill、Plugin、MCP、AGENTS.md 关系图。
- 权限、沙箱和审批模式速查。
- config.toml 常用配置说明。
- 任务开始前、修改后和发布前检查表。
- 常见命令、目录位置和故障排查流程图。

速查内容必须能回链到详细文章或官方来源，不能脱离依据单独给结论。

## 已上线文章

- [Codex CLI 终端界面设置速查：分别配置会话宽度、窗口标题和状态栏](./03-Codex-CLI终端界面设置速查-主题补全编辑器状态栏与改键.md)
- [Codex CLI 命令速查：更新 /statusline 的 MCP 页脚、/status 月度支出与 exec resume/fork 的参数承接](./01-Codex-CLI命令速查-子命令与启动参数.md)
- [Codex config.toml 常用字段与环境变量速查：按现行 Configuration Reference 补上 tui.max_conversation_width 等界面字段，并标出 -c / --config 已弃用](./02-Codex-config.toml常用字段与环境变量速查.md)
- [Codex 术语表：官方 111 个术语中英对照，按用途分组并附对应中文教程](./04-Codex术语表-官方术语中英对照与对应教程.md)
- [Codex IDE 扩展设置速查：chatgpt.* 编辑器设置、命令快捷键绑定，和 config.toml 各管什么](./05-Codex-IDE扩展设置速查-编辑器设置-命令快捷键与config.toml分工.md)

## 待上线文章

- [Codex CLI 侧栏按 f 定位什么：文件预览与当前文件夹的区别](./06-Codex-CLI侧栏文件打开与系统定位速查.md)（2026-12-27 补主分支 PR #70989 的文件夹动作（已见于 0.181.0-alpha.25 预发布，0.180.0 稳定版没有）：页脚与 f，macOS 在 Finder 显示选中子项或空目录自身、不承诺进入目录，Windows／Linux 才是打开目录；列表键优先、目录被替换会失效。目录内一般增删改通常不改变目录身份，但 macOS 当前选中子项若在交接给 Finder 前消失，动作仍可能失败。另厘清 0.179.0 的 macOS Reveal 走 NSWorkspace，`/usr/bin/open -R` 是 0.180.0 的改动；WSL／远程边界与只对 Linux 生效的两个 display 判空均保留。`tested_cli_version: 0.179.0` 是文件动作的旧记录，不是目录实测；未在真实 TUI 实测，没有新增截图）
