import {
  LayoutTemplate,
  Monitor,
  Maximize2,
  RectangleHorizontal,
  RectangleVertical,
} from 'lucide-react'
import { useMemo } from 'react'
import type { GeneratedReport, Orientation } from '../types'
import { buildStandaloneHtml } from '../lib/export'

interface ReportPreviewProps {
  report: GeneratedReport | null
  orientation: Orientation
  onOrientationChange: (o: Orientation) => void
}

export function ReportPreview({
  report,
  orientation,
  onOrientationChange,
}: ReportPreviewProps) {
  // 预览直接内嵌完整 deck HTML（与导出文件完全一致），iframe 内自带等比缩放与翻页
  const html = useMemo(
    () => (report ? buildStandaloneHtml(report, orientation) : ''),
    [report, orientation],
  )

  const Seg = (
    <div className="seg" role="group" aria-label="版式方向">
      <button
        className={orientation === 'landscape' ? 'on' : ''}
        onClick={() => onOrientationChange('landscape')}
        title="横向 16:9"
      >
        <RectangleHorizontal size={14} /> 横向
      </button>
      <button
        className={orientation === 'portrait' ? 'on' : ''}
        onClick={() => onOrientationChange('portrait')}
        title="竖向 9:16"
      >
        <RectangleVertical size={14} /> 竖向
      </button>
    </div>
  )

  if (!report) {
    return (
      <section className="panel preview-panel">
        <div className="preview-head">
          <div className="head-l">
            <h2>
              <Monitor size={15} /> 汇报 Deck 预览
            </h2>
            <span className="head-kicker">PREVIEW</span>
          </div>
          {Seg}
        </div>
        <div className="preview-empty">
          <LayoutTemplate size={40} />
          <h3>这里将实时呈现你的汇报 Deck</h3>
          <p>
            在左侧粘贴文档或上传文件，选择汇报类型与视觉风格，
            <br />
            点击「生成汇报网页」即可预览，支持键盘 ← / → 翻页，并导出 HTML / PDF。
          </p>
        </div>
      </section>
    )
  }

  function openInNewTab() {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  return (
    <section className="panel preview-panel">
      <div className="preview-head">
        <div className="head-l">
          <h2>
            <Monitor size={15} /> 汇报 Deck 预览
          </h2>
          <span className="head-kicker">PREVIEW</span>
        </div>
        <div className="preview-head-right">
          {Seg}
          <span className="preview-tag">
            {orientation === 'portrait' ? '滚动浏览' : '← / → 翻页'}
          </span>
          <button
            className="link-btn"
            onClick={openInNewTab}
            title="在新标签页全屏预览"
          >
            <Maximize2 size={14} /> 全屏
          </button>
        </div>
      </div>
      <div className="preview-scroll">
        <div className="deck-mount">
          <div className={`deck-frame ${orientation}`}>
            <iframe
              title="汇报 Deck 预览"
              className="deck-iframe"
              srcDoc={html}
            />
          </div>
          <div className="deck-caption">
            <span className="cap-dot" />
            {orientation === 'portrait' ? '1080 × 1920' : '1920 × 1080'}
            <i>/</i>
            {orientation === 'portrait' ? '9 : 16' : '16 : 9'}
            <i>/</i>
            {report.meta.visualStyleLabel}
          </div>
        </div>
      </div>
    </section>
  )
}
