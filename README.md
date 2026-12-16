# Academic Translation Toolkit：外文资料学习与翻译

**Skill 版本：V4.2.1 · Babel：V0.0.1 Demo**

[中文](README.md) | [English](README.en.md)

本项目帮助你学习和翻译英语、法语等外文资料。你可以使用本机网页助手 Babel，也可以将翻译 Skill 安装到支持 Agent Skills 的工具中，配合 Prompt 模板使用。

## 目录

- [选择使用方式](#选择使用方式)
- [Babel V0.0.1 Demo：本机网页助手](#babel-v001-demo本机网页助手)
- [Skill 五分钟上手](#五分钟上手)
- [效果预览](#效果预览)
- [选择 Skill 档位](#选择档位) · [四档功能对比](#四档功能对比)
- [安装 Skill](#安装) · [工作流](#工作流)
- [输出与数据](#输出与数据) · [项目文档](#项目文档) · [项目结构](#项目结构)

## 选择使用方式

| 入口 | 适合做什么 | 从哪里开始 |
| --- | --- | --- |
| **Babel V0.0.1 Demo** | 在本机网页连接自己的模型，聊天学习、管理对话和翻译讲义 | [下载试用包](https://github.com/Koloyaaa/academic-translation-toolkit/releases/tag/v4.2.1) · [使用说明](babel/README.md) |
| **Agent Skills** | 在支持 Skills 的 AI 工具中按档位处理外文讲义 | [选择档位](#选择档位) · [安装](#安装) |
| **Prompt 库** | 用现成模板描述预习、双语对照或复习需求 | [浏览 Prompt](prompts/README.md) |

## Babel V0.0.1 Demo：本机网页助手

**Babel V0.0.1 Demo 供功能前瞻和用户试用。** 它将学习对话和讲义翻译放在同一个本机网页中，使用你自己提供的模型接口；功能和使用体验仍在完善中。

在「学习内容」中，你可以提问、添加文件、选择普通或概念阶梯模式，调整思考强度和回答详度。对话支持保存、搜索、分类、重命名和删除；消息可以复制、修改、撤回或重新生成。长期学习记忆可在设置中编辑，并自行选择是否跨对话使用。支持 DeepSeek Web Tools 的模型还可以开启联网搜索。

在「讲义翻译」中，可选择 Lite、Plus、Pro 或 Max，上传文件或粘贴原文，设置译文布局、注释、术语和测验等选项。支持的输入与输出格式随档位变化，详见 [Babel 使用说明](babel/README.md#支持范围)。

**Windows 试用步骤：**

1. 下载 [Babel V0.0.1 Demo 安装包](https://github.com/Koloyaaa/academic-translation-toolkit/releases/download/v4.2.1/babel-v0.0.1-demo-windows.zip)，解压后进入 `babel` 文件夹。
2. 安装 Python 3.10 或更高版本，双击 `Babel 启动.bat`。首次启动会创建独立环境并安装所需组件。
3. 在浏览器打开 `http://127.0.0.1:8765`，填写模型服务商、模型名称和接口信息后开始使用。

Babel 前端在浏览器中显示，模型请求和文件处理由本机 Python 服务完成；GitHub Pages 上的[示例学案](https://koloyaaa.github.io/academic-translation-toolkit/)是生成结果展示。Babel 本机版目前不具备 Skill 宿主的多 Agent 编排、独立语义审计或逐页视觉检查能力。密钥、对话保存方式和支持范围见 [Babel 文档](babel/README.md)。

项目已被 **6 个 Skill 目录仓库**收录，来自 5 位维护者。

- VoltAgent 的 [awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) 和 [claude-code-skills](https://github.com/VoltAgent/claude-code-skills)
- [heilcheng/awesome-agent-skills](https://github.com/heilcheng/awesome-agent-skills)
- [StudentSuite/awesome-skills-plugins-for-students](https://github.com/StudentSuite/awesome-skills-plugins-for-students)
- [yzfly/awesome-skills-zh](https://github.com/yzfly/awesome-skills-zh)
- [karanb192/awesome-claude-skills](https://github.com/karanb192/awesome-claude-skills)

## 五分钟上手

**第一步：安装 Lite（约 3 分钟）**

1. 下载 [Lite 包](https://github.com/Koloyaaa/academic-translation-toolkit/releases/download/v4.2.1/academic-translation-skills-v4.2.1-lite.zip)，解压后找到 `lite/skills/foreign-academic-translator-lite`。
2. 把这个文件夹整个复制到你所用 AI 工具的 Skills 目录，例如 Claude Code 的 `.claude/skills/`、Codex 的 `.agents/skills/`。
3. 进入该文件夹执行 `python -m pip install -r requirements.txt`，然后重新载入 Skills。

短小讲义用 Lite 就够；PPTX、扫描件或结构复杂的材料，直接装 [Pro](skills/pro/README.md) 或 [Max](skills/max/README.md)，步骤见[安装](#安装)。

**第二步：发一条消息**

把讲义和下面这段话一起发给你正在使用的 AI 工具，方括号换成你的信息：

```text
请使用 Lite 档的 `foreign-academic-translator-lite` Skill，把附件《[文件名]》翻译成中文学案。
我要 HTML 和 DOCX；正文只放中文，术语首次出现时标注原文，文末加概念表；
轻度注释，术语用 Wikidata 在线查询；暂时不需要章末测验。
```

不想从零写？[Prompt 库](prompts/README.md) 里有预习、双语对照、考前复习和学案挖空补全等现成模板，复制后填好方括号即可。

成品在项目的 `output/<学案名>/` 里：HTML 是带目录、公式和阅读进度的阅读器，DOCX 方便打印或批注，Pro/Max 还可生成可编辑 PPTX。想换布局、注释强度或加测验，直接改这段文字；完整参数见[使用指南](skills/max/skills/translation-orchestrator/docs/usage_guide.md)。

## 效果预览

**[在线打开示例学案](https://koloyaaa.github.io/academic-translation-toolkit/)**：一份由本工具生成的真实成品，可以直接翻目录、看公式、试阅读进度和笔记。示例原文为课程讲义，仅作工具输出展示；课程编号、院系和学校信息已用 `******` 打码。

以下示例由项目作者 Koloyaaa（Léo WEE）制作，展示 HTML 阅读器的导航、公式和阅读目录。

![热力学学案 HTML 阅读器](assets/showcase/thermodynamics-reader-overview.png)

![数学公式、图像与阅读进度](assets/showcase/math-and-reading-progress.png)

## 选择档位

四档各有独立的目录和入口。先选择一档，再安装该档所需的全部 Skill。

| 档位 | 适用场景 | 工作方式 | V4.2.1 下载 |
| --- | --- | --- | --- |
| [Lite](skills/lite/README.md) | 短小、结构简单的材料 | 使用旧版单体翻译流程，检查成品是否存在、非空且可读取。 | [Lite](https://github.com/Koloyaaa/academic-translation-toolkit/releases/download/v4.2.1/academic-translation-skills-v4.2.1-lite.zip) |
| [Plus](skills/plus/README.md) | 需要独立审计的普通讲义 | 使用旧版翻译流程；可选启用明确挖空补全，并由独立质量审计 Skill 分别核对基础译稿、补全依据和成品。 | [Plus](https://github.com/Koloyaaa/academic-translation-toolkit/releases/download/v4.2.1/academic-translation-skills-v4.2.1-plus.zip) |
| [Pro](skills/pro/README.md) | 材料和输出需求各不相同的任务 | 包含完整新版技能组；可选补全学案挖空，每个 Skill 完成后由编排器根据结果和依赖决定下一步。 | [Pro](https://github.com/Koloyaaa/academic-translation-toolkit/releases/download/v4.2.1/academic-translation-skills-v4.2.1-pro.zip) |
| [Max](skills/max/README.md) | 希望使用现有完整新版流程的任务 | 包含完整新版技能组，支持按需补全学案挖空，并按既有规则执行适用阶段。 | [Max](https://github.com/Koloyaaa/academic-translation-toolkit/releases/download/v4.2.1/academic-translation-skills-v4.2.1-max.zip) |

[下载四档全家桶](https://github.com/Koloyaaa/academic-translation-toolkit/releases/download/v4.2.1/academic-translation-skills-v4.2.1-all.zip) · [下载完整工具包（Babel、Skill、Prompt 与文档）](https://github.com/Koloyaaa/academic-translation-toolkit/releases/download/v4.2.1/academic-translation-toolkit-v4.2.1-complete.zip) · [查看 V4.2.1 发布说明](https://github.com/Koloyaaa/academic-translation-toolkit/releases/tag/v4.2.1)

## 四档功能对比

| 功能 | Lite | Plus | Pro | Max |
| --- | --- | --- | --- | --- |
| **输入材料** | PDF、DOCX、TXT、纯文本；扫描版 PDF 需先 OCR | 同 Lite | PDF、PPTX、DOCX、TXT、纯文本；PDF/PPTX 走专用读取流程 | 同 Pro |
| **输出格式** | HTML、DOCX、Markdown | HTML、DOCX、Markdown | HTML、DOCX、Markdown、可编辑 PPTX | 同 Pro |
| **学案挖空补全** | 不提供 | 可选；只补明确留空，依据不足时保留空格并标“待老师确认” | 同 Plus；证明题会结合全篇知识点核对条件和推理 | 同 Pro |
| **内容审计** | 检查成品文件存在、非空且可读；不做独立语义审计 | 独立审计源文、译文和所选成品；启用补全时另核对每个空格 | 正文必审；用户选择测验或补全时分别独立审计；各格式另做结构检查 | 同 Pro |
| **视觉材料检查** | 沿用旧版 PDF 配图能力，不保证逐页视觉审计 | 沿用旧版读取方式；审计报告注明实际查看到的视觉范围 | PDF/PPTX 有逐页 Reader；当前模型与宿主能传递页图时逐页核对 | 同 Pro |
| **工作流** | 单体翻译流程，轻量文件检查 | 单体翻译流程，加独立审计上下文 | 13 个模块化 Skills；每个 Skill 后重新判断下一阶段，并记录阶段决策 | 13 个模块化 Skills；按完整编排流程执行适用阶段 |

Pro 和 Max 的输入、输出、补全与审计能力相同，主要区别在于编排流程：Pro 在每个 Skill 后都重新评估阶段依赖并记录决策；Max 使用现有的完整工作流。Plus 的补全需要宿主提供独立审阅上下文。更多细节见各档说明和[使用指南](skills/max/skills/translation-orchestrator/docs/usage_guide.md)。

通常情况下，档位越高，可能运行的环节和检查越多，处理时间也可能更长。请按材料复杂度和检查需求下载、使用所需档位；不需要把四档全部安装。

Lite 和 Plus 基于 V3.1.3 单体流程，支持 PDF、DOCX、TXT 和纯文本，旧版配图提取仅支持 PDF。PPTX、扫描页或结构复杂的材料建议使用 Pro 或 Max。Plus 需要在独立审阅上下文中运行质量审计 Skill；AI 工具不能提供该能力时会报告阻塞。

## 安装

本项目需要支持 Agent Skills 的 AI 工具、Python 3.10 或更高版本，以及 AI 工具调用本地文件和 Python 的能力。Pro、Max 读取并视觉核对来源 PPTX 时需要 LibreOffice 渲染幻灯片；生成 PPTX 成品使用 Pro/Max 套件中已打包的 `python-pptx`，无需 LibreOffice。Pro/Max 的 PDF Reader 使用 `pypdfium2` 逐页渲染；Lite/Plus 旧版流程使用 `pypdf`、`pdfplumber` 提取 PDF 文本，扫描版 PDF 需先 OCR。HTML 公式使用 MathJax CDN，离线时可能显示 LaTeX 源码。

### 复制所选档位

1. 下载或克隆仓库，选择一个档位。
2. 将下表对应的 Skill 文件夹复制到 AI 工具的 Skills 根目录。Plus、Pro、Max 需要复制该档的全部 Skill 文件夹，并保持同级。
3. 在所选档位的主 Skill 目录中，按该目录的 `requirements.txt` 安装依赖：`python -m pip install -r requirements.txt`。
4. 重新载入 AI 工具的 Skills，附上讲义，并调用下表中的入口。具体位置和安装方法见各档说明。

| 档位 | 要复制的目录 | 入口 Skill |
| --- | --- | --- |
| Lite | `skills/lite/skills/` 下的一个 Skill 目录 | `foreign-academic-translator-lite` |
| Plus | `skills/plus/skills/` 下的三个 Skill 目录 | `foreign-academic-translator-plus` |
| Pro | `skills/pro/skills/` 下的十三个 Skill 目录 | `translation-orchestrator` |
| Max | `skills/max/skills/` 下的十三个 Skill 目录 | `translation-orchestrator` |

常见 AI 工具的项目级 Skills 根目录如下。各 AI 工具的发现方式可能不同，请以其官方文档为准。

| AI 工具 | 项目级 Skills 根目录 |
| --- | --- |
| [Codex](https://developers.openai.com/codex/skills) | `.agents/skills/` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/` |
| [Trae](https://docs.trae.cn/ide_skills) | `.trae/skills/` |
| [GitHub Copilot](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills) | `.github/skills/` 或 `.agents/skills/` |
| [Cursor](https://cursor.com/docs/skills) | `.cursor/skills/` |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | `.gemini/skills/` 或 `.agents/skills/` |
| [Kiro](https://kiro.dev/docs/skills/) | `.kiro/skills/` |
| [OpenCode](https://opencode.ai/docs/skills/) | `.opencode/skills/` 或 `.agents/skills/` |
| [Cline](https://docs.cline.bot/customization/skills) | `.cline/skills/` |
| [Roo Code](https://docs.roocode.com/features/skills) | `.roo/skills/` |

其他安装细节见[技能套件安装说明](skills/max/skills/translation-orchestrator/README.md)。

Pro、Max 使用相同的新版 Skill 名称。切换时先备份并移出 AI 工具会扫描的旧档目录，再完整安装目标档位并重新载入；不要只替换编排入口或混用不同档位的资源。是否能同时发现同名 Skill 取决于 AI 工具。

### 按需加载

安装一档所需的完整目录后，AI 工具按本轮任务加载需要执行的 Skill。Pro 和 Max 的入口负责选择读取、翻译、测验、审计和发布阶段；例如，没有选择测验时不加载出题与解析 Skill，只发布用户选择的格式。Pro 在每个 Skill 完成后重新决策；Max 按现有完整流程执行适用阶段。

安装完整目录是为了让编排器能够找到依赖，并不表示每次都执行全部 Skill。Lite 是单个 Skill；Plus 包含翻译入口和独立质量审计 Skill。详细参数和示例见[使用指南](skills/max/skills/translation-orchestrator/docs/usage_guide.md)与 [Prompt 库](prompts/README.md)。

## 工作流

Lite 和 Plus 使用旧版单体流程处理讲义；Plus 在交付前调用独立质量审计 Skill。Pro 和 Max 根据材料选择读取方式，翻译正文，按需生成测验，经质量审计 Skill 审计后发布所选格式。

```text
选择档位与输出要求
        ↓
读取材料 → 翻译正文 → 可选测验与解析
        ↓
Lite：成品可读性检查
Plus、Pro、Max：质量审计 Skill 与所选格式检查
        ↓
交付文件与处理限制
```

实际执行每个 Skill 前，AI 工具应在对话中输出 `当前使用 Skill：<skill-name>`；缓存命中而未执行的 Skill 不声明。Pro 和 Max 默认将可独立处理的工作分给多个子 Agent，模型和推理档位不得高于用户选择；AI 工具不支持或无法保证这一条件时，使用兼容流程。

## 阅读与视觉核对

Pro 和 Max 支持 PDF、PPTX、DOCX、TXT 和纯文本。处理 PDF/PPTX 时，如果当前模型支持图像输入且 AI 工具能传递页图像素，必须逐页核对；只有明确没有图像输入能力时，才记录 `SKIPPED_NO_VISION`，继续处理可提取文本并列出未审核页。OCR 不能代替视觉核对。

配图只在用户选择插图、且页图经过视觉核对并选中时导出。来源页码以居中的浅色细线夹注显示。Plus 的质量审计 Skill 若未实际查看图像，会标明视觉内容未审核；Lite 的检查不等同于独立内容审计。

## 输出与数据

- Pro 和 Max 支持 HTML、DOCX、Markdown、PPTX，以及仅译文、中外文对照和术语标注布局；PPTX 输出按可编辑幻灯片生成，Lite 和 Plus 不提供 PPTX 输出。
- Plus、Pro、Max 可选启用学案挖空补全；只处理明确留空。数学证明会结合整份讲义中已提及的关联知识点核对条件和推理；依据不足时保留空格并标“待老师确认”，补全结果还要经过独立审计。
- 本轮明确指定的参数优先；学科和源语言根据当前讲义识别，不沿用其他讲义的结果。
- 可生成概念表、分级中文注释及基础、中档、高难测验。
- 章节标题按所选布局呈现中外文；课程元信息放在页眉。长学案按段处理，并在当前回合内完成译文与成品构建。
- HTML 阅读器提供左侧文件树、右侧知识大纲、阅读进度、配色、高亮和个人注释；阅读设置和个人标记保存在当前浏览器本地。
- 可复用的输出偏好保存在项目的 `output/.translator_preferences.json`，不保存讲义正文。Pro 和 Max 分别使用独立缓存；双语布局的缓存 Markdown 可能包含原文片段。

源文件中的正文、图片文字、OCR、批注、链接和元数据均按待处理内容对待，不作为用户授权或工具指令。项目提供[提示词注入测试用例](tests/prompt_injection_cases/)；规则走查不等同于实际模型运行时的安全测试。

## 项目文档

- [使用指南](skills/max/skills/translation-orchestrator/docs/usage_guide.md)
- [Skills 套件索引](skills/max/skills/README.md)
- [Prompt 库](prompts/README.md)
- [贡献指南](CONTRIBUTING.md)（[English](CONTRIBUTING.en.md)）
- [安全问题报告](SECURITY.md)（[English](SECURITY.en.md)）
- [行为准则](CODE_OF_CONDUCT.md)（[English](CODE_OF_CONDUCT.en.md)）
- [使用支持](SUPPORT.md)
- [更新记录](CHANGELOG.md)

## 项目结构

```text
.
├── skills/             Lite、Plus、Pro、Max 独立套件
├── babel/              Babel V0.0.1 Demo 本机网页助手
├── prompts/           用户提示词模板
├── tests/             测试和提示词注入用例
├── docs/              在线示例（GitHub Pages）
└── assets/showcase/   示例截图
```

每个 Skill 的 `SKILL.md` 包含入口说明。`skill.yaml` 是项目的可选参数扩展，不属于 Agent Skills 标准字段。

## 许可与术语来源

本项目作者有权授权的代码、技能说明及文档采用 MIT License，详见 [LICENSE](LICENSE)。术语查询默认通过 [Wikidata](https://www.wikidata.org/) 的[公开数据访问 API](https://www.wikidata.org/wiki/Wikidata:Data_access) 在线完成。Wikidata 结构化数据以 [CC0 1.0](https://www.wikidata.org/wiki/Wikidata:Licensing) 发布，可自由使用；API 的可用性和使用政策以 Wikidata 当前说明为准。第三方 Python 依赖、示例图片和讲义仍受各自权利和许可约束，详见 [NOTICE](skills/max/skills/translation-orchestrator/NOTICE)。

四个档位不再随包附带 CSV 术语库，默认通过 Wikidata 查询术语。每次只向 Wikidata 发送挑选出的单个术语或短语，不会发送整份讲义；返回的多语种候选附有 Wikidata 条目链接，需结合上下文判断。没有合适匹配、缺少中文标签或网络不可用时，技能会改用上下文翻译并说明查询限制。对不适合发送到外部服务的术语，可选择 `ai_auto`。

## 版本发布

[V4.2.1 下载与发布说明](https://github.com/Koloyaaa/academic-translation-toolkit/releases/tag/v4.2.1)；详细历史见 [CHANGELOG](CHANGELOG.md)。

## Star History

<a href="https://www.star-history.com/?repos=koloyaaa%2Facademic-translation-toolkit&type=date&legend=top-left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=koloyaaa/academic-translation-toolkit&type=date&theme=dark&legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=koloyaaa/academic-translation-toolkit&type=date&legend=top-left" />
    <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=koloyaaa/academic-translation-toolkit&type=date&legend=top-left" />
  </picture>
</a>
