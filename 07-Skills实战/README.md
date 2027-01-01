# Skills 实战

把反复执行的任务沉淀成 Codex 可以理解和复用的工作方法。

## 内容范围

- Skill 是什么，什么时候值得创建。
- SKILL.md 的结构和 description 写法。
- 显式调用、隐式触发和触发边界。
- references、scripts 和渐进式加载。
- 创建、测试、调试、更新和分享 Skill。

所有 Skill 教程都应提供文件结构和实际调用结果。

已经上线的 Skill 实操文章归入[真实案例复盘](../14-真实案例复盘/)，本辑后续用于发布 Skill 原理、编写、触发和调试教程。

## 已上线文章

- [用 Codex 和 img-convert Skill 批量转 WebP：先用 dry-run 核对文件清单，再逐张检查尺寸和体积](./03-批量图片压缩与格式转换Skill.md)（2027-01-01 分开核对仓库 main 的 v2／2.0.0、npm latest 1.0.4，固定标签 v1.0.4 的 SKILL.md 提交 `fbbd16b0` 与 npm 1.0.4、Sharp 0.34.5、Node 24.21.0；临时安装并复跑同一种子三图，dry-run 退出 0、三项且输出为空，实际退出 0、三项且失败 0；尺寸不变，透明分界两侧 alpha 220／64 保留但 RGB 有损，原图哈希不变，96→812 字节。Codex 0.179.0 的空白环境仅发现固定 Skill，未向模型发请求；真实 Codex 调用及脱敏结果仍待维护者补，旧截图与旧样本只列历史）
- [从零创建 Codex Skill：$skill-creator 或手写 SKILL.md，测试触发、禁用和打包](./04-从零创建Codex-Skill.md)
- [Codex 用 Record & Replay 录制可复用 Skill：官方入口、录制步骤和 macOS 前提](./05-Codex用Record-and-Replay生成可复用Skill.md)
- [Codex 检查 PHP2Shell 漏洞：安装 OpenAI 官方 php2shell-checker Skill](./07-Codex检查网站是否受PHP2Shell漏洞影响-官方php2shell-checker-Skill.md)
- [Codex 安装 Hallmark 设计 Skill：50 套主题加浏览器检查，让页面少点 AI 模板味](./08-Codex安装Hallmark设计Skill-让页面少点AI模板味.md)（第三方项目 Nutlope/hallmark，Together AI 维护，不是 OpenAI 官方 Skill）
- [Codex 安装 Modern Web Guidance 插件：Chrome 团队出品，让 Codex 写前端时用现代 Web API，不再堆旧 JavaScript](./09-Codex安装Modern-Web-Guidance插件-让前端代码用现代Web-API.md)
- [Codex 自定义提示词已弃用：把 ~/.codex/prompts 里的 /prompts 斜杠命令迁移成 Skills](./10-Codex自定义提示词已弃用-把prompts斜杠命令迁移成Skills.md)
- [Codex 用 Evals 系统测试 Skill：先定义成功标准，再用 codex exec --json 做确定性检查和量表评分](./12-Codex用Evals系统测试Skill-先定义成功标准再用codex-exec-json做确定性检查与量表评分.md)
