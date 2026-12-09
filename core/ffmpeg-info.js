// core/ffmpeg-info.js
// FFmpeg 信息解析 + 版本卡 HTML 构建（纯函数层）。
// 注意：这些函数必须放在 core/ 而不是 apps/ —— Yunzai 的插件加载器会把 apps/*.js
// 中每个 export 都当作插件类去 new，带参数解构的函数（如 buildHtml）会被无参调用
// 而直接把整个插件加载炸掉；core/ 目录不在加载器扫描范围内，export 安全。
import { exec } from 'child_process'
import { promisify } from 'util'
import path from 'path'
import { escapeHtml } from './io.js'
import { FONT_FACE, heroStage, dividerBar, footerBar, pageShell, CARD_WIDTH } from './ios-theme.js'

const execPromise = promisify(exec)

// 字体定义统一收敛到 core/ios-theme.js；这里再导出，兼容 core/config-html.js 的旧引用
export { FONT_FACE }

export function extractVersionNumber(versionOutput) {
  const match = versionOutput.match(/ffmpeg version\s+(\S+)/i)
  return match ? match[1] : '未知'
}

/**
 * 解析 ffmpeg 版本元信息：构建来源 + 编译日期
 * 兼容 gyan.dev（版本号前缀 YYYY-MM-DD）、BtbN（版本号后缀 YYYYMMDD / YYYY-MM-DD）等常见构建。
 */
export function parseFfmpegMeta(versionOutput, versionNumber) {
  // 构建来源
  // 注意：BtbN 的 `ffmpeg -version` 输出里通常并不含 "BtbN" 字样，而是以 `N-<构建号>-g<hash>-<日期>`
  // 的版本号形式出现（git master 自动构建），故用版本号正则识别；gyan.dev 则在输出里带域名。
  let buildSource = '未知构建'
  if (versionOutput.includes('gyan.dev')) buildSource = 'Gyan.dev 自动构建'
  else if (versionOutput.includes('BtbN') || /^N-\d+-g/i.test(versionNumber)) buildSource = 'BtbN (Media Autobuild Suite)'
  else if (versionOutput.includes('johnvansickle')) buildSource = 'John Van Sickle (Static)'
  else if (/^[\d.]+$/.test(versionNumber)) buildSource = '官方稳定版'

  // 编译日期：优先取版本号开头的 YYYY-MM-DD（gyan），其次结尾的 YYYYMMDD / YYYY-MM-DD（BtbN 等）
  let compileDate = ''
  let dm = versionNumber.match(/^(\d{4}-\d{2}-\d{2})/)
  if (dm) compileDate = dm[1]
  else {
    dm = versionNumber.match(/(\d{4}-\d{2}-\d{2})$/)
    if (dm) compileDate = dm[1]
    else {
      dm = versionNumber.match(/(\d{8})$/)
      if (dm) {
        const s = dm[1]
        compileDate = `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`
      }
    }
  }

  return { buildSource, compileDate }
}


/**
 * 提取所有 --enable-xxx 中的特性名（去掉 --enable- 前缀）
 */
export function getEnabledFeatures(versionOutput) {
  const match = versionOutput.match(/configuration:\s+(.+)/)
  if (!match) return []
  const configStr = match[1].trim()
  const parts = configStr.split(/\s+/)
  const enableFeatures = parts
    .filter(part => part.startsWith('--enable-'))
    .map(part => part.slice(9)) // 去掉 '--enable-'
  return [...new Set(enableFeatures)] // 去重
}


/**
 * 解析 `ffmpeg -encoders` / `-decoders` 输出，按媒体类型归类。
 * 格式样例： ` V..... = libx264  H.264 ...` 或 ` V..... h264  H.264 ...`
 * 首位字符为类型：V=视频 A=音频 S=字幕 . =其它。
 */
export function parseCodecList(stdout) {
  const out = { video: [], audio: [], subtitle: [], other: [] }
  for (const raw of stdout.split('\n')) {
    const line = raw.trim()
    if (!line || line.endsWith(':')) continue
    if (/^[-=]+$/.test(line)) continue
    // 跳过图例行（如 " V..... = Video" / " .....D = Supports ..."）：
    // 实测（gyan.dev 构建）只有图例行含 '='，数据行（编解码器条目）绝不含 '='，
    // 否则图例文本 Video/Audio/Subtitle 会被误当成编解码器名。
    if (line.includes('=')) continue
    const m = line.match(/^([VASF.])[\w.-]{0,6}\s+(\S+)/)
    if (!m) continue
    const name = m[2]
    if (m[1] === 'V') out.video.push(name)
    else if (m[1] === 'A') out.audio.push(name)
    else if (m[1] === 'S') out.subtitle.push(name)
    else out.other.push(name)
  }
  return out
}

export async function getHwaccels() {
  try {
    const { stdout } = await execPromise('ffmpeg -hwaccels')
    return stdout
      .split('\n')
      .map(s => s.trim())
      .filter(s => s && !s.endsWith(':') && /^[a-z0-9_]+$/i.test(s))
  } catch {
    return []
  }
}

export async function getMuxers() {
  try {
    const { stdout } = await execPromise('ffmpeg -muxers')
    const list = []
    for (const raw of stdout.split('\n')) {
      const line = raw.trim()
      // 跳过表头/图例（以 ':' 结尾的行）、分隔线与图例行（" D.. = Demuxing supported"，含 '='）
      if (!line || line.endsWith(':') || line.includes('=')) continue
      // 每行形如 " E mp4  MP4..." / " DE mov,mp4,... QuickTime / MOV"
      // 第 1 个 token 是 E/D/DE 标志位，第 2 个 token 才是封装格式名（可能含逗号）
      const parts = line.split(/\s+/).filter(Boolean)
      // 名字 token 仅允许字母/数字/下划线/逗号，进一步排除图例残留
      if (parts.length >= 2 && /^[A-Za-z0-9_,]+$/.test(parts[1])) list.push(parts[1])
    }
    return [...new Set(list)]
  } catch {
    return []
  }
}


/**
 * 生成版本卡 HTML（使用 SVG 图标替换 Emoji）。
 * 编解码/编译配置的详细内容在 #ff配置 页（core/config-html.js），版本卡只保留数量统计。
 */
export function buildHtml({ versionNumber, commits, icons, meta, stats, configCount }) {
  const now = new Date()
  const p2 = (n) => String(n).padStart(2, '0')
  const formattedTime = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())} ${p2(now.getHours())}:${p2(now.getMinutes())}`

  const icon = (name, size = 18) => (icons?.[name] ? `<img src="${icons[name]}" style="width:${size}px;height:${size}px" alt="">` : '')
  const { encoders, decoders, hwaccels, muxers } = stats

  // ---- 版本信息键值 ----
  const kvHtml = `
    <div class="kv">
      <div class="kv-item"><span class="k">FFMPEG VERSION</span><span class="v blue">${escapeHtml(versionNumber)}</span></div>
      <div class="kv-item"><span class="k">BUILD SOURCE</span><span class="v">${escapeHtml(meta.buildSource)}</span></div>
      <div class="kv-item"><span class="k">COMPILE DATE</span><span class="v">${escapeHtml(meta.compileDate || '未知')}</span></div>
      <div class="kv-item"><span class="k">ENABLE FEATURES</span><span class="v blue">${configCount} 项</span></div>
    </div>`

  // ---- 编解码库数量统计（详情见 #ff配置） ----
  const statsHtml = [
    { n: encoders.video.length, l: '视频编码器', s: 'video enc' },
    { n: decoders.video.length, l: '视频解码器', s: 'video dec' },
    { n: encoders.audio.length, l: '音频编码器', s: 'audio enc' },
    { n: decoders.audio.length, l: '音频解码器', s: 'audio dec' },
    { n: hwaccels.length, l: '硬件加速', s: 'hwaccels', gold: true },
    { n: muxers.length, l: '封装格式', s: 'muxers' },
    { n: configCount, l: '编译配置', s: 'enable', gold: true },
  ].map(({ n, l, s, gold }) => `
        <div class="stat${gold ? ' is-gold' : ''}">
          <div class="n">${n}</div>
          <div class="l">${escapeHtml(l)}</div>
          <div class="s">${escapeHtml(s)}</div>
        </div>`).join('')

  // ---- 提交记录 ----
  const commitRows = commits.map((c, i) => `
        <div class="commit ${i % 2 === 0 ? 'odd' : 'even'}">
          <span class="hash">${escapeHtml(String(c.hash || '').slice(0, 7))}</span>
          <div class="cbody">
            <div class="ctitle">${escapeHtml(c.title || '')}</div>
            <div class="cmeta">${escapeHtml(c.author || '')} · ${escapeHtml(c.date || '')}</div>
          </div>
        </div>`).join('')

  const totalCodec = encoders.video.length + decoders.video.length + encoders.audio.length + decoders.audio.length

  const panelsHtml = `
      <div class="panel">
        <div class="panel-head">
          <span class="pico">${icon('version')}</span>
          <h3>版本信息</h3>
          <span class="pdesc">运行环境与构建来源</span>
        </div>
        ${kvHtml}
      </div>

      <div class="panel">
        <div class="panel-head">
          <span class="pico">${icon('rely')}</span>
          <h3>编解码库</h3>
          <span class="pdesc">共 ${totalCodec} 项编解码器 · 详情发送 #ff配置</span>
        </div>
        <div class="stats">${statsHtml}</div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <span class="pico">${icon('update')}</span>
          <h3>更新记录</h3>
          <span class="pdesc">最近 ${commits.length} 次提交</span>
        </div>
        <div class="rows">
          ${commitRows || '<div class="empty">暂无提交记录</div>'}
        </div>
      </div>`

  const hero = heroStage({
    plaque: 'FFmpeg-Plugin · 运行环境',
    seal: '御览',
    title: 'FFmpeg 版本信息',
    subtitle: '水色芙宁娜 · 构建来源与编解码能力总览',
    chips: [
      { tone: 'blue', text: `编解码器 ${totalCodec} 项` },
      { tone: 'gold', text: `提交 ${commits.length} 条` },
      { tone: 'red', text: '详情发送 #ff配置' }
    ]
  })

  const divider = dividerBar(`运行环境卷宗 · ${escapeHtml(meta.buildSource)} · 编译于 ${escapeHtml(meta.compileDate || '未知')}`)

  const footer = footerBar({
    sealText: 'FF',
    brand: 'CREDITS · FFmpeg-Plugin · Anyliew',
    meta: `生成时间 ${formattedTime}`
  })

  return pageShell({ width: CARD_WIDTH, hero, divider, body: panelsHtml, footer })
}

export async function getFfmpegVersionInfo() {
  try {
    const { stdout } = await execPromise('ffmpeg -version')
    return stdout
  } catch (err) {
    throw new Error(`执行 ffmpeg -version 失败: ${err.message}`)
  }
}

async function getEncoders() {
  try {
    const { stdout } = await execPromise('ffmpeg -encoders')
    return parseCodecList(stdout)
  } catch {
    return { video: [], audio: [], subtitle: [], other: [] }
  }
}

async function getDecoders() {
  try {
    const { stdout } = await execPromise('ffmpeg -decoders')
    return parseCodecList(stdout)
  } catch {
    return { video: [], audio: [], subtitle: [], other: [] }
  }
}

// 编解码库统计缓存：ffmpeg 编解码/封装列表几乎不变，无需每次都重新 spawn 4 个子进程。
// 缓存 15 分钟，过期或缺失才重新探测。
const CODEC_STATS_TTL = 15 * 60 * 1000
let codecStatsCache = null
let codecStatsCacheAt = 0

/** 并行探测全部编解码 / 硬件 / 封装统计（任一失败不影响其余），带 TTL 缓存 */
export async function getCodecStats() {
  const now = Date.now()
  if (codecStatsCache && now - codecStatsCacheAt < CODEC_STATS_TTL) {
    return codecStatsCache
  }
  const [encoders, decoders, hwaccels, muxers] = await Promise.all([
    getEncoders(),
    getDecoders(),
    getHwaccels(),
    getMuxers(),
  ])
  codecStatsCache = { encoders, decoders, hwaccels, muxers }
  codecStatsCacheAt = now
  return codecStatsCache
}
