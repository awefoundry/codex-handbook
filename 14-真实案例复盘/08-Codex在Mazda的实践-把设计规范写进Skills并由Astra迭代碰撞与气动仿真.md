---
id: codex-mazda-astra-design
title: "Codex 在 Mazda 的实践：官方案例里把设计规范写进 Codex Skills，Astra 在仿真里迭代碰撞吸能件和气动面板"
seo_title: "Codex 在 Mazda：设计规范写入 Skills，Astra 迭代碰撞与气动仿真"
description: "OpenAI 在 2026-12-09 发布了与 Mazda 的设计案例。页面写把 design and simulation guidelines 放进 Codex skills，Astra 在仿真里迭代 crash can 和 face upper 面板。后半还有整车代理组和代理模型。本文只转述该页原话和数字。"
lede: "这是 Mazda 这一次的官方协作故事，不是可复现的仿真教程。24 小时、12.8% 和近两倍只对页面上写下的那次仿真成立。"
url: /guides/codex-mazda-astra-design
status: published
section: guides
category: J-cases
topic: 任务方法与项目理解
content_type: 案例
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 8
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-10
date_modified: 2026-12-10
verified_on: 2026-12-10
official_ref: https://openai.com/index/mazda-openai-automotive-design-astra
keywords: [Codex Mazda, Astra 汽车设计, Codex Skills 设计规范, crash can, OpenFOAM]
related: [codex-sierra-internal-platform-pinecone, codex-perplexity-daybreak, codex-skill-evals]
howto: false
faq:
  - q: 能不能按这篇把 Mazda 的仿真流程在自己的机器上跑通？
    a: "不能。页面没有给出 Codex skills 的正文、Siemens NX、HyperMesh、OpenFOAM 或 STAR-CCM+ 的配置、网格参数、边界条件或模型 id。它是单家公司的宣传案例。"
  - q: 近两倍、12.8% 和约 24 小时是普遍工期或普遍收益吗？
    a: "不是。近两倍是 crash can 相对矩形坯件、在那次仿真里吸收的能量。12.8% 是 face upper 相对量产面板的 local pressure deficit。约 24 小时是那次气动探索测试数十种设计所用的时间。页面没有把这些数字写成对其他零件或其他公司的承诺。"
  - q: 车头气动改善之后，整车阻力是下降了吗？
    a: "页面写 STAR-CCM+ 的更高保真整车仿真里，车头改善仍在，但整车总阻力上升。官方解释是车头气流保留更多能量，绕到侧面并卷到车尾，扰动尾流，车尾增加的阻力超过了车头的收益。"
  - q: 页面后半的 9.3%、8% 和误差百分比，和 12.8% 是同一次实验吗？
    a: "不是。12.8% 是 face upper 面板的 local pressure deficit。9.3% 是四组代理在 2017 Mazda CX-5 上、一次更长的 OpenFOAM 仿真相对基线的整车阻力估计。8% 是代理模型上的预测降幅。三组数字不能相加，也不能互相代替。"
---

# Codex 在 Mazda 的实践：官方案例里把设计规范写进 Codex Skills，Astra 在仿真里迭代碰撞吸能件和气动面板

> 本文在线版：[codexguide.io/guides/codex-mazda-astra-design](https://codexguide.io/guides/codex-mazda-astra-design)

> 核对依据：2026-12-10 打开的 OpenAI 页面 [How Mazda and OpenAI are rethinking automotive design with Astra](https://openai.com/index/mazda-openai-automotive-design-astra)。页面标注 December 9, 2026。下面的数字、工具名和引语都来自这一页。本文没有 Mazda 的设计规范、仿真环境或 Codex 账号，没有复现任何一次迭代，也没有从故事补写未公开的配置。没有新增图片。页面上的配图没有下载。

## 先说结论

这是 OpenAI 发布的一家公司的协作故事，用来说明 Mazda 的气动和碰撞团队怎样把现有工具里的设计与仿真约束交给 Astra。它是单家公司的宣传案例，不是「把规范写进 Skill 就能在一天里改完零件」的教程。

页面没有给出 skill 正文、软件版本、网格尺寸、材料卡片或求解器设置，也没有写这次用的是 Codex CLI、桌面端还是别的入口。同目录的 [Sierra 官方案例](./06-Codex在Sierra内部平台Pinecone的实践-一周跑通cloud-agent与两天权限改造.md) 和 [Perplexity 官方案例](./07-Codex在Perplexity的实践-远程开发实例上写代码测试审查与手机Slack触发PR.md) 讲的是软件工程，数字不能挪到这篇。

受访人有两位，都在后文原文引用：Akihiro Nakata, Principal Engineer, Mazda；Tsuyoshi Nishihara, Technical Leader, Mazda。

## 设计规范写进 Codex skills

页面写，OpenAI 的 Forward Deployed Engineers 和 Mazda 的气动、碰撞安全团队一起，看现有工具、工作流和设计约束里 AI 能放在哪。

碰撞这一支的零件是 crash can：放在保险杠后面，碰撞时压溃吸能。起点是一块简单的矩形坯件。目标是让 Astra 找一种形状，在仿真里尽量多吸收能量，同时把传给车辆其余部分的峰值力保持在给定限度以下。

页面接着写：We first incorporated Mazda’s design and simulation guidelines into Codex skills. Astra 然后用这些 skills，在 Siemens NX 里自主探索不同的 crash can 形状，用 HyperMesh 把数字模型分成更小的单元（页面称为 meshing）以准备仿真，并跑复杂的碰撞仿真。Astra 根据零件在仿真里如何折叠，决定下一轮三维形状改哪里、怎么改。

经过数十次迭代（dozens of iterations），Astra 找到一个设计。页面写：in simulation, absorbed nearly twice as much energy as the rectangular blank while weighing less and transmitting the same peak force。这里的比较对象是那块矩形坯件。nearly twice 是页面用词，本文不把它换成精确倍数。质量更轻、峰值力相同，页面没有给公斤数或力的数值。

## 气动面板：face upper 与 OpenFOAM

气动这一支要降低车辆阻力。起点是 face upper，一块连接格栅和发动机罩的面板。页面写，气流沿车头向上、越过鼻端时可能离开表面，带来湍流、能量损失，并最终增加阻力。

他们和 Astra 一起探索能让气流贴住表面的 face upper 形状。比较指标是 local total-pressure deficit，用来表示气流经过鼻端时损失了多少能量。

Astra 自主改面板形状，对车头跑 OpenFOAM 仿真，再分析气流以决定下一轮改什么。页面写：In about 24 hours, it tested dozens of designs and found one with a 12.8% lower local pressure deficit than the production panel。比较对象是量产面板。沿途 Astra 生成可视化和报告，帮助工程师和设计师理解为什么有些形状更好。约 24 小时和数十种设计只属于这次面板探索。

页面脚注写明：这项工作没有得到 OpenFOAM 软件的生产者和分发者 OpenCFD Limited 的批准或认可。OPENFOAM 是 OpenCFD Limited 的注册商标。

Akihiro Nakata 的原话是：

> “‘Does it have to look like that?’ Our designers often ask us when we find a shape that improves airflow. By exploring and simulating dozens of variations, Astra in Codex helps us understand which features matter for aerodynamics and where designers have room to explore. That’s why the value of Astra and collaborating with OpenAI goes beyond task automation and shortening development cycles: it is helping us bring together Mazda’s distinctive design and aerodynamic performance without treating either as a compromise.”
>
> — Akihiro Nakata, Principal Engineer, Mazda

## 整车仿真：车头改善还在，总阻力上升

随后 Mazda 用 STAR-CCM+ 做更高保真仿真，看气流如何随时间绕过整辆车。页面写：The improvement at the nose held up, but, unexpectedly, total drag on the vehicle increased.

工程师的分析是：车头流出的气流保留了更多能量，被导向车辆侧面，最终卷到车尾，扰动车后的尾流。车尾因此增加的阻力，超过了车头的收益。这个发现促使他们用一组作为团队工作的 AI agents 探索整车优化。

12.8% 是面板的 local pressure deficit，不是整车阻力。整车总阻力在这次 STAR-CCM+ 仿真里是上升的。页面没有给总阻力上升的百分比。

## 同一页后半还写了什么

下面仍是同一页的原话和数字，是页面后半的实验记录，不是可以照着做的工期。

### 四组代理改一辆 2017 Mazda CX-5

页面写，鼻端面板的约束是降低 local pressure deficit，同时固定安装点，并限制面板能伸出多远。整车优化要评估数十个零件如何互相影响。

他们把这个做法用到一辆 2017 Mazda CX-5 的气动优化上：四个团队，每队四个代理，每个代理由一个内部 OpenAI 模型驱动，共同目标是降低整车总阻力。每队有一个主导代理，协调三个探索车辆不同区域的代理。页面没有写出这个内部模型的名字或型号。

代理可以做三件事：探索新设计（改几何、试其他形状、沿用本队或其他队有希望的设计）；评估性能（跑仿真估计整车阻力、检查设计约束、和先前设计比较）；通过共享留言板交流设计、结果和观察。

一个团队分享了加长后扰流板并重塑后角的设计。另一个团队复现这些改动，并和自己正在做的鼻端与车轮修改合在一起。代理随后测试了另一种扰流板形状，比较结果，把更有希望的设计送进一次更长的 OpenFOAM 仿真。该仿真估计，阻力比基线 CX-5 设计低 9.3%。

### 用既有仿真数据做代理模型

页面写，高保真物理仿真对每个设计可能要数天到数周，于是他们看代理能否根据过去的仿真数据预测性能。数据是开源的 DrivAerML（Ashton et al., 2024）：500 个几何各不相同的 DrivAer 参考车的高保真 CFD 仿真。

两种设定：

- Zero-shot prediction：给定测试车的形状，Astra 预测表面压力和壁面剪切应力，不使用该数据集的训练样本。
- Build a predictive model：给定一组训练车的仿真数据，Astra 建立一个 surrogate（近似仿真结果的模型），再预测测试车上的压力和壁面剪切应力。

预测整车阻力的平均误差，从 zero-shot 的 5.7%，降到用 67 辆车的仿真数据训练的 surrogate 的 1.14%，再用 400 辆车时为 0.95%。页面写这超过了在该数据集上训练的专用 NVIDIA DoMINO surrogate。本文没有复算这些误差，也没有打开 DoMINO 的论文页去对实验设置。

用它建好的预测模型，Astra 在四小时的主动搜索里探索了超过 1,200 次设计试验，找到一个预测整车阻力相对基线降低 8% 的设计。页面接着写，对着近似模型优化时，代理可能利用 surrogate 的误差，而不是改善真实气动性能。它把「何时信任近似、何时再跑高保真仿真」写成一个研究方向，没有给 Mazda 量产件已经采用这个 8% 设计的说法。

### 把工作流做成训练任务

页面写，他们做了覆盖流体、结构力学和机器人的仿真优化任务，加进一个内部模型的训练。评估用的是训练时没见过的任务，例如降低汽车阻力、设计能承受不同载荷的自行车车架、做一个能操作物体的机械手。输出由仿真工具按功能目标打分。给更多推理时间时，这个内部模型的平均表现从 0.26 升到 0.52，Astra 保持在 0.21 到 0.25 之间。页面没有解释 0.26 和 0.52 的量纲。本文不补。

Tsuyoshi Nishihara 的原话是：

> “At Mazda, we’re always looking for ways to build better cars for our customers, testing even the smallest changes to a part’s shape to improve performance. Even a single component has countless design possibilities, and when you put all those components together into a car, there are far more combinations than we could ever test. Working with AI agents can open up a much wider range of designs for us to explore and ultimately help us deliver cars with a level of performance we couldn’t have achieved before. As an engineer, I find that prospect thrilling.”
>
> — Tsuyoshi Nishihara, Technical Leader, Mazda

## 这篇没有写进去的东西

页面没有 skill 文件、提示词、安装步骤或验收命令。要把一份 Skill 写成可以重复检查的评测，见 [用 Evals 系统测试 Skill](../07-Skills实战/12-Codex用Evals系统测试Skill-先定义成功标准再用codex-exec-json做确定性检查与量表评分.md)。那篇讲的是公开文档里的评测做法，不是 Mazda 这次用过的检查表。

## 参考资料

- [How Mazda and OpenAI are rethinking automotive design with Astra](https://openai.com/index/mazda-openai-automotive-design-astra)（页面标注 December 9, 2026）
- [Codex 在 Sierra 的实践](./06-Codex在Sierra内部平台Pinecone的实践-一周跑通cloud-agent与两天权限改造.md)
- [Codex 在 Perplexity 的实践](./07-Codex在Perplexity的实践-远程开发实例上写代码测试审查与手机Slack触发PR.md)
- [Codex 用 Evals 系统测试 Skill](../07-Skills实战/12-Codex用Evals系统测试Skill-先定义成功标准再用codex-exec-json做确定性检查与量表评分.md)
