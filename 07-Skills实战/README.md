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

- [用 Codex 和 img-convert Skill 批量转 WebP：先用 dry-run 核对文件清单，再逐张检查尺寸和体积](./03-批量图片压缩与格式转换Skill.md)（2027-01-01 分开核对仓库 main 的 v2／2.0.0、npm latest 1.0.4，固定标签 v1.0.4 的 SKILL.md 提交 `fbbd16b0` 与 npm 包 1.0.4；一次性 `mktemp` 目录中核对 Darwin arm64、Node 24.21.0、npm 11.19.0、Sharp 0.34.5、libvips 8.17.3、webp 1.6.0，并校验版本回读。全新 LCG 种子三图先 dry-run，三项、输出 0 文件；实转前脚本按归一化小写比较路径，拒绝同名 x.png／x.webp 共用一个输出、只差大小写的等价路径和已有目标；写入块内重新预演，核对退出码、stdout 非空、输出目录仍为空、与已确认计划逐字节一致并再次预检，任何一步失败即停。实转后用脚本核对计划、结果和实际文件逐项存在。正常三张为 3／3／3，尺寸不变、原图 SHA-256 不变，透明分界两像素 alpha 仍为 220／64、RGB 有小幅变化，两张 PNG 减少 75.1%／95.9%，96→812 字节。另区分 glob 多匹配数组、单匹配 glob 与单文件对象以及带 index 的 batch，并记录无匹配退出 1、空 stdout 与 stderr。Codex 0.179.0 的空白环境只发现 Skill 名称和路径，未调用模型；旧 05 含未脱敏邮箱已撤下引用和直链待维护者裁遮，其余七图与旧数字只列历史。真实 Codex 调用、预检和结果脱敏实拍仍待维护者补）
- [从零创建 Codex Skill：$skill-creator 或手写 SKILL.md，测试触发、禁用和打包](./04-从零创建Codex-Skill.md)
- [Codex 用 Record & Replay 录制可复用 Skill：官方入口、录制步骤和 macOS 前提](./05-Codex用Record-and-Replay生成可复用Skill.md)
- [Codex 检查 PHP2Shell 漏洞：安装 OpenAI 官方 php2shell-checker Skill](./07-Codex检查网站是否受PHP2Shell漏洞影响-官方php2shell-checker-Skill.md)
- [Codex 安装 Hallmark 设计 Skill：50 套主题加浏览器检查，让页面少点 AI 模板味](./08-Codex安装Hallmark设计Skill-让页面少点AI模板味.md)（第三方项目 Nutlope/hallmark，Together AI 维护，不是 OpenAI 官方 Skill）
- [Codex 安装 Modern Web Guidance 插件：Chrome 团队出品，让 Codex 写前端时用现代 Web API，不再堆旧 JavaScript](./09-Codex安装Modern-Web-Guidance插件-让前端代码用现代Web-API.md)
- [Codex 自定义提示词已弃用：把 ~/.codex/prompts 里的 /prompts 斜杠命令迁移成 Skills](./10-Codex自定义提示词已弃用-把prompts斜杠命令迁移成Skills.md)
- [Codex 用 Evals 系统测试 Skill：先定义成功标准，再用 codex exec --json 做确定性检查和量表评分](./12-Codex用Evals系统测试Skill-先定义成功标准再用codex-exec-json做确定性检查与量表评分.md)
