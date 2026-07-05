import { useState, useCallback } from 'react'
import { Toolbar } from './components/Toolbar'
import { InputPanel } from './components/InputPanel'
import { StructurePanel } from './components/StructurePanel'
import { ReportPreview } from './components/ReportPreview'
import { ApiKeyModal } from './components/ApiKeyModal'
import { generateReport, assembleReport, SAMPLE_MARKDOWN } from './lib/generateReport'
import { generateReportWithAI, AIParseError, hasApiKey } from './lib/aiClient'
import { exportHtml, printReport } from './lib/export'
import type {
  GeneratedReport,
  ReportType,
  VisualStyle,
  Orientation,
} from './types'

export default function App() {
  // 首屏默认载入示例文档，并直接生成一份预览，让用户进来即见完整效果
  const [input, setInput] = useState(SAMPLE_MARKDOWN)
  const [reportType, setReportType] = useState<ReportType>('product')
  const [visualStyle, setVisualStyle] = useState<VisualStyle>('professional')
  const [report, setReport] = useState<GeneratedReport | null>(() =>
    generateReport(SAMPLE_MARKDOWN, 'product', 'professional'),
  )
  const [orientation, setOrientation] = useState<Orientation>('landscape')
  const [generating, setGenerating] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [aiEnabled, setAiEnabled] = useState(() => hasApiKey())
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2000)
  }, [])

  const handleGenerate = useCallback(() => {
    if (!input.trim()) {
      showToast('请先输入或上传文档内容')
      return
    }
    setGenerating(true)
    ;(async () => {
      try {
        const result = aiEnabled
          ? await generateReportWithAI(input, reportType, visualStyle)
          : generateReport(input, reportType, visualStyle)
        setReport(result)
      } catch (err) {
        setReport(generateReport(input, reportType, visualStyle))
        showToast(
          err instanceof AIParseError
            ? `AI 解析失败，已回退本地解析：${err.message}`
            : '生成失败，已回退本地解析',
        )
      } finally {
        setGenerating(false)
      }
    })()
  }, [input, reportType, visualStyle, aiEnabled, showToast])

  // 已生成后切换类型 / 风格：只在已有解析结果上重新组装，不重新解析（避免丢弃 AI 结果 / 重复调用模型）
  const handleReportTypeChange = useCallback(
    (v: ReportType) => {
      setReportType(v)
      if (report) {
        setReport(
          assembleReport(
            { title: report.title, summary: report.summary, sections: report.sections, keyPoints: report.keyPoints },
            input,
            v,
            visualStyle,
          ),
        )
      }
    },
    [report, input, visualStyle],
  )

  const handleVisualStyleChange = useCallback(
    (v: VisualStyle) => {
      setVisualStyle(v)
      if (report) {
        setReport(
          assembleReport(
            { title: report.title, summary: report.summary, sections: report.sections, keyPoints: report.keyPoints },
            input,
            reportType,
            v,
          ),
        )
      }
    },
    [report, input, reportType],
  )

  const handleLoadSample = useCallback(() => {
    setInput(SAMPLE_MARKDOWN)
    setReport(generateReport(SAMPLE_MARKDOWN, reportType, visualStyle))
    showToast('已载入示例文档')
  }, [reportType, visualStyle, showToast])

  // 文件解析完成：用文件内容替换输入，并立即生成一份本地预览（不自动调用 AI，避免意外产生调用费用）
  const handleFilesParsed = useCallback(
    (text: string) => {
      setInput(text)
      if (text.trim()) {
        setReport(generateReport(text, reportType, visualStyle))
        showToast('已读取文件，点击「生成汇报网页」以解析')
      }
    },
    [reportType, visualStyle, showToast],
  )

  const handleExportHtml = useCallback(() => {
    if (!report) return
    exportHtml(report, orientation)
    showToast(`${orientation === 'portrait' ? '竖版' : '横版'} HTML 已开始下载`)
  }, [report, orientation, showToast])

  const handlePrint = useCallback(() => {
    if (!report) return
    printReport(report, orientation)
  }, [report, orientation])

  return (
    <div className="app" data-style={visualStyle}>
      <Toolbar
        hasReport={!!report}
        generating={generating}
        aiEnabled={aiEnabled}
        onGenerate={handleGenerate}
        onExportHtml={handleExportHtml}
        onPrint={handlePrint}
        onOpenApiKey={() => setApiKeyModalOpen(true)}
      />

      <div className="workspace">
        <InputPanel
          input={input}
          reportType={reportType}
          visualStyle={visualStyle}
          onInputChange={setInput}
          onReportTypeChange={handleReportTypeChange}
          onVisualStyleChange={handleVisualStyleChange}
          onLoadSample={handleLoadSample}
          onFilesParsed={handleFilesParsed}
        />
        <StructurePanel report={report} />
        <ReportPreview
          report={report}
          orientation={orientation}
          onOrientationChange={setOrientation}
        />
      </div>

      {toast && <div className="toast">{toast}</div>}
      {apiKeyModalOpen && (
        <ApiKeyModal
          onClose={() => setApiKeyModalOpen(false)}
          onSaved={setAiEnabled}
        />
      )}
    </div>
  )
}
