---
id: codex-micro-keyboard
title: "Codex Micro 怎么用：连上 ChatGPT 桌面端，用 Agent Keys 查看和切换对话，自定义 Command Keys、旋钮和摇杆，常见连接问题怎么排"
seo_title: "Codex Micro 怎么用：连接桌面端、按键与排障"
description: "Codex Micro 是 Codex 与 Work Louder 的限量合作键盘，配合 ChatGPT 桌面端查看和切换对话。本文按官方文档说明 USB 与三个蓝牙通道、Agent Keys、Command Keys、旋钮和摇杆，以及输入监控和连接受干扰时怎么查。"
lede: "它是一块配合桌面端的键盘，不是另一套 Codex。先让 ChatGPT 认到设备，再改按键；没有硬件时，下面只是文档里的步骤。"
url: /guides/codex-micro-keyboard
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [App]
difficulty: 基础
order: 40
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-30
date_modified: 2026-11-30
verified_on: 2026-11-30
official_ref: https://learn.chatgpt.com/docs/features/codex-micro
keywords: [Codex Micro, Work Louder Codex, Codex 键盘, Codex Micro 蓝牙配对]
related: [codex-desktop-task-workflow, codex-voice-chatgpt-voice, codex-desktop-projects]
howto: true
faq:
  - q: "没有 Codex Micro，ChatGPT 桌面端还能用吗？"
    a: "能。官方把 Codex Micro 写成一块配合桌面端的限量合作硬件。对话、项目和语音本身不依赖这块键盘。本文没有这台设备。"
  - q: "Mic 键是键盘自己的麦克风吗？"
    a: "不是。官方写 Mic 键使用电脑的麦克风，Codex Micro 没有自己的麦克风。默认是按住说话，松开停止。"
  - q: "必须安装 Work Louder Input 吗？"
    a: "官方写 ChatGPT 集成不需要 Work Louder Input。ChatGPT 使用 layer 1。那款软件用来给其他应用定制，或再配置最多五个层。"
  - q: "官方页写了售价或库存吗？"
    a: "2026-11-30 打开的 Codex Micro 功能页没有写价格、发售日期或库存数量。获取方式写的是去 OpenAI Supply Co 查看是否有货，Creator Micro 2 则由 Work Louder 销售。本文不补充页面上没有的数字。"
---

# Codex Micro 怎么用：连上 ChatGPT 桌面端，用 Agent Keys 查看和切换对话，自定义 Command Keys、旋钮和摇杆，常见连接问题怎么排

> 本文在线版：[codexguide.io/guides/codex-micro-keyboard](https://codexguide.io/guides/codex-micro-keyboard)

> 核对依据：2026-11-30 打开的官方文档 [Codex Micro](https://learn.chatgpt.com/docs/features/codex-micro)。硬件示意图、蓝牙通道和按键默认动作都来自这一页。页面指向的 [Work Louder Codex Micro setup guide](https://worklouder.cc/openai-micro-setup) 只在排障和硬件图时作为官方给出的下一站，本文没有改写那一页里功能页尚未写出的步骤。没有这块键盘，没有打开 ChatGPT 桌面应用，没有新增图片。

桌面端里项目、并行对话和审查怎么排，见 [Codex 桌面端任务工作流](./08-Codex桌面端任务工作流.md)。语音对话和听写的分工，见 [Codex 语音](./23-Codex语音-ChatGPT-Voice指挥任务与语音听写.md)。一个项目挂多个文件夹、以及 Quick chat，见 [Codex 桌面端项目](./35-Codex桌面端项目-ChatGPT项目与本地项目-多文件夹锁定对话与Quick-chat.md)。这块键盘是在这些能力之上的一块输入设备。

## 先说结论

官方把 Codex Micro 写成 Codex 与 Work Louder 的限量合作硬件。它配合 ChatGPT 桌面端，用来查看对话、在对话之间跳转、使用语音输入，以及不离开键盘就触发常用动作或技能。

功能页写了这些部分：后部按钮开机，USB-C 或蓝牙连接，macOS 上的输入监控，**Settings > Codex Micro** 里的按键与灯光，六个 Agent Keys，六个 Command Keys，摇杆和旋钮，以及更多层。Work Louder Input 不是使用 ChatGPT 集成的前提。获取设备的入口是 [OpenAI Supply Co](https://openai.com/supply/co-lab/work-louder/)。同一页写桌面端也支持 [Creator Micro 2](https://worklouder.cc/creator-micro-2)，由 Work Louder 直接提供。功能页没有写价格、发售批次或剩余数量。

官方页有一张点亮的键盘插图。本文没有这块硬件，不转载，也不另作图。

## 第一次连接

官方的设置顺序是：

1. 打开 ChatGPT 桌面应用。
2. 按一次后部按钮，打开 Codex Micro。
3. 用 USB-C 连接，或按下一节配对蓝牙，然后跟着 ChatGPT 发现设备后出现的设置走。
4. 在 macOS 上，提示时允许 **Input Monitoring**，ChatGPT 才能响应按键。
5. 打开 **Settings > Codex Micro**，选择 Agent Keys 跟随或触发什么，自定义 Command Keys、摇杆和旋钮，并调整灯光和语音。

默认还可以按住旋钮一小会儿，打开这些设置。也可以点 ChatGPT 底部、账户名旁边的 Micro 图标。如果旋钮的按下被改成了别的动作，按住旋钮这条快捷方式会被换掉。

ChatGPT 第一次认到受支持的 Micro 之后，设备设置仍然留着。

## 蓝牙配对

Codex Micro 有三个蓝牙通道。官方步骤：

1. 按一次后部按钮开机。
2. 按住左下边缘的触控三秒。键盘下方的灯变蓝，表示进入蓝牙模式。
3. 点按触控，选择通道 1、2 或 3。通道灯快闪，表示可以配对。
4. 在电脑的蓝牙设置里，等 Micro 出现后连接。
5. 通道灯变成常亮，表示配对完成。

五秒没有操作，连接选择会自己关上。要换到另一个已经配对的通道：再次打开选择，选中该通道，然后等待它关上。要重新配对那个通道：按住触控三秒，直到灯开始闪。

改回 USB-C：打开连接选择，点按触控，直到键盘下方的灯变白。还停在蓝牙模式时插上 USB-C，只会充电，不会切到有线连接。

硬件位置图，官方指向 [Work Louder 的 Codex Micro 设置指南](https://worklouder.cc/openai-micro-setup)。

## Agent Keys

六个磨砂 Agent Keys 各自可以跟随一条对话，并用灯表示状态。按一次：切到那条对话，但不把 ChatGPT 窗口带到前面。350 毫秒内按两次：切换对话，并把 ChatGPT 窗口带到前面。若希望第一次按下就把 ChatGPT 带到前面，在设备设置里打开 **Focus ChatGPT with a single tap**。

灯的颜色按官方表：

| 灯 | 状态 | 含义 |
| --- | --- | --- |
| 白 | Idle | 对话空闲 |
| 蓝 | Thinking | ChatGPT 正在工作 |
| 绿 | Complete | 对话完成，且有未读更新 |
| 琥珀 | Requires input | ChatGPT 需要你批准或回复 |
| 红 | Error | 出了问题 |
| 灭 | No assigned chat | 这个键没有跟随对话 |

当前选中的对话，对应键会以它的状态灯闪烁。

出厂时，这些键跟随最近更新的六条对话，无论有没有置顶。在设备设置的 **Agent keys** 里可以改成：

- **Most recent chats**：最近更新的六条，含置顶和未置顶。
- **Pinned chats**：跟随 **Pinned** 里的前六条。
- **Priority chats**：先放等待输入的、未读的和正在进行的对话。
- **Custom assignments**：每个 Agent Key 单独指定一条对话、一个快捷方式、一个物理键动作，或一个已启用的技能。按下还没指定的 Agent Key 会新开一条对话；对话一开始，ChatGPT 把它指派给这个键。

跟随对话的键，状态颜色不变。选了 **Custom assignments** 之后，一个 Agent Key 也可以改成触发动作，而不只是跳到对话。

## Command Keys、摇杆和旋钮

官方写默认布局有六个动作：

| 键帽 | 默认动作 |
| --- | --- |
| Fast | 打开或关闭 Fast 模式 |
| Approve | 批准当前请求 |
| Decline | 拒绝当前请求 |
| Fork | 在新对话里继续当前对话 |
| Mic | 开始按住说话 |
| Codex | 发送撰写框里的消息 |

Mic 键用的是电脑麦克风。默认 **Push to talk**：按住时说话，松开停止。要免提，在 350 毫秒内按两次，录音会保持；再按一次停止。

录音时，一圈海绿色的灯在键盘上移动。ChatGPT 处理语音时变成移动的白灯，提示准备好之后变成常亮的白。按 Codex 键发送。

如果 **Microphone key** 下面有 **Voice Chat**，可以选它：用 Mic 键开始语音对话或切换麦克风，按住则结束对话。打开 **Use separate microphone keys** 之后，宽 Mic 键下面的两个开关可以分开指定。语音对话本身怎么用，仍以 [Codex 语音](./23-Codex语音-ChatGPT-Voice指挥任务与语音听写.md) 为准；这一节只说明这块键在功能页里的接法。

在设备设置里，于 **Layout** 预览中选一个 Command Key，再选键帽和动作。官方列出的动作包括：打开浏览器或终端，管理对话，审查改动，跑 Git 和 pull request 动作，附加文件或照片，打开插件或定时任务，改变推理强度，运行一个已启用的技能，或指定另一个快捷方式。如果选中的键帽已经用在别处，ChatGPT 会把两处对调，不会让同一个键帽出现两次。

改完映射之后，把物理键帽换到和新动作一致。**Reset layout** 恢复 Command Key 和摇杆的默认指定，不改 Agent Key 的模式，也不改自定义的对话指定。

摇杆可以向任意方向推动。推得离中心够远时，ChatGPT 把它变成四个方向之一的动作。官方的默认是：

| 方向 | 默认动作 |
| --- | --- |
| 上 | 打开或关闭 Plan 模式 |
| 右 | 在应用历史里向前 |
| 下 | 显示或隐藏侧栏 |
| 左 | 在应用历史里向后 |

每个方向都可以在设备设置里改成任意可用的桌面命令，或一个已启用的技能。

旋钮默认是 **Composer navigation**：转动时在撰写框的控件和选项之间移动，按下则打开或选中当前焦点。某个撰写控件或菜单开着时，旋钮右边紧邻的那个 Agent Key 会亮红灯，按下它即取消。

四种旋钮模式：

| 模式 | 行为 |
| --- | --- |
| **Composer navigation** | 在撰写控件之间移动，并选中焦点所在的控件 |
| **Reasoning only** | 调整推理强度，并打开它的滑杆或高级选项 |
| **Conversation scrolling** | 滚动当前对话；按下旋钮跳到最新一条 |
| **Custom assignments** | 向左、向右、按下、长按分别指定一个动作或技能 |

除了 **Custom assignments**，按住旋钮都会打开设备设置。在自定义模式里，长按执行指定给长按的那个动作。

## 灯光、语音与更多层

在设备设置里调 **Brightness**，并选 **Auto-dim**：从 30 秒到 1 小时，或关掉自动变暗。使用 Micro，或某个 Agent Key 的状态变了，灯会再亮。默认三分钟后灯关掉。

Micro 报告电量时，可以在设备设置里看到，也可以在侧栏的 Micro 图标旁看到。功能页没有写具体的电池容量。

ChatGPT 使用 layer 1。要用 [Work Louder Input](https://worklouder.cc/micro-setup) 再配置最多五个层，给其他应用放快捷方式和动作。官方写这不是 ChatGPT 集成所必需的。

## 排障

**macOS 输入监控。** 设备设置若显示 Input Monitoring 还没设好，选 **Open System Settings**，然后：

1. 打开 **System Settings > Privacy & Security > Input Monitoring**。
2. ChatGPT 已经在列表里就打开它的访问。不在列表里时，把 **ChatGPT** 从应用程序拖进去，或点 **Add (+)** 再选 **ChatGPT**。
3. 退出并重新打开 ChatGPT，确认它在 layer 1 上认到了 Micro。

官方还指向 Apple 的 [Input Monitoring 说明](https://support.apple.com/guide/mac-help/mchl4cedafb6/mac)。

**连接受到干扰。** ChatGPT 发现了 Micro、却连不上或中途失去通信时，会自动重试。若仍然不行，重新连接 Micro，并检查是不是有键盘工具或安全工具挡住了访问。

官方写，Work Louder 注明：在 macOS 上，Karabiner 和 Logitech Options+ 若拥有 Input Monitoring 权限，可能干扰 Micro 的通信。要判断是不是它们：退出该键盘工具，或暂时关掉它的 Input Monitoring，然后重新连接 Micro。电脑由组织管理时，请 IT 检查设备规则。

蓝牙、线缆、电源或重置键盘，官方指向同一份 [Work Louder 设置指南](https://worklouder.cc/openai-micro-setup)。直接联系是 hello@worklouder.cc。

## 常见问题与参考资料

**按一次 Agent Key，窗口没有到前面。** 这是默认行为。官方写按一次只切换对话；350 毫秒内按两次才把窗口带到前面。也可以打开 **Focus ChatGPT with a single tap**。

**插着 USB 线，电脑仍走蓝牙。** 官方写：蓝牙模式没有退出时，USB-C 只充电。要在连接选择里把灯调成白色，才会用有线连接。

**灯灭了是不是没电。** 默认三分钟自动变暗，使用或 Agent Key 状态变化会再亮。电量是否有报告，看设备设置和侧栏图标。功能页没有把「灯灭」定义成低电量。

**和项目、Quick chat 的关系。** 键盘切换的是桌面端里的对话。对话属于哪个项目、锁定之后还算不算项目对话，以 [桌面端项目](./35-Codex桌面端项目-ChatGPT项目与本地项目-多文件夹锁定对话与Quick-chat.md) 为准。功能页没有写 Agent Keys 会改项目成员关系。

参考资料：

- [Codex Micro](https://learn.chatgpt.com/docs/features/codex-micro)
- [OpenAI Supply Co：Work Louder](https://openai.com/supply/co-lab/work-louder/)
- [Work Louder Codex Micro setup guide](https://worklouder.cc/openai-micro-setup)
- [Work Louder Input](https://worklouder.cc/micro-setup)
- [Creator Micro 2](https://worklouder.cc/creator-micro-2)
