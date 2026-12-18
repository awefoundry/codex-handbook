---
id: codex-cli-0-179-transcript-select-copy-links
title: "Codex CLI 0.179 的转录选择模式怎么用：Vim 式复制、整行 yank 与 Enter 打开链接"
seo_title: "Codex CLI 0.179 转录选择模式：Vim 式复制、整行 yank 与 Enter 打开链接"
description: "Codex CLI 0.179.0 在转录选择模式加入 Vim 式 yank，并支持把光标停在链接上按 Enter 打开。本文按稳定版 Release 与上游实现说明 yy、yw、y$、选区 y/Y 和 Enter 的行为边界。"
lede: "0.179.0 把 transcript select 的复制做得更像 Vim：没有选区时用 y 加移动命令，已有选区时按 y 复制；光标停在链接上可按 Enter 打开。"
url: /guides/codex-cli-0-179-transcript-select-copy-links
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 52
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-18
date_modified: 2026-12-18
verified_on: 2026-12-18
tested_cli_version: 0.179.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.179.0
keywords: [Codex CLI 0.179, transcript select, Vim yank, yy, yw, y$, Codex 打开链接]
related: [codex-cli-tui-customization, codex-cli-commands-cheatsheet, codex-cli-0-175-exec-cloud-json-plugin-hooks]
howto: true
faq:
  - q: 0.179.0 的 transcript select 已经支持 Vim 式复制了吗？
    a: 是。稳定版 0.179.0 Release 明确列出 Vim-style motions to copy transcript text；对应 PR #67780 说明了 yy、yw、y$、选区 y 与整行扩展 Y。
  - q: 按 Enter 会把选中的文字也打开成链接吗？
    a: 不会。PR #67667 说明，光标位于链接时 Enter 打开链接；如果已经有文字选区，Enter 仍执行复制选区的原有行为。
---

# Codex CLI 0.179 的转录选择模式怎么用：Vim 式复制、整行 yank 与 Enter 打开链接

> 本文在线版：[codexguide.io/guides/codex-cli-0-179-transcript-select-copy-links](https://codexguide.io/guides/codex-cli-0-179-transcript-select-copy-links)

Codex CLI 0.179.0 把 transcript select 的键盘操作补齐了一截：不用先拖出选区，也能用 Vim 风格的 `y` 加移动命令复制文字；光标落在 Markdown 链接上时，`Enter` 可以直接打开链接。

> 核对范围：2026-12-18 使用 OpenAI GitHub Release 的 macOS Apple Silicon 官方二进制核对 `codex-cli 0.179.0` 与登录状态；本文没有在交互 TUI 中完整走一遍跨页 yank，也没有把任意外部链接真正交给系统浏览器打开。具体键位与跨页行为以稳定版 Release、[#67780](https://github.com/openai/codex/pull/67780) 和 [#67667](https://github.com/openai/codex/pull/67667) 的实现与测试说明为准。

## 先看 0.179.0 稳定版新增了什么

0.179.0 的 Release 把两项 transcript select 变化列为正式功能：

- 用 Vim 风格移动命令复制 transcript 文本；
- 在选择模式里按 `Enter` 打开链接。

这不是 0.180 的主干预览。对应 PR 都在 0.179.0 发布前合并，并出现在稳定版 changelog 中。

## 没有选区时，用 y 加移动命令复制

PR #67780 给出的核心行为是：没有现成选区时，先按 `y`，再接移动命令，复制范围按移动命令确定，但光标不会因此移动。

常用几组：

| 键位 | 作用 |
| --- | --- |
| `yy` | 复制当前行 |
| `yw` | 从当前光标复制到下一个单词边界 |
| `y$` | 从当前光标复制到行尾 |

这和编辑器里的 Vim 操作习惯接近，但作用对象是 Codex 的转录内容，不是当前项目文件。复制完成后，仍要在目标应用里自行粘贴。

## 已经选中文字时，y 和 Y 怎么分工

如果 transcript select 中已经有选区：

- `y` 复制当前标记的文字；
- `Y` 在可用时把选区扩展到整行后复制。

上游测试还覆盖了换行后的视觉行、整行选区，以及聚焦到单条消息后的复制范围。不要把 `Y` 理解成“复制整个回复”；它是按可用的行边界扩展当前选区。

## 跨页 yank 会先加载旧 transcript

当目标范围超出当前已加载的 transcript 页面，例如 `yg` 需要更早的内容时，0.179 的实现会先加载相应历史，再完成复制。等待期间页脚会显示尚未完成的命令，并允许用 `Esc` 取消。

PR #67780 的测试还检查了几个失败分支：加载失败、用户取消，或焦点已经切到别的线程时，不应继续更新剪贴板。本文没有本地复现跨页场景，因此这里只按上游测试描述，不把它写成本地实测结果。

## 光标在链接上时按 Enter

PR #67667 给 transcript select 增加了链接动作：键盘光标停在一个可识别链接上时，按 `Enter` 会把该链接交给系统打开，并且不会退出选择模式。

这里有一个重要例外：如果当前已经选中了文字，`Enter` 仍优先执行复制选区，而不是打开光标下的链接。也就是说，链接打开不会覆盖原有的选区复制行为。

实现还会按键盘光标所在位置解析链接，而不是依赖鼠标悬停的位置。对纯键盘使用者，这能避免鼠标停在别处时打开错误链接。

## 怎么安全验证自己的版本

先记录实际调用的 CLI：

```bash
command -v codex
codex --version
```

确认是 `0.179.0` 或更高稳定版后，再进入一个不含敏感内容的测试会话，打开 transcript select，依次检查：

1. 在普通文本行上试 `yy`；
2. 在一句话中间试 `yw` 和 `y$`；
3. 手动建立一小段选区后试 `y`，再试 `Y`；
4. 在公开链接上把键盘光标移过去，再按 `Enter`。

涉及打开链接时，只用自己确认过的公开地址。不要因为键盘动作更快，就跳过链接来源判断。

## 和普通终端复制怎么选

只是临时复制一小段，终端自己的鼠标选择仍然最直接。需要在长回复里纯键盘定位、复制整行或按单词范围复制时，0.179 的 transcript select 更顺手；跨页查历史时也不需要先把整个终端滚回去。

如果想继续调整 TUI 的显示和键盘习惯，可看 [Codex CLI 终端界面设置速查](../16-图解与速查/03-Codex-CLI终端界面设置速查-主题补全编辑器状态栏与改键.md)；完整子命令与启动参数见 [Codex CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)。

## 参考资料

- [OpenAI Codex CLI 0.179.0 Release](https://github.com/openai/codex/releases/tag/rust-v0.179.0)
- [PR #67780：Add Vim-style yank motions to TUI transcript select mode](https://github.com/openai/codex/pull/67780)
- [PR #67667：Open links with Enter in transcript select mode](https://github.com/openai/codex/pull/67667)
