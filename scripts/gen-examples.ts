import { writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { generateReport, SAMPLE_MARKDOWN } from '../src/lib/generateReport'
import { buildStandaloneHtml } from '../src/lib/export'

// 用示例文档固化一份「横版」「竖版」静态 HTML，放到 public/examples/，
// 便于无需打开工作台即可预览/分享两种版式的效果。
const report = generateReport(SAMPLE_MARKDOWN, 'product', 'professional')

const outDir = path.resolve(import.meta.dirname, '../public/examples')
mkdirSync(outDir, { recursive: true })

writeFileSync(
  path.join(outDir, 'landscape.html'),
  buildStandaloneHtml(report, 'landscape'),
  'utf-8',
)
writeFileSync(
  path.join(outDir, 'portrait.html'),
  buildStandaloneHtml(report, 'portrait'),
  'utf-8',
)

console.log('已生成 public/examples/landscape.html 与 portrait.html')
