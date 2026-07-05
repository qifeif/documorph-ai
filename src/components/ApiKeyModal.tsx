import { useState } from 'react'
import { KeyRound, X } from 'lucide-react'
import { getApiKey, setApiKey } from '../lib/aiClient'

interface ApiKeyModalProps {
  onClose: () => void
  onSaved: (hasKey: boolean) => void
}

export function ApiKeyModal({ onClose, onSaved }: ApiKeyModalProps) {
  const [value, setValue] = useState(getApiKey())

  const handleSave = () => {
    setApiKey(value)
    onSaved(!!value.trim())
    onClose()
  }

  const handleClear = () => {
    setApiKey('')
    setValue('')
    onSaved(false)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>
            <KeyRound size={16} /> Anthropic API Key
          </h3>
          <button className="modal-close" onClick={onClose} aria-label="关闭">
            <X size={16} />
          </button>
        </div>
        <p className="modal-desc">
          配置后，「生成汇报网页」将改用 Claude（{'claude-sonnet-5'}）真实解析文档结构，
          未配置时自动使用本地启发式解析。Key 仅保存在本机浏览器 localStorage，
          请求由浏览器直接发往 api.anthropic.com，不经过任何服务器，但也意味着
          文档内容会离开浏览器发送给 Anthropic —— 请勿在共享设备上保存 Key。
        </p>
        <input
          className="modal-input mono"
          type="password"
          placeholder="sk-ant-..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoFocus
        />
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={handleClear}>
            清除
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
