# 插件工作流

介绍如何把 Skills、MCP 和外部工具组合成可安装、可复用的工作流。

## 内容范围

- 插件与 Skill、MCP 的关系。
- 浏览、安装、启用、调用和卸载插件。
- plugin.json 和 marketplace.json。
- 创建本地插件并进行验证。
- 团队分享和版本维护。
- 插件权限、数据共享和风险检查。

## 已上线文章

1. [在 Codex 中连接 Notion：先限授权范围、用测试页验证读取，再把调研写入数据库](./01-Codex连接Notion并写入数据库.md)
2. [Codex 生成文档、表格、幻灯片和 PDF：桌面端预览与批注、官方用例里的 Skill，以及交付前怎么验收](./02-Codex文档交付工作流.md)
3. [Codex 内容生产工作流：先建工作目录、交事实表再写稿，逐轮审校，并把发布数据带回下一轮选题](./03-Codex内容生产工作流.md)
4. [Codex 插件入口怎么用：安装后分别检查本地会话和 Cloud 会话](./04-Codex插件入口与工作流.md)
5. [Codex 从 GitHub Issue 到 Pull Request：云任务、@codex review、Security Review 与自动审查一篇讲清](./05-GitHub插件实战-从Issue到PullRequest让Codex跑完整流程.md)
6. [Codex 插件怎么提交到公开目录？从 ZIP 自动检查到人工审核，分清改 Skills 和更新远程 MCP 的流程](./06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md)（2027-01-01 按官方提交与打包文档核对：公开包当前不接受 lifecycle hooks 或 apps／.app.json 引用；固定 URL 的 MCP 只支持 none／oauth／mixed，初次 MCP 审核要五正例、三反例、录像和发布说明，凭据只进安全评审表。同 URL 同认证的普通工具变化可按工具扫描，URL 或认证变更新 ZIP 暂存并发布；任何暂存 MCP 更新发布后 OAuth 用户都须重连，合格暂存工具一起切换。隔离 CLI 0.179.0 从统一路径的仓库根最小样例回读 marketplaceName、pluginId 和 local；另一份带 1.0.0 的 portable 清单装为 1.0.0，没有上传、提交审核或新增图片）
7. [Codex 安装 Superpowers 插件：让 Codex 按“先问需求、再写计划、测试先行”的流程干活](./07-Codex安装Superpowers插件-需求计划TDD工作流.md)
