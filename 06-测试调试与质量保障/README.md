# 测试调试与质量保障

代码能生成不等于任务完成。本栏目关注如何证明修改有效，并降低回归风险。

## 内容范围

- 读取报错、日志和调用栈。
- 复现问题并定位原因。
- 单元测试、集成测试和端到端测试。
- Lint、类型检查、构建和回归验证。
- 使用浏览器和开发者工具检查前端效果。
- 识别不稳定测试和缺失测试。

## 已上线文章

- [用 Codex 给旧 CLI 补行为回归测试：固定退出码、stdout 和 stderr](./06-用Codex给旧CLI补行为回归测试-退出码stdout与stderr交付验收.md)
- [Codex 做上线前端到端验收：用浏览器扩展接管已登录的浏览器，按测试用例逐条取证](./01-Codex做上线前端到端验收.md)
- [Codex Security CLI 报告怎么看：判断优先级、审阅修复与回归验收](./02-Codex-Security-CLI本地扫描仓库漏洞.md)（2026-12-29 核对官方审阅建议；以虚构案例说明优先级、修复审阅和回归验收，未运行 CLI）
- [Codex 自动排查性能回归：拆解 OpenAI 的 Performance Factory，把排查流程写成 Skill、告警自动开任务、部署后再复核](./03-Codex自动排查性能回归-拆解OpenAI-Performance-Factory.md)
- [Codex Security 接入 GitLab CI/CD：先跑只扫描的流水线，再按扫描档位、门禁和自动修复合并请求来配置](./04-Codex-Security接入GitLab-CI-先跑只扫描流水线再配扫描档位门禁与修复合并请求.md)
- [Codex 排查线上告警：照 OpenAI 生产监控做法给只读权限、带证据提根因假设、提有界修复并人工批准后验证恢复](./05-Codex排查线上告警-只读取证-根因假设-有界修复与恢复验证.md)

## 待上线文章

- [Codex 说网站文件已上传，为什么页面没变？用 cPanel 核对压缩包、目标目录和线上版本](./08-Codex网站文件上传验收-核对cPanel目标目录与线上版本.md)（2026-12-30 按 OpenAI Browser、cPanel Domains 与 File Manager 文档整理，区分生成、送达、解压和网页可见；从 Domains 对应域名行的 Document Root 路径或房屋图标进入并确认当前目录，File Manager 的 Settings 选默认目录会保存、不是只读；Search、View 只读，Extract 是另需授权的写入，ZIP 暂存目录不等于解压目标；issue #71650 是 Linux App 的单个用户报告，未复现。OpenAI Browser 文档明确内置浏览器不能自动上传文件；整站不可达先查域名、托管和 DNS／CDN，只有怀疑 Codex 本身才看 OpenAI 服务状态；本文没有 cPanel 账号、没有上传或改生产站，没有新增截图）
- [用 Codex 和 git bisect 定位回归：在独立工作树找出第一个出错的提交](./07-用Codex和git-bisect在独立工作树定位回归提交.md)（2026-12-27 在 macOS 的 git 2.39.5 上用离线小仓按修订步骤重跑：判定器写到检出目录外并直接读源码 `compile()`／`exec()`；先保存判定器再复验，端点只接受 good=0、bad=1，缺脚本退出 2、125、126/127/128 等一律停止。实测 125 跳过缺模块、126/127 初始中止与中间返回 127 的误判、GGGGBBBBB 单调例只报 c4、非单调 GGGBGGGBB 整段漏 c3 而分区间找到 c3/c7、父子复验、手动二分、log／replay、reset 与 worktree 清理。没有用真实 Codex 会话或真实项目，没有新增截图）
