---
id: codex-typescript-sdk-file-checkpoints
title: "Codex TypeScript SDK 文件检查点：如何预览并撤销单轮改动，保留未提交草稿"
seo_title: "Codex TypeScript SDK 文件检查点：预览、恢复与冲突"
description: "判断哪些文件能恢复，避免覆盖预览后手改的内容。"
lede: "检查点保存选定文件在一轮前后的字节。preview() 只查看差异，restore() 会逐项重查；无法确认安全恢复时会列为冲突并跳过。"
url: /guides/codex-typescript-sdk-file-checkpoints
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [SDK]
difficulty: 进阶
order: 65
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-28
date_modified: 2026-12-28
verified_on: 2026-12-28
official_ref: https://github.com/openai/codex/pull/71114
keywords: [runWithFileCheckpoint, preview, restore, 撤销 Codex 改动, TypeScript SDK]
related: [codex-sdk-typescript-python, codex-typescript-sdk-final-response]
howto: true
faq:
  - q: 稳定版 @openai/codex-sdk 已经能导入 runWithFileCheckpoint 吗？
    a: "没有。2026-12-28 核对 npm 时，latest 仍是 0.180.0，包中没有 runWithFileCheckpoint；alpha 渠道实际为 0.181.0-alpha.32，包内已导出它。npm 版本列表里没有 0.180.0-alpha.32，不能把它写成可安装版本。"
  - q: 这个检查点会执行 git stash 吗？
    a: "不会。它把选定文件轮次前后的字节放在内存里，preview() 只读，restore() 原地写回。测试中 Git 的 HEAD、暂存区和暂存差异都没有改变；它没有创建提交，也没有改会话历史。"
  - q: 我在 preview() 之后又编辑了文件，restore() 会覆盖吗？
    a: "如果预览后的手改让文件不再与轮次结束时的状态一致，这一项会进入 conflicts 并跳过，当前内容保留。没有发生整轮阻断时，普通手改按项检查，其他仍与轮次结束时一致的待恢复文件可以照常处理，所以一次调用可能既有 restored 又有 conflicts；但如果同一轮里有失败 patch、移动或含糊的 update→add 等无法安全判定的记录，所有待恢复项都会一起进入 conflicts，即使其中某个文件你没有改过。restore() 没有传入文件子集的参数。"
  - q: 子代理改的文件或 shell 命令写出的文件也会恢复吗？
    a: "不会自动纳入。检查点只跟踪成功父轮 file_change 项报告的净变化；shell-only 和子代理独改不在其中，也无法区分同一路径上的不同写者或重建中间版本。"
  - q: 这个功能能替代备份吗？
    a: "不能。恢复是原地写入而且非原子，对目录身份、其他写者和并发文件操作有前提。应在固定、私有、无人同时写入的目录里试用并另做备份，恢复前关闭线程和后台工具。"
---

# Codex TypeScript SDK 文件检查点：如何预览并撤销单轮改动，保留未提交草稿

> 版本状态：本文按 openai/codex PR [#71114](https://github.com/openai/codex/pull/71114) 核对。该 PR 于 2026-12-27 08:44 UTC 合入，固定提交为 `6c71cc93ad51056ecef27fb73830c42e3c1f3a37`。2026-12-28 查询 npm 时，`@openai/codex-sdk` 的 latest 是 0.180.0，包内没有 `runWithFileCheckpoint`；alpha 渠道实际为 **0.181.0-alpha.32**，其 `dist/index.d.ts` 已导出该函数，npm 版本列表中则没有 0.180.0-alpha.32。文中的 API 和限制来自同一提交的 `sdk/typescript/README.md`、`src/fileCheckpoint.ts` 与 `tests/fileCheckpoint.test.ts`；离线模拟用 alpha 包中的实际实现加假 `RunResult`，**没有登录、启动真实 Codex 会话或请求模型**，没有新增截图。

`runWithFileCheckpoint()` 适合一个很窄的问题：本地工作区里有一份不想丢的未提交草稿，现在要运行一轮会修改几个已知文件的 Codex 任务，结束以后想先看看改了什么，再决定是否恢复到轮次开始前。它不是 Git 的替代品，也不是整目录快照；`restore()` 没有任选子集的参数；没有整轮阻断时，它最多只能恢复仍与轮次结束状态匹配的待处理文件，其余作为冲突跳过；一旦整轮无法确认安全，匹配的项也会跳过。

**一句话**：先用固定目录和明确文件名单围住范围，再用 `preview()` 看字节差异；确认要撤销后调用 `restore()`。一旦检查点不能确认安全恢复，宁可跳过，也不要用旧快照覆盖。

## 版本与范围

`runWithFileCheckpoint()` 是 TypeScript SDK 的本地文件检查点，不是 CLI 的 `/undo`，也不读取 Git 的暂存区。它接收两个参数：选项和要包裹的回调。Codex 线程默认要求 `workingDirectory` 是一个 Git 仓库；也可以传 `skipGitRepoCheck: true` 绕过检查，但更稳妥的是像下面这样先在一个一次性隔离的 Git 目录（`git init` 空目录）里试验，不要指向真实工作库。例子开始前，要先在这个隔离目录里准备好一份 `notes.md` 草稿（文件已存在，内容就是你想保留的草稿），并确认 `new-note.md` 还不存在。

```typescript
import { Codex, runWithFileCheckpoint } from "@openai/codex-sdk";

// 先在一个一次性隔离目录里 git init，并放好 notes.md 草稿；此时 new-note.md 尚不存在
const workingDirectory = "/Users/me/checkpoint-demo";
const codex = new Codex();
const thread = codex.startThread({
  workingDirectory,
  sandboxMode: "workspace-write",
});

const { turn, checkpoint } = await runWithFileCheckpoint(
  { workingDirectory, paths: ["notes.md", "new-note.md"] },
  () =>
    thread
      .run("用 apply_patch 修改 notes.md，并用 apply_patch 新建 new-note.md。")
      .finally(() => thread.close()),
);
```

回调返回的 `RunResult` 原样放在 `turn` 上，检查点放在 `checkpoint` 上。`paths` 只写固定目录的直接子文件名，不能写子目录路径。SDK 线程和检查点要指向同一个私有应用目录；给 agent 的写权限不能大到能替换这个目录或其任一祖先目录。任务提示里要明确要求用 `apply_patch` 这类能报告 `file_change` 的文件编辑工具，而不是让 shell 直接改写文件。

这里的“撤销一轮改动”有边界：

- 只针对选中的文件记录净变化，不挑选整份工作区。
- 只在界面宿主自己控制目录、关闭并发写者并能执行本地 I/O 时使用。
- 检查点本身不读取 Git 的暂存区，也不要求目标文件已被 Git 跟踪；但 Codex 线程默认要求工作目录是 Git 仓库（可用 `skipGitRepoCheck` 跳过），所以示例用一次性隔离的 Git 目录。Git index、暂存内容和提交历史都不变。
- 只覆盖正常完成并返回检查点的父轮 `file_change`。失败轮没有检查点可返回。

如果任务需要整仓备份、保留每个中间版本、恢复符号链接或子目录文件，应使用自己的快照或版本控制方案，不应把预览与恢复能力外推到这些场景。

## 固定目录和文件

检查点开始前会固定目录身份，并在结束快照和每次预览、恢复时重新核对。可恢复的文件必须是以下两类之一：

1. 该目录的直接普通文件，当前用户拥有，只有一个链接，且不大于 **8 MiB**；
2. 任务开始前尚不存在，结束时由这一轮创建的同名直接子项。

下面这些输入会在轮次开始前被拒绝，或在比较时被视为冲突：

- `docs/notes.md`、`../notes.md` 一类嵌套或越界路径；
- 符号链接、硬链接和不在当前用户所有权下的文件；
- 超过 8 MiB 的文件；
- 目录被替换、改写了文件名大小写或 Unicode 规范化形式。

如果想用多个拼写选择同一个文件，检查点会按文件系统身份识别别名，**按首次出现的拼写只记录一次，不会因此拒绝整组选择**；删除后无法再核对每个别名时，换用另一种 Unicode 拼写可能报告冲突。

这样做是因为检查点只在固定目录里按名字比对，不跟随可能把读写导向别处的路径。实际使用时，目录最好是专门的私有工作目录，把库或仓库中的目标文件复制进去，不要把包含凭据的整个主目录或可被其他进程替换的共享目录直接交给它。

还需要注意并发前提：轮次期间和每次 `preview()`／`restore()` 期间都应排除其他写者，回调结束前关闭线程并停掉后台工具。文件描述符仍开着的进程可能看到原地覆盖；其他进程在同一路径写入，也不能被这份检查点区分或协调。

## preview 对比前后字节

`checkpoint.preview()` 只读取磁盘并返回 `FileCheckpointChange[]`，不改文件。每条记录只有两种形态：

```typescript
type FileCheckpointChange =
  | { path: string; conflict: true }
  | {
      path: string;
      conflict: false;
      before: Uint8Array | null;
      after: Uint8Array | null;
    };
```

- `before === null` 表示轮次开始前文件不存在；`after === null` 表示结束时被删除；
- `before` 与 `after` 是独立复制的字节，调用方即使改了自己的 `Uint8Array`，也不会改变检查点后续的判断；
- 预览返回 `{ path, conflict: true }`，表示检查点无法确认这一项可以安全恢复：可能是当前文件已经不再与“轮次结束时”的字节、身份和版本一致（单项不匹配），也可能是本轮有失败 patch、移动等无法安全判定的记录让全部待恢复项一起返回冲突（整轮阻断，后面的“恢复限制”细说）。两种情况都不会给出可覆盖的快照，也不能仅凭 `conflict` 断定当前字节被改过。

文本文件可以自己解码后用普通 diff 显示；二进制文件先比较长度和散列，再决定要不要看内容。下面只统计预览记录，不改磁盘：

```typescript
function describe(bytes: Uint8Array | null) {
  if (bytes === null) return "未创建";
  return `${bytes.byteLength} bytes`;
}

for (const change of checkpoint.preview()) {
  if (change.conflict) {
    console.log(`冲突，不会自动恢复：${change.path}`);
    continue;
  }
  console.log(
    change.path,
    describe(change.before),
    "→",
    describe(change.after),
  );
}
```

这里的“冲突”不是 Git merge conflict。它表示检查点不能确认这一项可以安全恢复，所以拒绝给出可覆盖的快照：可能是当前文件对不上检查点保存的结束状态（单项不匹配），也可能是同一轮里出现了失败 patch、移动或含糊记录导致整轮阻断——这时你没动过的待恢复项也会一起报冲突。因此看到 `conflict` 不能反推文件字节被改过。

同名文件先删后建并不必然冲突：只要结束时还能确认同一个路径和身份，检查点可以照常预览并恢复。但如果换成了另一种拼写、无法确认身份，或同一轮有未完成、含糊的移动记录，就可能避开恢复。不要为了绕过冲突而手工伪造目录项或时间戳。

## restore 复查冲突

`checkpoint.restore()` 返回：

```typescript
{
  restored: string[];
  conflicts: string[];
}
```

它在写入前逐个重新核对路径。只有文件仍与轮次结束时相符，才写回 `before`；成功后这一项会被消费，下一次 `preview()` 不再列出，第二次 `restore()` 也不会重复恢复。普通手改对不上的项进入 `conflicts`，当前磁盘内容保持不变，不会被“尽力恢复”覆盖；但若本轮存在失败 patch、移动、含糊的 update→add 等无法安全判定整个轮次的记录，**全部待恢复项都会进入 `conflicts`**（即使其中某个文件你根本没动过）。`restore()` 没有可传入的文件名或子集参数，不能挑一项单独恢复；部分成功只来自逐项状态的差异。

例如，假设没有整轮阻断，`notes.md` 和 `new-note.md` 都能正常预览；随后你在编辑器里改了 `notes.md`：

```typescript
const { restored, conflicts } = checkpoint.restore();

// 示例结果：
// restored = ["new-note.md"]
// conflicts = ["notes.md"]
```

在这个没有整轮阻断的例子中，此时 `new-note.md` 若仍与结束状态相同，会被删除；`notes.md` 保留你在预览之后写入的内容；如果整轮已阻断，两项都会留在 `conflicts`，不能按这个结果理解。如果你希望彻底放弃这份手改内容，应先把它另存或从自己的备份比对，然后再单独处理冲突，不能期待第二次 `restore()` 覆盖。冲突项会继续留在待处理集合里，下一次调用仍会重新检查；只要当前内容仍不匹配，它依旧报告冲突。

恢复是**原地、非原子**写入。删除文件会按原名称重建，创建时使用排他方式；某次写失败会先尽力回滚当前文件，但**写失败可能直接抛出异常**，回滚也失败时还可能抛出合并错误，不会整齐地只变成 `conflicts`。它也不会把整个多文件恢复回滚成一个事务。在 POSIX 上会保留原所有者的权限位，清除组用户和其他用户的权限位；重建文件不保留原文件专属 ACL。Windows 上 Node 只能可靠修改只读位，所以目录继承权限必须先把访问范围限制住。

因此，恢复前应先停掉后台工具和可能持有文件句柄的编辑器任务，再检查返回的两个数组。不要只看 `restored.length` 就声称全部恢复成功。

## 恢复限制

检查点跟踪的是成功父轮里的 `file_change` 项，而不是所有可能的磁盘变化：

- 只有 `item.status === "completed"` 的父轮文件改动会进入净变化；
- shell 命令直接写出的文件、子代理单独做出的修改、同一路径上由不同写者造成的混合修改，可能不在报告里；
- 它不能恢复中间编辑，只能比较选定文件开始与结束时的状态；
- `failed` 的轮次直接拒绝，不返回检查点；
- 失败的 patch、移动操作、含糊的“先 update 再 add”序列会让**所有待恢复项**进入冲突，包括那次失败 patch 没有碰到的文件；旧版 CLI 若缺少移动元数据，某个未选文件被更新时也可能因为无法排除“草稿被搬走了”而阻止恢复。

所以，最可靠的工作流是：把需要保护的文件明确列出来，并在同一轮内让模型只通过能报告 `file_change` 的文件编辑工具（例如提示中明确要求用 `apply_patch`）操作它们；把 shell 写文件、移动、批量重命名和子代理写入排除在这个检查点之外。完成后先看 `turn` 与事件，确认轮次正常，再 `preview()`，最后由人决定是否 `restore()`。

还有一道权限边界：`restore()` 不检查账号、网络或 Git 远端权限，它只是当前 Node 进程对自己能写的本地路径执行 I/O。不要把一个含密钥、私有仓库或客户数据的共享目录交给它来试验，更不要把返回的字节直接发到外部服务。

离线模拟分两批，共 33 项断言。首批 21 项在一个临时 Git 仓库里用实际导出的 `runWithFileCheckpoint()` 和假回调验证：`preview()` 返回独立副本，能区分修改与新建；预览后手改 `draft.md` 时只跳过这个冲突，另一个独立的新文件仍被删除；恢复成功的项只恢复一次；Git `HEAD`、index 和暂存差异不变；嵌套路径、越界路径、符号链接、硬链接和大于 8 MiB 的文件会在回调执行前被拒绝。补测 12 项覆盖同一文件的多个别名按首次拼写只记一次、失败 patch 后连没改过的独立项也报 `conflict`、同名 delete→add、`restore()` 没有子集参数，以及**注入的写失败**：失败会抛错并尽力回滚、回滚后仍可重试，写和回滚都失败时抛 `AggregateError`。这些写失败是在测试里替换 `fs.writeSync` 注入的模拟故障，不是真实磁盘故障。**这不是实际 Codex 会话的恢复实测，也没有验证不同文件系统、并发进程或真实磁盘故障下的行为。**

## 如何验收自己的集成

1. 在一次性测试目录放一个未提交草稿，再准备一个不存在的目标文件。
2. 固定 `workingDirectory`，只把这两个直接子文件名放入 `paths`，并在回调里关闭线程。
3. 轮次结束后记录 `git status`、index 和当前文件散列，调用一次 `preview()`，确认磁盘未变。
4. 手工改写其中一个文件，再调用 `restore()`；确认它进入 `conflicts` 且内容保留，另一个符合状态的项进入 `restored`。
5. 再调用一次 `restore()`，确认成功项不会重复执行；检查 Git index、会话记录和后台进程都没有被检查点触碰。

如果这五步中有一步不清楚，先保留文件副本，不要扩大 `paths` 或提高写权限来“让它成功”。有关 SDK 的启动、继续和恢复，见 [Codex SDK 入门](./17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)；需要核对流式结果的含义，见 [TypeScript SDK 的 finalResponse 选择](./63-Codex-TypeScript-SDK如何选择finalResponse与避免流式重复.md)。

## 参考资料

- [openai/codex PR #71114](https://github.com/openai/codex/pull/71114)
- [同一提交的 TypeScript SDK README](https://github.com/openai/codex/blob/6c71cc93ad51056ecef27fb73830c42e3c1f3a37/sdk/typescript/README.md)
- [src/fileCheckpoint.ts](https://github.com/openai/codex/blob/6c71cc93ad51056ecef27fb73830c42e3c1f3a37/sdk/typescript/src/fileCheckpoint.ts)
- [tests/fileCheckpoint.test.ts](https://github.com/openai/codex/blob/6c71cc93ad51056ecef27fb73830c42e3c1f3a37/sdk/typescript/tests/fileCheckpoint.test.ts)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。
