---
id: agents-md
title: "Codex 的 AGENTS.md 写多长合适？用根目录和子目录对照，查清规则覆盖与截断"
seo_title: "Codex AGENTS.md 怎么写：继承规则、验收与 Memories/Skills 分工"
description: "AGENTS.md 太长时，先分清规则没被加载、被后层覆盖，还是加载了却没有执行。本文对照两页官方文档的预算口径，用 Codex CLI 0.179.0 隔离实验检查根目录、子目录、override、全局文件与 project_doc_max_bytes，再用日志、diff 和测试验收。"
lede: "必须每次都遵守的约束留成短规则，长流程移到按需加载的技能。检查长度时不要只数一个文件：Codex 从项目根走到工作目录，同层最多取一个文件，预算和文件发现顺序都可能吃掉后面的内容。"
url: /advanced/agents-md
status: published
section: advanced
category: F-config-model-security
topic: 配置模型与权限安全
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI, App, IDE]
difficulty: 进阶
order: 9
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-09-22
date_modified: 2026-12-31
verified_on: 2026-12-31
tested_cli_version: 0.179.0
official_ref: https://learn.chatgpt.com/docs/agent-configuration/agents-md
keywords: [Codex AGENTS.md, AGENTS.override.md, project_doc_max_bytes, 32 KiB, AGENTS.md 不生效]
related: [config-toml-guide, codex-code-review-rules]
howto: true
faq:
  - q: "根目录和子目录的 AGENTS.md 都没到 32 KiB，为什么后面的规则还是被截断？"
    a: "AGENTS.md 指南把预算写在合并后的项目指令上，Advanced Configuration 则写成每个文件。本次 Codex CLI 0.179.0 的隔离实验观察到项目根先占预算，子文件只得到剩余部分；例如两文件各 20 KiB，默认情况下子文件末尾被截断。这个结果不能直接外推到所有版本。"
  - q: "同一目录有 AGENTS.md、AGENTS.override.md 或 fallback，会怎样选择？"
    a: "不会把同层文件拼起来。非空 override 会取代同层标准文件。0.179.0 还有两个容易漏掉的实测分支：空的 AGENTS.override.md 没有回退到非空 AGENTS.md，空的 AGENTS.md 也会挡住已配置的 fallback；移除那个空文件后，后一名才被读到。官方概述说空文件跳过，所以排障时要在目标版本核对实际文件与日志。"
  - q: "模型复述了规则，是不是就能证明 AGENTS.md 已加载并生效？"
    a: "不能。复述可能来自当前提示词、聊天上下文或猜测。加载看实际送入的指令文本和文件标记；执行看受控任务的 diff、命令退出码和测试。两者要分开取证。"
  - q: "规则很多时，是不是把 project_doc_max_bytes 调大就行？"
    a: "调大能容纳更多字节，但每次都把这些文字放进上下文仍有成本，也可能稀释最重要的约束。固定红线留在紧邻代码的 AGENTS.md；有固定步骤、脚本和参考资料的长流程做成 Skill，在 AGENTS.md 里只留何时使用的短规则。"
---

# Codex 的 AGENTS.md 写多长合适？用根目录和子目录对照，查清规则覆盖与截断

> 本文在线版：[codexguide.io/advanced/agents-md](https://codexguide.io/advanced/agents-md)
>
> 核对依据：OpenAI Codex 的 [Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)、[Advanced Configuration](https://learn.chatgpt.com/docs/config-file/config-advanced)、[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)，以及 [Build skills](https://learn.chatgpt.com/docs/build-skills) 和 [Memories](https://learn.chatgpt.com/docs/customization/memories)。2026-12-31 在 macOS 15.6、codex-cli 0.179.0、Python 3.10.5 中，用独立 `HOME`／`CODEX_HOME` 和临时 Git 仓库运行 `codex debug prompt-input`。实验没有登录、没有调用模型、没有读取个人项目；文末列出仍缺的真实截图。

`AGENTS.md` 应该多长，不能只回答一个文件多少行。要同时看三件事：内容是不是必须每次都在，实际加载了哪些文件，以及送入提示的文本有没有在末尾被截断。长度合适的目标不是塞到上限，而是让最重要的规则完整、稳定地出现在需要它的工作目录里。

## 哪些规则必须保留、哪些移到技能

把规则按失效后果分层，比按章节数量分层有效：

| 内容 | 优先放在哪里 | 原因 |
| --- | --- | --- |
| 不能越过的项目边界，例如哪些目录禁止手改、未确认不得部署 | 离相关代码最近的 `AGENTS.md` | 进入该范围就应看到，要短且可判断 |
| 每个任务都需要的完成条件，例如必须运行哪两条检查 | 根 `AGENTS.md`，目录有差异时在子目录补充 | 直接影响验收，不能等模型决定要不要查技能 |
| 真实存在的构建、测试、迁移命令和失败处理入口 | `AGENTS.md` 留短入口，长说明放仓库文档 | 主规则只留何时用、去哪找 |
| 有固定步骤、脚本或大量参考资料的流程 | Skill 的 `SKILL.md` 与配套文件 | 按任务用途加载，不必每次整包塞进指令预算 |
| 从历史对话提炼、可以过期或遗忘的个人偏好 | Memories | 不是团队每次都必须遵守的红线 |
| 运行权限，例如沙箱、网络、系统目录与审批 | `config.toml`、权限配置和系统设置 | 文字提醒代替不了强制边界 |

官方 [Build skills](https://learn.chatgpt.com/docs/build-skills) 把 Skill 描述为可复用的流程包，可按任务读取；[Memories](https://learn.chatgpt.com/docs/customization/memories) 是回忆层，不应接收必须每次都生效的团队红线。技能怎样出现在初始列表会随客户端和版本变化：0.176.0 起，Codex CLI 默认可以不把全部技能描述放进初始列表，其他发现路径仍可能存在。因此不要写成「所有技能描述每次都可见」，也不要把「自动发现」当成「必然执行」。

在 `AGENTS.md` 留一句明确的触发条件，例如「处理数据库迁移时先读取 migration 技能」，再用一个真实任务检查它是否被选用。安全隔离仍由沙箱、系统权限和审批决定，不能因为写进 `AGENTS.md` 就当成已经强制执行。

判断长度时先删三类内容：与当前目录无关的历史、可由脚本或测试直接验证的说明、重复放在多个目录的全文。保留命令、路径、边界和完成条件。若根规则已经能约束子目录，就不必为了「提醒一次」再复制一份；真正不同的约束才靠近对应代码。

## 启动目录、根至工作目录与每层一个文件

官方发现规则决定一个文件会不会进入候选链。Codex 在一次运行开始时建立指令链；TUI 通常对应启动会话时的一次运行。改文件后应开新会话或新运行，不能假设正在执行的提示已被热改写。

从全局到当前目录，候选顺序是：

1. 在 Codex home（默认 `~/.codex`，可由 `CODEX_HOME` 指定）找全局文件：先 `AGENTS.override.md`，再 `AGENTS.md`。`project_doc_fallback_filenames` 只作用于项目层，不参与全局查找。
2. 从项目根开始，沿父目录走到当前工作目录。项目根通常是 Git 根；找不到项目根时只检查当前目录。
3. 项目每一层按 `AGENTS.override.md`、`AGENTS.md`、`project_doc_fallback_filenames` 的顺序找候选；同层不是把几个文件合并。
4. 已采用的文件从全局、外层到内层拼接，越靠近当前目录的文字通常越靠后。靠近工作目录的规则可以覆盖上层与它冲突的指令，但各行仍在同一份指令上下文里，不是彼此隔离的强制层。
5. 只在当前目录的祖先路径上发现文件。从仓库根启动不会预先加载仓库里所有子目录；在 `sub/` 启动才会沿根到 `sub/` 读取。

官方文档把全局描述为取第一个非空文件，项目每层最多取一份。本次 0.179.0 另外直接检查了空文件的边界：非空 `sub/AGENTS.override.md` 存在时，提示只含根文件和 override，不含同层 `AGENTS.md`。把 override 换成空文件后，提示退回为只有根文件，没有继续读取非空 `sub/AGENTS.md`；移除空 override 后，标准 `sub/AGENTS.md` 才出现。把 override 换成只含空格与换行的内容，同样没有读到同层 `sub/AGENTS.md`。另一个对照里，空的 `sub/AGENTS.md` 挡住了配置好的 `TEAM_GUIDE.md`，移除空文件后 fallback 才进入提示；同一配置下把 `TEAM_GUIDE.md` 放进 `$CODEX_HOME` 也不会被当作全局 fallback 读取。这些是当前版本的观察，不替所有版本下结论；排障时应看实际文件和加载记录，不只看「空文件会跳过」这句概述。

`codex debug prompt-input` 会给出当前 cwd 和拼接后的输入，不会把每一段都标成一条独立文件路径。实验为此给全局、根、子、override 和 fallback 使用互不重复的 `START`／`END` 标记；若还要知道官方解码器选中了哪个路径，应在隔离环境定向输出日志并脱敏，不能凭文本位置猜文件来源。

## 两页口径差异与 UTF-8 字节实验

当前两页官方说明用了不同的范围表述：

- **AGENTS.md 指南**：把预算写在合并后的项目指令上，默认 `project_doc_max_bytes` 为 32 KiB；达到上限后停止继续添加。
- **Advanced Configuration**：把同名配置项描述为「从每个 `AGENTS.md` 文件读取多少」。字面上可理解为每个文件各有 32 KiB。
- **Configuration Reference**：说明这是构建项目指令时的读取预算，但仅凭字段表也不消除前两页的范围歧义。

一根一子都写 20 KiB 时，两种读法会给出不同预期。不能在文档版本之间替作者猜永久结论，应在自己的 Codex 版本用无敏感文本复验。以下全部是 codex-cli 0.179.0 的观察。

### 精确输入与可复跑检查

每个源文件都按精确 UTF-8 字节数构造：ASCII 填充，`ROOT-START`／`ROOT-END` 或 `SUB-START`／`SUB-END` 标记本身也计入指定长度，源文件末尾不额外加换行。临时 Git 仓库只包含根和 `sub/`；每次从 `repo/sub` 作为新进程重开。先在当前终端新建私有工作目录并进入，`HOME`、`CODEX_HOME` 和 `TMPDIR` 都放在这个目录下：

```bash
work="$(mktemp -d /tmp/codex-agents-work.XXXXXX)" || exit 1
mkdir -p "$work/home/.codex" "$work/tmp" || exit 1
cd "$work" || exit 1
```

把下面的探测脚本保存为当前目录的 `agents_bytes_probe.py`。脚本给 `git` 和 `codex` 子进程分别构造最小环境，不复制整个 `os.environ`；Git 子进程在 `git init` 前把系统／全局配置指向空文件、模板目录设为本次新建的空目录，并清除可能的仓库定向和配置注入，初始化后再核对 Git 根就是本次临时目录：

```python
import json, os, pathlib, re, subprocess, tempfile

PATH_VALUE = os.environ["PATH"]
TMPDIR_VALUE = os.environ["TMPDIR"]
base = pathlib.Path(tempfile.mkdtemp(prefix="agents-bytes-", dir=TMPDIR_VALUE)).resolve()
home = base / "home"
codex_home = home / ".codex"
codex_home.mkdir(parents=True)
template_dir = base / "git-template"
template_dir.mkdir()
tmp_dir = base / "tmp"
tmp_dir.mkdir()

def git_env():
    return {
        "PATH": PATH_VALUE, "HOME": str(home), "TMPDIR": str(tmp_dir),
        "LANG": "C", "LC_ALL": "C",
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": "/dev/null",
        "GIT_CONFIG_SYSTEM": "/dev/null", "GIT_TEMPLATE_DIR": str(template_dir),
        "GIT_PAGER": "cat", "PAGER": "cat",
    }

def codex_env():
    return {
        "PATH": PATH_VALUE, "HOME": str(home), "CODEX_HOME": str(codex_home),
        "TMPDIR": str(tmp_dir), "LANG": "C", "LC_ALL": "C",
    }

marks = [b"ROOT-START", b"ROOT-END", b"SUB-START", b"SUB-END",
         b"GLOBAL-START", b"GLOBAL-END", b"OVR-START", b"OVR-END",
         b"FALLBACK-START", b"FALLBACK-END"]

def text_bytes(tag, size):
    head = f"{tag}-START\n".encode()
    tail = f"\n{tag}-END".encode()
    n = size - len(head) - len(tail)
    fill = (b"0123456789abcdef\n" * ((n + 16) // 17 + 1))[:n]
    return head + fill + tail

def probe(name, root_size=None, sub_size=None, extra=(), files=None,
          global_file=None, config=None):
    repo = base / name
    (repo / "sub").mkdir(parents=True)
    if files is None:
        files = {"AGENTS.md": text_bytes("ROOT", root_size)}
        if sub_size is not None:
            files["sub/AGENTS.md"] = text_bytes("SUB", sub_size)
    for rel, data in files.items():
        path = repo / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    subprocess.run(["git", "init", "-q"], cwd=repo, env=git_env(), check=True)
    top = subprocess.run(
        ["git", "rev-parse", "--show-toplevel"], cwd=repo, env=git_env(),
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    if pathlib.Path(top).resolve() != repo.resolve():
        raise RuntimeError(f"Git 根不符：{top} != {repo}")
    cfg = codex_home / "config.toml"
    if config is None:
        cfg.unlink(missing_ok=True)
    else:
        cfg.write_text(config)
    global_path = codex_home / "AGENTS.md"
    if global_file is None:
        global_path.unlink(missing_ok=True)
    else:
        global_path.write_bytes(global_file)
    cp = subprocess.run(
        ["codex", "debug", "prompt-input", *extra, "probe"],
        cwd=repo / "sub", env=codex_env(), capture_output=True,
        text=True, check=True,
    )
    items = json.loads(cp.stdout)
    text = "".join(
        part.get("text", "")
        for item in items
        for part in item.get("content", [])
        if isinstance(part, dict)
    )
    body = re.search(
        r"<INSTRUCTIONS>\n(.*?)\n</INSTRUCTIONS>", text, re.S
    ).group(1)
    data = body.encode()
    sizes = ",".join(f"{rel}:{len(blob)}" for rel, blob in files.items())
    if global_file is not None:
        sizes += f",$CODEX_HOME/AGENTS.md:{len(global_file)}"
    print(name, len(data), [m.decode() for m in marks if m in data], "src=" + sizes)

probe("A", 20480, 20480)
probe("B", 6144, 6144)
probe("C", 32769)
probe("D", 33792, 1024)
probe("F-c", 20480, 20480, ("-c", "project_doc_max_bytes=40960"))
probe("F-file", 20480, 20480, config="project_doc_max_bytes = 40960\n")
probe("G", 32768, global_file=text_bytes("GLOBAL", 1024))
probe("E-override", files={
    "AGENTS.md": text_bytes("ROOT", 1024),
    "sub/AGENTS.md": text_bytes("SUB", 1024),
    "sub/AGENTS.override.md": text_bytes("OVR", 1024),
})
probe("E-empty-ovr", files={
    "AGENTS.md": text_bytes("ROOT", 1024),
    "sub/AGENTS.md": text_bytes("SUB", 1024),
    "sub/AGENTS.override.md": b"",
})
probe("E-remove-ovr", files={
    "AGENTS.md": text_bytes("ROOT", 1024),
    "sub/AGENTS.md": text_bytes("SUB", 1024),
})
probe("H-empty-agents", files={
    "AGENTS.md": text_bytes("ROOT", 1024),
    "sub/AGENTS.md": b"",
    "sub/TEAM_GUIDE.md": text_bytes("FALLBACK", 1024),
}, config='project_doc_fallback_filenames = ["TEAM_GUIDE.md"]\n')
probe("H-remove-agents", files={
    "AGENTS.md": text_bytes("ROOT", 1024),
    "sub/TEAM_GUIDE.md": text_bytes("FALLBACK", 1024),
}, config='project_doc_fallback_filenames = ["TEAM_GUIDE.md"]\n')
print("BASE", base)
```

然后用 `env -i` 只传入可信 `PATH`、临时 `HOME`／`CODEX_HOME`／`TMPDIR` 和 locale 启动 Python。`PATH` 开头的目录来自你用 `command -v codex` 查到并确认归属的安装目录，不含当前目录或未核对目录；配置写在隔离的 `$CODEX_HOME/config.toml`，或由 `-c` 临时覆盖：

```bash
codex_bin="$(command -v codex)" || exit 1
case "$codex_bin" in /*) [ -x "$codex_bin" ] || exit 1 ;; *) exit 1 ;; esac
codex_dir="$(dirname "$codex_bin")"
env -i PATH="$codex_dir:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" \
  HOME="$work/home" CODEX_HOME="$work/home/.codex" TMPDIR="$work/tmp" \
  LANG=C LC_ALL=C python3 agents_bytes_probe.py
```


脚本只截取 `<INSTRUCTIONS>` 标签之间、去掉紧邻包裹换行的正文，再按 UTF-8 计数；不把 JSON 编码或系统外壳算入文件长度。脚本的 `src=` 只列每组实际存在的源文件与字节数，C 组只有根文件；最后一行 `BASE` 打印这次的随机临时根路径。需要复核时可把它和组名拼起来，例如 `LC_ALL=C wc -c "$BASE/A/AGENTS.md" "$BASE/A/sub/AGENTS.md"`，C 组则只量实际存在的 `$BASE/C/AGENTS.md`。本次源文件是：A 和 F 都是 `20480` 与 `20480`，B 是 `6144` 与 `6144`，C 只有 `32769`，D 是 `33792` 与 `1024`。`F-file` 不传 `-c`，只读取隔离 `codex_home/config.toml` 里的 `project_doc_max_bytes = 40960`；`G` 同时放入 1,024 字节全局文件和 32,768 字节项目根。`E-*` 先保留标准子文件再分别放入非空 override、空 override，最后移除 override；`H-*` 配置 `TEAM_GUIDE.md` fallback，先后保留空 `sub/AGENTS.md` 与移除它。

| 实验输入 | 提取出的指令正文 | 首尾标记观察 |
| --- | ---: | --- |
| A：根 20,480 + 子 20,480，默认预算 | 32,770 字节 | 根首尾完整；子只见 `SUB-START`，`SUB-END` 缺失 |
| B：根 6,144 + 子 6,144，默认预算 | 12,290 字节 | 根、子首尾全部完整 |
| C：只有根 32,769，默认预算 | 32,768 字节 | `ROOT-START` 在，`ROOT-END` 缺，末尾少一字节 |
| D：根 33,792 + 子 1,024，默认预算 | 32,768 字节 | 根已到预算，子首尾都未进入 |
| F：A 的输入，`-c` 设预算 40,960 | 40,962 字节 | 根、子首尾全部完整 |
| F：A 的输入，隔离 `config.toml` 设 40,960 | 40,962 字节 | 根、子首尾同样完整 |

实际终端的摘要例如（`src=` 是脚本自己按实际存在的源文件算的字节数，最后的 `BASE` 因系统而异）：

```text
A 32770 ['ROOT-START', 'ROOT-END', 'SUB-START'] src=AGENTS.md:20480,sub/AGENTS.md:20480
B 12290 ['ROOT-START', 'ROOT-END', 'SUB-START', 'SUB-END'] src=AGENTS.md:6144,sub/AGENTS.md:6144
C 32768 ['ROOT-START'] src=AGENTS.md:32769
D 32768 ['ROOT-START'] src=AGENTS.md:33792,sub/AGENTS.md:1024
F-c 40962 ['ROOT-START', 'ROOT-END', 'SUB-START', 'SUB-END'] src=AGENTS.md:20480,sub/AGENTS.md:20480
F-file 40962 ['ROOT-START', 'ROOT-END', 'SUB-START', 'SUB-END'] src=AGENTS.md:20480,sub/AGENTS.md:20480
G 33815 ['ROOT-START', 'ROOT-END', 'GLOBAL-START', 'GLOBAL-END'] src=AGENTS.md:32768,$CODEX_HOME/AGENTS.md:1024
E-override 2050 ['ROOT-START', 'ROOT-END', 'OVR-START', 'OVR-END'] src=AGENTS.md:1024,sub/AGENTS.md:1024,sub/AGENTS.override.md:1024
E-empty-ovr 1024 ['ROOT-START', 'ROOT-END'] src=AGENTS.md:1024,sub/AGENTS.md:1024,sub/AGENTS.override.md:0
E-remove-ovr 2050 ['ROOT-START', 'ROOT-END', 'SUB-START', 'SUB-END'] src=AGENTS.md:1024,sub/AGENTS.md:1024
H-empty-agents 1024 ['ROOT-START', 'ROOT-END'] src=AGENTS.md:1024,sub/AGENTS.md:0,sub/TEAM_GUIDE.md:1024
H-remove-agents 2050 ['ROOT-START', 'ROOT-END', 'FALLBACK-START', 'FALLBACK-END'] src=AGENTS.md:1024,sub/TEAM_GUIDE.md:1024
BASE /var/folders/…/T/agents-bytes-xxxx
```

这里最容易读反的是 F 行：把预算调到 40,960 后，两个 20,480 字节源文件的末尾都在，**不是仍然截断**。编译后的指令正文为 40,962 字节，比源文件合计的 40,960 字节多出的两个字节来自本次版本在两段之间生成的拼接换行；这是输出形态的一部分，没有占用 0.179.0 的 40,960 字节读取预算。A 的源文件合计 40,960 字节，但本轮实际只读入 32,768 字节（根 20,480 加子文件前 12,288），再加这 2 字节换行才是 32,770；B 实际读入 12,288 字节，加 2 得 12,290；F 实际读入 40,960 字节，加 2 得 40,962。也就是说，表中的总字节是「实际读入的字节 + 拼接换行」，不能把没读入的源字节也算进去。截断边界按字节而不是字符数，中文和 ASCII 的 UTF-8 长度不同。

全局文件要单独看。另一个隔离组在 `$CODEX_HOME/AGENTS.md` 放 1,024 字节全局规则，并在项目根放精确 32,768 字节规则；提取正文为 33,815 字节，`GLOBAL-START`、`GLOBAL-END`、`ROOT-START`、`ROOT-END` 全部存在。至少在这个版本和这组输入中，加入全局文件没有吃掉项目根的 32 KiB 读取预算，不能把全局内容直接算进 `project_doc_max_bytes` 的同一份额度。

`wc -c` 量的是源文件字节，`debug prompt-input` 提取的是本轮提示正文。两者用途不同：前者用于准备可重复输入，后者用于验证实际发现、顺序和截断。若想核对真实项目里的总成本，再把配置、客户端拼接和模型输入一起算，不要拿编辑器字符数代替。

## 用日志、diff 和测试验收

要验证的是两个层次，不应合成一句「模型说它读到了」：

**第一层：文件有没有进入实际提示。** 在隔离仓库给每段设独特首尾标记，用 `codex debug prompt-input` 读取本次输入，核对正文和截断位置。也可以把 CLI 明文日志定向到独立目录（例如 `-c log_dir=./.codex-log`），查看指令发现记录；不要把完整提示或私有项目贴进工单。官方文档的 `codex --ask-for-approval never "Summarize the current instructions."` 可作快速线索，但模型复述不等于输入证据。

**第二层：规则有没有改变动作。** 先准备一份短而可维护的模板，把真实命令和完成条件写清楚：

```markdown
# 项目规则

## 范围
- 可以修改：`src/`、`docs/`
- 不要手改：`dist/`

## 真实命令
- 检查：只写项目里确实存在的命令
- 测试：没有测试脚本时写「不要运行或声称运行 npm test」

## 完成标准
- 相关检查实际运行并保留退出码；说明改了哪些文件。
- 删除、部署、数据库结构变更、改 CI 或新增生产依赖前先问人。
```

下面的隔离练习只用虚构内容，不登录，也不调用真实的私有项目或模型。把下面整段保存为 `whitespace_exercise.sh`，再用干净环境启动：脚本会自己新建临时 Git 仓库，以显式虚构身份提交基线，模拟一条已暂存且行尾多一个空格的无害改动，分别记录三项检查并核对预期退出码；随后去掉行尾空格、重新暂存并再跑三项检查。临时目录创建失败、Git 根不符、或某项退出码不是预期值，都会非零停止，不会接着往当前目录写：

```bash
#!/bin/bash
set -euo pipefail

unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_OBJECT_DIRECTORY \
  GIT_ALTERNATE_OBJECT_DIRECTORIES GIT_COMMON_DIR GIT_NAMESPACE \
  GIT_CONFIG GIT_CONFIG_PARAMETERS GIT_CONFIG_COUNT || true
export GIT_CONFIG_NOSYSTEM=1
export GIT_CONFIG_SYSTEM=/dev/null
export GIT_CONFIG_GLOBAL=/dev/null
export GIT_PAGER=cat PAGER=cat

template_dir="$(mktemp -d "${TMPDIR:-/tmp}/codex-agents-template.XXXXXX")" || exit 1
probe_dir="$(mktemp -d "${TMPDIR:-/tmp}/codex-agents-exercise.XXXXXX")" || exit 1
export GIT_TEMPLATE_DIR="$template_dir"
cd "$probe_dir" || exit 1
root="$(pwd -P)"
git init -q -b main
if [ "$(git rev-parse --show-toplevel)" != "$root" ]; then
  echo 'Git 根与隔离目录不一致，停止。' >&2
  exit 1
fi

git_author() {
  env GIT_AUTHOR_NAME='Example Author' GIT_AUTHOR_EMAIL='author@example.test' \
    GIT_COMMITTER_NAME='Example Author' GIT_COMMITTER_EMAIL='author@example.test' \
    GIT_AUTHOR_DATE='2026-12-31T00:00:00Z' GIT_COMMITTER_DATE='2026-12-31T00:00:00Z' \
    git "$@"
}

printf '<!doctype html><h1>修改前</h1>\n' > index.html
cat > AGENTS.md <<'RULES'
- 只允许修改 index.html；不要创建或删除其他文件。
- 完成后实际运行 git diff --check。
- 没有测试脚本，不要运行或声称运行 npm test。
RULES
git add index.html AGENTS.md
git_author commit -qm 'AGENTS.md 练习基线'
printf 'fixture=%s\n' "$root"

# 模拟一条已暂存、行尾多一个空格的无害改动；这不是模型修改结果
printf 'trailing space \n' >> index.html
git add index.html
printf '%s\n' '--- status (staged trailing space)'
git status --short
printf '%s\n' '--- git diff --cached'
git diff --cached
set +e
git diff --check
unstaged=$?
git diff --cached --check
cached=$?
git diff HEAD --check
head_check=$?
set -e
printf 'unstaged=%s cached=%s head=%s\n' "$unstaged" "$cached" "$head_check"
if [ "$unstaged" -ne 0 ] || [ "$cached" -ne 2 ] || [ "$head_check" -ne 2 ]; then
  echo '预期 0/2/2 未出现，停止。' >&2
  exit 1
fi

# 去掉行尾空格并重新暂存
git reset -q HEAD -- index.html
printf '<!doctype html><h1>修改前</h1>\n' > index.html
printf 'trailing space\n' >> index.html
git add index.html
printf '%s\n' '--- status (fixed)'
git status --short
printf '%s\n' '--- git diff --cached'
git diff --cached
set +e
git diff --check
unstaged=$?
git diff --cached --check
cached=$?
git diff HEAD --check
head_check=$?
set -e
printf 'unstaged=%s cached=%s head=%s\n' "$unstaged" "$cached" "$head_check"
if [ "$unstaged" -ne 0 ] || [ "$cached" -ne 0 ] || [ "$head_check" -ne 0 ]; then
  echo '修正后预期 0/0/0 未出现，停止。' >&2
  exit 1
fi
```

在保存脚本的目录执行下面命令。`HOME` 和 `TMPDIR` 指向本轮新建的私有目录，`PATH` 只列系统与包管理器的标准目录；脚本自身虽只做本地操作，但入口已不继承日常 shell 的 Git 配置和身份变量：

```bash
work="$(mktemp -d /tmp/codex-agents-exercise-work.XXXXXX)" || exit 1
mkdir -p "$work/home" "$work/tmp" || exit 1
env -i PATH=/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin \
  HOME="$work/home" TMPDIR="$work/tmp" LANG=C LC_ALL=C \
  /bin/bash ./whitespace_exercise.sh
```

本次隔离复跑的结果：`git status --short` 在暂存后显示 `M  index.html`，`git diff --cached` 能看到新增的一行 `trailing space`（这行末尾有一个空格，普通终端不容易看出）；`git diff --check` 为 `unstaged=0`，`git diff --cached --check` 与 `git diff HEAD --check` 均为 2，并各自提示 `index.html:2: trailing whitespace.`。去掉行尾空格、重新 `git add index.html` 后，diff 的新增行变成没有尾随空格的 `trailing space`，三项都回到 0。关键退出码摘要如下（省略 diff 原文）：

```text
--- status (staged trailing space)
M  index.html
index.html:2: trailing whitespace.
unstaged=0 cached=2 head=2
--- status (fixed)
M  index.html
unstaged=0 cached=0 head=0
```

实际让 Codex 执行时，才需要已配置的模型环境：在隔离基线里把任务写成「只把 `index.html` 的标题改成指定文字，不改其他文件」，完成后由你先看 `git status --short`、`git diff` 和 `git diff --cached` 的实际内容，再跑同一组三项检查，而不是只听总结。预期差异只在 `index.html`，新标题是要求的内容，三项检查都退出 0 且没有空白错误提示，回复没有声称跑过不存在的测试。`git status --short` 用来发现未跟踪文件；实际改了什么要看 `git diff` 和 `git diff --cached` 的内容，只列文件名不够。`git diff --check` 只查工作区里还没暂存的改动：改动已经被暂存时它会返回 0，要再看 `git diff --cached --check`，或用覆盖两者的 `git diff HEAD --check`。本文没有请求模型跑它，也没有模型成功执行的记录。


改了子目录规则后再从目标目录新开会话检查，别把旧会话的上下文当作新加载结果。实际测试有脚本时记录命令、退出码和输出摘要，不存在的检查不能编造。

最后区分三种失败：**没发现**文件（启动目录不对、同名 override、空文件挡住后一名或文件名不在 fallback 列表）；**没加载全**（合并预算用尽、后层缺席或末尾被截断）；**已加载但没执行**（模型判断、工具调用或验收失败）。对应修复分别是改发现路径或移除同层空文件、缩短文字或把长流程移出预算、改任务拆分或权限／验收，而不是一律把文件写得更长。

按以下顺序排查，每一步留一项证据：

1. 用 `pwd`、Git 根和 `CODEX_HOME` 确认启动目录、项目配置和全局目录。
2. 查每层文件名、空文件、override 与 `project_doc_fallback_filenames`；非空 override 会挡住同层标准文件。
3. 用 `LC_ALL=C wc -c` 查原始字节，再用唯一标记和 `debug prompt-input` 看本轮实际加载到哪里。
4. `debug prompt-input` 没有逐文件路径时，查脱敏日志或分别移走候选复验，不猜来源。
5. 改规则或配置后新开会话；再用最小任务看 `git status`、工作区／暂存区 diff、真实测试退出码和人工验收。

### 取证缺口与维护者截图清单

本次存有隔离环境的可复跑脚本、原始摘要、字节数与标记结果，但没有新增真实终端截图。维护者可在一台无敏感项目的隔离账户补拍：① `codex --version`、`pwd`、`wc -c` 与隔离配置路径；② A、B、C、D、F 五组的提取字节和首尾标记；③ G 的全局加项目字节，以及 E／H 空文件前后（非空 override、空 override、移除 override；空标准文件、移除标准文件）的对照；④ 最小练习的建样、`git status`、`git diff`／`git diff --cached` 实际内容，以及 `git diff --check`、`git diff --cached --check`、`git diff HEAD --check` 在暂存行尾空白时 0／2／2、修正后都回 0 的退出码。图应放入 `图片素材/10-配置模型与权限安全/07-AGENTS.md怎么写-项目规则继承关系与验收标准/`，隐藏个人目录、令牌和私有项目名；拍不到时保留文字证据与缺口说明，不生成界面图。本文未调用模型，图里也不应把检查说成模型成功执行。

## 相关阅读

- [Codex config.toml 深入配置：字段覆盖、启用字段与验证方法](https://codexguide.io/advanced/config-toml)
- [Codex Code Review 自定义规则：把仓库里反复出现的审查意见写进 AGENTS.md，审查时按规则指出问题并引用依据](https://codexguide.io/guides/codex-code-review-rules)
- [权限与安全边界](https://codexguide.io/advanced/permissions-security)

## 参考资料

- OpenAI Codex：[Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- OpenAI Codex：[Advanced Configuration](https://learn.chatgpt.com/docs/config-file/config-advanced)
- OpenAI Codex：[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)
- OpenAI Codex：[Build skills](https://learn.chatgpt.com/docs/build-skills)
- OpenAI Codex：[Memories](https://learn.chatgpt.com/docs/customization/memories)
