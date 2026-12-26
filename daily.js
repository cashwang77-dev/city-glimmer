/* ================= v25 對面的窗（2026-12-24）：每天五分鐘 =================
   每天照日期挑三件手上的小事，做完摺一架紙飛機，射進對面那扇暗著的窗，燈就亮了。
   一個月是一棟樓，一天一扇窗。沒來的那天就是暗的，不扣東西、不提醒、不算連續天數。
   同一天每個人拿到的內容都一樣（只看裝置日期，不連線）。
   入口 window.Daily.open()；存檔 cityGlimmer.daily.v1 = { 'YYYY-MM-DD': 顏色編號 }
   LIFE 只能往後面加，不要調換順序（舊日子靠序號找回那扇窗）。 */
(() => {
'use strict';
const KEY = 'cityGlimmer.daily.v1', CG = () => window.__cg || {}, PI = Math.PI;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const load = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } };
let D = load();
const p2 = n => String(n).padStart(2, '0'), keyOf = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const numOf = k => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const lifeOf = k => LIFE[((numOf(k) * 7) % LIFE.length + LIFE.length) % LIFE.length]; // 7 與總數互質，日子相鄰的窗不會是相鄰的條目

/* 紙的顏色＝今天的心情，也是那扇窗的燈色 */
const MOOD = [['累', '#7fa6e8'], ['悶', '#a78ad8'], ['還好', '#ffc978'], ['開心', '#ff9a6b'], ['想靜靜', '#7fd0b4']];

/* ================= 對面的人：[畫面, 看到什麼, 隔天丟回來的紙] ================= */
const LIFE = [
  ['cook', '他在煎蛋。翻面的時候破了，他左右看了一下，自己吃掉。', '蛋是故意弄破的。'],
  ['cat', '貓坐在電視上面。電視裡在演貓。', '牠叫阿福，牠不理人。'],
  ['dog', '她在教狗握手。狗把整顆頭放到她手上。', '牠今天會了。只會左手。'],
  ['read', '她在看小說，翻回前一頁，又翻回來。', '兇手是管家。對不起，我忍不住。'],
  ['phone', '他把手機轉過去，讓媽媽看他晚餐吃什麼。', '我媽問你吃飽沒。'],
  ['plant', '他在幫仙人掌擦灰塵，用牙刷。', '它開花了，很小一朵。'],
  ['kid', '小孩穿著爸爸的皮鞋，從房間走到廚房，又走回來。', '（一張蠟筆畫，有兩隻很大的鞋）'],
  ['pair', '兩個老人在下棋。其中一個趁對方倒茶，挪了一顆。', '他以為我沒看到。'],
  ['guitar', '他在練同一個和弦。已經第三個禮拜了。', 'F 和弦壓得響了！'],
  ['sew', '她在縫一顆釦子，線是綠的，釦子是藍的。', '家裡只剩綠線。'],
  ['tv', '兩個人看球賽，球隊輸了十分，還是沒有轉台。', '最後輸十二分。'],
  ['box', '新搬來的。她坐在紙箱上吃便當，箱子上寫「廚房」。', '筷子終於找到了，在寫「書」的那箱。'],
  ['laundry', '他收衣服，收到一隻不是他的襪子。', '是你的嗎？灰色，有一隻鯨魚。'],
  ['sleep', '她看電視看到睡著了。有人幫她蓋了被子。', '我幾點睡著的？沒有人要告訴我。'],
  ['fish', '小孩把臉貼在魚缸上。魚也把臉貼過來。', '牠叫王先生。'],
  ['cook', '她在煎水餃，最後剩三張皮，也丟下去煎。', '皮要灑糖才好吃。'],
  ['cat', '他要看新聞，貓坐在電視上，尾巴垂下來擋住主播。', '氣象主播我只看過右半邊。'],
  ['pair', '兩個人擲骰子決定去哪裡玩，已經擲了第五次。', '決定了，去有海的那個。'],
  ['kid', '小孩一邊刷牙一邊走來走去，還唱歌，泡泡滴到地上。', '我換牙了，上面那顆。'],
  ['read', '他在背單字，背一個，吃一顆花生。', '花生吃完了，單字沒有。'],
  ['dog', '狗把拖鞋叼來給她，坐在旁邊，尾巴一直搖。', '散步回來了，牠還想去。'],
  ['phone', '她講電話，走來走去，把桌上每樣東西都擺正。', '講完了。桌子好乾淨。'],
  ['plant', '她把仙人掌搬到左邊，看一看，又搬回右邊。', '它還是喜歡左邊。'],
  ['sew', '她在織圍巾。前面很鬆，後面很緊。', '看得出來我哪天在生氣嗎？'],
  ['guitar', '隔壁敲牆壁。他停下來，那邊又敲了兩下，是拍子。', '隔壁的會打鼓！'],
  ['box', '他在打包，包到一半，坐在箱子上吃起便當。', '明天再包。'],
  ['tv', '全家擠在一張沙發上，最旁邊那個只坐到一半。', '我們去買了一張椅子。'],
  ['laundry', '她把衣服掛好，把臉貼上去聞了一下。', '曬過的，很香。'],
  ['fish', '他出差三天，回來第一件事是跟魚說話。', '王先生瘦了一點，我也是。'],
  ['sleep', '有人躺在床上背書，背到一半睡著了。', '考試過了！差兩分就沒過。'],
  ['cook', '他用平底鍋煮泡麵，盯著鍋子看。', '三分鐘很久。'],
  ['pair', '一個在說話，一個在剝橘子。剝好了，放到對方手裡。', '橘子很甜，你要不要？'],
  ['kid', '小孩在巡邏，從房間這頭走到那頭。今天他是警衛。', '密碼是「蘿蔔」。'],
  ['dog', '下雨了，他在幫狗吹毛。狗變成兩倍大。', '牠現在像一顆蒲公英。'],
  ['read', '她在看舊相簿，每一頁都看很久。', '有一張是我，沒有牙齒。'],
  ['cat', '貓坐在電視上等人。門開了，牠轉頭就走。', '牠有等我。牠不承認。'],
  ['phone', '他打了一行字，刪掉，打了一個貼圖，送出。', '他回我了！也是貼圖。']
];

/* ================= 版面 ================= */
const css = document.createElement('style'); css.textContent = `
#daily{position:fixed;inset:0;z-index:70;background:#0c0b18;color:#f8eee2;font-family:var(--hand);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}#daily[hidden]{display:none}
#daily>canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#daily .bar{position:absolute;left:0;right:0;top:max(8px,env(safe-area-inset-top));display:flex;gap:10px;padding:0 12px;align-items:center;pointer-events:none}
#daily .dots{display:flex;gap:7px;flex:1}#daily .dots i{width:11px;height:11px;border:1px solid #ffd9a0;opacity:.55}#daily .dots i.on{background:#ffc978;opacity:1;box-shadow:0 0 10px #ffb860}
#daily .bar button,#daily .skip{pointer-events:auto;font:inherit;font-size:15px;color:#fff3e0;background:rgba(18,14,28,.72);border:1px solid rgba(255,210,160,.35);border-radius:8px;padding:6px 14px;min-height:44px;cursor:pointer}
#daily .say{position:absolute;left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 50px);transform:translateX(-50%);width:max-content;max-width:min(92vw,560px);text-align:center;font-size:20px;line-height:1.6;background:rgba(14,11,24,.66);border-radius:10px;padding:4px 16px;box-sizing:border-box;text-shadow:0 1px 3px #000;pointer-events:none;transition:opacity .3s}#daily .say:empty{opacity:0}#daily .say.lowsay{top:auto;bottom:max(12px,env(safe-area-inset-bottom))}
#daily .skip{position:absolute;right:12px;bottom:max(12px,env(safe-area-inset-bottom));opacity:.75}
#daily .low{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:12px;padding:0 14px;pointer-events:none}
#daily .low p{margin:0;max-width:min(92vw,520px);background:rgba(14,11,24,.86);border:1px solid rgba(255,205,150,.35);border-radius:12px;padding:12px 18px;font-size:19px;line-height:1.7;text-align:center;animation:dlin .5s both}
#daily .low div{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;pointer-events:auto}
#daily .low button{font:inherit;font-size:18px;min-height:48px;padding:9px 22px;border-radius:10px;border:1px solid #ffcf9d;background:rgba(46,30,46,.92);color:#fff3e0;cursor:pointer}#daily .low .pri{background:#c9632f}
#daily .low .pap{min-width:58px;padding:8px 12px;color:#23182c;border-color:#fff8;font-size:17px;animation:dlin .5s both}
#daily button:focus-visible,#dailyCard:focus-visible{outline:2px solid #ffcf8a;outline-offset:2px}
@keyframes dlin{from{opacity:0;transform:translateY(10px)}}
#dailyCard{display:flex;gap:18px;align-items:center;width:100%;text-align:left;margin:18px 0 0;padding:0;border-radius:14px;overflow:hidden;border:1px solid rgba(160,180,255,.45);background:#171a33;color:#eef0ff;cursor:pointer;font:inherit;transition:.2s}#dailyCard:hover{transform:translateY(-2px);box-shadow:0 10px 30px rgba(120,140,255,.25)}
#dailyCard canvas{width:210px;height:132px;flex:none;image-rendering:pixelated}#dailyCard div{padding:12px 16px 12px 0}#dailyCard b{display:block;font:400 24px var(--hand);letter-spacing:.1em;color:#ffe0a8}#dailyCard span{font-size:14.5px;line-height:1.7;display:block;color:#c9cdea}
@media(max-width:560px){#dailyCard canvas{width:120px;height:120px}#dailyCard{gap:12px}#dailyCard b{font-size:20px}#daily .say{font-size:18px}}
@media(max-height:480px){#daily .say{top:max(8px,env(safe-area-inset-top));font-size:16px;max-width:56vw}#daily .low p{font-size:16px;padding:6px 14px;line-height:1.5}#daily .low{gap:7px;bottom:max(6px,env(safe-area-inset-bottom))}#daily .low button{font-size:16px;min-height:44px;padding:6px 18px}}
@media(prefers-reduced-motion:reduce){#daily .low p,#daily .low .pap{animation:none}#dailyCard{transition:none}}`;
document.head.appendChild(css);
const BOX = document.createElement('div'); BOX.id = 'daily'; BOX.hidden = true; BOX.setAttribute('role', 'dialog'); BOX.setAttribute('aria-label', '對面的窗');
BOX.innerHTML = '<canvas aria-label="夜裡的窗邊"></canvas><div class="bar"><div class="dots"></div><button type="button" data-a="out">離開</button></div><div class="say" aria-live="polite"></div><button type="button" class="skip" hidden>這件不做</button><div class="low"></div>';
document.body.appendChild(BOX);
const q = s => BOX.querySelector(s), cv = q('canvas'), c = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion:reduce)');
const tone = (f, v, d) => { try { CG().SND && CG().SND.tone(f, v, d); } catch (e) { } };
const say = s => { q('.say').textContent = s; };

/* ---- 畫布：以 240×260 為安全框置中，低解析繪製再放大成像素畫 ---- */
let vw = 240, vh = 260, sc = 2, on = false, raf = 0, last = 0, T = 0, gen = 0, today = '', cur = null, wake = null;
function size() {
  const W = BOX.clientWidth || innerWidth, H = BOX.clientHeight || innerHeight; sc = Math.min(W / 240, H / 260);
  vw = Math.ceil(W / sc); vh = Math.ceil(H / sc); cv.width = vw; cv.height = vh;
}
const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const O = (col, x, y, r, ry = r) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, PI * 2); c.fill(); };
const L = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const G = (col, x, y, r, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / sc - vw / 2, (e.clientY - r.top) / sc - vh / 2]; };
let sparks = [];
const spark = (x, y, col = '#ffe0a0', n = 8) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, v = 14 + Math.random() * 34; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 12, t: 1, col }); } };

/* 桌面：木頭、檯燈的光 */
function desk() {
  const w = vw / 2 + 2, h = vh / 2 + 2; R('#33222c', -w, -h, w * 2, h * 2);
  for (let y = -h, i = 0; y < h; y += 34, i++) { R('#2a1b26', -w, y, w * 2, 1); for (let k = 0; k < 5; k++) R('#3a2832', -w + ((i * 71 + k * 97) % (w * 2)), y + 8 + (k * 11) % 22, 26 + k * 7, 1); }
  G('#ffb46a88', -10, -20, 190, .85 + (still.matches ? 0 : Math.sin(T * 1.7) * .02));
}
/* 夜裡的對街。t：暗窗位置 */
function city(b, w, h, seed) {
  const r = rng(seed), P = (col, x, y, ww, hh) => { b.fillStyle = col; b.fillRect(x | 0, y | 0, Math.ceil(ww), Math.ceil(hh)); };
  const g = b.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#12152e'); g.addColorStop(.6, '#2b2748'); g.addColorStop(1, '#51364f'); b.fillStyle = g; b.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) P(r() < .3 ? '#cfd6ff' : '#68719c', r() * w, r() * h * .5, 1, 1);
  for (let k = 0; k < 2; k++) for (let x = -10; x < w;) { const bw = 24 + r() * 30, bh = h * (k ? .3 : .45) + r() * h * .22; P(k ? '#191628' : '#221f3a', x, h - bh, bw, bh); for (let yy = h - bh + 6; yy < h - 4; yy += 9) for (let xx = x + 4; xx < x + bw - 5; xx += 8) if (r() < (k ? .34 : .24)) P(r() < .7 ? '#e8b06a' : '#7f9fd0', xx, yy, 3, 4); x += bw + 2; }
}
/* 手的示範：還沒碰過畫面前，半透明的手照著要做的動作走一遍 */
function hand(x, y, down) { c.save(); c.globalAlpha = .85; c.translate(x, y); if (down) O('rgba(255,240,210,.35)', 0, 0, 8); R('#2a1a26', -2, -1, 6, 12); R('#2a1a26', -5, 6, 14, 10); R('#fff0dc', -1, 0, 4, 11); R('#fff0dc', -4, 7, 12, 8); c.restore(); }

/* ================= 三件小事（從這裡挑） =================
   每一件：{ say, init(r), draw(dt), down(x,y), move(x,y), up(), key(k,isDown), done } */
const JOB = {
  /* 擦窗 */
  wipe(r) {
    const W = 200, H = 168, ox = -100, oy = -78, mk = () => { const k = document.createElement('canvas'); k.width = W; k.height = H; return k; };
    const back = mk(), fog = mk(), f = fog.getContext('2d', { willReadFrequently: true }); city(back.getContext('2d'), W, H, r() * 1e6);
    f.fillStyle = '#a9b4c8'; f.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { f.fillStyle = r() < .5 ? '#b9c4d6' : '#9aa6bc'; f.fillRect(r() * W | 0, r() * H | 0, 2 + r() * 5 | 0, 1 + r() * 3 | 0); }
    const cx = 40 + r() * 120, cy = 118; let lx, ly, hold = false, left = 1, chk = 0, end = 0, sn = 0;
    const rub = (x, y) => { const st = Math.max(1, dist(lx, ly, x, y) / 4 | 0); f.globalCompositeOperation = 'destination-out'; for (let i = 1; i <= st; i++) { const X = lerp(lx, x, i / st) - ox, Y = lerp(ly, y, i / st) - oy, g = f.createRadialGradient(X, Y, 4, X, Y, 17); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = g; f.fillRect(X - 17, Y - 17, 34, 34); } f.globalCompositeOperation = 'source-over'; sn += dist(lx, ly, x, y); if (sn > 45) { sn = 0; tone(1500 + Math.random() * 500, .008, .06); } lx = x; ly = y; };
    let mx = 0, my = 0; const J = { say: '窗戶起霧了，擦一擦', done: false, sol: () => left,
      draw(dt) {
        const w = vw / 2 + 2, h = vh / 2 + 2; R('#2c2030', -w, -h, w * 2, h * 2); G('#ffb46a66', 0, h, 150);
        c.drawImage(back, ox, oy);
        { const X = ox + cx, Y = oy + cy, b = Math.sin(T * 3) * 2; R('#4a4860', X - 14, Y + 8, 28, 14); R('#5c5a74', X - 14, Y + 8, 28, 2); for (let i = 0; i < 5; i++) R('#34324a', X - 11, Y + 12 + i * 2, 22, 1); O('#f0a850', X, Y + 3, 7, 6); O('#f0a850', X + 6, Y - 3, 5); R('#f0a850', X + 2, Y - 10, 3, 4); R('#f0a850', X + 8, Y - 10, 3, 4); R('#1a1020', X + 4, Y - 4, 1, 2); R('#1a1020', X + 8, Y - 4, 1, 2); L('#f0a850', 2.5, X - 6, Y + 4, X - 12, Y, X - 13 + b, Y - 8); }
        c.globalAlpha = end ? cl(1 - end, 0, 1) : 1; c.drawImage(fog, ox, oy); c.globalAlpha = 1;
        for (const [x, y, ww, hh] of [[-106, -84, 212, 7], [-106, 89, 212, 9], [-106, -84, 7, 180], [99, -84, 7, 180], [-3, -84, 6, 180]]) { R('#6b4a3c', x, y, ww, hh); R('#8a6249', x, y, ww, 1); }
        R('#4a3230', -114, 97, 228, 8);
        c.save(); c.translate(hold ? lx : mx, (hold ? ly : my || 60)); R('#e8d9b8', -10, -7, 20, 14); R('#d86a5a', -10, -3, 20, 2); R('#d86a5a', -10, 2, 20, 2); R('#fff3da', -10, -7, 20, 1); c.restore();
        chk += dt; if (chk > .25 && !end) { chk = 0; const d = f.getImageData(0, 0, W, H).data; let n = 0, m = 0; for (let i = 3; i < d.length; i += 4 * 37) { m++; if (d[i] > 95) n++; } left = n / m; if (left < .1) { end = .01; spark(ox + cx, oy + cy - 8); tone(784, .04, .5); tone(988, .03, .8); say('有隻貓在冷氣上面'); } }
        if (end) { end += dt * 1.2; if (end > 2.6) J.done = true; }
      },
      down(x, y) { hold = true; lx = x; ly = y; rub(x + .1, y); }, move(x, y) { mx = x; my = y; if (hold && !end) rub(x, y); }, up() { hold = false; mx = lx; my = ly; },
      ghost: t => [Math.sin(t * 3) * 60, -20 + Math.sin(t * .8) * 30, 1] }; return J;
  },
  /* 收音機 */
  radio(r) {
    const ST = [['有人點歌，送給還在加班的人', [523, 659, 784, 659]], ['明天白天會出太陽，帶薄外套就好', [440, 523, 659, 880]], ['「……球過牆了！這球過牆了！」', [659, 659, 784, 1047]], ['一首很舊的歌，歌手的名字沒聽清楚', [392, 494, 587, 494]], ['「我家的貓會開門，請問怎麼辦？」', [587, 740, 880, 740]], ['夜車路況：高架橋很順，沒什麼車', [349, 440, 523, 440]]].sort(() => r() - .5).slice(0, 3);
    const F = []; while (F.length < 3) { const v = .08 + r() * .84; if (F.every(o => Math.abs(o - v) > .2)) F.push(v); }
    let v = .5, hold = null, k = 0, lock = 0, nt = 0, ni = 0, end = 0, kd = 0;
    const J = { say: '轉旋鈕，找三個電台', done: false, sol: () => [v, F[k]], done3: () => k,
      draw(dt) {
        desk(); if (kd) v = cl(v + kd * dt * .16, 0, 1); const near = end ? 1 : cl(1 - Math.abs(v - F[k]) / .13, 0, 1), ok = near > .82;
        if (!end) { if (ok) { lock += dt; nt -= dt; if (nt <= 0) { nt = .32; tone(ST[k][1][ni++ % 4], .045, .5); } if (lock > .25) say(ST[k][0]); if (lock > 2.3) { spark(-100 + 200 * F[k], -28); k++; lock = 0; if (k > 2) end = .01; else say(k === 1 ? '還有兩台' : '還有一台'); } } else { lock = 0; nt -= dt; if (nt <= 0) { nt = .09; if (hold || kd) tone(200 + Math.random() * 1700, .004 + (1 - near) * .004, .05); } } }
        else { end += dt; if (end > 1.2) J.done = true; }
        R('#1c1018', -112, -62, 228, 142); R('#7a4630', -114, -66, 228, 140); R('#94593b', -114, -66, 228, 3); R('#5e3424', -114, 68, 228, 6); L('#b9b4bc', 1.5, 80, -66, 104, -112);
        R('#ffe2a4', -104, -56, 208, 34); G('#ffc87088', 0, -40, 90, .5 + near * .5); for (let i = 0; i <= 40; i++) R('#8a5a34', -100 + i * 5, -54, 1, i % 5 ? 4 : 8);
        F.forEach((x, i) => { if (i < k) O('#e0703a', -100 + 200 * x, -42, 2.5); }); R('#d83a2a', -101 + 200 * v, -56, 2, 34);
        R('#2a1a20', -104, -14, 118, 74); for (let y = 0; y < 9; y++) for (let x = 0; x < 14; x++) R('#4a2e2c', -99 + x * 8, -9 + y * 8, 4, 4);
        c.strokeStyle = ok || end ? '#ffd27a' : '#b98a72'; c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= 106; x += 2) { const s = Math.sin(x * .12 + T * 5) * 13 * near + (Math.random() - .5) * 34 * (1 - near); c.lineTo(-98 + x, 23 + s); } c.stroke();
        c.save(); c.translate(64, 22); O('#2a1a20', 2, 3, 34); O('#e6d2ac', 0, 0, 32); O('#cdb48a', 0, 0, 26); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; R('#a88a62', Math.cos(a) * 29 - .5, Math.sin(a) * 29 - .5, 1.5, 1.5); } c.rotate((v - .5) * 9); R('#6a3a2a', -2, -25, 4, 14); c.restore();
      },
      down(x, y) { hold = [Math.atan2(y - 22, x - 64), x, y, dist(x, y, 64, 22) < 48]; }, up() { hold = null; },
      move(x, y) { if (!hold || end) return; let d; if (hold[3]) { const a = Math.atan2(y - 22, x - 64); d = a - hold[0]; if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; if (dist(x, y, 64, 22) < 6) return; hold[0] = a; d /= 9; } else { d = (x - hold[1]) / 200; hold[1] = x; } v = cl(v + d, 0, 1); },
      key(a, dn) { if (a === 'l' || a === 'r') kd = dn ? (a === 'l' ? -1 : 1) : 0; }, ghost: t => { const a = -1.4 + Math.sin(t * 2) * .9; return [64 + Math.cos(a) * 29, 22 + Math.sin(a) * 29, 1]; } }; return J;
  },
  /* 接漏水 */
  leak(r) {
    const N = 16, SP = Array.from({ length: 6 }, (_, i) => -90 + i * 36 + (r() - .5) * 14), SC = [523, 587, 659, 784, 880]; let x = 0, tx = 0, got = 0, drops = [], nx = .8, pud = [], end = 0, kd = 0, li = 0, sq = 0, fill = 0;
    const J = { say: '屋頂漏水，拿碗去接', done: false, sol: () => (drops.length ? drops.reduce((a, b) => a.y > b.y ? a : b).x : 0), n: () => got,
      draw(dt) {
        const w = vw / 2 + 2, h = vh / 2 + 2, fy = 92; R('#3b2f45', -w, -h, w * 2, h * 2); for (let i = -w; i < w; i += 22) R('#413450', i, -h, 11, h + fy); R('#54415a', -w, -h, w * 2, h - 104); R('#2c2234', -w, -105, w * 2, 3); R('#4a3230', -w, fy, w * 2, h); R('#5f4038', -w, fy, w * 2, 2); R('#2c2234', -w, fy - 7, w * 2, 5);
        G('#ffb46a66', 60, -20, 130); R('#1a1c36', -42, -72, 84, 66); for (let i = 0; i < 24; i++) L('#7f94c8', 1, -40 + (i * 37 + T * 30) % 80, -70 + (i * 53 + T * 160) % 58, -41 + (i * 37 + T * 30) % 80, -65 + (i * 53 + T * 160) % 58); for (const a of [[-46, -76, 92, 5], [-46, -6, 92, 5], [-46, -76, 5, 74], [41, -76, 5, 74], [-2, -76, 4, 74]]) R('#7a5a4a', ...a);
        SP.forEach((s, i) => { O('#4a3850', s, -103, 11, 4); const d = J.w && J.w.i === i ? J.w.t : 0; if (d > 0) O('#a8d0f0', s, -101 + d * 4, 1.5 + d * 1.5, 1 + d * 3); });
        if (!end) { if (!J.w) { nx -= dt; if (nx <= 0) { let i; do i = Math.random() * 6 | 0; while (i === li); li = i; J.w = { i, t: 0 }; } } else { J.w.t += dt * (1.5 + got * .05); if (J.w.t >= 1) { drops.push({ x: SP[J.w.i], y: -96, v: 0 }); J.w = null; nx = cl(.62 - got * .028, .16, 1); } } }
        if (kd) tx = cl(tx + kd * dt * 230, -104, 104); x = lerp(x, tx, 1 - Math.pow(.00002, dt)); sq = Math.max(0, sq - dt * 5);
        drops = drops.filter(d => { d.v += dt * 175; d.y += d.v * dt; if (d.y > 72 && d.y < 88 && Math.abs(d.x - x) < 21) { got++; fill = got / N; sq = 1; tone(SC[got % 5] * (got > 9 ? 2 : 1), .06, .5); spark(d.x, 72, '#a8d0f0', 5); if (got >= N) { end = .01; tone(1047, .05, 1); say('雨變小了'); } return false; } if (d.y > fy + 4) { pud.push({ x: d.x, t: 0 }); tone(170, .03, .12); return false; } O('#c4e2fa', d.x, d.y, 2, 3.2); R('#ffffff', d.x - 1, d.y - 1, 1, 1); return true; });
        pud.forEach(p => { p.t = Math.min(1, p.t + dt * 4); O('#6d7fae', p.x, fy + 7, 11 * p.t, 2.5); }); if (pud.length > 9) pud.shift();
        c.save(); c.translate(x, 88); c.scale(1 + sq * .1, 1 - sq * .12); c.fillStyle = '#e9e2d4'; c.beginPath(); c.moveTo(-20, -14); c.quadraticCurveTo(-17, 4, -7, 5); c.lineTo(7, 5); c.quadraticCurveTo(17, 4, 20, -14); c.fill(); R('#4a7ab0', -18, -9, 36, 2); O('#cfc6b4', 0, -14, 20, 4); O('#8fc0e6', 0, -13.4 - fill, 17 * (.3 + fill * .7), 3 * (.3 + fill * .7)); c.restore();
        if (end) { end += dt; if (end > 1.7) J.done = true; }
      },
      down(a) { tx = cl(a, -104, 104); }, move(a) { tx = cl(a, -104, 104); }, up() { }, key(a, dn) { if (a === 'l' || a === 'r') kd = dn ? (a === 'l' ? -1 : 1) : 0; }, ghost: t => [Math.sin(t * 2) * 70, 84, 1] }; return J;
  },
  /* 澆花 */
  water(r) {
    const P = [-84, -28, 28, 84].map((x, i) => ({ x, lv: .06 + r() * .1, lo: .38 + r() * .34, g: 0, k: i, over: 0 })), COL = ['#ff9a8a', '#ffd27a', '#c7a4f0', '#ff86a8'].sort(() => r() - .5); P.forEach(p => p.hi = p.lo + .17);
    let x = 0, y = -58, tx = 0, hold = false, tilt = 0, end = 0, kd = 0, sn = 0, dr = [];
    const okp = p => p.lv >= p.lo && p.lv <= p.hi;
    const J = { say: '按住倒水，停在亮的那一格', done: false, sol: () => P.map(p => [p.x, p.lv, p.lo, p.hi]),
      draw(dt) {
        const w = vw / 2 + 2, h = vh / 2 + 2; R('#2c2a44', -w, -h, w * 2, h * 2); for (let i = 0; i < 30; i++) R('#59608c', (i * 83) % (w * 2) - w, (i * i * 29 + i * 47) % 150 - h, 1, 1); for (let i = 0; i < 12; i++) { const bx = -w + i * (w / 6), bh = 40 + (i * 37) % 50; R('#1d1b32', bx, 70 - bh, w / 6 + 1, bh + 30); for (let k = 0; k < 5; k++) if ((i * 7 + k * 5) % 3 === 0) R('#d8a262', bx + 4 + (k * 7) % 14, 76 - bh + k * 8, 3, 4); }
        R('#6b4a3c', -w, 78, w * 2, 8); R('#8a6249', -w, 78, w * 2, 2); R('#3a2734', -w, 86, w * 2, h); G('#ffb46a66', 0, 60, 170);
        if (kd) tx = cl(tx + kd * dt * 150, -100, 100); x = lerp(x, tx, 1 - Math.pow(.0002, dt)); tilt = lerp(tilt, hold && !end ? 1 : 0, 1 - Math.pow(.0004, dt)); const sx = x - 24, on2 = P.find(p => Math.abs(p.x - sx) < 21);
        if (hold && tilt > .75 && !end) { for (let i = 0; i < 2; i++) dr.push({ x: sx + (Math.random() - .5) * 5, y: y + 16, v: 30 }); if (on2) { on2.lv = Math.min(1, on2.lv + dt * .27); sn -= dt; if (sn < 0) { sn = .11; tone(300 + on2.lv * 520, .014, .09); } } }
        dr = dr.filter(d => { d.v += 420 * dt; d.y += d.v * dt; if (d.y > (Math.abs(((d.x + 112) % 56) - 28) < 18 ? 34 : 78)) return false; R('#a8d8f4', d.x, d.y, 1, 4); return true; });
        for (const p of P) {
          if (p.lv > p.hi && !(hold && on2 === p)) { p.lv = Math.max(p.hi - .02, p.lv - dt * .13); if (Math.random() < .3) R('#8fc0e6', p.x - 14 + Math.random() * 28, 80, 2, 2); }
          const ok = okp(p); if (ok && !p.was) { tone(659 + p.k * 90, .04, .5); } p.was = ok; p.g = lerp(p.g, ok ? 1 : 0, 1 - Math.pow(.06, dt)); const g = p.g, sw = Math.sin(T * 1.6 + p.k) * (1 + g), X = p.x;
          const hx = X + lerp(13, 0, g) + sw, hy = lerp(12, -14, g); L('#5f9a5a', 2, X, 36, X + lerp(4, 0, g), lerp(20, 10, g), hx, hy); L('#79b86a', 2.5, X, 28, X - 9, lerp(31, 20, g)); L('#79b86a', 2.5, X, 26, X + 9, lerp(30, 17, g)); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + T * .1; O(COL[p.k], hx + Math.cos(a) * 4 * (.4 + g * .7), hy + Math.sin(a) * 4 * (.4 + g * .7), 2 + g * 1.4); } O('#fff0b0', hx, hy, 1.8);
          c.fillStyle = '#b4623e'; c.beginPath(); c.moveTo(X - 19, 34); c.lineTo(X + 19, 34); c.lineTo(X + 14, 78); c.lineTo(X - 14, 78); c.fill(); R('#cc7a50', X - 20, 32, 40, 5);
          R('#241826', X - 5, 41, 10, 33); R(ok ? '#ffe08a' : '#b98f4a', X - 5, 74 - p.hi * 33, 10, (p.hi - p.lo) * 33); R('#7fc4ee', X - 3, 74 - p.lv * 33, 6, p.lv * 33);
        }
        c.save(); c.translate(x, y); c.rotate(-tilt * .5); R('#5a8f9a', -13, -11, 28, 24); R('#78b0ba', -13, -11, 28, 3); L('#5a8f9a', 4, -12, 8, -27, -5); R('#78b0ba', -31, -9, 7, 4); L('#78b0ba', 3, 15, -7, 24, -3, 22, 8, 15, 9); c.restore();
        if (!end && !hold && P.every(okp)) { end = .01; P.forEach(p => spark(p.x, -10, COL[p.k], 6)); tone(1047, .05, 1); say('都站起來了'); } if (end) { end += dt; if (end > 1.9) J.done = true; }
      },
      down(a) { tx = cl(a + 24, -100, 112); hold = true; }, move(a) { tx = cl(a + 24, -100, 112); }, up() { hold = false; }, key(a, dn) { if (a === 'l' || a === 'r') kd = dn ? (a === 'l' ? -1 : 1) : 0; if (a === 'a') hold = dn; }, ghost: t => [-28, 20, t % 2 < 1.3] }; return J;
  },
  /* 補盤子 */
  bowl(r) {
    const RR = 58, n = 7, mk = document.createElement('canvas'); mk.width = mk.height = 124; const b = mk.getContext('2d'), M = r() * 3 | 0, C = ['#3f6fae', '#b8543f', '#4a8a6a'][M]; b.translate(62, 62);
    const ci = (col, rr, w) => { b.beginPath(); b.arc(0, 0, rr, 0, PI * 2); if (w) { b.strokeStyle = col; b.lineWidth = w; b.stroke(); } else { b.fillStyle = col; b.fill(); } };
    ci('#efe8da', RR); ci(C, RR - 5, 3); ci(C, RR - 14, 1); ci('#e2dac8', RR - 20); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; b.fillStyle = C; b.beginPath(); b.arc(Math.cos(a) * (RR - 10), Math.sin(a) * (RR - 10), 1.8, 0, PI * 2); b.fill(); }
    b.fillStyle = C; if (M === 0) { b.beginPath(); b.ellipse(-2, 0, 20, 10, 0, 0, PI * 2); b.fill(); b.beginPath(); b.moveTo(14, 0); b.lineTo(28, -11); b.lineTo(28, 11); b.fill(); b.fillStyle = '#fff'; b.fillRect(-14, -4, 3, 3); } else if (M === 1) { for (let i = 0; i < 6; i++) { b.beginPath(); b.ellipse(Math.cos(i * PI / 3) * 13, Math.sin(i * PI / 3) * 13, 9, 9, 0, 0, PI * 2); b.fill(); } b.fillStyle = '#f0c25a'; b.beginPath(); b.arc(0, 0, 7, 0, PI * 2); b.fill(); } else { b.fillRect(-1, -22, 3, 46); for (let i = -2; i < 3; i++) { b.beginPath(); b.ellipse(-10, i * 9, 9, 3.4, .5, 0, PI * 2); b.fill(); b.beginPath(); b.ellipse(11, i * 9, 9, 3.4, -.5, 0, PI * 2); b.fill(); } }
    const hx = (r() - .5) * 26, hy = (r() - .5) * 26, a0 = r() * 6, A = Array.from({ length: n }, (_, i) => a0 + (i + (r() - .5) * .5) / n * PI * 2), mid = A.map(a => { const k = .5 + r() * .15, o = a + (r() - .5) * .35; return [lerp(hx, Math.cos(o) * RR, k), lerp(hy, Math.sin(o) * RR, k)]; }), CY = -34;
    const S = A.map((a, i) => { const j = (i + 1) % n, e = j ? A[j] : A[0] + PI * 2, q2 = [[hx, hy], mid[i]]; for (let k = 0; k <= 8; k++) { const t = lerp(a, e, k / 8); q2.push([Math.cos(t) * RR, Math.sin(t) * RR]); } q2.push(mid[j]); const m = (a + e) / 2; return { p: q2, cx: Math.cos(m) * 34, cy: Math.sin(m) * 34, i, ok: 0 }; });
    const slot = S.map((_, i) => i).sort(() => r() - .5); S.forEach((s, i) => { const k = slot[i], u = k < 4 ? k - 1.5 : k - 5; s.x = u * 54 - s.cx + (r() - .5) * 6; s.y = (k < 4 ? 60 : 98) - s.cy - CY + (r() - .5) * 6; }); S[0].ok = 1; S[0].x = S[0].y = 0;
    let h = null, gx = 0, gy = 0, end = 0; const path = s => { c.beginPath(); s.p.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); };
    const J = { say: '盤子破了，一片一片拼回去', done: false, sol: () => S.map(s => ({ ok: s.ok, x: s.x + s.cx, y: s.y + s.cy + CY, tx: s.cx, ty: s.cy + CY })),
      draw(dt) {
        desk(); O('#1a101888', 0, CY + 4, RR + 4); O('#4a3340', 0, CY, RR + 1); c.strokeStyle = '#6e5060'; c.lineWidth = 1; S.forEach(s => { c.save(); c.translate(0, CY); path(s); c.stroke(); c.restore(); });
        for (const s of [...S].sort((a, z) => (z.ok - a.ok) || (a === h) - (z === h))) { c.save(); c.translate(s.x, s.y + CY); if (!s.ok) { c.save(); c.translate(2, s === h ? 7 : 3); path(s); c.fillStyle = 'rgba(12,6,12,.5)'; c.fill(); c.restore(); } if (s === h) c.translate(0, -3); c.save(); path(s); c.clip(); c.drawImage(mk, -62, -62); c.restore(); path(s); c.strokeStyle = s.ok ? '#f2c14e' : '#fffaf0'; c.lineWidth = s.ok ? 1.6 : 1; c.stroke(); c.restore(); }
        if (end) { end += dt; const a = end * 3; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = cl(1.6 - end, 0, .6); L('#ffe9a0', 4, Math.cos(a) * 50, CY + Math.sin(a) * 50, Math.cos(a) * 20, CY + Math.sin(a) * 20); c.restore(); if (end > 2) J.done = true; }
      },
      down(x, y) { let bd = 30; S.forEach(s => { const d = dist(x, y, s.x + s.cx, s.y + s.cy + CY); if (!s.ok && d < bd) { bd = d; h = s; } }); if (h) { gx = h.x - x; gy = h.y - y; tone(520, .02, .08); } },
      move(x, y) { if (h) { h.x = cl(x + gx, -112 - h.cx, 112 - h.cx); h.y = cl(y + gy, -122 - h.cy - CY, 122 - h.cy - CY); } },
      up() { if (!h) return; if (dist(h.x, h.y, 0, 0) < 15) { h.x = h.y = 0; h.ok = 1; const k = S.filter(s => s.ok).length; tone(480 + k * 90, .05, .6); spark(h.cx, h.cy + CY, '#f2c14e', 6); if (k === n) { end = .01; tone(1175, .05, 1.1); say('裂痕變成金色的了'); } } h = null; },
      ghost: t => { const s = S.find(s => !s.ok); if (!s) return null; const k = cl(t % 2.4 / 1.5, 0, 1); return [lerp(s.x, 0, k) + s.cx, lerp(s.y, 0, k) + s.cy + CY, k < 1]; } }; return J;
  },
  /* 解燈串 */
  knot(r) {
    const n = 8, E = []; for (let i = 0; i < n; i++) E.push([i, (i + 1) % n]); { const s = r() * n | 0; E.push([s, (s + 3) % n], [(s + 4) % n, (s + 6) % n]); }
    const COL = ['#ff8a7a', '#ffd27a', '#8fd6a8', '#8fb8ff', '#e0a0f0'], cr = (a, b, d, e) => { const o = (p, q2, s) => (q2.x - p.x) * (s.y - p.y) - (q2.y - p.y) * (s.x - p.x); return o(a, b, d) * o(a, b, e) < 0 && o(d, e, a) * o(d, e, b) < 0; };
    const cross = N => { const B = new Set(); let k = 0; E.forEach((e, i) => E.forEach((f, j) => { if (j <= i || e.some(v => f.includes(v))) return; if (cr(N[e[0]], N[e[1]], N[f[0]], N[f[1]])) { B.add(i); B.add(j); k++; } })); B.k = k; return B; };
    let N, tries = 0; do { const o = [...Array(n).keys()].sort(() => r() - .5); N = o.map(i => { const a = i / n * PI * 2; return { x: Math.cos(a) * 88 + (r() - .5) * 12, y: 14 + Math.sin(a) * 74 + (r() - .5) * 12 }; }); } while ((cross(N).k < 6 || cross(N).k > 12) && ++tries < 200);
    let h = null, end = 0, B = cross(N), pk = B.k; const J = { say: '燈串打結了，拉燈泡把線分開', done: false, sol: () => ({ N, k: B.k, T: N.map((_, i) => [Math.cos(i / n * PI * 2) * 88, 14 + Math.sin(i / n * PI * 2) * 74]) }),
      draw(dt) {
        desk(); E.forEach((e, i) => { const a = N[e[0]], b = N[e[1]]; L('#1a1018', 3, a.x + 1, a.y + 3, b.x + 1, b.y + 3); L(B.has(i) ? '#b0584a' : '#6fae7a', 2, a.x, a.y, b.x, b.y); });
        N.forEach((p, i) => { const lit = end ? (Math.sin(T * 5 + i * 1.7) > -.5) : !E.some((e, k) => B.has(k) && e.includes(i)), col = COL[i % 5], s = p === h ? 8.5 : 7; if (lit) G(col + '99', p.x, p.y, end ? 44 : 22); R('#4a6a52', p.x - 3, p.y - s - 3, 6, 5); O(lit ? col : '#5c4a58', p.x, p.y, s); O(lit ? '#fff6dc' : '#87707e', p.x - 2, p.y - 2, 2); });
        if (end) { end += dt; if (end > 2.2) J.done = true; }
      },
      down(x, y) { let bd = 22; N.forEach(p => { const d = dist(x, y, p.x, p.y); if (d < bd) { bd = d; h = p; } }); if (h) tone(700, .02, .08); },
      move(x, y) { if (!h || end) return; h.x = cl(x, -108, 108); h.y = cl(y, -84, 112); B = cross(N); if (B.k < pk) tone(560 + (12 - Math.min(12, B.k)) * 50, .04, .35); pk = B.k; },
      up() { h = null; if (!end && !B.k) { end = .01; [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => on && tone(f, .05, .8), i * 110)); N.forEach((p, i) => spark(p.x, p.y, COL[i % 5], 4)); say('全部亮了'); } },
      ghost: t => { const p = N[0], k = cl(t % 2.4 / 1.5, 0, 1); return [lerp(p.x, 0, k), lerp(p.y, 10, k), k < 1]; } }; return J;
  }
};

/* ================= 紙飛機 ================= */
const WINX = [-88, -44, 0, 44, 88], WINY = [-100, -66, -32, 2];
function plane(r, col) {
  const tw = { x: WINX[r() * 5 | 0], y: WINY[r() * 3 | 0] }, wind = (r() < .5 ? -1 : 1) * (18 + r() * 42), lit = WINX.map(() => WINY.map(() => r() < .42)), hue = WINX.map(() => WINY.map(() => r() * 4 | 0)); let h = null, f = null, tr = 0, end = 0, ax = 0, ay = -70, kd = '', trail = [];
  const G0 = 95, S0 = [0, 74], pos = (vx, vy, t) => [S0[0] + vx * t + wind * t * t / 2, S0[1] + vy * t + G0 * t * t / 2], VK = 4.2, pull = () => { const d = Math.hypot(ax, ay) || 1, m = Math.min(d, 56); return [ax / d * m * VK, ay / d * m * VK]; };
  const sheet = (x, y, a, s, sh) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(0, -16); c.lineTo(12, 12); c.lineTo(3, 8); c.lineTo(0, 13); c.lineTo(-3, 8); c.lineTo(-12, 12); c.fill(); c.fillStyle = 'rgba(30,20,50,.28)'; c.beginPath(); c.moveTo(0, -16); c.lineTo(3, 8); c.lineTo(0, 13); c.fill(); if (sh) L('#ffffffaa', .8, 0, -15, -11, 11); c.restore(); };
  const J = { say: '往後拉再放手，丟進有框的那扇窗', done: false, tw, sol: () => { let best = [1e9]; for (let t = .5; t < 1.6; t += .05) { const vx = (tw.x - S0[0] - wind * t * t / 2) / t, vy = (tw.y - S0[1] - G0 * t * t / 2) / t, m = Math.hypot(vx, vy) / VK; if (m < 54 && vy + G0 * t > -400 && m < best[0]) best = [m, -vx / VK, -vy / VK]; } return best; }, tries: () => tr,
    draw(dt) {
      const w = vw / 2 + 2, hh = vh / 2 + 2; R('#141730', -w, -hh, w * 2, hh * 2); for (let i = 0; i < 40; i++) R('#59608c', (i * 83) % (w * 2) - w, (i * i * 29 + i * 41) % 90 - hh, 1, 1); R('#2f2b48', -112, -120, 224, 200); R('#3d3859', -112, -120, 224, 4); R('#1c1a30', -w, 40, w * 2, hh); R('#2f2b48', -112, -116, 224, 150);
      WINX.forEach((x, i) => WINY.forEach((y, j) => { const me = tw.x === x && tw.y === y, a = lit[i][j] && !me; R('#191730', x - 14, y - 12, 28, 24); R(a ? ['#e8b06a', '#f0c888', '#a8b8e0', '#d8926a'][hue[i][j]] : '#232140', x - 12, y - 10, 24, 20); if (me) { const g = end ? 1 : .35 + .3 * Math.sin(T * 3.4); if (end) { R(col, x - 12, y - 10, 24, 20); G(col + 'cc', x, y, 60 + Math.sin(T * 2) * 3); } c.globalAlpha = end ? 1 : g; c.strokeStyle = col; c.lineWidth = 1.5; c.strokeRect(x - 15.5, y - 13.5, 31, 27); c.globalAlpha = 1; } R('#191730', x - 1, y - 12, 2, 24); R('#4a4568', x - 15, y + 12, 30, 2); }));
      { L('#8a86a8', 1, -112, 24, 112, 24); for (let i = 0; i < 5; i++) { const X = -84 + i * 42, d = wind * .2 + Math.sin(T * 4 + i) * 1.6; c.fillStyle = ['#c86a5a', '#d8c8a0', '#6a90b8', '#8fb08a', '#b88ab0'][i]; c.beginPath(); c.moveTo(X - 6, 24); c.lineTo(X + 6, 24); c.lineTo(X + 6 + d, 38); c.lineTo(X - 6 + d, 38); c.fill(); } }
      if (!still.matches) for (let i = 0; i < 7; i++) { const X = ((i * 61 + T * wind * 1.6) % 240 + 360) % 240 - 120, Y = -90 + (i * 43) % 130; L('rgba(200,215,255,.28)', 1, X, Y, X - Math.sign(wind) * 13, Y); }
      R('#6b4a3c', -w, 112, w * 2, hh); R('#8a6249', -w, 112, w * 2, 2); G('#ffb46a55', 0, 130, 130);
      if (kd) { const s = 34 * dt; if (kd === 'l') ax += s; if (kd === 'r') ax -= s; if (kd === 'u') ay = Math.min(56, ay + s); if (kd === 'd') ay = Math.max(9, ay - s); }
      if (h && !f) { const [vx, vy] = pull(); for (let t = .07; t < (tr > 2 ? 1.5 : .62); t += .07) { const [X, Y] = pos(-vx, -vy, t); O('rgba(255,240,205,' + (.9 - t * .5) + ')', X, Y, 1.3); } }
      if (f) { f.t += dt; const [X, Y] = pos(f.vx, f.vy, f.t), [X2, Y2] = pos(f.vx, f.vy, f.t + .03), s = cl(1 - f.t * .35, .5, 1); trail.push([X, Y]); if (trail.length > 14) trail.shift(); trail.forEach((p, i) => O(col + '55', p[0], p[1], i / 9)); sheet(X, Y, Math.atan2(Y2 - Y, X2 - X) + PI / 2, s, 1); const m = 13 + Math.min(tr, 6) * 1.6;
        if (f.t > .3 && Math.abs(X - tw.x) < m && Math.abs(Y - tw.y) < m - 1) { f = null; trail = []; end = .01; [523, 659, 784].forEach((q2, i) => setTimeout(() => on && tone(q2, .06, 1.1), i * 140)); spark(tw.x, tw.y, col, 18); say(''); } else if (f.t > 2.6 || Y > 126 || Math.abs(X) > vw / 2 + 20) { f = null; trail = []; tr++; tone(200, .03, .2); say(tr < 2 ? '再摺一架' : '看曬的衣服，風往' + (wind < 0 ? '左' : '右') + '吹'); } }
      else if (!end) { const a = h ? Math.atan2(-ay, -ax) + PI / 2 : Math.sin(T * 1.4) * .05, d = h ? Math.min(Math.hypot(ax, ay), 56) * .5 : 0, n = Math.hypot(ax, ay) || 1; if (h) L('rgba(255,240,205,.4)', 1, S0[0], S0[1], S0[0] + ax / n * d, S0[1] + ay / n * d); sheet(S0[0] + (h ? ax / n * d : 0), S0[1] + (h ? ay / n * d : 0), a, 1.25, 1); }
      if (end) { end += dt; if (end > 1.9) J.done = true; }
    },
    down(x, y) { if (f || end) return; say(''); h = [x, y]; ax = 0; ay = 1; }, move(x, y) { if (h) { ax = x - h[0]; ay = y - h[1]; } },
    up() { if (!h) return; h = null; if (Math.hypot(ax, ay) < 9) return; const [vx, vy] = pull(); f = { t: 0, vx: -vx, vy: -vy }; tone(880, .03, .25); setTimeout(() => on && tone(1175, .02, .3), 90); },
    key(a, dn) { if (f || end) return; if (a === 'a') { if (dn && !h) { say(''); h = [0, 0]; ax = 0; ay = 37; } else if (dn) J.up(); return; } if (h) kd = dn ? a : ''; }, ghost: t => { const k = cl(t % 2.2 / 1.3, 0, 1); return [0, 76 + k * 40, k < 1]; } };
  return J;
}

/* ================= 窗裡的人（剪影近景） ================= */
function folk(x, y, s, o = {}) { // 坐著或站著的人，深色剪影＋一邊受光
  const C = o.c || '#2a1a34', b = still.matches ? 0 : Math.sin(T * 1.8 + x) * .8; c.save(); c.translate(x, y); c.scale(s * (o.f || 1), s);
  c.fillStyle = C; c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(-13, -24 + b, -4, -26 + b); c.lineTo(5, -26 + b); c.quadraticCurveTo(13, -24 + b, 13, 0); c.fill(); R(C, -3, -30 + b, 6, 6); O(C, 0 + (o.hx || 0), -37 + b + (o.hy || 0), 8, 9); if (o.bun) O(C, -7 + (o.hx || 0), -44 + b, 5); if (o.long) R(C, -9, -40 + b, 7, 18); if (o.cap) R(C, -9, -45 + b, 21, 4);
  if (o.arm) L(C, 5.5, 8, -20 + b, ...o.arm); if (o.arm2) L(C, 5.5, -8, -20 + b, ...o.arm2); c.restore();
}
const INK = '#2a1a34', tbl = (y = 34, x = -56, w = 112) => { R(INK, x, y, w, 5); R(INK, x + 6, y + 5, 4, 40); R(INK, x + w - 10, y + 5, 4, 40); };
const SCN = {
  cook() { const k = Math.sin(T * 5); folk(-14, 56, 1.35, { arm: [24, -14 + k * 1.5] }); tbl(26, 4, 60); O(INK, 34, 22 + k, 15, 4); R(INK, 14, 20 + k, 14, 3); for (let i = 0; i < 3; i++) O('rgba(255,255,255,.28)', 32 + Math.sin(T * 2 + i) * 4, 10 - ((T * 14 + i * 12) % 34), 4); },
  cat() { tbl(30); R(INK, -30, -4, 60, 36); R('#8fa8d8', -25, 1, 50, 25); cat(0, -4, 1.2); cat(0, 24, .7); },
  dog() { folk(-26, 54, 1.25, { bun: 1, arm: [22, -10] }); const b = Math.sin(T * 9) * 3; O(INK, 26, 40, 15, 11); O(INK, 12, 24, 9, 8); R(INK, 4, 24, 8, 5); L(INK, 5, 16, 18, 21, 27); R(INK, 16, 46, 5, 12); R(INK, 33, 46, 5, 12); L(INK, 4, 39, 34, 48, 24 + b); },
  read() { const p = (T * .4) % 1; folk(-4, 52, 1.35, { long: 1, hy: 1, arm: [15, -10], arm2: [-3, -9] }); R('#fff3da', 0, 28, 13, 12); R('#f0dcb4', 14, 28, 13, 12); if (p > .8) L('#fff8e8', 1.5, 13, 28, 13 + Math.cos(p * 15) * 12, 22, 13 + Math.cos(p * 15) * 12, 34); tbl(44); },
  phone() { const x = still.matches ? 0 : Math.sin(T * .7) * 24, d = Math.cos(T * .7) > 0 ? 1 : -1; folk(x, 58, 1.35, { f: d, arm: [10, -36] }); R('#dff0ff', x + d * 15, 2, 4, 9); tbl(48, 30, 34); },
  plant() { folk(-24, 58, 1.35, { arm: [20, -16 + Math.sin(T * 6) * 2] }); tbl(34, 2, 58); R('#b4623e', 22, 20, 20, 14); O('#4f8f5a', 32, 8, 9, 13); O('#4f8f5a', 21, 8, 4, 6); O('#4f8f5a', 43, 4, 4, 6); O('#ff9ab0', 32, -6, 4); },
  kid() { const x = still.matches ? 0 : Math.sin(T * .8) * 34, d = Math.cos(T * .8) > 0 ? 1 : -1, s = Math.sin(T * 7) * 3; folk(x, 48, .95, { f: d, arm: [14, -22], arm2: [-14, -22] }); R(INK, x - 8, 48, 5, 8 - s); R(INK, x + 3, 48, 5, 8 + s); R(INK, x - 10 + (d > 0 ? 0 : -5), 54 - s, 16, 5); R(INK, x + 1 + (d > 0 ? 0 : -5), 54 + s, 16, 5); },
  pair() { folk(-36, 56, 1.25, { arm: [20, -14], hx: 1 }); folk(36, 56, 1.25, { f: -1, bun: 1, arm: [18, -13 + Math.sin(T * 2) * 2] }); tbl(36, -26, 52); for (let i = 0; i < 4; i++) O(i % 2 ? '#fff3da' : '#b8543f', -14 + i * 9, 33, 3.4, 2); },
  guitar() { folk(0, 56, 1.4, { arm: [3 + Math.sin(T * 8) * 3, -9], arm2: [-20, -16] }); O('#8a4a34', 5, 40, 14, 11); O(INK, 5, 40, 4); L('#6a3a2c', 5, -4, 36, -40, 22); R('#6a3a2c', -47, 17, 9, 8); for (let i = 0; i < 2; i++) { const k = (T * .5 + i * .5) % 1; c.globalAlpha = 1 - k; O(INK, 30 + i * 10 + k * 8, 10 - k * 34, 3, 2.4); R(INK, 32 + i * 10 + k * 8, -k * 34, 1.5, 10); c.globalAlpha = 1; } },
  sew() { const k = Math.sin(T * 2.4); folk(-6, 54, 1.4, { bun: 1, hy: 2, arm: [18, -18 - k * 7], arm2: [2, -8] }); O('#7a5ab0', 4, 44, 20, 7); L('#4a9a6a', 1, 8, 42, 20, 30 - k * 10); tbl(48); },
  tv() { const f = still.matches ? .4 : .3 + .2 * Math.abs(Math.sin(T * 7) * Math.sin(T * 2.3)); R(INK, -48, 32, 74, 24); R(INK, -54, 24, 10, 32); folk(-28, 40, 1.1, {}); folk(4, 40, 1.1, { long: 1 }); R(INK, 44, 2, 7, 36); R('#bcd4ff', 42, 4, 3, 32); G('#a8c4ff99', 36, 20, 60, f * 2); },
  box() { R('#a87848', -42, 26, 50, 32); R('#8a5e38', -42, 26, 50, 4); R('#d8b888', -20, 26, 6, 32); R('#a87848', 24, 34, 34, 24); R('#a87848', 28, 14, 26, 19); R('#d8b888', 39, 14, 4, 19); folk(-18, 28, 1.15, { arm: [12, -14 + Math.sin(T * 3) * 5] }); R('#fff3da', -10, 10, 12, 4); },
  laundry() { L(INK, 1.5, -60, -20, 60, -20); for (let i = 0; i < 4; i++) { const X = -46 + i * 26, d = Math.sin(T * 2 + i) * 2; c.fillStyle = ['#d8e4f4', '#c86a5a', '#f0dcb4', '#6a90b8'][i]; c.beginPath(); c.moveTo(X - 9, -20); c.lineTo(X + 9, -20); c.lineTo(X + 9 + d, i % 2 ? 2 : 12); c.lineTo(X - 9 + d, i % 2 ? 2 : 12); c.fill(); } folk(8, 58, 1.3, { arm: [13, -44] }); },
  sleep() { R(INK, -54, 34, 108, 24); R(INK, -58, 18, 12, 40); R(INK, 46, 22, 12, 36); O(INK, -32, 26, 9, 8); c.fillStyle = '#7a86c0'; c.beginPath(); c.moveTo(-24, 36); c.quadraticCurveTo(0, 14 + Math.sin(T * 1.2) * 1.5, 44, 30); c.lineTo(44, 38); c.lineTo(-24, 38); c.fill(); for (let i = 0; i < 3; i++) { const k = (T * .25 + i / 3) % 1; c.globalAlpha = Math.sin(k * PI); O(INK, -22 + k * 22, 12 - k * 34, 1.5 + k * 3); c.globalAlpha = 1; } },
  fish() { tbl(36); R('#6ab0d8', -14, -4, 54, 40); R('#9ad4f0', -14, -4, 54, 3); const x = -2 + Math.abs(((T * .25) % 2) - 1) * 26, y = 15 + Math.sin(T * 2) * 3; O('#ff8a5a', x, y, 7, 4.5); c.fillStyle = '#ff8a5a'; c.beginPath(); c.moveTo(x + 5, y); c.lineTo(x + 13, y - 5); c.lineTo(x + 13, y + 5); c.fill(); R(INK, x - 4, y - 1, 1.5, 1.5); for (let i = 0; i < 3; i++) O('rgba(255,255,255,.6)', 28 + i * 3, 30 - ((T * 12 + i * 11) % 30), 1.4); folk(-34, 58, 1.1, { hx: 6 }); }
};
function cat(x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); O(INK, 0, -9, 9, 10); O(INK, 3, -22, 7, 6); c.fillStyle = INK; c.beginPath(); c.moveTo(-3, -24); c.lineTo(-2, -32); c.lineTo(3, -27); c.lineTo(8, -32); c.lineTo(9, -24); c.fill(); const w = still.matches ? 0 : Math.sin(T * 2) * 5; L(INK, 3, -7, -2, -17, 0, -20 + w * .4, -9 + w); if (T % 4 > .2) { R('#ffe08a', 1, -23, 2, 2); R('#ffe08a', 6, -23, 2, 2); } c.restore(); }
function near(kind, col, k) { // k 0→1 鏡頭推近
  const w = vw / 2 + 2, h = vh / 2 + 2, e = 1 - Math.pow(1 - k, 3); R('#2a2642', -w, -h, w * 2, h * 2); for (let y = -h, i = 0; y < h; y += 12, i++) { R('#24203a', -w, y, w * 2, 1); for (let x = -w + (i % 2) * 14; x < w; x += 28) R('#24203a', x, y, 1, 12); }
  c.save(); c.translate(0, -18); const z = lerp(.4, 1.18, e); c.scale(z, z); G(col + 'aa', 0, 0, 150); R('#191730', -72, -64, 144, 130); c.save(); c.beginPath(); c.rect(-66, -58, 132, 116); c.clip(); R(col, -66, -58, 132, 116); R('rgba(255,255,255,.16)', -66, -58, 132, 40); G('#fff4d8cc', 34, -44, 62, .8); R(INK, 33, -58, 2, 10); O('#fff4d8', 34, -44, 9, 6); R('rgba(42,26,52,.22)', -66, 54, 132, 6); (SCN[kind] || SCN.read)(); c.restore();
  R('#4a4568', -78, 66, 156, 7); R('#605a80', -78, 66, 156, 2); c.restore();
}
/* 一個月一棟樓 */
let sel = null;
const month = k => { const [y, m] = k.split('-').map(Number); return { y, m, n: new Date(y, m, 0).getDate(), f: new Date(y, m - 1, 1).getDay() }; };
const cell = (i, M) => { const a = i + M.f - 1; return [-93 + (a % 7) * 31, -66 + (a / 7 | 0) * 25]; };
let view = ''; const lift = () => vh < 300 ? -20 : 0;
function tower() {
  const w = vw / 2 + 2, h = vh / 2 + 2, M = month(view), rows = Math.ceil((M.n + M.f) / 7); R('#12152e', -w, -h, w * 2, h * 2); for (let i = 0; i < 60; i++) R(i % 4 ? '#59608c' : '#cfd6ff', (i * 83) % (w * 2) - w, (i * i * 29 + i * 41) % (h * 2) - h, 1, 1); O('#f4ecd0', w - 26, -h + 60, 9); O('#12152e', w - 30, -h + 57, 8);
  c.save(); c.translate(0, lift());
  R('#1c1a30', -w, 88, w * 2, h * 2); R('#2f2b48', -112, -86, 224, 176); R('#4a4568', -116, -90, 232, 5); R('#3d3859', -20, -102, 26, 12); L('#4a4568', 1.5, 60, -90, 60, -108); if (T % 2 < 1) O('#ff6a5a', 60, -109, 1.5);
  for (let i = 1; i <= M.n; i++) { const [x, y] = cell(i, M), k = view.slice(0, 8) + p2(i), v = D[k], td = k === today; R('#191730', x - 11, y - 9, 22, 18); if (v != null && MOOD[v]) { const col = MOOD[v][1]; G(col + '88', x, y, 20); R(col, x - 9, y - 7, 18, 14); const s = lifeOf(k)[0]; c.save(); c.beginPath(); c.rect(x - 9, y - 7, 18, 14); c.clip(); if (s === 'cat') { O(INK, x, y + 4, 4, 4); O(INK, x + 1, y - 1, 3); } else { O(INK, x - (s === 'pair' ? 4 : 0), y + 8, 5, 6); O(INK, x - (s === 'pair' ? 4 : 0), y - 1, 2.6); if (s === 'pair') { O(INK, x + 5, y + 8, 4, 6); O(INK, x + 5, y - 1, 2.6); } if (s === 'dog') O(INK, x + 6, y + 6, 3); if (s === 'plant') R('#4f8f5a', x + 5, y - 1, 3, 8); } c.restore(); } else R(k < today ? '#201e3a' : '#262344', x - 9, y - 7, 18, 14); if (td && v == null) { c.globalAlpha = .4 + .4 * Math.sin(T * 3); c.strokeStyle = '#ffd98a'; c.lineWidth = 1.5; c.strokeRect(x - 11, y - 9, 22, 18); c.globalAlpha = 1; } if (sel === k) { c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(x - 11.5, y - 9.5, 23, 19); } }
  if (rows < 6) R('#191730', -10, 72, 20, 18), R('#6b4a3c', -8, 74, 16, 16); c.restore();
}
const towerJ = () => ({ draw: tower, down(x, y) { y -= lift(); const M = month(view); for (let i = 1; i <= M.n; i++) { const [a, b] = cell(i, M), k = view.slice(0, 8) + p2(i); if (Math.abs(x - a) < 15 && Math.abs(y - b) < 12 && D[k] != null) { sel = k; tone(659, .03, .4); low(`<p>${M.m} 月 ${i} 日　${lifeOf(k)[1]}</p>`, towerBtns()); return; } } }, move() { }, up() { } });

/* ================= 流程 ================= */
let ghostOn = false, ghostT = 0;
function loop(t) {
  if (!on) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; T += dt; api.frames++;
  c.setTransform(1, 0, 0, 1, vw / 2, vh / 2); if (cur) cur.draw(dt);
  if (ghostOn && cur && cur.ghost) { ghostT += dt; if (ghostT > .9) { const g = cur.ghost(ghostT); if (g) hand(...g); } }
  sparks = sparks.filter(s => { s.t -= dt * 1.5; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; if (s.t <= 0) return false; c.globalAlpha = s.t; R(s.col, s.x, s.y, 2, 2); c.globalAlpha = 1; return true; });
  if (fade > 0) { fade = Math.max(0, fade - dt * 2.4); c.globalAlpha = fade; R('#0c0b18', -vw, -vh, vw * 2, vh * 2); c.globalAlpha = 1; }
  if (cur && cur.done && wake) { const w = wake; wake = null; w(true); }
}
let fade = 0;
const cutTo = j => { fade = still.matches ? 0 : 1; sparks = []; cur = j; };
const alive = g => { if (g !== gen) throw 'stop'; };
function low(html, btns) { const e = q('.low'); e.innerHTML = html + (btns ? `<div>${btns.map((b, i) => `<button type="button" data-v="${i}" class="${b[2] || ''}"${b[3] ? ` style="background:${b[3]};animation-delay:${i * 60}ms"` : ''}>${b[0]}</button>`).join('')}</div>` : ''); pickCb = btns ? i => btns[i][1] : null; }
let pickCb = null, pickRes = null;
q('.low').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || !pickCb) return; const v = pickCb(+b.dataset.v); if (typeof v === 'function') return v(); tone(587, .03, .3); const r = pickRes; pickRes = null; pickCb = null; q('.low').innerHTML = ''; r && r(v); });
const choose = (html, btns) => new Promise(r => { pickRes = r; low(html, btns); });
const dots = (n, k) => { q('.dots').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join(''); };
async function play(j, g, canSkip) { cutTo(j); say(j.say); ghostOn = true; ghostT = 0; q('.skip').hidden = !canSkip; const r = await new Promise(r => wake = r); alive(g); q('.skip').hidden = true; ghostOn = false; say(''); return r; }
const jobsOf = k => { const r = rng(numOf(k) * 7919), ids = Object.keys(JOB); const y = numOf(k) % 6, first = ids[y]; return [first, ...ids.filter(i => i !== first).sort(() => r() - .5).slice(0, 2)]; }; // 第一件每天輪替，保證跟昨天不同
function towerBtns() { const M = month(view), prev = Object.keys(D).some(k => k < view.slice(0, 8) + '01'), next = view.slice(0, 7) < today.slice(0, 7), go = d => () => { const x = new Date(M.y, M.m - 1 + d, 1); view = keyOf(x); sel = null; const m = month(view), pre = view.slice(0, 8), n = Object.keys(D).filter(k => k.startsWith(pre)).length; low(`<p>${m.y} 年 ${m.m} 月，亮了 ${n} 扇</p>`, towerBtns()); }; return [...(prev ? [['上個月', go(-1)]] : []), ...(next ? [['下個月', go(1)]] : []), ['再做一次小事', 2], ['回家', 1, 'pri']]; }
async function tail(g) { view = today; cutTo(towerJ()); say(''); dots(0, 0); const pre = today.slice(0, 8), n = Object.keys(D).filter(k => k.startsWith(pre)).length; const r = await choose(`<p>${+today.slice(5, 7)} 月的樓，亮了 ${n} 扇。<br>點亮著的窗，可以再看一次。</p>`, towerBtns()); alive(g); sel = null; if (r === 2) return day(g, true); close(); }
async function day(g, again) {
  const r = rng(numOf(today) * 104729 + (again ? Math.random() * 1e6 | 0 : 0)), J = jobsOf(today), life = lifeOf(today);
  if (!again) { // 昨天（或上一次）那扇窗丟回來的紙
    const prev = Object.keys(D).filter(k => k < today).sort().pop(); if (prev) { cutTo(backJ(MOOD[D[prev]] ? MOOD[D[prev]][1] : '#fff3da')); say('窗台上有一架紙飛機'); await choose(`<p>「${lifeOf(prev)[2]}」</p>`, [['收好', 1, 'pri']]); alive(g); say(''); }
  }
  for (let i = 0; i < 3; i++) { dots(4, i); await play(JOB[J[i]](r), g, true); }
  dots(4, 3); if (again) return tail(g);
  cutTo({ draw() { desk(); const b = Math.sin(T * 1.5) * 1.5; MOOD.forEach((m, i) => { c.save(); c.translate(-80 + i * 40, -20 + (i % 2) * 16 + (i === 2 ? b : -b)); c.rotate((i - 2) * .09); R('#1a1018', -13, -17, 30, 40); R(m[1], -15, -20, 30, 40); R('rgba(255,255,255,.35)', -15, -20, 30, 2); c.restore(); }); }, down(x, y) { const i = Math.round((x + 80) / 40), b = q('.low').querySelectorAll('.pap')[i]; if (b && Math.abs(y + 14) < 40 && Math.abs(x + 80 - i * 40) < 20) b.click(); }, move() { }, up() { } });
  say('今天是哪一張紙？'); const m = await choose('', MOOD.map((x, i) => [x[0], i, 'pap', x[1]])); alive(g); say('');
  q('.say').classList.add('lowsay'); await play(plane(r, MOOD[m][1]), g, false); q('.say').classList.remove('lowsay');
  D = load(); D[today] = m; save(); dots(4, 4); try { CG().glimAdd && CG().glimAdd(1, '對面的窗'); } catch (e) { } window.GSTAT && GSTAT('daily');
  let k = 0; cutTo({ draw(dt) { k = still.matches ? 1 : Math.min(1, k + dt * .7); near(life[0], MOOD[m][1], k); }, down() { }, move() { }, up() { } });
  const city = window.PLAZA && PLAZA.on; // 其他玩家今天放了什麼顏色
  if (await choose(`<p>${life[1]}</p>`, [...(city ? [['看看整座城市', 2, 'pri']] : []), ['看整棟樓', 1, city ? '' : 'pri']]) === 2) { alive(g); await PZ_CITY(MOOD, m); }
  alive(g); await tail(g);
}
const backJ = col => ({ draw() { const w = vw / 2 + 2, h = vh / 2 + 2; R('#141730', -w, -h, w * 2, h * 2); for (let i = 0; i < 40; i++) R('#59608c', (i * 83) % (w * 2) - w, (i * i * 29 + i * 41) % 150 - h, 1, 1); R('#2f2b48', -70, -70, 150, 120); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) R((x * 5 + y * 3) % 4 ? '#232140' : '#e8b06a', -60 + x * 23, -60 + y * 24, 14, 16); R('#6b4a3c', -w, 46, w * 2, 12); R('#8a6249', -w, 46, w * 2, 2); R('#3a2734', -w, 58, w * 2, h); G('#ffb46a66', 0, 60, 130); const k = still.matches ? 1 : cl((T - t0) / 1.1, 0, 1), e = 1 - (1 - k) * (1 - k); c.save(); c.translate(lerp(110, 0, e), lerp(-80, 40, e) - Math.sin(k * PI) * 18); c.rotate(lerp(-1.9, -1.35, e)); c.scale(1.6, 1.6); c.fillStyle = col; c.beginPath(); c.moveTo(0, -16); c.lineTo(12, 12); c.lineTo(3, 8); c.lineTo(0, 13); c.lineTo(-3, 8); c.lineTo(-12, 12); c.fill(); c.fillStyle = 'rgba(30,20,50,.28)'; c.beginPath(); c.moveTo(0, -16); c.lineTo(3, 8); c.lineTo(0, 13); c.fill(); c.restore(); }, down() { }, move() { }, up() { } });
let t0 = 0;
function close() { if (!on) return; gen++; on = false; cancelAnimationFrame(raf); BOX.hidden = true; cur = wake = pickRes = pickCb = null; sel = null; q('.low').innerHTML = ''; q('.skip').hidden = true; say(''); q('.say').classList.remove('lowsay'); card(); const b = document.getElementById('dailyCard'); b && b.focus({ preventScroll: true }); }
async function open() {
  if (on) return; D = load(); today = api.date || keyOf(new Date()); on = true; BOX.hidden = false; const g = ++gen; T = 0; t0 = 0; size(); last = performance.now(); raf = requestAnimationFrame(loop); dots(4, 0); window.GSTAT && GSTAT('start');
  try { if (D[today] != null) await tail(g); else await day(g); } catch (e) { if (e !== 'stop') { console.error(e); close(); } }
}
/* ---- 操作 ---- */
let pid = null;
cv.addEventListener('pointerdown', e => { if (pid != null || !cur) return; e.preventDefault(); pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) { } ghostOn = false; cur.down(...pt(e)); });
cv.addEventListener('pointermove', e => { if (cur && (pid == null || pid === e.pointerId)) cur.move(...pt(e)); });
const end = e => { if (e.pointerId !== pid) return; pid = null; cur && cur.up(); }; ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, end));
const KM = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ' ': 'a', Enter: 'a' };
const kk = dn => e => { if (!on) return; e.stopImmediatePropagation(); if (dn && e.key === 'Escape') return close(); if (e.target.closest && e.target.closest('#daily button')) return; const k = KM[e.key]; if (!k || !cur || !cur.key) return; e.preventDefault(); if (e.repeat) return; ghostOn = false; cur.key(k, dn); };
addEventListener('keydown', kk(true), true); addEventListener('keyup', kk(false), true);
q('.bar').addEventListener('click', e => { if (e.target.dataset.a === 'out') close(); });
q('.skip').addEventListener('click', () => { const w = wake; wake = null; w && w(false); });
addEventListener('resize', () => on && size());
document.addEventListener('visibilitychange', () => { if (on && !document.hidden) { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); } });

/* ---- 主畫面入口 ---- */
function card() {
  let b = document.getElementById('dailyCard'); const a = document.getElementById('stallCard') || document.getElementById('ids'); if (!a) return;
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'dailyCard'; a.before(b); b.onclick = () => { CG().SND && CG().SND.unlock(); open(); }; }
  const d = load(), t = keyOf(new Date()), done = d[t] != null; b.innerHTML = `<canvas width="140" height="88"></canvas><div><b>對面的窗</b><span>每天五分鐘。做三件小事，丟一架紙飛機，讓對面一扇窗亮起來。</span><span style="color:#ffe0a8">${done ? '今天的亮了。看看整棟樓' : '今天的窗還暗著'}</span></div>`;
  const k = b.querySelector('canvas').getContext('2d'); city(k, 140, 88, 77); k.fillStyle = '#2f2b48'; k.fillRect(26, 8, 88, 80); const days = Object.keys(d).sort().slice(-15); for (let i = 0; i < 16; i++) { const x = 33 + (i % 4) * 20, y = 14 + (i / 4 | 0) * 18, v = days[i], me = i === days.length; k.fillStyle = '#191730'; k.fillRect(x - 1, y - 1, 16, 14); k.fillStyle = v && MOOD[d[v]] ? MOOD[d[v]][1] : '#232140'; k.fillRect(x, y, 14, 12); if (me && !done) { k.strokeStyle = '#ffd98a'; k.strokeRect(x - 1.5, y - 1.5, 17, 15); } }
}
const tc = document.getElementById('toCity'); if (tc && window.PLAZA && PLAZA.on) { tc.hidden = false; tc.onclick = () => { const m = load()[keyOf(new Date())]; PZ_CITY(MOOD, m == null ? -1 : m); }; } // 還沒放今天的紙：只看，不算一票
const api = window.Daily = { open, close, get on() { return on; }, frames: 0, date: '', dbg: { JOB, LIFE, SCN, jobsOf, lifeOf, get cur() { return cur; }, get vw() { return [vw, vh, sc]; } } };
card();
})();
