// 用 esbuild 把 gen-examples.ts（及其对 src/lib 的引用）打包成可直接
// 在 Node 里运行的 ESM，再执行，避免额外引入 ts-node / tsx 依赖。
import * as esbuild from 'esbuild'
import { unlinkSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const bundlePath = path.join(root, 'scripts/.gen-examples.bundle.mjs')

await esbuild.build({
  entryPoints: [path.join(root, 'scripts/gen-examples.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: bundlePath,
})

try {
  await import(bundlePath)
} finally {
  unlinkSync(bundlePath)
}
