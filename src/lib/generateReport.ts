import type {
  GeneratedReport,
  ParsedDocument,
  ReportBlock,
  ReportSection,
  ReportType,
  VisualStyle,
} from '../types'
import { REPORT_TYPE_LABEL, VISUAL_STYLE_LABEL, TYPE_FRAMING } from './options'

/**
 * generateReport —— 本地启发式的“文档结构解析 + 汇报生成”。
 * 真实模型解析见 `./aiClient`（generateReportWithAI），两条路径共用下面的 assembleReport。
 */
export function generateReport(
  input: string,
  reportType: ReportType,
  visualStyle: VisualStyle,
): GeneratedReport {
  const text = input.trim()
  const title = extractTitle(text, reportType)
  const sections = extractSections(text)
  const summary = extractSummary(text, title, reportType)
  const keyPoints = extractKeyPoints(text, sections)

  return assembleReport({ title, summary, sections, keyPoints }, input, reportType, visualStyle)
}

/** 把解析结果（启发式或 AI）组装成完整 GeneratedReport —— 两条解析路径共用 */
export function assembleReport(
  parsed: ParsedDocument,
  input: string,
  reportType: ReportType,
  visualStyle: VisualStyle,
): GeneratedReport {
  const { title, summary, sections, keyPoints } = parsed
  const framing = TYPE_FRAMING[reportType]

  const reportBlocks = buildBlocks({
    title,
    summary,
    sections,
    keyPoints,
    framing,
    reportType,
  })

  const markdownOutline = buildOutline(title, summary, sections, keyPoints)
  const wordCount = countWords(input)

  return {
    title,
    summary,
    sections,
    keyPoints,
    reportBlocks,
    markdownOutline,
    meta: {
      reportType,
      visualStyle,
      reportTypeLabel: REPORT_TYPE_LABEL[reportType],
      visualStyleLabel: VISUAL_STYLE_LABEL[visualStyle],
      wordCount,
      sectionCount: sections.length,
      generatedAtLabel: nowLabel(),
    },
  }
}

// ---------------------------------------------------------------------------
// 解析辅助函数
// ---------------------------------------------------------------------------

function lines(text: string): string[] {
  return text.split(/\r?\n/)
}

function stripMd(s: string): string {
  return s
    .replace(/^#{1,6}\s+/, '')
    .replace(/^[-*+]\s+/, '')
    .replace(/^\d+[.、)]\s+/, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/^>\s?/, '')
    .trim()
}

function extractTitle(text: string, reportType: ReportType): string {
  if (!text) return `未命名${REPORT_TYPE_LABEL[reportType]}`
  const ls = lines(text)

  // 优先 # 一级标题
  const h1 = ls.find((l) => /^#\s+/.test(l.trim()))
  if (h1) return stripMd(h1).slice(0, 60)

  // 任意标题
  const anyH = ls.find((l) => /^#{1,6}\s+/.test(l.trim()))
  if (anyH) return stripMd(anyH).slice(0, 60)

  // 第一行非空文本
  const first = ls.map((l) => l.trim()).find((l) => l.length > 0)
  if (first) {
    const clean = stripMd(first)
    // 句子太长时截断到第一个标点
    const cut = clean.split(/[。.!?！？\n]/)[0]
    return (cut || clean).slice(0, 40)
  }
  return `未命名${REPORT_TYPE_LABEL[reportType]}`
}

function extractSections(text: string): ReportSection[] {
  if (!text) return []
  const ls = lines(text)
  const sections: ReportSection[] = []

  // 是否含有 markdown 标题（## 及以下）
  const hasHeadings = ls.some((l) => /^#{2,6}\s+/.test(l.trim()))

  if (hasHeadings) {
    let current: ReportSection | null = null
    for (const raw of ls) {
      const line = raw.trim()
      if (/^#{2,6}\s+/.test(line)) {
        if (current) sections.push(current)
        current = { title: stripMd(line), body: '' }
      } else if (/^#\s+/.test(line)) {
        // 一级标题已用作大标题，跳过
        continue
      } else if (current) {
        current.body += (current.body ? '\n' : '') + raw
      }
    }
    if (current) sections.push(current)
  } else {
    // 无标题：按空行分段，每段作为一节
    const paragraphs = text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
    paragraphs.forEach((p, i) => {
      const firstSentence = stripMd(p).split(/[。.!?！？]/)[0].slice(0, 24)
      sections.push({
        title: firstSentence || `要点 ${i + 1}`,
        body: p,
      })
    })
  }

  // 清理空 body 的章节
  return sections
    .map((s) => ({ title: s.title, body: s.body.trim() }))
    .filter((s) => s.title)
}

function extractSummary(
  text: string,
  title: string,
  reportType: ReportType,
): string {
  if (!text) return `这是一份待补充内容的${REPORT_TYPE_LABEL[reportType]}。`

  const ls = lines(text)
  // 找第一段正文（非标题、非列表项的连续文本）
  const paraLines: string[] = []
  for (const raw of ls) {
    const line = raw.trim()
    if (!line) {
      if (paraLines.length) break
      continue
    }
    if (/^#{1,6}\s+/.test(line)) continue
    paraLines.push(stripMd(line))
    if (paraLines.join('').length > 40) break
  }

  let candidate = paraLines.join(' ').trim()
  if (!candidate) {
    candidate = stripMd(ls.find((l) => l.trim()) || '')
  }
  const sentence = candidate.split(/[。.!?！？\n]/)[0].trim()
  const summary = (sentence || candidate).slice(0, 90)
  return summary ? summary + (/[。.!?！？]$/.test(summary) ? '' : '。') : title
}

function extractKeyPoints(text: string, sections: ReportSection[]): string[] {
  const points: string[] = []

  // 1. 优先抓取所有列表项
  for (const raw of lines(text)) {
    const line = raw.trim()
    if (/^([-*+]|\d+[.、)])\s+/.test(line)) {
      const p = stripMd(line)
      if (p.length >= 2) points.push(p)
    }
    if (points.length >= 10) break
  }

  // 2. 不足时，用各章节标题补齐
  if (points.length < 3) {
    for (const s of sections) {
      if (s.title && !points.includes(s.title)) points.push(s.title)
      if (points.length >= 5) break
    }
  }

  // 3. 仍不足时，从正文里抓句子
  if (points.length < 3) {
    const sentences = stripMd(text)
      .split(/[。.!?！？\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 6)
    for (const s of sentences) {
      if (!points.includes(s)) points.push(s.slice(0, 40))
      if (points.length >= 4) break
    }
  }

  return points.slice(0, 8).map((p) => p.slice(0, 90))
}

interface BuildArgs {
  title: string
  summary: string
  sections: ReportSection[]
  keyPoints: string[]
  framing: (typeof TYPE_FRAMING)[ReportType]
  reportType: ReportType
}

function buildBlocks(args: BuildArgs): ReportBlock[] {
  const { title, summary, sections, keyPoints, framing } = args
  const blocks: ReportBlock[] = []

  // hero
  blocks.push({
    id: 'hero',
    heading: title,
    subheading: summary,
  })

  // problem —— 取第一节或摘要
  const problemBody =
    sections[0]?.body || summary || '请在左侧补充背景与问题描述。'
  blocks.push({
    id: 'problem',
    heading: framing.problem,
    paragraphs: splitParagraphs(problemBody),
  })

  // insights —— 关键要点（前 3 条）
  blocks.push({
    id: 'insights',
    heading: framing.insights,
    items: (keyPoints.length ? keyPoints : ['待补充要点']).slice(0, 4).map((p, i) => ({
      title: `洞察 ${i + 1}`,
      desc: p,
    })),
  })

  // highlights —— 三栏亮点（取章节标题）
  const highlightSource =
    sections.length >= 3
      ? sections.slice(0, 3)
      : keyPoints.slice(0, 3).map((p) => ({ title: p, body: '' }))
  blocks.push({
    id: 'highlights',
    heading: '核心亮点',
    items: highlightSource.map((s, i) => ({
      title: s.title || `亮点 ${i + 1}`,
      desc: firstSentence(s.body) || '关键支撑点说明。',
    })),
  })

  // solution —— 中间章节
  const solutionSections = sections.slice(1, Math.max(2, sections.length - 1))
  blocks.push({
    id: 'solution',
    heading: framing.solution,
    items: (solutionSections.length ? solutionSections : sections).slice(0, 4).map(
      (s) => ({
        title: s.title,
        desc: firstSentence(s.body) || '方案要点说明。',
      }),
    ),
  })

  // timeline —— 执行路径（用章节顺序或要点生成阶段）
  const phaseSource =
    sections.length >= 3 ? sections.map((s) => s.title) : keyPoints
  const phases = (phaseSource.length ? phaseSource : ['启动', '推进', '收尾']).slice(
    0,
    4,
  )
  blocks.push({
    id: 'timeline',
    heading: '执行路径',
    steps: phases.map((p, i) => ({
      phase: `阶段 ${i + 1}`,
      detail: p,
    })),
  })

  // conclusion —— 最后一节或摘要
  const lastBody =
    sections.length > 1 ? sections[sections.length - 1].body : summary
  blocks.push({
    id: 'conclusion',
    heading: framing.conclusion,
    paragraphs: splitParagraphs(lastBody || summary),
    items: keyPoints.slice(0, 3).map((p, i) => ({
      title: `下一步 ${i + 1}`,
      desc: p,
    })),
  })

  return blocks
}

function buildOutline(
  title: string,
  summary: string,
  sections: ReportSection[],
  keyPoints: string[],
): string {
  const out: string[] = []
  out.push(`# ${title}`)
  out.push('')
  out.push(`> ${summary}`)
  out.push('')
  if (keyPoints.length) {
    out.push('## 关键要点')
    keyPoints.forEach((p) => out.push(`- ${p}`))
    out.push('')
  }
  if (sections.length) {
    out.push('## 章节结构')
    sections.forEach((s, i) => {
      out.push(`${i + 1}. ${s.title}`)
      const fs = firstSentence(s.body)
      if (fs) out.push(`   - ${fs}`)
    })
  }
  return out.join('\n')
}

// ---------------------------------------------------------------------------
// 小工具
// ---------------------------------------------------------------------------

function splitParagraphs(body: string): string[] {
  if (!body) return []
  return body
    .split(/\n\s*\n/)
    .map((p) => stripMd(p.replace(/\n/g, ' ')))
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 8)
}

function firstSentence(body: string): string {
  if (!body) return ''
  const clean = stripMd(body.replace(/\n/g, ' '))
  const s = clean.split(/[。.!?！？]/)[0].trim()
  return s.slice(0, 80)
}

function countWords(text: string): number {
  if (!text) return 0
  // 中文按字符，英文按单词，做个粗略合计
  const cjk = (text.match(/[一-龥]/g) || []).length
  const en = (text.match(/[A-Za-z]+/g) || []).length
  return cjk + en
}

function nowLabel(): string {
  // 避免在生成逻辑里硬编码时间格式问题，使用本地化字符串
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`
}

/** Markdown 示例文本，用于“示例”按钮 */
export const SAMPLE_MARKDOWN = `# DocuMorph AI 产品立项

DocuMorph AI 是一个面向知识工作者的文档重构发布工具，帮助用户把粗糙的笔记、文档一键转化为可展示的汇报网页。

## 背景与问题

知识工作者每天都在产出大量文档，但把它们整理成可对外汇报的形式非常耗时。现有工具要么太重，要么需要专业设计能力。

- 整理排版耗时，平均一次汇报准备 2-3 小时
- 缺乏统一视觉规范，输出质量参差不齐
- Markdown / Word / PDF 之间来回转换繁琐

## 目标用户

- 学生：课程作业、答辩展示
- 创业者：路演与对外介绍
- 产品经理：立项与评审
- 老师：课程讲义

## 核心方案

输入文档后，系统自动解析结构，重新设计为响应式汇报网页，并支持导出 PDF 与 HTML。

- 文档结构智能解析
- 多种汇报类型与视觉风格
- 一键导出与分享

## 价值与下一步

第一版聚焦“文档 → 汇报网页 / PDF”，跑通核心闭环后，再接入真实模型能力，提升解析与文案质量。`
