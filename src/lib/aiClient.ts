import Anthropic from '@anthropic-ai/sdk'
import type { GeneratedReport, ParsedDocument, ReportType, VisualStyle } from '../types'
import { assembleReport } from './generateReport'
import { TYPE_FRAMING } from './options'

// ===========================================================================
// 真实模型解析 —— BYOK（Bring Your Own Key）直连模式。
// Key 只存在浏览器 localStorage，请求从浏览器直接打到 api.anthropic.com，
// 不经过任何服务器。没有配置 Key 时上层会回退到 generateReport 的启发式解析。
// ===========================================================================

const STORAGE_KEY = 'documorph_anthropic_api_key'
const MODEL = 'claude-sonnet-5'

export function getApiKey(): string {
  return localStorage.getItem(STORAGE_KEY) || ''
}

export function setApiKey(key: string): void {
  const trimmed = key.trim()
  if (trimmed) localStorage.setItem(STORAGE_KEY, trimmed)
  else localStorage.removeItem(STORAGE_KEY)
}

export function hasApiKey(): boolean {
  return getApiKey().length > 0
}

export class AIParseError extends Error {}

const PARSE_TOOL = {
  name: 'emit_document_structure',
  description: '把输入文档解析为结构化的标题、摘要、章节与关键要点',
  input_schema: {
    type: 'object' as const,
    properties: {
      title: { type: 'string' as const, description: '文档标题，20 字以内' },
      summary: { type: 'string' as const, description: '一句话摘要，90 字以内，不照抄原句' },
      sections: {
        type: 'array' as const,
        description: '按原文顺序切分的章节，忠实覆盖全文，不要省略内容',
        items: {
          type: 'object' as const,
          properties: {
            title: { type: 'string' as const },
            body: { type: 'string' as const, description: '该章节完整正文' },
          },
          required: ['title', 'body'],
          additionalProperties: false,
        },
      },
      keyPoints: {
        type: 'array' as const,
        description: '3-8 条关键要点，每条 90 字以内',
        items: { type: 'string' as const },
      },
    },
    required: ['title', 'summary', 'sections', 'keyPoints'],
    additionalProperties: false,
  },
}

export async function generateReportWithAI(
  input: string,
  reportType: ReportType,
  visualStyle: VisualStyle,
): Promise<GeneratedReport> {
  const apiKey = getApiKey()
  if (!apiKey) throw new AIParseError('未配置 API Key')

  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
  const framing = TYPE_FRAMING[reportType]

  let response
  try {
    response = await client.messages.create({
      model: MODEL,
      max_tokens: 8000,
      thinking: { type: 'disabled' },
      tool_choice: { type: 'tool', name: PARSE_TOOL.name },
      tools: [{ ...PARSE_TOOL, strict: true }],
      messages: [
        {
          role: 'user',
          content: `请解析以下文档，用于生成一份聚焦于「${framing.problem}」的汇报。忠实保留原文内容与顺序，不要编造信息，不要遗漏章节。\n\n${input}`,
        },
      ],
    })
  } catch (err) {
    throw new AIParseError(err instanceof Error ? err.message : 'AI 请求失败')
  }

  const toolUse = response.content.find(
    (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use',
  )
  if (!toolUse) {
    throw new AIParseError(
      response.stop_reason === 'refusal' ? '模型拒绝了此次解析请求' : '模型未返回结构化结果',
    )
  }

  const parsed = toolUse.input as ParsedDocument
  return assembleReport(parsed, input, reportType, visualStyle)
}
