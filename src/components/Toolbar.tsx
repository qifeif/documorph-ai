import {
  Sparkles,
  Download,
  Printer,
  Loader2,
  RectangleHorizontal,
  RectangleVertical,
  KeyRound,
} from 'lucide-react'

/** 自绘品牌标（与导出 Deck 共用同一标识，星芒跟随强调色） */
function BrandMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="11" fill="url(#dm_logo)" />
      <path
        d="M14 13h12c6.6 0 11 4.4 11 11s-4.4 11-11 11H14V13z"
        fill="#fff"
        fillOpacity="0.92"
      />
      <path
        d="M22 18.5l2.1 4.4 4.4 2.1-4.4 2.1L22 31.5l-2.1-4.4-4.4-2.1 4.4-2.1L22 18.5z"
        fill="var(--accent)"
      />
      <defs>
        <linearGradient
          id="dm_logo"
          x1="24"
          y1="0"
          x2="24"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#333" />
          <stop offset="1" stopColor="#161616" />
        </linearGradient>
      </defs>
    </svg>
  )
}

interface ToolbarProps {
  hasReport: boolean
  generating: boolean
  aiEnabled: boolean
  onGenerate: () => void
  onExportHtml: () => void
  onPrint: () => void
  onOpenApiKey: () => void
}

export function Toolbar({
  hasReport,
  generating,
  aiEnabled,
  onGenerate,
  onExportHtml,
  onPrint,
  onOpenApiKey,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <div className="toolbar-brand">
        <span className="brand-mark">
          <BrandMark />
        </span>
        <div className="brand-text">
          <span className="brand-name">DocuMorph AI</span>
          <span className="brand-tag">DOC → DECK · 文档转汇报</span>
        </div>
      </div>

      <div className="toolbar-right">
        <div className="toolbar-examples">
          <span className="toolbar-examples-label">查看示例</span>
          <a
            className="link-btn"
            href="/examples/landscape.html"
            target="_blank"
            rel="noreferrer"
            title="在新标签页打开固化的横版示例"
          >
            <RectangleHorizontal size={13} /> 横版
          </a>
          <a
            className="link-btn"
            href="/examples/portrait.html"
            target="_blank"
            rel="noreferrer"
            title="在新标签页打开固化的竖版示例"
          >
            <RectangleVertical size={13} /> 竖版
          </a>
        </div>

        <button
          className={`link-btn ai-status ${aiEnabled ? 'on' : ''}`}
          onClick={onOpenApiKey}
          title={aiEnabled ? '已配置 API Key，将使用 Claude 真实解析' : '配置 API Key 以启用真实模型解析'}
        >
          <KeyRound size={13} /> {aiEnabled ? 'AI 已启用' : 'AI 未配置'}
        </button>

        <div className="toolbar-actions">
          <button
            className="btn btn-secondary"
            onClick={onExportHtml}
            disabled={!hasReport}
            title="下载汇报网页 HTML 文件"
          >
            <Download size={16} />
            <span>导出 HTML</span>
          </button>
          <button
            className="btn btn-secondary"
            onClick={onPrint}
            disabled={!hasReport}
            title="调用浏览器打印 / 另存为 PDF"
          >
            <Printer size={16} />
            <span>打印 / 导出 PDF</span>
          </button>
          <button
            className="btn btn-primary"
            onClick={onGenerate}
            disabled={generating}
            title="解析文档并生成汇报网页"
          >
            {generating ? (
              <Loader2 size={16} className="spin" />
            ) : (
              <Sparkles size={16} />
            )}
            <span>{generating ? '生成中…' : '生成汇报网页'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
