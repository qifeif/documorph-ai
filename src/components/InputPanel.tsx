import { useRef, useState } from 'react'
import { Upload, FileCode, X, BookOpen, Loader2 } from 'lucide-react'
import type { ReportType, VisualStyle } from '../types'
import { REPORT_TYPES, VISUAL_STYLES } from '../lib/options'
import { extractTextFromFile, getExt } from '../lib/parseFile'

interface InputPanelProps {
  input: string
  reportType: ReportType
  visualStyle: VisualStyle
  onInputChange: React.Dispatch<React.SetStateAction<string>>
  onReportTypeChange: (v: ReportType) => void
  onVisualStyleChange: (v: VisualStyle) => void
  onLoadSample: () => void
  /** 文件解析完成后，用解析文本替换输入并触发生成 */
  onFilesParsed: (combinedText: string) => void
}

type FileStatus = 'parsing' | 'ok' | 'error'

interface UploadedFile {
  name: string
  size: number
  status: FileStatus
  note?: string
}

export function InputPanel({
  input,
  reportType,
  visualStyle,
  onInputChange,
  onReportTypeChange,
  onVisualStyleChange,
  onLoadSample,
  onFilesParsed,
}: InputPanelProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<UploadedFile[]>([])

  function updateFile(name: string, patch: Partial<UploadedFile>) {
    setFiles((prev) =>
      prev.map((f) => (f.name === name ? { ...f, ...patch } : f)),
    )
  }

  function handleFiles(list: FileList | null) {
    if (!list) return
    const incoming = Array.from(list)
    // 一次只保留本批上传的文件，避免与上次/示例内容混淆
    setFiles(
      incoming.map((f) => ({
        name: f.name,
        size: f.size,
        status: 'parsing' as FileStatus,
      })),
    )

    // 全程在浏览器内解析，不上传服务器。
    // 解析完成后用文件内容“替换”输入（而非追加到示例后面），并触发生成。
    ;(async () => {
      const texts: string[] = []
      for (const f of incoming) {
        try {
          const text = await extractTextFromFile(f)
          texts.push(text)
          updateFile(f.name, {
            status: 'ok',
            note: `${getExt(f.name).toUpperCase()} · ${text.length} 字`,
          })
        } catch (err: unknown) {
          updateFile(f.name, {
            status: 'error',
            note: err instanceof Error ? err.message : '解析失败',
          })
        }
      }
      if (texts.length) {
        onFilesParsed(texts.join('\n\n'))
      }
    })()
  }

  function removeFile(name: string) {
    setFiles((prev) => prev.filter((f) => f.name !== name))
  }

  const charCount = input.length

  return (
    <aside className="panel input-panel">
      <div className="panel-head">
        <div className="head-l">
          <h2>文档输入</h2>
          <span className="head-kicker">INPUT</span>
        </div>
        <button className="link-btn" onClick={onLoadSample}>
          <BookOpen size={14} />
          示例
        </button>
      </div>

      <textarea
        className="doc-input"
        placeholder="在此粘贴 Markdown 或纯文本内容…&#10;支持 # 标题、## 章节、- 列表项，解析效果更好。"
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
        spellCheck={false}
      />
      <div className="input-meta">{charCount} 字符</div>

      <div
        className="dropzone"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          handleFiles(e.dataTransfer.files)
        }}
      >
        <Upload size={18} />
        <span>点击或拖拽上传文件</span>
        <small>支持 .md .txt .pdf .docx · 全程浏览器内解析，不上传服务器</small>
        <input
          ref={fileRef}
          type="file"
          accept=".md,.txt,.pdf,.docx"
          multiple
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <ul className="file-list">
          {files.map((f) => (
            <li key={f.name} className="file-item">
              {f.status === 'parsing' ? (
                <Loader2 size={14} className="spin" />
              ) : (
                <FileCode size={14} />
              )}
              <span className="file-name" title={f.note || f.name}>
                {f.name}
              </span>
              <span className={`file-badge ${f.status}`}>
                {f.status === 'parsing'
                  ? '解析中'
                  : f.status === 'ok'
                    ? '已读取'
                    : '解析失败'}
              </span>
              <button
                className="file-remove"
                onClick={() => removeFile(f.name)}
                aria-label="移除文件"
              >
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="field-group">
        <label className="field-label">汇报类型</label>
        <div className="chip-grid">
          {REPORT_TYPES.map((t) => (
            <button
              key={t.id}
              className={`chip ${reportType === t.id ? 'active' : ''}`}
              onClick={() => onReportTypeChange(t.id)}
              title={t.hint}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">视觉风格</label>
        <div className="chip-grid">
          {VISUAL_STYLES.map((s) => (
            <button
              key={s.id}
              className={`chip ${visualStyle === s.id ? 'active' : ''}`}
              onClick={() => onVisualStyleChange(s.id)}
              title={s.hint}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
