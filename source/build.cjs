// Draws assets/banner.svg: a denim sky under a grid that opens into a corridor.
// The page animation on anthropic.com/podcast was the inspiration; the sky, the weave and the code are new.
// Run from anywhere: node source/build.cjs (needs playwright-core and Google Chrome on a Mac, for Georgia).
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core'); const fs = require('fs')
const n = v => +v.toFixed(1), f = u => 'file://' + __dirname + '/' + u
;(async () => { const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }); try {
 const shot = async (u, w, h, d, o) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d }); await p.goto(f(u), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); if (u === 'text.html') await p.waitForFunction(() => document.title.startsWith('ok')); const r = await p.screenshot(o); await p.close(); return r }
 const cloud = await shot('clouds.html', 1560, 450, 1.6, { type: 'jpeg', quality: 58 }), td = await shot('text.html', 616, 302, 3, { omitBackground: true })
 const uri = (x, t) => `data:image/${t};base64,${x.toString('base64')}`
 // 开口 14 x 7 格，正中。牌子是开口按同一个比例缩小，所以四面墙的线都指向正中的消失点
 const C = 50, W = 1200, H = 450, cx = 600, cy = 225, hw = 350, hh = 175, O = [250, 50, 950, 400], S = .87, I = [cx - hw * S, cy - hh * S, cx + hw * S, cy + hh * S].map(n)
 const seg = (a, b, c, d) => `M${n(a)} ${n(b)}L${n(c)} ${n(d)}`, box = k => `M${n(cx - hw * k)} ${n(cy - hh * k)}H${n(cx + hw * k)}V${n(cy + hh * k)}H${n(cx - hw * k)}Z`
 const V = [], Hz = []; for (let x = C; x < W; x += C) V.push(x); for (let y = C; y < H; y += C) Hz.push(y)
 const lines = [...V.map((x, i) => [seg(x, 0, x, H), .5 + i * .075, .55]), ...Hz.map((y, i) => [seg(0, y, W, y), .5 + i * .2, .85])].map(([d, at, dur]) => `<path class="ln" pathLength="1" d="${d}" style="animation-duration:${dur}s;animation-delay:${at.toFixed(2)}s"/>`).join('')
 // 走廊：从开口边上的每个格点拉一条线到消失点，再加一圈圈越来越小的框
 let ray = ''; for (let x = O[0]; x <= O[2]; x += C) ray += seg(x, O[1], cx, cy) + seg(x, O[3], cx, cy); for (let y = O[1] + C; y < O[3]; y += C) ray += seg(O[0], y, cx, cy) + seg(O[2], y, cx, cy)
 let ring = ''; for (let k = 1; k <= 16; k++) ring += box(1 / (1 + k * (1 / S - 1)))
 let inner = ''; for (let x = O[0] + C; x < O[2]; x += C) inner += seg(x, O[1], x, O[3]); for (let y = O[1] + C; y < O[3]; y += C) inner += seg(O[0], y, O[2], y)
 const wall = (a, b, c, d) => `M${a} ${b}L${c} ${d}L${cx} ${cy}Z`, tri = { top: wall(O[0], O[1], O[2], O[1]), rig: wall(O[2], O[1], O[2], O[3]), bot: wall(O[2], O[3], O[0], O[3]), lef: wall(O[0], O[3], O[0], O[1]) }
 const rect = (r, a) => `<rect x="${r[0]}" y="${r[1]}" width="${n(r[2] - r[0])}" height="${n(r[3] - r[1])}" ${a}/>`, text = u => `<image href="${u}" x="292" y="74" width="616" height="302"/>`
 const T = 2.75 // 线画完，中间开始往里陷
 const label = 'Hi, I’m Jiaming. I design and build web products, and I care most about the parts people actually touch.'
 {
  const css = `.paper{animation:paper 1.1s .15s ease-out both}@keyframes paper{from{opacity:1}to{opacity:0}}
.ln{stroke-dasharray:1;animation:draw .6s cubic-bezier(.3,.1,.3,1) both}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.tun{animation:pop .01s ${T}s linear both}@keyframes pop{from{opacity:0}to{opacity:1}}
.back{transform-origin:${cx}px ${cy}px;animation:back 1.7s ${T + .15}s cubic-bezier(.45,0,.25,1) both}@keyframes back{from{transform:scale(1)}to{transform:scale(.3)}}
.edge{animation:edge .7s ${T}s ease-out both}@keyframes edge{0%{stroke-width:1.8}30%{stroke-width:4}100%{stroke-width:1.8}}
.card{animation:rise 1.15s ${T + 1}s cubic-bezier(.2,.75,.2,1) both}@keyframes rise{from{transform:translateY(${n(I[3] - I[1] + 4)}px)}to{transform:none}}
.drift{animation:drift 90s linear infinite alternate}@keyframes drift{from{transform:translateX(0)}to{transform:translateX(-350px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.paper{opacity:0}.back{transform:scale(.3)}}`
  fs.writeFileSync(__dirname + '/../assets/banner.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 450" width="1200" height="450" role="img" aria-label="${label}"><style>${css}</style>
<defs><clipPath id="o">${rect(O, '')}</clipPath><clipPath id="i">${rect([I[0] - 1, I[1] - 1, I[2] + 1, I[3] + 1], '')}</clipPath><image id="cl" href="${uri(cloud, 'jpeg')}" width="1560" height="450"/></defs>
<g><use class="drift" href="#cl"/><rect class="paper" width="1200" height="450" fill="#f0eee6"/>
<g fill="none" stroke="#1f1e1d" stroke-width="1.8">${lines}</g>
<g class="tun"><g clip-path="url(#o)"><use class="drift" href="#cl"/><path d="${tri.top}" fill="#1f1e1d" opacity=".07"/><path d="${tri.lef}${tri.rig}" fill="#f0eee6" opacity=".3"/><path d="${tri.bot}" fill="#f0eee6" opacity=".5"/><path d="${ray}${ring}" fill="none" stroke="#1f1e1d" stroke-width="1.5"/>
<g class="back"><g clip-path="url(#o)"><use class="drift" href="#cl"/></g><path d="${inner}${box(1)}" fill="none" stroke="#1f1e1d" stroke-width="1.8"/></g></g><path class="edge" d="${box(1)}" fill="none" stroke="#1f1e1d"/></g>
<g clip-path="url(#i)"><g class="card">${rect(I, 'fill="#f0eee6" stroke="#1f1e1d" stroke-width="1.8"')}${text(uri(td, 'png'))}</g></g></g></svg>`) }
 } finally { await b.close() } })()
