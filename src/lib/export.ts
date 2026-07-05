import type {
  GeneratedReport,
  ReportBlock,
  VisualStyle,
  Orientation,
} from '../types'

// ===========================================================================
// 输出格式：「技术蓝图」幻灯片 deck
// 参考课程 deck 的设计系统：1920×1080 等比缩放舞台、64px 画布网格 + 交点十字、
// 左侧目录树侧边栏、右缘斜纹条、近黑文字配绿色强调、JetBrains Mono 标签、
// 键盘翻页、顶部进度条、右下角坐标/FPS HUD。
// 预览区与导出 HTML 共用同一份 buildStandaloneHtml，保证所见即所得。
// ===========================================================================

/**
 * 视觉风格主题令牌。底层共用同一套版式骨架，靠这组令牌（调色板 / 字体 /
 * 背景肌理 / 圆角 / 边框斜纹 / 封面水印）让每种风格呈现真正不同的面貌。
 * 参照市场上公认优秀的设计语言各取其长。
 */
export interface StyleTheme {
  accent: string
  accentDark: string // 强调文字色（浅底用更深、暗底用更亮）
  bg: string
  panel: string
  panel2: string
  ink: string
  ink2: string
  meta: string
  border: string
  hairline: string // 斜纹 / 细分隔线（rgba）
  grid: string // 网格线色（rgba）
  crossHex: string // 交点十字色（6 位 hex，不含 #）
  crossOpacity: string
  texture: 'blueprint' | 'grid' | 'gradient' | 'none'
  fontDisplay: string
  fontBody: string
  fontMono: string
  radius: string
  dark: boolean
  frame: boolean // 是否显示右缘斜纹条（蓝图 / 科技专属）
  watermark: string // 封面水印文字，'' = 不显示
  topnav: string // 竖版顶栏底色（含透明度）
}

export const STYLE_THEMES: Record<VisualStyle, StyleTheme> = {
  // 技术蓝图 —— 开发者 / Vercel 风：白底网格、等宽标签、荧光绿
  professional: {
    accent: '#00e75e', accentDark: '#00b94c',
    bg: '#ffffff', panel: '#f7f7f8', panel2: '#f0f0f2',
    ink: '#111111', ink2: '#6b7280', meta: '#b3b3b3', border: '#e6e6e6',
    hairline: 'rgba(17,17,17,.05)', grid: 'rgba(17,17,17,.035)',
    crossHex: '111111', crossOpacity: '0.14', texture: 'blueprint',
    fontDisplay: "'Space Grotesk','Inter','Noto Sans SC',sans-serif",
    fontBody: "'Inter','Noto Sans SC','PingFang SC',sans-serif",
    fontMono: "'JetBrains Mono',monospace",
    radius: '8px', dark: false, frame: true, watermark: 'DECK',
    topnav: 'rgba(255,255,255,.82)',
  },
  // 学术编辑 —— 白皮书 / 期刊风：暖纸底、衬线、赭石、无肌理、近直角
  academic: {
    accent: '#b0521f', accentDark: '#893c13',
    bg: '#faf8f3', panel: '#f3efe6', panel2: '#ece6da',
    ink: '#2b2620', ink2: '#6b6157', meta: '#a99f92', border: '#e4dccd',
    hairline: 'rgba(43,38,32,.08)', grid: 'rgba(43,38,32,.03)',
    crossHex: '2b2620', crossOpacity: '0.12', texture: 'none',
    fontDisplay: "'Source Serif 4','Noto Serif SC','Songti SC',serif",
    fontBody: "'Source Serif 4','Noto Serif SC','Songti SC',serif",
    fontMono: "'JetBrains Mono',monospace",
    radius: '3px', dark: false, frame: false, watermark: '',
    topnav: 'rgba(250,248,243,.86)',
  },
  // 路演活力 —— YC pitch deck 风：暖白、强调色光晕、圆润、有张力
  startup: {
    accent: '#ff5a3c', accentDark: '#e23f22',
    bg: '#ffffff', panel: '#fff4f0', panel2: '#ffe9e2',
    ink: '#1a1310', ink2: '#6f5d56', meta: '#bcaaa2', border: '#f3e3dc',
    hairline: 'rgba(255,90,60,.14)', grid: 'rgba(255,90,60,.05)',
    crossHex: 'ff5a3c', crossOpacity: '0.14', texture: 'gradient',
    fontDisplay: "'Plus Jakarta Sans','Noto Sans SC',sans-serif",
    fontBody: "'Plus Jakarta Sans','Noto Sans SC','PingFang SC',sans-serif",
    fontMono: "'JetBrains Mono',monospace",
    radius: '14px', dark: false, frame: false, watermark: 'PITCH',
    topnav: 'rgba(255,255,255,.82)',
  },
  // 咨询蓝 —— 麦肯锡 / BCG 风：藏青墨、淡网格、商务蓝、结构化
  consulting: {
    accent: '#1f6feb', accentDark: '#1559c2',
    bg: '#ffffff', panel: '#f3f6fb', panel2: '#e9f0f9',
    ink: '#0f2540', ink2: '#51607a', meta: '#9aa6bd', border: '#e1e8f2',
    hairline: 'rgba(15,37,64,.07)', grid: 'rgba(15,37,64,.03)',
    crossHex: '0f2540', crossOpacity: '0.10', texture: 'grid',
    fontDisplay: "'Inter','Noto Sans SC',sans-serif",
    fontBody: "'Inter','Noto Sans SC','PingFang SC',sans-serif",
    fontMono: "'JetBrains Mono',monospace",
    radius: '6px', dark: false, frame: false, watermark: '',
    topnav: 'rgba(255,255,255,.84)',
  },
  // 瑞士极简 —— 国际主义 / Helvetica 风：纯黑白、超粗无衬线、瑞士红、0 圆角
  swiss: {
    accent: '#e2231a', accentDark: '#c01410',
    bg: '#ffffff', panel: '#f4f4f4', panel2: '#ebebeb',
    ink: '#0a0a0a', ink2: '#555555', meta: '#9a9a9a', border: '#e3e3e3',
    hairline: 'rgba(10,10,10,.10)', grid: 'rgba(10,10,10,.03)',
    crossHex: '0a0a0a', crossOpacity: '0.12', texture: 'none',
    fontDisplay: "'Archivo','Inter','Noto Sans SC',sans-serif",
    fontBody: "'Inter','Noto Sans SC','PingFang SC',sans-serif",
    fontMono: "'JetBrains Mono',monospace",
    radius: '0px', dark: false, frame: false, watermark: '',
    topnav: 'rgba(255,255,255,.85)',
  },
  // 暗夜科技 —— 暗色 keynote / dev-conf 风：近黑底、霓虹青、暗网格微光
  midnight: {
    accent: '#22d3ee', accentDark: '#5ee0f2',
    bg: '#0b0e12', panel: '#141922', panel2: '#1b2230',
    ink: '#e8edf2', ink2: '#9aa6b2', meta: '#5b6675', border: '#242c38',
    hairline: 'rgba(255,255,255,.06)', grid: 'rgba(255,255,255,.04)',
    crossHex: 'ffffff', crossOpacity: '0.10', texture: 'blueprint',
    fontDisplay: "'Space Grotesk','Inter','Noto Sans SC',sans-serif",
    fontBody: "'Inter','Noto Sans SC','PingFang SC',sans-serif",
    fontMono: "'JetBrains Mono',monospace",
    radius: '10px', dark: true, frame: true, watermark: 'DECK',
    topnav: 'rgba(11,14,18,.82)',
  },
}

/** 强调色（向后兼容；预览/其它处可按需取用） */
export const STYLE_ACCENT: Record<VisualStyle, { accent: string; accentDark: string }> =
  Object.fromEntries(
    (Object.keys(STYLE_THEMES) as VisualStyle[]).map((k) => [
      k,
      { accent: STYLE_THEMES[k].accent, accentDark: STYLE_THEMES[k].accentDark },
    ]),
  ) as Record<VisualStyle, { accent: string; accentDark: string }>

/** 交点十字背景（参数化颜色 / 透明度） */
function crossDataUri(hex: string, op: string): string {
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cpath d='M128 121v14M121 128h14' stroke='%23${hex}' stroke-opacity='${op}' stroke-width='1'/%3E%3C/svg%3E")`
}

/** 舞台 / 页面背景肌理（随主题切换：蓝图网格 / 纯网格 / 强调色光晕 / 无） */
function textureLayers(t: StyleTheme, sel: string, fixed: boolean): string {
  if (t.texture === 'none') return ''
  const pos = fixed ? 'position:fixed' : 'position:absolute'
  const base = `content:'';${pos};inset:0;pointer-events:none;z-index:0;`
  if (t.texture === 'gradient') {
    return `${sel}::before{${base}background:radial-gradient(1200px 760px at 100% -8%, ${t.accent}1f, transparent 62%),radial-gradient(900px 620px at -10% 112%, ${t.accent}14, transparent 56%)}`
  }
  const grid = `${sel}::before{${base}background-image:linear-gradient(to right,var(--grid) 1px,transparent 1px),linear-gradient(to bottom,var(--grid) 1px,transparent 1px);background-size:64px 64px}`
  const cross =
    t.texture === 'blueprint'
      ? `${sel}::after{${base}background-image:${crossDataUri(t.crossHex, t.crossOpacity)};background-size:256px 256px}`
      : ''
  return grid + cross
}

/** 横版 deck 的 :root 变量 */
function deckRootVars(t: StyleTheme): string {
  return `--bg:${t.bg};--bg-soft:${t.panel};--border:${t.border};--grid:${t.grid};--text:${t.ink};--text-2:${t.ink2};--text-meta:${t.meta};--accent:${t.accent};--accent-dark:${t.accentDark};--warn:#d93025;--hairline:${t.hairline};--radius:${t.radius};--sidebar-w:256px;--font-display:${t.fontDisplay};--font-body:${t.fontBody};--font-mono:${t.fontMono};`
}

/** 竖版滚动报告的 :root 变量 */
function scrollRootVars(t: StyleTheme): string {
  return `--bg:${t.bg};--panel:${t.panel};--panel-2:${t.panel2};--border:${t.border};--grid:${t.grid};--text:${t.ink};--muted:${t.ink2};--faint:${t.meta};--accent:${t.accent};--accent-dark:${t.accentDark};--maxw:1340px;--hairline:${t.hairline};--radius:${t.radius};--topnav:${t.topnav};--font-display:${t.fontDisplay};--font-body:${t.fontBody};--font-mono:${t.fontMono};`
}

/** 覆盖全部风格所需字体的合并 import（一次拉取，按主题取用） */
const FONTS_IMPORT =
  'https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@500;700;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&family=Space+Grotesk:wght@500;600;700&display=swap'

/** 版式方向 → 舞台尺寸（px） */
export const STAGE_SIZE: Record<Orientation, { w: number; h: number }> = {
  landscape: { w: 1920, h: 1080 },
  portrait: { w: 1080, h: 1920 },
}

const KICKER: Record<ReportBlock['id'], string> = {
  hero: 'COVER',
  problem: 'BACKGROUND',
  insights: 'INSIGHTS',
  highlights: 'HIGHLIGHTS',
  solution: 'SOLUTION',
  timeline: 'ROADMAP',
  conclusion: 'CONCLUSION',
}

// ---------------------------------------------------------------------------
// 工具
// ---------------------------------------------------------------------------

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const pad2 = (n: number) => String(n).padStart(2, '0')

function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function safeFileName(title: string): string {
  return (
    title
      .replace(/[\\/:*?"<>|]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 40) || 'documorph-deck'
  )
}

// ---------------------------------------------------------------------------
// 幻灯片装配
// ---------------------------------------------------------------------------

interface TocEntry {
  idx: number
  label: string
  level: 'ch' | 'sub'
}

const PAGE_TAG = 'DocuMorph AI'

function slideHead(no: number, kicker: string): string {
  return `
    <div class="slide-head">
      <span class="eyebrow"><i class="dot"></i>${pad2(no)} · ${esc(kicker)}</span>
      <span class="page-tag">${PAGE_TAG}</span>
    </div>`
}

function slideFoot(report: GeneratedReport): string {
  const m = report.meta
  return `
    <div class="slide-foot">
      <span>${esc(m.reportTypeLabel)}</span><i>/</i>
      <span>${esc(m.visualStyleLabel)}</span><i>/</i>
      <span>${esc(m.generatedAtLabel)}</span>
    </div>`
}

function coverSlide(report: GeneratedReport, watermark: string): string {
  const m = report.meta
  return `
  <section class="slide cover">
    <div class="cover-inner">
      <span class="eyebrow big"><i class="dot"></i>${esc(m.reportTypeLabel)} · ${esc(
        m.visualStyleLabel,
      )}</span>
      <h1 class="cover-title">${esc(report.title)}</h1>
      <p class="cover-sub">${esc(report.summary)}</p>
      <div class="cover-meta">
        <span><b>${m.sectionCount}</b> 章节</span>
        <span><b>${m.wordCount}</b> 字</span>
        <span>${esc(m.generatedAtLabel)}</span>
      </div>
    </div>
    ${watermark ? `<div class="cover-watermark">${esc(watermark)}</div>` : ''}
  </section>`
}

function agendaSlide(report: GeneratedReport, no: number): string {
  const entries = report.sections.length
    ? report.sections.map((s) => s.title)
    : report.reportBlocks.filter((b) => b.id !== 'hero').map((b) => b.heading)
  const rows = entries
    .slice(0, 8)
    .map(
      (e, i) => `
      <li><span class="ag-no">${pad2(i + 1)}</span><span class="ag-text">${esc(
        e,
      )}</span><span class="ag-line"></span></li>`,
    )
    .join('')
  return `
  <section class="slide">
    ${slideHead(no, 'AGENDA')}
    <div class="slide-main">
      <h2 class="display">内容概览</h2>
      <ol class="agenda">${rows}</ol>
    </div>
    ${slideFoot(report)}
  </section>`
}

function proseSlide(block: ReportBlock, report: GeneratedReport, no: number): string {
  const paras = (block.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')
  const nextCards =
    block.items && block.items.length
      ? `<div class="cards c3 tight">${block.items
          .map(
            (it, i) => `
        <div class="card"><span class="card-no">${pad2(i + 1)}</span>
          <h3>${esc(it.title)}</h3><p>${esc(it.desc)}</p></div>`,
          )
          .join('')}</div>`
      : ''
  return `
  <section class="slide">
    ${slideHead(no, KICKER[block.id])}
    <div class="slide-main">
      <h2 class="display">${esc(block.heading)}</h2>
      <div class="prose">${paras || '<p class="muted">（待补充内容）</p>'}</div>
      ${nextCards}
    </div>
    ${slideFoot(report)}
  </section>`
}

function cardsSlide(
  block: ReportBlock,
  report: GeneratedReport,
  no: number,
  cols3 = false,
): string {
  const items = block.items || []
  const cards = items
    .map(
      (it, i) => `
      <div class="card">
        <span class="card-no">${pad2(i + 1)}</span>
        <h3>${esc(it.title)}</h3>
        <p>${esc(it.desc)}</p>
      </div>`,
    )
    .join('')
  return `
  <section class="slide">
    ${slideHead(no, KICKER[block.id])}
    <div class="slide-main">
      <h2 class="display">${esc(block.heading)}</h2>
      <div class="cards ${cols3 ? 'c3' : 'c2'}">${cards}</div>
    </div>
    ${slideFoot(report)}
  </section>`
}

function timelineSlide(block: ReportBlock, report: GeneratedReport, no: number): string {
  const steps = (block.steps || [])
    .map(
      (s, i) => `
      <li>
        <span class="t-idx">${pad2(i + 1)}</span>
        <span class="t-phase">${esc(s.phase)}</span>
        <span class="t-detail">${esc(s.detail)}</span>
      </li>`,
    )
    .join('')
  return `
  <section class="slide">
    ${slideHead(no, KICKER[block.id])}
    <div class="slide-main">
      <h2 class="display">${esc(block.heading)}</h2>
      <ol class="timeline">${steps}</ol>
    </div>
    ${slideFoot(report)}
  </section>`
}

interface BuiltDeck {
  slidesHtml: string
  toc: TocEntry[]
}

function buildDeck(report: GeneratedReport, watermark: string): BuiltDeck {
  const slides: string[] = []
  const toc: TocEntry[] = []
  let idx = 0
  let no = 0 // 内容编号（封面不计）

  // 0) 封面
  slides.push(coverSlide(report, watermark))
  idx++

  // 1) 概览
  no++
  toc.push({ idx, label: '内容概览', level: 'ch' })
  slides.push(agendaSlide(report, no))
  idx++

  // 2..) 各内容区块
  for (const block of report.reportBlocks) {
    if (block.id === 'hero') continue
    no++
    toc.push({ idx, label: block.heading, level: 'ch' })
    switch (block.id) {
      case 'problem':
        slides.push(proseSlide(block, report, no))
        break
      case 'insights':
        slides.push(cardsSlide(block, report, no, false))
        break
      case 'highlights':
        slides.push(cardsSlide(block, report, no, true))
        break
      case 'solution':
        slides.push(cardsSlide(block, report, no, false))
        break
      case 'timeline':
        slides.push(timelineSlide(block, report, no))
        break
      case 'conclusion':
        slides.push(proseSlide(block, report, no))
        break
      default:
        slides.push(proseSlide(block, report, no))
    }
    idx++
  }

  return { slidesHtml: slides.join('\n'), toc }
}

function tocHtml(toc: TocEntry[]): string {
  return toc
    .map(
      (t) =>
        `<a class="toc-item ${t.level}" data-idx="${t.idx}">${esc(t.label)}</a>`,
    )
    .join('\n      ')
}

// 侧边栏品牌标（自绘，非引用他人 logo）
const BRAND_SVG = `
<svg class="brand-mark" width="40" height="40" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="48" height="48" rx="11" fill="url(#dm_g)"/>
  <path d="M14 13h12c6.6 0 11 4.4 11 11s-4.4 11-11 11H14V13z" fill="#fff" fill-opacity="0.92"/>
  <path d="M22 18.5l2.1 4.4 4.4 2.1-4.4 2.1L22 31.5l-2.1-4.4-4.4-2.1 4.4-2.1L22 18.5z" fill="var(--accent)"/>
  <defs><linearGradient id="dm_g" x1="24" y1="0" x2="24" y2="48" gradientUnits="userSpaceOnUse">
    <stop stop-color="#333"/><stop offset="1" stop-color="#161616"/></linearGradient></defs>
</svg>`

// ---------------------------------------------------------------------------
// 完整 HTML 文档
// ---------------------------------------------------------------------------

/** 路由：横向 = 幻灯片 deck；竖向 = 纵向滚动报告（同一套蓝图视觉） */
export function buildStandaloneHtml(
  report: GeneratedReport,
  orientation: Orientation = 'landscape',
): string {
  return orientation === 'portrait'
    ? buildScrollHtml(report)
    : buildDeckHtml(report)
}

// ===========================================================================
// 横版：幻灯片 deck（1920×1080）
// ===========================================================================
function buildDeckHtml(report: GeneratedReport): string {
  const t = STYLE_THEMES[report.meta.visualStyle]
  const { slidesHtml, toc } = buildDeck(report, t.watermark)
  const SW = 1920
  const SH = 1080

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(report.title)}</title>
<style>
@import url('${FONTS_IMPORT}');
:root{${deckRootVars(t)}}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;overflow:hidden;background:${t.dark ? '#05070a' : '#0d0d0d'};
  font-family:var(--font-body);-webkit-font-smoothing:antialiased;color:var(--text)}
.mono{font-family:var(--font-mono)}

/* 进度条 */
.progress{position:fixed;top:0;left:0;height:3px;width:0;background:var(--accent);z-index:50;transition:width .35s ease}

/* 舞台 */
.stage{position:fixed;top:50%;left:50%;width:${SW}px;height:${SH}px;
  transform:translate(-50%,-50%) scale(var(--scale,1));transform-origin:center center;background:var(--bg);overflow:hidden}
${textureLayers(t, '.stage', false)}
.frame.right{position:absolute;top:0;bottom:0;right:0;width:18px;z-index:2;pointer-events:none;border-left:1px solid var(--border);
  background:repeating-linear-gradient(45deg,var(--hairline) 0 1px,transparent 1px 7px)}

/* 侧边栏 */
.sidebar{position:absolute;left:0;top:0;bottom:0;width:var(--sidebar-w);background:var(--bg);z-index:5;display:flex;flex-direction:column}
.brand{height:128px;display:flex;align-items:center;gap:12px;padding:0 26px;flex-shrink:0}
.brand-mark{display:block;flex-shrink:0}
.brand-word{font-weight:700;font-size:20px;letter-spacing:-.01em;line-height:1.1}
.brand-word i{display:block;font-style:normal;font-size:11px;font-weight:600;color:var(--text-meta);letter-spacing:.18em;
  font-family:var(--font-mono)}
.toc{flex:1;padding:6px 14px 20px;display:flex;flex-direction:column;gap:2px;overflow:hidden}
.toc-item{font-size:13px;line-height:1.3;padding:7px 10px;border-radius:7px;color:var(--text-2);cursor:pointer;
  text-decoration:none;transition:background .15s,color .15s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.toc-item.ch{font-weight:600;color:var(--text)}
.toc-item.sub{padding-left:20px;font-size:12.5px}
.toc-item:hover{background:var(--bg-soft)}
.toc-item.active{color:var(--accent-dark)}
.toc-item.active::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--accent);margin-right:8px;vertical-align:middle}

/* 幻灯片 */
.slide{position:absolute;inset:0;z-index:1;opacity:0;pointer-events:none;
  transform:translateX(var(--dx,0));transition:opacity .4s ease,transform .4s ease}
.slide.active{opacity:1;pointer-events:auto;transform:translateX(0)}
.slide-head{position:absolute;left:calc(var(--sidebar-w) + 96px);right:120px;top:88px;display:flex;justify-content:space-between;align-items:center}
.slide-main{position:absolute;left:calc(var(--sidebar-w) + 96px);right:120px;top:184px;bottom:150px;display:flex;flex-direction:column}
.slide-foot{position:absolute;left:calc(var(--sidebar-w) + 96px);bottom:80px;display:flex;align-items:center;gap:14px;
  font-family:var(--font-mono);font-size:14px;color:var(--text-meta)}
.slide-foot i{font-style:normal;color:var(--border)}

.eyebrow{font-family:var(--font-mono);font-size:15px;letter-spacing:.16em;color:var(--text-2);text-transform:uppercase;display:inline-flex;align-items:center}
.eyebrow .dot{width:9px;height:9px;border-radius:50%;background:var(--accent);margin-right:12px}
.eyebrow.big{font-size:18px}
.page-tag{font-family:var(--font-mono);font-size:14px;color:var(--text-meta);letter-spacing:.08em}

.display{font-family:var(--font-display);font-size:72px;font-weight:700;line-height:1.08;letter-spacing:-.02em;margin-bottom:48px;max-width:1320px}

/* 正文 */
.prose{max-width:1240px}
.prose p{font-size:28px;line-height:1.7;color:var(--text);margin-bottom:22px}
.prose .muted{color:var(--text-meta)}

/* 卡片 */
.cards{display:grid;gap:28px;align-content:start}
.cards.c2{grid-template-columns:repeat(2,1fr)}
.cards.c3{grid-template-columns:repeat(3,1fr)}
.cards.tight{margin-top:36px;gap:20px}
.card{position:relative;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius);padding:34px 32px}
.card::before{content:'';position:absolute;left:0;top:24px;bottom:24px;width:3px;background:var(--accent);border-radius:2px}
.card-no{font-family:var(--font-mono);font-size:14px;color:var(--accent-dark);letter-spacing:.1em}
.card h3{font-size:30px;font-weight:700;margin:12px 0 14px;line-height:1.25}
.card p{font-size:21px;line-height:1.6;color:var(--text-2)}
.cards.tight .card{padding:26px 26px}
.cards.tight .card h3{font-size:25px}
.cards.tight .card p{font-size:18px}

/* 时间线 */
.timeline{list-style:none;display:flex;flex-direction:column;gap:20px;max-width:1320px}
.timeline li{display:grid;grid-template-columns:88px 220px 1fr;align-items:center;gap:28px;
  background:var(--bg-soft);border:1px solid var(--border);border-radius:var(--radius);padding:26px 32px}
.t-idx{font-family:var(--font-mono);font-size:34px;font-weight:600;color:var(--accent-dark)}
.t-phase{font-size:26px;font-weight:700}
.t-detail{font-size:24px;color:var(--text-2);line-height:1.5}

/* 议程 */
.agenda{list-style:none;display:flex;flex-direction:column;max-width:1320px}
.agenda li{display:flex;align-items:center;gap:28px;padding:24px 4px;border-bottom:1px solid var(--border)}
.agenda li:last-child{border-bottom:none}
.ag-no{font-family:var(--font-mono);font-size:24px;color:var(--accent-dark);width:48px;flex-shrink:0}
.ag-text{font-size:30px;font-weight:600}
.ag-line{flex:1;height:1px;background:repeating-linear-gradient(to right,var(--border) 0 6px,transparent 6px 12px)}

/* 封面 */
.slide.cover .cover-inner{position:absolute;left:calc(var(--sidebar-w) + 120px);right:160px;top:50%;transform:translateY(-50%)}
.cover-title{font-family:var(--font-display);font-size:104px;font-weight:700;line-height:1.04;letter-spacing:-.03em;margin:26px 0 30px;max-width:1300px}
.cover-sub{font-size:32px;line-height:1.55;color:var(--text-2);max-width:1100px;min-height:50px}
.cover-sub .cursor{display:inline-block;width:3px;height:1em;background:var(--accent);margin-left:4px;vertical-align:text-bottom;animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.cover-meta{display:flex;gap:40px;margin-top:54px;font-family:var(--font-mono);font-size:18px;color:var(--text-meta)}
.cover-meta b{color:var(--accent-dark);font-weight:600}
.cover-watermark{position:absolute;right:90px;bottom:60px;font-family:var(--font-mono);font-size:220px;font-weight:700;
  color:var(--text);opacity:.03;letter-spacing:.05em;pointer-events:none;user-select:none}

/* HUD 右下读数 + 翻页 */
.hud{position:absolute;right:48px;bottom:40px;z-index:6;display:flex;align-items:center;gap:22px;
  font-family:var(--font-mono);font-size:13px;color:var(--text-meta)}
.hud .readout{display:flex;gap:14px}
.hud .nav{display:flex;gap:8px}
.hud button{width:38px;height:38px;border:1px solid var(--border);background:var(--bg);border-radius:var(--radius);cursor:pointer;
  font-size:18px;color:var(--text);display:grid;place-items:center;transition:background .15s,border-color .15s}
.hud button:hover{background:var(--bg-soft);border-color:var(--accent)}
.hud .count b{color:var(--text)}

@media (max-width:520px){
  .cover-title{font-size:88px}
}

/* 打印 / 导出 PDF：每页一张幻灯片 */
@media print{
  @page{margin:14mm}
  html,body{overflow:visible;background:#fff;height:auto}
  .progress,.hud,.frame.right,.stage::before,.stage::after,.cover-watermark{display:none!important}
  .stage{position:static;transform:none;width:auto;height:auto}
  .sidebar{display:none}
  .slide{position:relative;inset:auto;opacity:1!important;transform:none!important;page-break-after:always;padding:0 0 40px}
  .slide-head,.slide-main,.slide-foot,.slide.cover .cover-inner{position:static;left:auto;right:auto;top:auto;bottom:auto;transform:none;margin-bottom:24px}
  .slide-main{min-height:auto}
  .display{font-size:40px;margin-bottom:24px}
  .cover-title{font-size:54px}
  .cover-sub{font-size:22px}
  .prose p{font-size:18px}
  .card h3{font-size:20px}.card p{font-size:15px}
  .t-phase{font-size:18px}.t-detail{font-size:15px}.t-idx{font-size:24px}
  .ag-text{font-size:20px}
}
</style>
</head>
<body>
<div class="progress" id="progress"></div>
<div class="stage" id="stage">
  ${t.frame ? '<div class="frame right"></div>' : ''}
  <aside class="sidebar">
    <div class="brand">${BRAND_SVG}<span class="brand-word">DocuMorph<i>AI · DECK</i></span></div>
    <nav class="toc">
      ${tocHtml(toc)}
    </nav>
  </aside>

  ${slidesHtml}

  <div class="hud">
    <div class="readout">
      <span>x<b id="mx">0000</b></span><span>y<b id="my">0000</b></span>
      <span id="fps">60</span>fps
    </div>
    <div class="count"><b id="current">1</b>/<span id="total">1</span></div>
    <div class="nav">
      <button id="prev" aria-label="上一页">‹</button>
      <button id="next" aria-label="下一页">›</button>
    </div>
  </div>
</div>

<script>
var SW=${SW},SH=${SH};
function scaleStage(){var s=document.getElementById('stage');var k=Math.min(innerWidth/SW,innerHeight/SH);s.style.setProperty('--scale',k)}
addEventListener('resize',scaleStage);scaleStage();

var slides=document.querySelectorAll('.slide'),toc=document.querySelectorAll('.toc-item'),total=slides.length,current=0;
document.getElementById('total').textContent=total;

function show(i){
  var prev=current;current=Math.max(0,Math.min(total-1,i));
  var dir=current>=prev?1:-1;
  slides[prev].style.setProperty('--dx',(-dir*24)+'px');
  slides[current].style.setProperty('--dx',(dir*24)+'px');
  void slides[current].offsetWidth;
  slides.forEach(function(s,j){s.classList.toggle('active',j===current)});
  var best=-1;toc.forEach(function(a){var v=+a.dataset.idx;if(v<=current&&v>best)best=v});
  toc.forEach(function(a){a.classList.toggle('active',+a.dataset.idx===best)});
  document.getElementById('current').textContent=current+1;
  document.getElementById('progress').style.width=((current+1)/total*100)+'%';
}
document.getElementById('next').addEventListener('click',function(e){e.stopPropagation();this.blur();show(current+1)});
document.getElementById('prev').addEventListener('click',function(e){e.stopPropagation();this.blur();show(current-1)});
toc.forEach(function(a){a.addEventListener('click',function(){show(+a.dataset.idx)})});
addEventListener('keydown',function(e){
  if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){e.preventDefault();show(current+1)}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();show(current-1)}
  else if(e.key==='Home')show(0);else if(e.key==='End')show(total-1)
});
show(0);

// 右下坐标读数
var mx=document.getElementById('mx'),my=document.getElementById('my');
addEventListener('mousemove',function(e){
  var r=document.getElementById('stage').getBoundingClientRect(),sc=r.width/SW;
  var x=Math.max(0,Math.min(SW,Math.round((e.clientX-r.left)/sc)));
  var y=Math.max(0,Math.min(SH,Math.round((e.clientY-r.top)/sc)));
  mx.textContent=String(x).padStart(4,'0');my.textContent=String(y).padStart(4,'0');
});
// fps
var fe=document.getElementById('fps'),fl=performance.now(),ff=0;
(function loop(now){requestAnimationFrame(loop);ff++;if(now-fl>=500){fe.textContent=Math.round(ff*1000/(now-fl));ff=0;fl=now}})(performance.now());

// 封面副标题打字机
(function(){
  var el=slides[0]&&slides[0].querySelector('.cover-sub');if(!el)return;
  var txt=el.textContent.trim();el.textContent='';
  var tn=document.createTextNode(''),cur=document.createElement('span');cur.className='cursor';el.append(tn,cur);
  var i=0,del=false;
  (function tick(){
    if(!del){tn.textContent=txt.slice(0,++i);if(i>=txt.length){del=true;return setTimeout(tick,2600)}}
    else{tn.textContent=txt.slice(0,--i);if(i<=0){del=false;return setTimeout(tick,500)}}
    setTimeout(tick,del?22:42);
  })();
})();
</script>
</body>
</html>`
}

// ===========================================================================
// 竖版：纵向滚动报告（布局参照 Lovart 报告：封面 → sticky 目录 + 滚动分区 +
// 顶部进度条 + 滚动高亮；视觉沿用蓝图 deck：白底 / #111 / 绿色 / 网格 / Mono）
// ===========================================================================

interface ScrollSection {
  id: string
  no: number
  label: string
  html: string
}

/** 行内 markdown：转义后再还原 **粗体** 与 `代码` */
function mdInline(s: string): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
}

/**
 * 把一节的原始 markdown 正文「忠实」渲染为富文本（段落 / 无序列表 / 有序步骤 /
 * 三四级小标题 / 引用），按原顺序、不丢内容 —— 解决竖版「没覆盖全上传文件」。
 */
function renderNodes(body: string): string {
  const out: string[] = []
  let para: string[] = []
  let ul: string[] = []
  let ol: string[] = []
  const flushPara = () => {
    if (para.length) {
      out.push(`<p>${para.map(mdInline).join(' ')}</p>`)
      para = []
    }
  }
  const flushUl = () => {
    if (ul.length) {
      out.push(
        `<ul class="clean">${ul.map((i) => `<li>${mdInline(i)}</li>`).join('')}</ul>`,
      )
      ul = []
    }
  }
  const flushOl = () => {
    if (ol.length) {
      out.push(
        `<ol class="steps">${ol.map((i) => `<li>${mdInline(i)}</li>`).join('')}</ol>`,
      )
      ol = []
    }
  }
  const flushAll = () => {
    flushPara()
    flushUl()
    flushOl()
  }
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) {
      flushAll()
      continue
    }
    if (/^#{4,6}\s+/.test(line)) {
      flushAll()
      out.push(`<h4>${mdInline(line.replace(/^#{1,6}\s+/, ''))}</h4>`)
    } else if (/^#{3}\s+/.test(line)) {
      flushAll()
      out.push(`<h3>${mdInline(line.replace(/^#{1,6}\s+/, ''))}</h3>`)
    } else if (/^>\s?/.test(line)) {
      flushAll()
      out.push(`<blockquote class="quote">${mdInline(line.replace(/^>\s?/, ''))}</blockquote>`)
    } else if (/^[-*+]\s+/.test(line)) {
      flushPara()
      flushOl()
      ul.push(line.replace(/^[-*+]\s+/, ''))
    } else if (/^\d+[.、)]\s+/.test(line)) {
      flushPara()
      flushUl()
      ol.push(line.replace(/^\d+[.、)]\s+/, ''))
    } else {
      flushUl()
      flushOl()
      para.push(line)
    }
  }
  flushAll()
  return out.join('\n') || '<p class="muted">（本节暂无正文）</p>'
}

function buildScrollHtml(report: GeneratedReport): string {
  const t = STYLE_THEMES[report.meta.visualStyle]
  const m = report.meta

  // 章节装配：摘要 + 忠实渲染上传文档的每一节（不丢内容）
  const sections: ScrollSection[] = []

  // 00 摘要：一句话总结 + 核心要点卡片
  const findings = report.keyPoints.length
    ? `<h3>核心要点</h3>
      <div class="grid g2">${report.keyPoints
        .map(
          (p, i) =>
            `<div class="card accent"><span class="card-no">${pad2(
              i + 1,
            )}</span><p>${mdInline(p)}</p></div>`,
        )
        .join('')}</div>`
    : ''
  sections.push({
    id: 'summary',
    no: 0,
    label: '摘要',
    html: `<section id="summary">
      <div class="sec-no">00 · SUMMARY</div>
      <h2>摘要</h2>
      <div class="callout key"><span class="tag">一句话总结</span><p class="lead">${esc(
        report.summary,
      )}</p></div>
      ${findings}
    </section>`,
  })

  // 01..N：逐节忠实渲染完整正文（段落 / 列表 / 小标题 / 引用，全覆盖）
  report.sections.forEach((s, i) => {
    const no = i + 1
    const id = 's' + no
    sections.push({
      id,
      no,
      label: s.title,
      html: `<section id="${id}">
      <div class="sec-no">${pad2(no)} · SECTION</div>
      <h2>${esc(s.title)}</h2>
      ${renderNodes(s.body)}
    </section>`,
    })
  })

  const tocLinks = sections
    .map(
      (s) =>
        `<a href="#${s.id}"><small>${pad2(s.no)}</small>${esc(s.label)}</a>`,
    )
    .join('\n      ')

  const facts = `
    <div class="fact"><div class="n">${m.sectionCount}</div><div class="l">章节</div></div>
    <div class="fact"><div class="n">${m.wordCount}</div><div class="l">字数</div></div>
    <div class="fact"><div class="n">${report.keyPoints.length}</div><div class="l">要点</div></div>
    <div class="fact"><div class="n">${esc(m.reportTypeLabel)}</div><div class="l">汇报类型</div></div>`

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(report.title)}</title>
<style>
@import url('${FONTS_IMPORT}');
:root{${scrollRootVars(t)}}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);line-height:1.7;font-size:16px;-webkit-font-smoothing:antialiased;
  font-family:var(--font-body)}
a{color:inherit;text-decoration:none}
.mono{font-family:var(--font-mono)}
/* 画布肌理（随主题切换：蓝图网格 / 纯网格 / 强调色光晕 / 无） */
${textureLayers(t, 'body', true)}

#progress{position:fixed;top:0;left:0;height:3px;width:0;background:var(--accent);z-index:60;transition:width .1s linear}
.topnav{position:fixed;top:0;left:0;right:0;height:58px;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:0 24px;background:var(--topnav);backdrop-filter:blur(14px);border-bottom:1px solid var(--border)}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.3px;white-space:nowrap;flex-shrink:0}
.brand .dot{width:11px;height:11px;border-radius:50%;background:var(--accent);flex-shrink:0}
.brand b{font-family:var(--font-mono);font-size:11px;color:var(--faint);font-weight:600;letter-spacing:.12em}
.topnav .meta{font-family:var(--font-mono);font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.menubtn{display:none;background:none;border:1px solid var(--border);color:var(--text);border-radius:var(--radius);padding:6px 10px;font-size:18px;cursor:pointer;flex-shrink:0}

/* 封面 */
.cover{position:relative;z-index:1;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;
  text-align:center;padding:clamp(56px,11vw,96px) clamp(18px,5vw,24px) clamp(40px,8vw,56px);border-bottom:1px solid var(--border)}
.appicon{width:clamp(62px,13vw,96px);height:clamp(62px,13vw,96px);margin-bottom:clamp(20px,4vw,30px)}
.appicon svg{width:100%;height:100%;display:block}
.cover .eyebrow{font-family:var(--font-mono);font-size:clamp(11px,2.6vw,14px);letter-spacing:.14em;color:var(--muted);text-transform:uppercase;
  display:inline-flex;align-items:center;margin-bottom:16px}
.cover .eyebrow .dot{width:9px;height:9px;border-radius:50%;background:var(--accent);margin-right:11px;flex-shrink:0}
.wordmark{font-family:var(--font-display);font-size:clamp(30px,6.6vw,88px);font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:0;max-width:1100px}
.ctag{font-size:clamp(14px,3vw,21px);color:var(--muted);margin:18px 0 0;max-width:720px;line-height:1.65;padding:0 6px}
.cdiv{width:56px;height:3px;border-radius:2px;background:var(--accent);margin:clamp(24px,5vw,36px) 0 clamp(22px,5vw,30px)}
.cover-facts{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;max-width:880px}
.scrollcue{margin-top:46px;color:var(--faint);font-family:var(--font-mono);font-size:12px;letter-spacing:.2em;
  display:inline-flex;align-items:center;gap:8px;animation:bob 2s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}

/* 布局 */
.shell{position:relative;z-index:1;display:grid;grid-template-columns:256px 1fr;max-width:var(--maxw);margin:0 auto;padding-top:58px}
.toc{position:sticky;top:58px;align-self:start;height:calc(100vh - 58px);overflow-y:auto;padding:30px 14px 60px 24px;border-right:1px solid var(--border)}
.toc h4{font-family:var(--font-mono);font-size:11px;letter-spacing:.16em;color:var(--faint);text-transform:uppercase;margin:0 0 14px 6px}
.toc a{display:flex;gap:10px;padding:8px 12px;border-radius:9px;color:var(--muted);font-size:13.5px;border-left:2px solid transparent;margin-bottom:2px;transition:.18s}
.toc a small{font-family:var(--font-mono);color:var(--faint);font-size:11px}
.toc a:hover{color:var(--text);background:var(--panel)}
.toc a.active{color:var(--text);background:var(--panel);border-left-color:var(--accent)}
.toc a.active small{color:var(--accent-dark)}

main{min-width:0;padding:0 clamp(22px,4vw,68px) 130px}

section{padding:62px 0;border-bottom:1px solid var(--border);scroll-margin-top:78px;position:relative;z-index:1}
section:first-child{padding-top:52px}
.sec-no{font-family:var(--font-mono);font-size:13px;letter-spacing:.18em;color:var(--accent-dark);font-weight:600}
section h2{font-family:var(--font-display);font-size:clamp(26px,3.2vw,38px);margin:10px 0 20px;font-weight:800;letter-spacing:-.02em;line-height:1.16}
section h3{font-size:21px;margin:42px 0 14px;font-weight:700;letter-spacing:-.01em}
section h4{font-size:16.5px;margin:26px 0 10px;font-weight:700;color:var(--text)}
main p{margin:15px 0;font-size:16.5px;line-height:1.85;color:var(--text);max-width:50em}
main p.lead{font-size:18px;line-height:1.8;max-width:none}
strong{font-weight:700;color:var(--text)}
code{font-family:var(--font-mono);font-size:.86em;background:var(--panel);border:1px solid var(--border);border-radius:5px;padding:1px 6px}
.muted{color:var(--muted)}
blockquote.quote{border-left:3px solid var(--accent);margin:22px 0;padding:8px 0 8px 22px;color:var(--muted);font-style:italic;font-size:17px;line-height:1.7}

/* 数据卡（封面 / 概览，自适应铺排） */
.cover-facts,.factgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:14px}
.cover-facts{max-width:720px;margin:0 auto}
.fact{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);padding:18px 20px;text-align:left}
.fact .n{font-family:var(--font-display);font-size:27px;font-weight:800;color:var(--accent-dark);line-height:1.15}
.fact .l{font-size:12.5px;color:var(--muted);margin-top:5px}

/* callout */
.callout{border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:var(--radius);padding:20px 24px;margin:24px 0;background:var(--panel)}
.callout .tag{font-family:var(--font-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:600;color:var(--accent-dark);display:block;margin-bottom:10px}
.callout p:first-of-type{margin-top:0}.callout p:last-child{margin-bottom:0}

/* 无序列表（虚线分隔 + 强调圆点） */
ul.clean{list-style:none;padding:0;margin:16px 0;max-width:60em}
ul.clean>li{position:relative;padding:11px 0 11px 26px;border-bottom:1px dashed var(--border);font-size:16px;line-height:1.7}
ul.clean>li:last-child{border-bottom:none}
ul.clean>li::before{content:'';position:absolute;left:3px;top:19px;width:7px;height:7px;border-radius:50%;background:var(--accent)}

/* 有序步骤（方块序号） */
ol.steps{counter-reset:s;list-style:none;padding:0;margin:18px 0;max-width:60em}
ol.steps>li{counter-increment:s;position:relative;padding:12px 0 12px 48px;border-bottom:1px solid var(--border);font-size:16px;line-height:1.7}
ol.steps>li:last-child{border-bottom:none}
ol.steps>li::before{content:counter(s,decimal-leading-zero);position:absolute;left:0;top:11px;width:32px;height:32px;border-radius:var(--radius);background:var(--panel);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:12.5px;font-weight:700;color:var(--accent-dark)}

/* 卡片 */
.grid{display:grid;gap:16px;margin:22px 0}
.g2{grid-template-columns:repeat(2,1fr)}
.g3{grid-template-columns:repeat(3,1fr)}
.card{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);padding:20px 22px}
.card.accent{border-left:3px solid var(--accent)}
.card-no{font-family:var(--font-mono);font-size:12px;color:var(--accent-dark);letter-spacing:.1em}
.card h4{margin:6px 0 8px;font-size:18px;font-weight:700}
.card p{margin:0;font-size:15px;line-height:1.7;color:var(--muted);max-width:none}

/* timeline */
.timeline{position:relative;margin:24px 0 10px;padding-left:28px}
.timeline::before{content:'';position:absolute;left:6px;top:8px;bottom:8px;width:2px;background:var(--accent)}
.tl{position:relative;padding:0 0 24px 16px}
.tl:last-child{padding-bottom:0}
.tl::before{content:'';position:absolute;left:-28px;top:4px;width:14px;height:14px;border-radius:50%;background:var(--bg);border:3px solid var(--accent)}
.tl .date{font-family:var(--font-mono);font-size:13px;font-weight:600;color:var(--accent-dark);letter-spacing:.04em}
.tl .ev{margin-top:4px;font-size:16px}

/* back to top */
.backtop{position:fixed;right:26px;bottom:26px;z-index:40;width:44px;height:44px;border-radius:10px;border:1px solid var(--border);
  background:var(--bg);color:var(--text);font-size:20px;cursor:pointer;opacity:0;pointer-events:none;transition:.2s;box-shadow:0 6px 20px rgba(0,0,0,.08)}
.backtop.show{opacity:1;pointer-events:auto}

@media (max-width:860px){
  .shell{grid-template-columns:1fr}
  .toc{position:fixed;left:0;top:58px;bottom:0;width:260px;background:var(--bg);z-index:45;transform:translateX(-100%);transition:.25s;border-right:1px solid var(--border)}
  .toc.open{transform:translateX(0)}
  .menubtn{display:block}
  .g2,.g3{grid-template-columns:1fr}
}
@media (max-width:600px){
  .topnav{padding:0 16px}
  .topnav .meta{display:none}
  main{padding:0 18px 92px}
  section{padding:46px 0}
  section h2{font-size:23px;margin:8px 0 14px}
  section h3{font-size:18px;margin:30px 0 12px}
  main p,main p.lead{font-size:16px;line-height:1.8}
  .callout{padding:16px 18px;margin:20px 0}
  .card{padding:16px 18px}
  ul.clean>li,ol.steps>li{font-size:15.5px}
  .cover-facts{grid-template-columns:repeat(2,1fr);max-width:340px}
  .fact{padding:14px 16px}
  .fact .n{font-size:22px}
  .cover{min-height:auto}
}
@media print{
  #progress,.topnav,.backtop,.scrollcue,.menubtn,body::before,body::after{display:none!important}
  .toc{display:none}
  .shell{grid-template-columns:1fr;padding-top:0}
  .cover{min-height:auto;page-break-after:always}
  section{break-inside:avoid}
  .g2,.g3{grid-template-columns:repeat(2,1fr)}
}
</style>
</head>
<body>
<div id="progress"></div>
<div class="topnav">
  <div class="brand"><span class="dot"></span>DocuMorph AI<b>DECK</b></div>
  <div class="meta">${esc(m.reportTypeLabel)} · ${esc(m.visualStyleLabel)} · ${esc(
    m.generatedAtLabel,
  )}</div>
  <button class="menubtn" id="menubtn">☰</button>
</div>

<section class="cover">
  <div class="appicon">${BRAND_SVG}</div>
  <span class="eyebrow"><i class="dot"></i>${esc(m.reportTypeLabel)} · ${esc(
    m.visualStyleLabel,
  )}</span>
  <h1 class="wordmark">${esc(report.title)}</h1>
  <p class="ctag">${esc(report.summary)}</p>
  <div class="cdiv"></div>
  <div class="cover-facts">${facts}</div>
  <a class="scrollcue" href="#summary">开始阅读 ↓</a>
</section>

<div class="shell">
  <aside class="toc" id="toc">
    <h4>目录 CONTENTS</h4>
    ${tocLinks}
  </aside>
  <main>
    ${sections.map((s) => s.html).join('\n')}
  </main>
</div>

<button class="backtop" id="backtop" aria-label="回到顶部">↑</button>

<script>
var prog=document.getElementById('progress'),backtop=document.getElementById('backtop');
function onScroll(){var h=document.documentElement;var sc=h.scrollTop/(h.scrollHeight-h.clientHeight||1);
  prog.style.width=(sc*100)+'%';backtop.classList.toggle('show',h.scrollTop>600)}
addEventListener('scroll',onScroll,{passive:true});onScroll();
backtop.onclick=function(){scrollTo({top:0,behavior:'smooth'})};
var links=[].slice.call(document.querySelectorAll('.toc a'));
var map=new Map(links.map(function(a){return [a.getAttribute('href').slice(1),a]}));
var obs=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
  links.forEach(function(l){l.classList.remove('active')});var a=map.get(e.target.id);if(a)a.classList.add('active')}})},
  {rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('section').forEach(function(s){obs.observe(s)});
var toc=document.getElementById('toc'),menubtn=document.getElementById('menubtn');
menubtn.onclick=function(){toc.classList.toggle('open')};
toc.addEventListener('click',function(e){if(e.target.closest('a'))toc.classList.remove('open')});
</script>
</body>
</html>`
}

// ---------------------------------------------------------------------------
// 导出动作
// ---------------------------------------------------------------------------

export function exportHtml(
  report: GeneratedReport,
  orientation: Orientation = 'landscape',
) {
  const suffix = orientation === 'portrait' ? '-竖版' : '-横版'
  download(
    `${safeFileName(report.title)}${suffix}.html`,
    buildStandaloneHtml(report, orientation),
    'text/html;charset=utf-8',
  )
}

export function printReport(
  report: GeneratedReport,
  orientation: Orientation = 'landscape',
) {
  const html = buildStandaloneHtml(report, orientation)
  const win = window.open('', '_blank')
  if (!win) {
    window.print()
    return
  }
  win.document.open()
  win.document.write(html)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 400)
}

export async function copyOutline(report: GeneratedReport): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(report.markdownOutline)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = report.markdownOutline
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      return true
    } catch {
      return false
    }
  }
}
