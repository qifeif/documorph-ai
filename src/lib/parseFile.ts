// 纯前端文件文本提取：.md/.txt 直接读，.pdf 用 pdfjs，.docx 用 mammoth。
// 全程在浏览器内完成，不上传任何文件到服务器。
// 重型解析库（pdfjs / mammoth）按需动态加载，避免拖慢首屏。

// 只静态导入“worker 的 URL 字符串”（极轻量，会被 Vite 处理成独立资源），
// pdfjs 核心库本身仍走动态 import。
import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

export type SupportedExt = 'md' | 'txt' | 'pdf' | 'docx'

export function getExt(name: string): string {
  return (name.split('.').pop() || '').toLowerCase()
}

export function isSupported(name: string): boolean {
  return ['md', 'txt', 'pdf', 'docx'].includes(getExt(name))
}

/** 从文件中提取纯文本；解析失败会抛出带中文说明的 Error */
export async function extractTextFromFile(file: File): Promise<string> {
  const ext = getExt(file.name)
  switch (ext) {
    case 'md':
    case 'txt':
      return (await file.text()).trim()
    case 'pdf':
      return parsePdf(file)
    case 'docx':
      return parseDocx(file)
    default:
      throw new Error(`暂不支持 .${ext} 文件，请上传 .md / .txt / .pdf / .docx`)
  }
}

async function parsePdf(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  // 配置 worker（同源资源，由 Vite 打包）
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerSrc

  const data = await file.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data }).promise

  const pages: string[] = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    let line = ''
    const lines: string[] = []
    for (const item of content.items as Array<Record<string, unknown>>) {
      if (typeof item.str !== 'string') continue
      line += item.str
      // pdfjs 在行尾会给出 hasEOL，用它还原换行，尽量保留结构
      if (item.hasEOL) {
        lines.push(line)
        line = ''
      }
    }
    if (line) lines.push(line)
    pages.push(lines.join('\n'))
  }
  await pdf.destroy()

  const text = pages.join('\n\n').replace(/\n{3,}/g, '\n\n').trim()
  if (!text) {
    throw new Error('未能从该 PDF 提取到文字（可能是扫描件 / 纯图片 PDF）')
  }
  return text
}

async function parseDocx(file: File): Promise<string> {
  const mammoth = await import('mammoth')
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  const text = (result.value || '').trim()
  if (!text) {
    throw new Error('未能从该 Word 文档提取到文字')
  }
  return text
}
