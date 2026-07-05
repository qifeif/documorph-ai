import type {
  ReportTypeOption,
  VisualStyleOption,
  ReportType,
  VisualStyle,
} from '../types'

export const REPORT_TYPES: ReportTypeOption[] = [
  { id: 'product', label: '产品立项', hint: '面向产品评审，强调问题、方案与价值' },
  { id: 'startup', label: '创业路演', hint: '面向投资人，强调机会、增长与壁垒' },
  { id: 'lecture', label: '课程讲义', hint: '面向学习者，强调知识结构与要点' },
  { id: 'defense', label: '学术答辩', hint: '面向评审组，强调研究方法与结论' },
  { id: 'proposal', label: '客户提案', hint: '面向客户，强调痛点、方案与交付' },
]

export const VISUAL_STYLES: VisualStyleOption[] = [
  { id: 'professional', label: '技术蓝图', hint: '白底网格 + 等宽标签 + 荧光绿，开发者 deck 风' },
  { id: 'academic', label: '学术编辑', hint: '暖纸底 + 衬线排版 + 赭石，白皮书 / 期刊风' },
  { id: 'startup', label: '路演活力', hint: '暖白 + 强调色光晕 + 圆角，YC 路演风' },
  { id: 'consulting', label: '咨询蓝', hint: '藏青墨 + 淡网格 + 商务蓝，麦肯锡风' },
  { id: 'swiss', label: '瑞士极简', hint: '纯黑白 + 超粗无衬线 + 瑞士红，国际主义风' },
  { id: 'midnight', label: '暗夜科技', hint: '近黑底 + 霓虹青 + 暗网格，暗色 keynote 风' },
]

export const REPORT_TYPE_LABEL: Record<ReportType, string> = Object.fromEntries(
  REPORT_TYPES.map((t) => [t.id, t.label]),
) as Record<ReportType, string>

export const VISUAL_STYLE_LABEL: Record<VisualStyle, string> = Object.fromEntries(
  VISUAL_STYLES.map((s) => [s.id, s.label]),
) as Record<VisualStyle, string>

/** 不同汇报类型下，各区块的话术框架 */
export const TYPE_FRAMING: Record<
  ReportType,
  { problem: string; insights: string; solution: string; conclusion: string }
> = {
  product: {
    problem: '需求背景与待解决的核心问题',
    insights: '用户洞察与机会判断',
    solution: '产品方案与功能结构',
    conclusion: '价值总结与下一步规划',
  },
  startup: {
    problem: '市场机会与现存痛点',
    insights: '关键洞察与切入点',
    solution: '产品 / 商业模式',
    conclusion: '增长路径与融资计划',
  },
  lecture: {
    problem: '本节背景与学习目标',
    insights: '核心概念与原理',
    solution: '知识结构与方法',
    conclusion: '小结与延伸阅读',
  },
  defense: {
    problem: '研究背景与问题定义',
    insights: '研究方法与发现',
    solution: '论证与成果',
    conclusion: '结论与未来工作',
  },
  proposal: {
    problem: '客户现状与挑战',
    insights: '诊断与机会分析',
    solution: '解决方案与交付内容',
    conclusion: '价值承诺与合作建议',
  },
}
