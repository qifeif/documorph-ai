# DocuMorph AI

> 知识文档重构发布工具 —— 把粗糙的 Markdown、Word、PDF 或纯文本，一键转化为可演示的**汇报 Deck（幻灯片网页）**，并导出为 **PDF 简报**。

输出采用「技术蓝图」幻灯片风格：1920×1080 等比缩放舞台、64px 画布网格 + 交点十字、左侧目录树侧边栏、右缘斜纹条、近黑文字配强调色、JetBrains Mono 标签、键盘 ← / → 翻页、顶部进度条、右下角坐标/FPS HUD。预览区直接内嵌完整 Deck（与导出文件逐字一致）。

面向学生、创业者、产品经理、老师：输入知识文档，系统解析内容结构，重新设计成一个响应式汇报网页，支持浏览器打印导出 PDF、下载 HTML、复制 Markdown 大纲。

## 产品边界（第一版）

本 MVP **不做 PPT**，只聚焦：文档输入 → 结构解析 → 汇报网页生成 → PDF 导出。

| 做 | 不做 |
|---|---|
| Markdown / 纯文本输入 | PPT / PPTX 生成 |
| PDF / Word 文本提取（浏览器内） | 可编辑幻灯片 |
| 汇报网页实时预览 | 复杂文档版式 / 图片还原 |
| 导出 HTML | 扫描件 / 纯图片 PDF 的 OCR |
| 浏览器打印 / 导出 PDF | 云端文件存储 |
| 复制 Markdown 大纲 | —— |
| 可选：Claude 真实模型解析（BYOK） | —— |

## 快速开始

```bash
npm install
npm run dev      # 启动开发服务器，默认 http://localhost:5173/
```

其他命令：

```bash
npm run build    # 类型检查 + 生产构建
npm run preview  # 预览生产构建产物
```

> 首屏会默认载入一份示例文档并直接生成预览，进来即见完整效果。点左上角「示例」可随时重新载入。

## 使用流程

1. 在左侧粘贴 Markdown / 文本，或上传文件（全程浏览器内解析，**不上传服务器**）
   - `.md` / `.txt`：直接读取
   - `.pdf`：用 `pdfjs-dist` 提取文字（扫描件 / 纯图片 PDF 无文字层，无法提取）
   - `.docx`：用 `mammoth` 提取正文文字
   - 解析出的文本会自动填入输入框，可继续编辑
2. 选择**汇报类型**：产品立项 / 创业路演 / 课程讲义 / 学术答辩 / 客户提案
3. 选择**视觉风格**：专业简洁 / 学术稳重 / 创业路演 / 咨询报告
4. 点击「生成汇报网页」，中间面板显示结构解析，右侧内嵌实时 Deck 预览（← / → 翻页，点「全屏」新标签页打开）
   - 预览右上角可一键切换两种版式（导出与打印均跟随当前方向，文件名带 `-横版` / `-竖版`）：
     - **横版**：横向幻灯片 Deck（1920×1080 等比舞台、← / → 翻页、左侧目录树、顶部进度条、坐标 HUD）
     - **竖版**：纵向滚动报告（封面 → sticky 左侧目录 + 滚动分区、顶部进度条、滚动高亮、回到顶部）——布局参照体验报告样式
   - 两种版式共用同一套「技术蓝图」视觉（白底 / `#111` 文字 / 绿色强调 / 64px 网格 / JetBrains Mono），只是横着翻 / 竖着滚的区别
5. 导出：**导出 HTML**（自包含 Deck，可直接演示）/ **打印·导出 PDF**（每页一张幻灯片）/ **复制 Markdown 大纲**

文档的 7 个区块映射为幻灯片：封面（hero）→ 内容概览 → 背景（problem）→ 洞察（insights）→ 亮点（highlights）→ 方案（solution）→ 执行路径（timeline）→ 结论（conclusion）。
视觉风格切换强调色：专业简洁=绿、学术稳重=琥珀、创业路演=橙红、咨询报告=蓝。

切换汇报类型或视觉风格时，若已生成会直接对已解析结果重新组装渲染（不重新解析、不重新调用模型），保持所见即所得。

## 接入真实 AI（可选，BYOK）

工具栏「AI 未配置 / AI 已启用」按钮可打开设置弹窗，填入 Anthropic API Key（`sk-ant-...`）。
配置后点击「生成汇报网页」会改用 Claude（`claude-sonnet-5`）做结构解析（工具调用强制返回
`{title, summary, sections, keyPoints}`），未配置或解析失败时自动回退到本地启发式 mock。

- Key 只存在浏览器 `localStorage`，请求由浏览器直接发往 `api.anthropic.com`（`@anthropic-ai/sdk` +
  `dangerouslyAllowBrowser: true`），不经过任何服务器 —— 但也意味着文档内容会离开浏览器发给
  Anthropic，请勿在共享设备上保存 Key。
- 载入示例 / 上传文件后的即时预览始终用本地 mock（免费、即时）；只有显式点击「生成汇报网页」
  才会调用真实模型，避免意外产生 API 调用费用。
- 两条解析路径（`src/lib/generateReport.ts` 的启发式 mock、`src/lib/aiClient.ts` 的 AI 调用）
  共用同一个 `assembleReport()` 组装函数，产出结构完全一致，UI / 导出层无需区分来源。

## 技术栈

- Vite + React + TypeScript
- lucide-react 图标
- `@anthropic-ai/sdk`（可选的真实模型解析）
- pdfjs-dist（PDF 解析）、mammoth（Word 解析）—— 按需动态加载
- 无固定后端、无文件上传到自建服务器、无数据库存储——纯前端运行

## 目录结构

```
src/
├── App.tsx                    # 状态编排与布局
├── components/
│   ├── Toolbar.tsx            # 顶部栏（生成 / 导出 / 打印 / AI Key 设置）
│   ├── ApiKeyModal.tsx        # Anthropic API Key 配置弹窗
│   ├── InputPanel.tsx         # 左侧：输入 / 上传 / 类型 / 风格
│   ├── StructurePanel.tsx     # 中间：结构解析结果
│   └── ReportPreview.tsx      # 右侧：汇报网页实时预览
├── lib/
│   ├── parseFile.ts           # PDF / Word / 文本的浏览器内文本提取
│   ├── generateReport.ts      # 启发式 mock 解析 + assembleReport（两条解析路径共用）
│   ├── aiClient.ts            # 可选：Claude 真实模型解析（BYOK，直连浏览器）
│   ├── export.ts              # 区块渲染 / 独立 HTML / 打印 / 复制
│   └── options.ts             # 汇报类型、视觉风格、话术框架配置
├── types.ts                   # 共享类型
└── styles.css                 # 工作台样式
```

返回结构（`GeneratedReport`）：`{ title, summary, sections, keyPoints, reportBlocks, markdownOutline, meta }`，
其中 `reportBlocks` 至少包含 `hero / problem / insights / highlights / solution / timeline / conclusion` 七个区块。

预览区与导出 HTML 共用同一套区块渲染逻辑与配色 token（见 `src/lib/export.ts`），保证所见即所得。
