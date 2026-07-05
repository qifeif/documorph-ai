import { useState } from 'react'
import { Copy, Check, ListTree, Sparkles } from 'lucide-react'
import type { GeneratedReport } from '../types'
import { copyOutline } from '../lib/export'

interface StructurePanelProps {
  report: GeneratedReport | null
}

export function StructurePanel({ report }: StructurePanelProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    if (!report) return
    const ok = await copyOutline(report)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
  }

  if (!report) {
    return (
      <section className="panel structure-panel">
        <div className="panel-head">
          <div className="head-l">
            <h2>结构解析</h2>
            <span className="head-kicker">STRUCTURE</span>
          </div>
        </div>
        <div className="empty-hint">
          <ListTree size={26} />
          <p>解析结果会显示在这里</p>
          <small>输入内容后点击「生成汇报网页」</small>
        </div>
      </section>
    )
  }

  return (
    <section className="panel structure-panel">
      <div className="panel-head">
        <div className="head-l">
          <h2>结构解析</h2>
          <span className="head-kicker">STRUCTURE</span>
        </div>
        <button className="link-btn" onClick={handleCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? '已复制' : '复制大纲'}
        </button>
      </div>

      <div className="struct-scroll">
        <div className="struct-block">
          <span className="struct-label">
            <Sparkles size={13} /> 标题
          </span>
          <p className="struct-title">{report.title}</p>
        </div>

        <div className="struct-block">
          <span className="struct-label">一句话摘要</span>
          <p className="struct-summary">{report.summary}</p>
        </div>

        <div className="struct-meta">
          <span>{report.meta.reportTypeLabel}</span>
          <span>·</span>
          <span>{report.meta.visualStyleLabel}</span>
          <span>·</span>
          <span>{report.meta.wordCount} 字</span>
          <span>·</span>
          <span>{report.meta.sectionCount} 节</span>
        </div>

        {report.keyPoints.length > 0 && (
          <div className="struct-block">
            <span className="struct-label">关键要点</span>
            <ul className="struct-points">
              {report.keyPoints.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="struct-block">
          <span className="struct-label">章节结构</span>
          <ol className="struct-sections">
            {report.sections.length === 0 && (
              <li className="muted">未识别到明显章节</li>
            )}
            {report.sections.map((s, i) => (
              <li key={i}>
                <span className="sec-title">{s.title}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="struct-block">
          <span className="struct-label">推荐网页结构</span>
          <ul className="struct-blocks">
            {report.reportBlocks.map((b) => (
              <li key={b.id}>
                <span className="block-dot" />
                {b.heading}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
