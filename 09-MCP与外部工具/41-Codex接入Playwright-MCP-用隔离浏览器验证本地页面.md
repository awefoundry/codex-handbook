---
id: codex-playwright-mcp-local-testing
title: "Codex 接入 Playwright MCP：用隔离浏览器验证本地页面的按钮和状态"
seo_title: "Codex 接入 Playwright MCP：隔离浏览器与页面交互验证"
description: "为 Codex CLI 配置 Microsoft Playwright MCP 的隔离浏览器，用按钮点击前后的可访问性快照验收本地页面。"
lede: "先记下按钮点击前的状态。点一次后再取快照，把界面变化和预期对照。"
url: /guides/codex-playwright-mcp-local-testing
status: published
section: guides
category: G-extensions
topic: MCP与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [CLI]
difficulty: 进阶
order: 41
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-14
date_modified: 2026-12-14
verified_on: 2026-12-14
tested_cli_version: 0.177.4
official_ref: https://github.com/microsoft/playwright-mcp/tree/v0.0.87
keywords: [Codex Playwright MCP, browser_snapshot, Playwright MCP isolated, 本地页面测试]
related: [mcp-getting-started, mcp-servers-recommended, mcp-troubleshooting]
---

# Codex 接入 Playwright MCP：用隔离浏览器验证本地页面的按钮和状态

做完一个按钮功能后，可以让 Codex 打开测试页面，记录点击前后的界面状态。这里用 Microsoft 维护的第三方 [Playwright MCP](https://github.com/microsoft/playwright-mcp/tree/v0.0.87)，许可证是 Apache-2.0。示例固定使用 v0.0.87，按该版本文档准备 Node.js 20 或更新版本，以及可启动的浏览器。

## 准备本地练习页

在一次性目录里创建 `index.html`：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>按钮验收示例</title>
<button type="button">标记已完成</button>
<p role="status">待处理</p>
<script>
  const button = document.querySelector('button');
  const status = document.querySelector('[role="status"]');
  button.addEventListener('click', () => {
    status.textContent = '已完成';
    button.disabled = true;
  });
</script>
</html>
```

在练习目录启动仅监听回环地址的服务器。如果端口已被使用，换一个空闲端口，并同步修改验收提示中的网址。

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

## 安装固定版本并核对工具

保持练习服务器运行，另开一个终端执行下面的命令。临时的 `CODEX_HOME` 可以避开已有的用户级 MCP 配置。若要打开交互式会话，请按 Codex 提示在该环境完成登录。

```bash
export CODEX_HOME="$(mktemp -d)"
codex mcp add playwright -- npx -y @playwright/mcp@0.0.87 --isolated --headless
codex mcp get playwright
codex
```

`get` 用来核对登记的命令和参数。进入会话后执行 `/mcp`，再确认服务器和工具出现在该会话里。如果服务器启动失败，先查当前环境里的 Node.js、`npx` 和浏览器。如果提示找不到浏览器，先在运行 MCP 的机器上安装所需的浏览器。使用已安装的 Chrome 时，可在上面的 `--headless` 后加上 `--browser chrome`。

## 点按钮前后各取一次快照

可以给 Codex 这段验收指令，URL 换成你的本地测试页。

> 打开 `http://127.0.0.1:8765/`。先用 `browser_snapshot` 记录「待处理」状态和按钮，再按快照中的元素引用点击一次「标记已完成」。点击后重新取快照，确认状态变成「已完成」且按钮已禁用。只检查当前页面，不修改文件。

快照依据页面的可访问性结构。先在快照里找到按钮，再 `browser_click`，页面变动后用新快照拿元素引用。若没有找到清楚的按钮名，先查可访问名称。快照适合确认可操作状态。布局或颜色验收还要用真实截图检查。

在 macOS 上用 Codex CLI 0.177.4 核对了服务器登记。另用 Playwright MCP v0.0.87 直接连接本地练习页，点击后快照显示「已完成」及 `[disabled]`。这一步验证的是浏览器工具，交互式 Codex 会话可按上面的提示词另行验收。

## 收尾和隔离边界

`--isolated` 让 MCP 使用内存里的浏览器资料，关闭后会丢弃会话状态。使用练习数据，把测试网址限定在本地页面。结束后退出 Codex，关闭设置了临时 `CODEX_HOME` 的终端，再回到启动练习服务器的终端按 `Ctrl+C`。维护者可以补一张只含练习页的点击后截图，图注记录浏览器版本及状态文字。

- [Codex 常用 MCP 服务器推荐](./02-Codex常用MCP服务器推荐-官方示例7个怎么选.md)
- [Codex 接入 Chrome DevTools MCP 做控制台和网络排查](./06-Codex接入Chrome-DevTools-MCP-控制台网络与性能排查.md)
- [Codex MCP 排障](./03-Codex-MCP排障-连不上-没有工具与OAuth登录失败.md)

## 参考资料

- [Microsoft Playwright MCP v0.0.87](https://github.com/microsoft/playwright-mcp/tree/v0.0.87)
- [OpenAI 的 MCP 配置文档](https://learn.chatgpt.com/docs/extend/mcp)
