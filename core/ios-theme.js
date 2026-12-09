// core/ios-theme.js
// iOS 风格卡片主题层（版式参考 plugins/ios-rank/resources/rank.html）：
//   整卷白卡 + 顶部织锦压边 + Hero 立绘舞台（右侧人物渐隐） + 卷宗分区 + 行式条目 + 落款页脚。
// 配色改为芙宁娜组（水蓝 #1b4f7d/#2d7bb5 + 鎏金 #d9ae4a + 朱砂封印 #c8464c）。
// 纯函数层：位于 core/（Yunzai loader 不扫描），export 安全。
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** resources/ 目录的 file:// 前缀（HTML 经 file:// 加载，可直接引用本地资源） */
export const RES_BASE = 'file:///' + path.join(__dirname, '..', 'resources').replace(/\\/g, '/') + '/'

/** 自带字体：中文 LXGW / 英文等宽 Inconsolata / Emoji 兜底 */
export const FONT_FACE = `
@font-face{font-family:"LXGW";src:url("${RES_BASE}font/LXGWNeoXiHeiScreen.ttf") format("truetype");}
@font-face{font-family:"Inconsolata";src:url("${RES_BASE}font/InconsolataNerdFontPropo-Bold.ttf") format("truetype");}
@font-face{font-family:"NotoEmoji";src:url("${RES_BASE}font/NotoColorEmoji.ttf") format("truetype");}
`

/** 芙宁娜立绘（hero 右侧渐隐展示） */
export const HERO_ART = `${RES_BASE}art/furina-hero.jpg`

/** 卡片内容区宽度（非图片像素宽度） */
export const CARD_WIDTH = 900

/**
 * 主题 CSS。width 为画布宽度（默认 CARD_WIDTH）。
 * 只要改这里，帮助卡与版本卡同时生效。
 */
export function iosStyles(width = CARD_WIDTH) {
    return `
${FONT_FACE}
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root {
    --deep: #0f2b47; --blue-800: #1b4f7d; --blue-700: #246596; --blue-600: #2d7bb5;
    --blue-400: #6fb2e0; --blue-200: #bedcf2; --blue-100: #e3f1fb; --blue-50: #f5faff;
    --gold-700: #a8801f; --gold-500: #d9ae4a; --gold-100: #fdf4da;
    --seal: #c8464c; --seal-700: #a93238;
    --iris: #6f63ad;
    --ink: #10283f; --ink-sub: #3d5a75; --muted: #6b87a0;
  }
  body {
    width: ${width}px;
    font-family: "LXGW","NotoEmoji","PingFang SC","Microsoft YaHei",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
    color: var(--ink);
    background: #eef6fc;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .acg-canvas {
    position: relative;
    width: ${width}px;
    padding: 24px;
    background-color: #edf5fc;
    background-image:
      radial-gradient(circle at 6% 3%, rgba(45,123,181,.18) 0%, transparent 36%),
      radial-gradient(circle at 95% 4%, rgba(200,70,76,.13) 0%, transparent 34%),
      radial-gradient(circle at 50% 99%, rgba(217,174,74,.14) 0%, transparent 38%),
      repeating-linear-gradient(45deg, rgba(255,255,255,.42) 0px, rgba(255,255,255,.42) 2px, transparent 2px, transparent 18px),
      linear-gradient(180deg, #e6f2fb 0%, #f7f6f1 50%, #fdf2f3 100%);
  }
  .scroll {
    position: relative;
    background: #ffffff;
    border-radius: 24px;
    border: 2px solid #ffffff;
    box-shadow: 0 18px 44px rgba(15,43,71,.13), 0 0 0 1.5px rgba(142,190,220,.72);
    overflow: hidden;
  }
  .topbar {
    height: 8px; width: 100%;
    background: linear-gradient(90deg, #1b4f7d 0%, #2d7bb5 30%, #6fb2e0 48%, #d9ae4a 68%, #c8464c 100%);
  }

  /* ---------- Hero 立绘舞台 ---------- */
  .hero {
    position: relative;
    height: 300px;
    background:
      radial-gradient(circle at 14% 20%, rgba(227,241,251,.85) 0%, transparent 44%),
      radial-gradient(circle at 38% 88%, rgba(253,244,218,.6) 0%, transparent 40%),
      linear-gradient(90deg, #f7fbff 0%, #fdfcfa 44%, #ffffff 62%, #ffffff 100%);
    border-bottom: 2px solid #e4eff8;
    overflow: hidden;
  }
  .hero-lattice {
    position: absolute; left: -30px; top: -30px;
    width: 240px; height: 240px; opacity: .06; color: var(--blue-600);
    pointer-events: none; z-index: 1;
  }
  .art-wrap {
    position: absolute; top: 0; right: 10px; width: 330px; height: 100%;
    z-index: 2; pointer-events: none;
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.42) 7%, rgba(0,0,0,.9) 15%, #000 24%, #000 94%, rgba(0,0,0,.38) 99%, transparent 100%);
    mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.42) 7%, rgba(0,0,0,.9) 15%, #000 24%, #000 94%, rgba(0,0,0,.38) 99%, transparent 100%);
  }
  .art { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
  /* 立绘底部渐隐：让原画边缘无缝融入白色卡片，避免出现硬接缝 */
  .art-wrap::after {
    content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 64px;
    background: linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.85) 65%, #ffffff 100%);
    pointer-events: none;
  }
  .hero-content {
    position: relative; z-index: 3; height: 100%;
    padding: 27px 30px 24px; padding-right: 344px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .eyebrow-row { display: flex; align-items: center; gap: 10px; }
  .plaque {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 6px 15px; border-radius: 999px;
    background: linear-gradient(135deg, #1b4f7d 0%, #2f79a8 100%);
    color: #ffffff; font-size: 12.5px; font-weight: 800; letter-spacing: 1.1px;
    box-shadow: 0 4px 12px rgba(27,79,125,.24);
  }
  .seal {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 4px 10px; border-radius: 6px;
    background: var(--seal); color: #fffdf9;
    border: 1.5px solid var(--seal-700);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.35);
    font-size: 12px; font-weight: 900; letter-spacing: 1.4px;
  }
  .h1 {
    font-size: 33px; font-weight: 900; line-height: 1.18;
    letter-spacing: .8px; color: var(--deep); text-shadow: 0 2px 0 #ffffff;
  }
  .rule { display: flex; align-items: center; gap: 8px; }
  .rule .b { width: 70px; height: 4px; border-radius: 2px; background: linear-gradient(90deg, #1b4f7d, #5aa6d6); }
  .rule .d { width: 8px; height: 8px; background: var(--seal); transform: rotate(45deg); }
  .rule .g { width: 30px; height: 4px; border-radius: 2px; background: linear-gradient(90deg, #d9ae4a, #f0cf7a); }
  .sub { font-size: 14.5px; font-weight: 700; color: var(--ink-sub); letter-spacing: .3px; }
  .chips { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 2px; }
  .chip {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 6px 15px; border-radius: 999px;
    font-size: 13.5px; font-weight: 800; background: #ffffff;
    box-shadow: 0 3px 10px rgba(15,43,71,.06);
  }
  .chip.blue { border: 1.5px solid #8ec4e6; color: #1b4f7d; background: #f2f9ff; }
  .chip.gold { border: 1.5px solid #e3c067; color: #8c5808; background: #fffaef; }
  .chip.red  { border: 1.5px solid #efa3a7; color: #a93238; background: #fff7f7; font-variant-numeric: tabular-nums; }
  .chip svg { display: block; }

  /* ---------- 中腰过渡 ---------- */
  .divider {
    display: flex; align-items: center; justify-content: space-between;
    padding: 9px 30px;
    background: linear-gradient(90deg, #eaf4fd 0%, #f8f7f2 50%, #fdeff0 100%);
    border-bottom: 1.5px solid #dbeaf6;
    font-size: 12.5px; font-weight: 800; color: var(--blue-800); letter-spacing: 1px;
  }
  .petals { display: inline-flex; align-items: center; gap: 8px; }
  .petals i { display: inline-block; width: 8px; height: 8px; transform: rotate(45deg); border-radius: 1.5px; background: #2d7bb5; }
  .petals i:nth-child(2) { background: #d9ae4a; }
  .petals i:nth-child(3) { background: #d95b60; }
  .petals i:nth-child(4) { background: #6f63ad; }

  /* ---------- 内容区 ---------- */
  .body {
    padding: 18px 20px 22px;
    background: linear-gradient(180deg, #f9fcff 0%, #fcfbf7 55%, #fdf8f8 100%);
    display: flex; flex-direction: column; gap: 16px;
  }
  .panel {
    background: #ffffff;
    border-radius: 18px;
    border: 1.5px solid #d6e7f4;
    box-shadow: 0 4px 16px rgba(15,43,71,.04);
    padding: 12px 14px;
  }
  .panel-head {
    display: flex; align-items: center; gap: 9px;
    padding: 3px 4px 10px;
    border-bottom: 1.5px dashed #d6e7f4;
    margin-bottom: 8px;
  }
  .panel-head .pico {
    width: 30px; height: 30px; border-radius: 9px; flex: 0 0 auto;
    background: #eaf4fd; border: 1px solid #d9e9f6;
    display: flex; align-items: center; justify-content: center;
  }
  .panel-head .pico img { width: 18px; height: 18px; display: block; }
  .panel-head h3 { font-size: 16.5px; font-weight: 900; color: var(--blue-800); letter-spacing: .4px; }
  .panel-head .pdesc {
    margin-left: auto; max-width: 56%; text-align: right;
    font-size: 12px; font-weight: 600; color: var(--muted); line-height: 1.35;
  }

  /* ---------- 行式条目 ---------- */
  .rows { display: flex; flex-direction: column; gap: 4px; }
  .row {
    display: flex; align-items: center; gap: 10px;
    padding: 7px 10px; border-radius: 12px; border: 1px solid transparent;
  }
  .row.odd { background: #ffffff; }
  .row.even { background: #f6fbff; border-color: #e6f1fa; }
  .ico-frame {
    width: 34px; height: 34px; border-radius: 10px; flex: 0 0 auto;
    background: #eef7fe; border: 1px solid #d9e9f6;
    display: flex; align-items: center; justify-content: center;
  }
  .ico-frame img { width: 19px; height: 19px; display: block; }
  .code {
    flex: 0 0 auto; padding: 4px 11px; border-radius: 999px;
    background: #eef7fe; border: 1px solid #cfe4f4; color: var(--blue-700);
    font-family: "Inconsolata","SF Mono",monospace;
    font-size: 14.5px; font-weight: 700; white-space: nowrap;
  }
  .cdesc {
    flex: 1 1 150px; min-width: 0;
    font-size: 13.5px; color: var(--ink-sub); line-height: 1.45;
  }
  .note {
    margin-top: 9px; padding: 9px 12px;
    font-size: 12.5px; color: var(--ink-sub); line-height: 1.5;
    background: #f3f9fe; border-left: 3px solid #5aa6d6; border-radius: 4px;
  }

  /* ---------- 版本卡：键值 / 统计 / 提交 ---------- */
  .kv { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .kv .kv-item {
    display: flex; flex-direction: column; gap: 3px;
    padding: 10px 13px; border-radius: 12px;
    background: #f8fcff; border: 1px solid #e6f1fa;
  }
  .kv .k { font-size: 11.5px; font-weight: 800; color: var(--muted); letter-spacing: .7px; }
  .kv .v {
    font-family: "Inconsolata","SF Mono",monospace;
    font-size: 14.5px; font-weight: 800; color: var(--ink);
    word-break: break-all; line-height: 1.3;
  }
  .kv .v.blue { color: var(--blue-700); }

  .stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  .stat {
    position: relative; overflow: hidden;
    background: #ffffff; border: 1.5px solid #d6e7f4; border-radius: 14px;
    padding: 13px 8px 11px; text-align: center;
  }
  .stat::after {
    content: ""; position: absolute; left: 0; right: 0; top: 0; height: 4px;
    background: linear-gradient(90deg, #1b4f7d, #5aa6d6);
  }
  .stat .n {
    font-family: "Inconsolata","SF Mono",monospace;
    font-size: 27px; font-weight: 900; color: var(--blue-800); line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }
  .stat .l { font-size: 13px; font-weight: 900; color: var(--ink); margin-top: 3px; }
  .stat .s {
    font-family: "Inconsolata",monospace;
    font-size: 10.5px; font-weight: 700; color: var(--muted); letter-spacing: .4px; margin-top: 1px;
  }
  .stat.is-gold::after { background: linear-gradient(90deg, #a8801f, #e5c46d); }

  .commit { display: flex; align-items: flex-start; gap: 10px; padding: 8px 10px; border-radius: 12px; }
  .commit.odd { background: #ffffff; }
  .commit.even { background: #f6fbff; border: 1px solid #e6f1fa; }
  .commit .hash {
    flex: 0 0 auto; padding: 2px 8px; border-radius: 6px;
    background: #eef7fe; border: 1px solid #cfe4f4; color: var(--blue-700);
    font-family: "Inconsolata",monospace; font-size: 12px; font-weight: 800;
  }
  .commit .cbody { min-width: 0; flex: 1; }
  .commit .ctitle { font-size: 13.5px; font-weight: 700; color: var(--ink); line-height: 1.4; }
  .commit .cmeta {
    margin-top: 2px; font-size: 11.5px; font-weight: 600; color: var(--muted);
    font-family: "Inconsolata",monospace;
  }
  .empty { padding: 14px; text-align: center; font-size: 13px; color: var(--muted); }

  /* ---------- 页脚落款 ---------- */
  .footer {
    display: flex; align-items: center; justify-content: space-between;
    padding: 13px 30px;
    background: linear-gradient(90deg, #eaf4fd 0%, #f8f7f2 50%, #fdeff0 100%);
    border-top: 1.5px solid #dbeaf6;
    font-size: 12.5px; font-weight: 800; color: var(--blue-800);
  }
  .footer-brand { display: inline-flex; align-items: center; gap: 9px; letter-spacing: .8px; }
  .footer-seal {
    display: inline-block; padding: 1px 7px; border-radius: 4px;
    background: var(--seal); color: #ffffff; font-size: 11px; font-weight: 900;
  }
  .footer-meta { color: var(--ink-sub); font-variant-numeric: tabular-nums; }
`
}

/** Hero 立绘舞台：plaque 徽章 + seal 印章 + 标题 + 分隔饰线 + 副标题 + 信息胶囊 */
export function heroStage({ plaque, seal, title, subtitle, chips = [] }) {
    const chipsHtml = chips.map(c => `<div class="chip ${c.tone || 'blue'}">${c.icon || ''}<span>${c.text}</span></div>`).join('')
    return `
      <div class="hero">
        <svg class="hero-lattice" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true">
          <circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="76"/>
          <path d="M100 30 A70 70 0 0 1 170 100"/><path d="M100 170 A70 70 0 0 1 30 100"/>
          <line x1="26" y1="100" x2="174" y2="100"/><line x1="100" y1="26" x2="100" y2="174"/>
        </svg>
        <div class="art-wrap"><img class="art" src="${HERO_ART}" alt=""></div>
        <div class="hero-content">
          <div class="eyebrow-row">
            <div class="plaque">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C13.5 7 17 10.5 22 12C17 13.5 13.5 17 12 22C10.5 17 7 13.5 2 12C7 10.5 10.5 7 12 2Z"/></svg>
              <span>${plaque}</span>
            </div>
            <span class="seal">${seal}</span>
          </div>
          <div class="h1">${title}</div>
          <div class="rule"><span class="b"></span><span class="d"></span><span class="g"></span></div>
          <div class="sub">${subtitle}</div>
          <div class="chips">${chipsHtml}</div>
        </div>
      </div>`
}

/** 中腰过渡栏：左侧文字 + 右侧四色菱形 */
export function dividerBar(text) {
    return `
      <div class="divider">
        <span>❖ ${text}</span>
        <span class="petals"><i></i><i></i><i></i><i></i></span>
      </div>`
}

/** 页脚落款 */
export function footerBar({ sealText = 'FFmpeg', brand, meta }) {
    return `
      <div class="footer">
        <div class="footer-brand"><span class="footer-seal">${sealText}</span><span>${brand}</span></div>
        <div class="footer-meta">${meta}</div>
      </div>`
}

/** 整卡外壳：织锦压边 + hero + 过渡栏 + 内容 + 页脚 */
export function pageShell({ width = CARD_WIDTH, hero, divider, body, footer }) {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>${iosStyles(width)}</style>
</head>
<body>
  <div class="acg-canvas">
    <div class="scroll">
      <div class="topbar"></div>
      ${hero}
      ${divider}
      <div class="body">${body}</div>
      ${footer}
    </div>
  </div>
</body>
</html>`
}
