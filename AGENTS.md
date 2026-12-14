# Codex 知识库维护规则

本文件用于指导 Codex 和其他 AI 助手维护这个公开知识库。

## 修改前

- 先阅读根目录 `README.md`、`学习路线.md` 和目标目录的 `README.md`。
- 保留中文目录和现有编号，不随意重命名或移动文章。
- 一次任务只修改与当前主题相关的文件。
- 不把聊天记录、内部排期、老板要求、未发布公众号原稿或私密配置写入仓库。

## 内容标准

- 官方结论必须能够回链到 OpenAI 官方资料。
- 社区项目必须标明第三方身份，并检查仓库、更新时间、许可证、权限和安装方式。
- 实操文章必须区分已验证步骤和待验证内容。
- 不夸大 Codex 能力，不编造运行结果、报错、截图或用户反馈。
- 不把知识库文章写成公众号式悬念文章，标题应清楚说明主题。
- `title`、`seo_title`、H1 和目录、正文里引用的文章名不加「（2026-11 更新）」「（0.169.0 更新）」「（0.164.0 实测）」这类日期或版本标记。更新日期写在 `date_modified`，验证版本写在 `tested_cli_version`，网站会在文章信息栏显示。正文小节里说明某一步在哪个版本实测过，可以照常写。
- 提交 PR 前运行 `node .github/scripts/check-title-markers.mjs`，它会列出带标记的文件和行号；PR 上的「内容检查」也会跑同一个脚本，不通过时先修再合并。
- 兼顾常见 Markdown 渲染器：加粗标签后的冒号放在标记外，例如 `**更好的做法**：正文`。不要把冒号包在加粗范围内后直接连接正文。

## 推荐文章结构

1. 这篇文章适合谁。
2. 你会学到什么。
3. 一句话结论。
4. 基础概念或准备条件。
5. 操作步骤或示例。
6. 如何验证结果。
7. 常见问题与限制。
8. 下一步学习。
9. 参考资料。

这组结构是编辑检查清单，不要求每篇文章使用相同的九个 H2。解释、操作、排障、案例和参考文章应按各自任务组织章节；摘要、适用人群和下一步可以合并，避免重复。

- 解释型：直接回答问题 → 判断或比较 → 具体例子 → 适用边界 → 去哪里开始。
- 操作型：任务结果与前提 → 输入 → 操作与预期 → 失败分支 → 验收与下一步。
- 排障型：现象与环境 → 低风险检查 → 结果分支 → 最小修复 → 复测。
- 案例型：目标与约束 → 实际尝试/失败 → 改动与证据 → 限制 → 可复用材料。
- 参考型：定义范围 → 字段/机制 → 最小例子 → 当前行为核对 → 来源和版本。

内部审计、私人路径和工作记录不自动写入公开文章。

## 图片与敏感信息

- 图片放入 `图片素材/` 下与文章对应的目录。
- 截图中的 Token、邮箱、本地用户名、私有仓库和客户数据必须脱敏。
- AI 图片只能用于概念说明，不能冒充产品界面或实操证据。
- 配图前先判断图片是否能解释正文中的具体信息，不为了增加图片数量而添加装饰图。
- 官方页面已有合适图片时，优先使用真实官方截图，并在正文中注明来源页面和链接。
- 文章需要实操证据时，由 AI 助手提供操作步骤和截图清单，维护者亲自操作并补充真实截图。没有截图前不能编造成功结果。
- 只有概念确实需要视觉化、且没有合适官方图或实操图时，才使用 AI 生图。AI 助手提供与文意对应的生成提示词，由维护者生成和筛选图片。

## 推广、联系方式与在线版链接

- 文章正文不写微信号、二维码、“设置星标”、公众号互推和相关文章列表。从公众号稿整理进仓库时一并删除。
- 联系方式只放在根目录 `README.md` 的“交流与反馈”一节，需要更换时只改那一处。
- 保留第三方推广或返利链接时，在链接旁注明“（推广链接）”；没有链接的商业推荐注明“（推广信息）”。
- 指向 codexguide.io 的链接不带 `utm_` 等追踪参数。
- 已在 codexguide.io 上线的文章，在标题下一行写 `> 本文在线版：[codexguide.io/路径](https://codexguide.io/路径)`。新文章上线后补上这一行。

## 搜索标题与网址

- 已上线文章的 `url` 不改。两篇合并时，被合并的一篇改为 `status: redirected` 并写 `redirect_to: /guides/目标`，网站会做永久跳转。
- 下面这些文章正在搜索结果里排名，它们 frontmatter 里的 `seo_title` 和 `seo_description` 是网站上线的标题和描述。改写或合并时这两项原样保留，不改、不删；只改 `title`、`description` 和正文。需要改时先和网站维护者确认。
  - `/guides/app-cli-ide-he-cloud-zen-me-xuan`
  - `/guides/chat-work-he-codex-zen-me-xuan`
  - `/guides/codex-acp-integration`
  - `/guides/codex-an-quan-yu-feng-xian-bian-jie`
  - `/guides/codex-automations-scheduled-tasks`
  - `/guides/codex-changyong-gongneng-qingdan`
  - `/guides/codex-cli-manage-multiple-sessions`
  - `/guides/codex-computer-use-desktop-apps`
  - `/guides/codex-cong-mu-lu-dao-ru-kou`
  - `/guides/codex-create-custom-pet`
  - `/guides/codex-cross-session-collaboration`
  - `/guides/codex-desktop-collaboration-settings`
  - `/guides/codex-feishu-ji-cheng-shi-zhan`
  - `/guides/codex-github-issue-pr-workflow`
  - `/guides/codex-neng-zuo-shen-me`
  - `/guides/codex-notion-plugin-workflow`
  - `/guides/codex-remote-control-mac`
  - `/guides/codex-remotion-hyperframes-video`
  - `/guides/codex-shi-he-na-xie-ren`
  - `/guides/codex-shi-shen-me`
  - `/guides/codex-xin-shou-chang-jian-wu-qu`
  - `/guides/deng-lu-codex`
