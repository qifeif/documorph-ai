// 共享类型定义

export type ReportType =
  | 'product'
  | 'startup'
  | 'lecture'
  | 'defense'
  | 'proposal'

export type VisualStyle =
  | 'professional'
  | 'academic'
  | 'startup'
  | 'consulting'
  | 'swiss'
  | 'midnight'

/** Deck 版式方向 */
export type Orientation = 'landscape' | 'portrait'

export interface ReportTypeOption {
  id: ReportType
  label: string
  hint: string
}

export interface VisualStyleOption {
  id: VisualStyle
  label: string
  hint: string
}

/** 单个汇报区块 */
export interface ReportBlock {
  id:
    | 'hero'
    | 'problem'
    | 'insights'
    | 'highlights'
    | 'solution'
    | 'timeline'
    | 'conclusion'
  /** 区块标题 */
  heading: string
  /** 区块副标题 / 一句话说明 */
  subheading?: string
  /** 段落型内容 */
  paragraphs?: string[]
  /** 卡片 / 列表型内容 */
  items?: { title: string; desc: string }[]
  /** 时间线节点 */
  steps?: { phase: string; detail: string }[]
}

export interface ReportSection {
  title: string
  body: string
}

/** 文档解析结果（启发式 mock 与 AI 两条路径共用的中间结构） */
export interface ParsedDocument {
  title: string
  summary: string
  sections: ReportSection[]
  keyPoints: string[]
}

/** generateReport 的返回结构 */
export interface GeneratedReport {
  title: string
  summary: string
  sections: ReportSection[]
  keyPoints: string[]
  reportBlocks: ReportBlock[]
  markdownOutline: string
  /** 元信息，便于预览渲染 */
  meta: {
    reportType: ReportType
    visualStyle: VisualStyle
    reportTypeLabel: string
    visualStyleLabel: string
    wordCount: number
    sectionCount: number
    generatedAtLabel: string
  }
}
