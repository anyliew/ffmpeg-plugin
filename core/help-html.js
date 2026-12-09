// core/help-html.js
// 帮助卡 HTML 构建（纯函数层）。版式：iOS 风格 Hero 立绘 + 卷宗分区 + 行式指令条目。
import { escapeHtml } from './io.js'
import { heroStage, dividerBar, footerBar, pageShell, CARD_WIDTH } from './ios-theme.js'

export async function buildHelpHtml(icons) {
  const now = new Date()
  const p2 = (n) => String(n).padStart(2, '0')
  const formattedTime = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())} ${p2(now.getHours())}:${p2(now.getMinutes())}`

  const icon = (name, size = 19) => (icons?.[name] ? `<img src="${icons[name]}" style="width:${size}px;height:${size}px" alt="">` : '')

  const modules = [
    {
      icon: 'update',
      name: '更新管理',
      desc: '插件自更新（仅主人可用）',
      commands: [
        { cmd: '#ff更新 / #ffmpeg-plugin更新', desc: '检查并更新插件（保留本地修改）', icon: 'update' },
        { cmd: '#ff强制更新', desc: '强制覆盖本地修改，重置到远程最新版本', icon: 'update' }
      ]
    },
    {
      icon: 'version',
      name: '版本信息',
      desc: 'FFmpeg 与插件详情',
      commands: [
        { cmd: '#ff版本 / #ffmpeg版本', desc: '生成 FFmpeg 版本信息卡片（含编解码库数量总览）', icon: 'version' },
        { cmd: '#ff配置', desc: '生成编解码器 / 封装格式 / 编译配置全量详情页', icon: 'config' }
      ]
    },
    {
      icon: 'info',
      name: '媒体信息',
      desc: '音视频 / 图片元数据',
      commands: [
        { cmd: '#音频信息', desc: '查看音频文件详情（格式、时长、比特率等）', icon: 'music' },
        { cmd: '#图片信息', desc: '查看图片详情（分辨率、格式、GIF 帧数等）', icon: 'image' },
        { cmd: '#视频信息', desc: '查看视频详情（编码、分辨率、码率等）', icon: 'video' }
      ],
      note: '使用方法：回复 / 引用包含媒体的消息，或直接发送带有媒体的指令'
    },
    {
      icon: 'clip',
      name: '去黑边 / 去白边 / 去纯色',
      desc: '自动裁剪四周边距',
      commands: [
        { cmd: '#去黑边', desc: '自动检测并裁剪媒体文件四周的黑边', icon: 'clip' },
        { cmd: '#去白边', desc: '自动检测并裁剪媒体文件四周的白边', icon: 'crop' },
        { cmd: '#去纯色', desc: '基于左上角颜色裁剪图片 / GIF 四周的纯色区域', icon: 'contour' }
      ],
      note: '支持图片（含 GIF）、视频批量处理（最多 10 个），GIF 可保留动画'
    },
    {
      icon: 'media',
      name: '多媒体工具箱',
      desc: '格式转换与动图生产',
      commands: [
        { cmd: '#转动图 / #转gif', desc: '将视频转换为 GIF 动图', icon: 'gif' },
        { cmd: '#转语音', desc: '提取视频音频并转为 MP3 语音消息', icon: 'music' },
        { cmd: '#转mp3', desc: '将音 / 视频文件转换为 MP3 音频文件', icon: 'music' },
        { cmd: '#转flac', desc: '将音 / 视频文件转换为 FLAC 无损音频', icon: 'media' },
        { cmd: '#转wav', desc: '将音 / 视频文件转换为 WAV 音频文件', icon: 'media' },
        { cmd: '#转视频 [音频名] [秒数]', desc: 'GIF 转带背景音乐的 MP4，可指定音频名与时长', icon: 'video' },
        { cmd: '#转apng', desc: '将图片 / GIF / 视频转换为 APNG 动图', icon: 'image' }
      ],
      note: '#转视频 用法：#转视频（随机音乐）、#转视频 菲比（指定音乐）、#转视频 菲比 10（指定音乐且 10 秒）；单次时长上限 600 秒'
    },
    {
      icon: 'image',
      name: '基础图片处理',
      desc: '翻转 / 灰度 / 旋转 / 滤镜',
      commands: [
        { cmd: '#水平翻转 / #左翻 / #右翻', desc: '水平镜像翻转图片', icon: 'flip-h' },
        { cmd: '#竖直翻转 / #上翻 / #下翻', desc: '竖直翻转图片（上下颠倒）', icon: 'flip-v' },
        { cmd: '#灰度图 / #黑白', desc: '转为黑白灰度图', icon: 'grayscale' },
        { cmd: '#旋转 [角度]', desc: '旋转指定角度，默认 90°，如：#旋转 45', icon: 'rotate' },
        { cmd: '#缩放 尺寸', desc: '缩放：100x100、100x、x100、50%', icon: 'resize' },
        { cmd: '#裁剪 尺寸', desc: '居中裁剪：100x100、100x、2:1', icon: 'crop' },
        { cmd: '#反相 / #反色', desc: '反色处理（负片效果）', icon: 'invert' },
        { cmd: '#轮廓 / #浮雕', desc: '轮廓描边 / 浮雕效果', icon: 'emboss' },
        { cmd: '#模糊 [强度]', desc: '高斯模糊，默认 1.6，如：#模糊 5', icon: 'blur' },
        { cmd: '#锐化', desc: '锐化图片细节', icon: 'sharpen' },
        { cmd: '#像素化 / #马赛克 [强度]', desc: '像素化（马赛克），默认 8', icon: 'pixelate' }
      ],
      note: '使用方法：回复 / 引用一条图片消息，或直接发送图片 + 指令；GIF 动图会逐帧处理并保留动画'
    },
    {
      icon: 'color',
      name: '颜色 / 滤镜 / 生成',
      desc: '滤镜、纯色图、渐变图',
      commands: [
        { cmd: '#颜色滤镜 颜色', desc: '给图片叠加指定颜色滤镜', icon: 'color-filter' },
        { cmd: '#纯色图 颜色 [尺寸]', desc: '生成纯色图，默认 500x500，如：#纯色图 红色 300x300', icon: 'solid' },
        { cmd: '#渐变图 [方向] 颜色1 颜色2', desc: '生成渐变图，如：#渐变图 上下 红 蓝', icon: 'gradient' }
      ],
      note: '颜色支持：#66ccff、red、红色、102,204,255；渐变方向：上下 / 左右 / 角度数字（默认左右）'
    },
    {
      icon: 'gif',
      name: 'GIF 动图处理',
      desc: '倒放 / 变速 / 合成',
      commands: [
        { cmd: '#gif倒放 / #倒放', desc: '将 GIF 倒序播放', icon: 'gif-reverse' },
        { cmd: '#gif正放倒放 / #正放倒放', desc: '正放一遍再倒放一遍', icon: 'gif-obrev' },
        { cmd: '#gif变速 倍率', desc: '调整速度：0.5x、50%、20FPS、0.05s', icon: 'gif-speed' },
        { cmd: '#gif合成 [间隔]', desc: '多张图片合成为 GIF，间隔默认 100ms', icon: 'gif-join' },
        { cmd: '#动图分解 / #gif分解', desc: '将 GIF 分解为 PNG 帧序列', icon: 'gif-extract' },
        { cmd: '#动图打包 / #gif打包', desc: '将 GIF 所有帧打包为 ZIP', icon: 'packaged' }
      ],
      note: '合成请一次发送多张图片（≥ 2 张，动图仅取第一帧）；帧间隔需 ≥ 20ms（即 ≤ 50FPS）'
    },
    {
      icon: 'grid',
      name: '网格 / 拼接',
      desc: '切图与多图拼接',
      commands: [
        { cmd: '#四宫格', desc: '将图片切成 2×2 四块', icon: 'grid4' },
        { cmd: '#九宫格', desc: '将图片切成 3×3 九块', icon: 'grid9' },
        { cmd: '#横向拼接', desc: '多张图片横向拼接（左 → 右）', icon: 'join-h' },
        { cmd: '#纵向拼接', desc: '多张图片纵向拼接（上 → 下）', icon: 'join-v' }
      ],
      note: '切图会先居中正方形裁剪；拼接至少需要 2 张图片，结果以合并转发形式发送'
    },
    {
      icon: 'text',
      name: '文字转图',
      desc: '文字渲染成图片',
      commands: [
        { cmd: '#文字转图 文字', desc: '将文字转换为图片，支持换行，最长 1000 字', icon: 'text2img' }
      ],
      note: '如：#文字转图 你好 世界（支持换行）'
    },
    {
      icon: 'help',
      name: '帮助菜单',
      desc: '本菜单与缓存刷新',
      commands: [
        { cmd: '#ff帮助 / #ffmpeg-plugin帮助', desc: '生成此帮助菜单图片', icon: 'help' },
        { cmd: '#ff帮助刷新 / #ffmpeg-plugin帮助刷新', desc: '手动刷新帮助菜单缓存（仅主人）', icon: 'help' }
      ]
    }
  ]

  const totalCmds = modules.reduce((n, m) => n + m.commands.length, 0)

  const panelsHtml = modules.map((mod, mi) => {
    const rows = mod.commands.map((c, ci) => `
        <div class="row ${ci % 2 === 0 ? 'odd' : 'even'}">
          <div class="ico-frame">${icon(c.icon)}</div>
          <span class="code">${escapeHtml(c.cmd)}</span>
          <span class="cdesc">${escapeHtml(c.desc)}</span>
        </div>`).join('')
    return `
      <div class="panel">
        <div class="panel-head">
          <span class="pico">${icon(mod.icon, 18)}</span>
          <h3>${escapeHtml(mod.name)}</h3>
          <span class="pdesc">${escapeHtml(mod.desc)}</span>
        </div>
        <div class="rows">${rows}</div>
        ${mod.note ? `<div class="note">${escapeHtml(mod.note)}</div>` : ''}
      </div>`
  }).join('')

  const hero = heroStage({
    plaque: 'FFmpeg-Plugin · 指令总览',
    seal: '御览',
    title: 'FFmpeg 插件帮助',
    subtitle: '水色芙宁娜 · 音视频与图像处理指令芳名录',
    chips: [
      { tone: 'blue', text: `功能模块 ${modules.length}` },
      { tone: 'gold', text: `指令 ${totalCmds} 条` },
      { tone: 'red', text: '发送 #ff版本 查看运行环境' }
    ]
  })

  const divider = dividerBar(`指令卷宗 · 共收录 ${modules.length} 卷 / ${totalCmds} 条指令`)

  const footer = footerBar({
    sealText: 'FF',
    brand: 'CREDITS · FFmpeg-Plugin · Anyliew',
    meta: `生成时间 ${formattedTime}`
  })

  return pageShell({ width: CARD_WIDTH, hero, divider, body: panelsHtml, footer })
}
