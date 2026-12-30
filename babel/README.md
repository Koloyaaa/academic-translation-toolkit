# Babel · 外语资料翻译助手

**Babel V0.0.4 Demo**：当前版本供功能前瞻和用户试用，功能和使用体验仍在完善中。

面向外语学习与课程资料翻译的本机 AI 助手。

Babel 在本机运行，由 HTML、CSS 和 JavaScript 前端与 Python 本机服务组成。连接自己的模型后，可以整理学习内容、翻译讲义，并导出 HTML、Word 或 Markdown；它不是可直接部署为纯静态站点的网页，模型请求与文件处理由本机服务完成。

## 文件夹位置

下载 Babel 安装包并解压后，`babel` 和 `skills` 位于同一个文件夹。也可以克隆本仓库，直接使用仓库内的 `babel` 和 `skills`：

```text
academic-translation-toolkit/
├── babel/
└── skills/
```

Babel 会自动读取同一仓库中所选档位的 Skill：

```text
skills/{lite,plus,pro,max}/skills/
```

如果 Skill 放在其他位置，可在启动前设置 `TRANSLATOR_SKILL_PATH`，指向包含 `skills/` 的仓库目录或对应的翻译 Skill 目录。

## 第一次使用

下载并解压[最新仓库压缩包](https://github.com/Koloyaaa/academic-translation-toolkit/archive/refs/heads/main.zip)，进入其中的 `babel` 文件夹。需要 Python 3.10 或更高版本；首次启动时会联网安装组件，并创建独立环境，不会把依赖装进系统 Python。

1. 安装 Python 3.10 或更高版本。
2. 双击 `Babel 启动.bat`。首次运行会自动创建 `.venv` 并安装组件，后续启动会直接打开 Babel。
3. 看到本机地址后，在浏览器打开 `http://127.0.0.1:8765`。
4. 首次打开时填写服务商、模型名称、API Key、接口格式和接口地址。连接时 Agent 会发送一条简短验证请求。
5. 在“学习内容”里提问或整理资料；在“讲义翻译”里选择 Lite、Plus、Pro 或 Max，再上传材料或粘贴原文。

登录时可选择“在本机记住登录”。勾选后，模型服务商、模型名称和 API Key 会保存在当前浏览器中，下次打开时自动尝试连接；取消勾选并重新连接后，会删除已保存的信息。请只在个人设备上使用此选项。

也可以在 PowerShell 中运行 `install.ps1` 安装，再用 `run.ps1` 启动；或在终端运行：

```powershell
python app.py --port 8765
```

停止服务时回到运行窗口按 `Ctrl+C`。思考强度对 DeepSeek 使用原生接口参数；其他服务商按所选偏好调整提示，实际效果取决于模型。生成期间点击停止可中断网页等待，但模型服务商可能仍继续处理请求并计费。

同一浏览器打开多个 Babel 标签页时，对话和分类会随其他页面的保存而更新。如果另一页改动了你正在编辑或生成回复的对话，Babel 会暂停本页保存，保留当前内容并提示冲突。请先导出本页备份，另存未发送的草稿，再刷新查看最新记录。导入备份前请核对覆盖提示。

对话和分类保存在本机浏览器。可在“全部对话”中导出备份，文件不包含 API Key。导入备份会与当前记录合并；相同的对话或分类会由备份内容覆盖，导入前会显示冲突数量并征求确认。浏览器空间不足时，Babel 会提示保存失败，并保留当前页面中的数据。

Babel 每次会发送当前问题，最多附带最近 9 轮完整问答，每条消息最多 24,000 字符。修改问题或重新生成回复时，只附带该问题之前的问答。更早的记录仍可在本机查看。

聊天支持 Markdown 表格、嵌套列表和代码块，数学公式使用 KaTeX 显示。可参考 [Markdown 显示示例](docs/markdown-preview.md)。

## 模型接口

Agent 支持 OpenAI Chat Completions 和 Anthropic Messages 两种兼容格式。选择对应格式并填写服务商提供的接口根地址即可；Agent 会补齐 `/v1/chat/completions` 或 `/v1/messages`。DeepSeek 的 Anthropic 兼容根地址为 `https://api.deepseek.com/anthropic`。

如果服务商使用自有协议、不同的认证方式或不兼容上述格式，目前不能直接连接。自建在本机的兼容服务可使用 `http://localhost:端口/v1`；外部服务必须使用 HTTPS。

联网搜索开关位于对话输入框旁。DeepSeek 现提供服务端联网工具，OpenAI Chat Completions 和 Anthropic Messages 兼容格式都可声明 `deepseek_web_search`、`deepseek_read_url`；不再使用独立搜索地址，也不需要客户端执行搜索工具。模型会自行判断是否搜索并返回来源。需选择支持 DeepSeek Web Tools 的模型（官方示例使用 `deepseek-flash`）；其他厂商不能使用此功能。[DeepSeek Web Tools 文档](https://api-docs.deepseek.com/guides/web_tools/)

连接检查只验证普通对话。如果接口拒绝带联网工具的请求，或本次搜索和网页读取都失败了，Babel 会提示原因。模型已给出的回答会保留，并标注未获取到联网资料。点击“关闭搜索并重试”会关闭开关，重新发送本轮问题和附件内容，可能产生新的模型费用。Babel 不会自动重发。若已修改草稿，请检查内容后手动发送。

## 密钥与文件

- 未勾选“在本机记住登录”时，API Key 只保留在当前页面的内存中，关闭或刷新页面后需要重新连接。
- 勾选后，登录信息会保存在当前浏览器的本机存储中；它不会同步到其他设备。可在模型连接页面清除已保存的登录信息。
- 对话、对话分类和长期学习记忆保存在当前浏览器中。长期记忆由你在设置里编辑；只有开启“在学习内容的所有对话中参考”后，才会随聊天发送给所选模型。
- 讲义翻译选项也保存在当前浏览器，方便下次沿用；讲义正文不会写入这些偏好。
- 服务只绑定 `127.0.0.1`，不会开放给局域网设备。
- 对话内容和讲义文字会发送给用户填写的模型服务商；启用搜索时，搜索工具由 DeepSeek 在同一模型接口内执行。选择 Wikidata 术语策略时，Agent 会额外请求模型筛选最多 10 个原文术语短语，并将这些短语发送到 Wikidata 查询候选标签，不会发送整份讲义；选择“只由模型结合语境识别”时不查询 Wikidata。
- 生成结果放在本目录的 `output/` 下；输入讲义和 API Key 不会写入该目录。

## 支持范围

- 输入：Lite/Plus 支持 PDF、DOCX、TXT；Pro/Max 另使用新版 Reader 读取 PDF、PPTX 的页码与可解析文字。各档也可直接粘贴文本。扫描版 PDF 需先 OCR。
- 学科：工程、经济学、理科、农业、社会科学、文学与艺术、医学。
- 输出：Lite/Plus 支持 HTML、DOCX、Markdown；Pro/Max 另支持可编辑 PPTX。
- 章末测验：可选基础、中档、高难及中文、源语言或双语；测验根据译稿内容生成。
- 学案挖空补全：Plus、Pro、Max 可选；只处理明确空格，依据不足时保留空格并标注“待老师确认”。
- 术语核对：默认用 Wikidata 候选辅助核对；也可切换为仅由模型结合语境识别。
- PDF 图片提取：Lite/Plus 可将 PDF 内嵌图片一并放入生成文件。
- 较长讲义会按段落拆分后逐段请求模型；启用 PDF 图片提取时会同时保留页码定位。超过 50 万字的源文本需先拆分。

当前本机网页 Agent 不具备 Skill 宿主的多 Agent 编排、独立语义审计或逐页视觉检查能力；Pro/Max 输入 PDF/PPTX 时按页提取结构与文字，但不会检查页面图像，并会在产物中标明未审核的页码与未提取的视觉内容。档位选择会应用相应翻译规则、读取脚本及可用格式，不会把本机版包装成已完成 Skill 的独立审计。

## 署名与许可

Babel 是「外文讲义翻译 Skill」的本地模型连接界面。随包 Skill 的原作者为 DornGames / Koloyaaa（Léo WEE），原项目为 [foreign-academic-translator-skill](https://github.com/Koloyaaa/foreign-academic-translator-skill)。翻译 Skill 和词库的许可范围不同；Babel 在运行时读取 Skill 文件，不复制词库。公开分享或改编 Skill 内容时，请查看原仓库中的 `LICENSE` 与 `NOTICE`，并保留原作者、来源和许可说明。
