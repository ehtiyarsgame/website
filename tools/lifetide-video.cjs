// Lifetide oynanış videosu: oyunun kendisinden, kare kare. Bir ömür: her yaşta başka bir mini oyun.
//   NODE_PATH=$(npm root -g) node tools/lifetide-video.cjs [tr|en] [sahne,sahne | kur]
// Kaynak oyun MYLIFE (varsayılan: yandaki mylife deposu). Çıktı: assets/video/lifetide-<dil>.mp4 (telefon çerçevesi)
// ve CIKTI/lifetide-reel-<dil>.mp4 (1080x1920, Instagram Reels). Geçici dosyalar GECICI içinde.
// Sayfanın saati elle sürülür; ses efektleri oyunun çaldığı anda yeniden üretilir, müzik burada kodla yazılır (telifsiz).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const EN = process.argv[2] === 'en', DIL = EN ? 'en' : 'tr', secili = process.argv[3]?.split(',');
const SITE = path.join(__dirname, '..'), OYUN = process.env.MYLIFE || path.join(SITE, '../mylife');
const G = path.join(process.env.GECICI || require('os').tmpdir(), 'lifetide-video-' + DIL), CIKTI = process.env.CIKTI || G; fs.mkdirSync(G, { recursive: true });
const FPS = 30, W = 360, H = 656, g = f => path.join(G, f);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };
const s = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(OYUN, p), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });

// yaş, başlık TR/EN, süre: 100 vuruş/dk müziğin yarım ölçüsü 1,2 sn; kesmeler vuruşa denk gelir
const SAHNE = [
  ['zar', 0, 'Her hayat bir zarla başlar', 'Every life starts with a roll', 2.4],
  ['bebek', 2, 'Bebekken bile oynarsın', 'You play even as a baby', 3.0],
  ['kafa', 16, 'Büyük maçta golü at', 'Score in the big match', 3.0],
  ['sinav', 18, 'Gerçek sorularla sınava gir', 'Take real exams', 2.4],
  ['ameliyat', 32, 'Ameliyatı kendi elinle yap', 'Perform the surgery', 3.6],
  ['borsa', 38, 'Borsada doğru anı yakala', 'Time the stock market', 3.6],
  ['olay', 42, 'Hayat sürprizlerle dolu', 'Life is full of surprises', 3.6],
  ['hayat', 45, '26 meslek, binlerce karar', '26 careers, a thousand choices', 2.4],
];
const SON = 3.0, bekle = ms => new Promise(r => setTimeout(r, ms));

function kur(dil) { // sayfa saati + çizim dinleyicileri
  let now = 0, raf = [], id = 0, tm = []; const epoch = 1.76e12, gor = new WeakSet();
  performance.now = () => now; Date.now = () => epoch + now;
  window.requestAnimationFrame = fn => { raf.push({ id: ++id, fn }); return id; }; window.cancelAnimationFrame = i => { raf = raf.filter(r => r.id !== i); };
  window.setTimeout = (fn, d = 0, ...a) => { tm.push({ id: ++id, t: now + (+d || 0), fn, a }); return id; }; window.setInterval = (fn, d = 1, ...a) => { tm.push({ id: ++id, t: now + d, fn, a, e: d || 1 }); return id; };
  window.clearTimeout = window.clearInterval = i => { tm = tm.filter(t => t.id !== i); };
  window.__ses = []; window.simdi = () => now;
  window.adim = ms => { const son = now + ms; for (;;) { tm.sort((a, b) => a.t - b.t); const t = tm[0]; if (!t || t.t > son) break; tm.shift(); now = t.t; try { t.fn(...t.a); } catch (e) { console.error(e); } if (t.e) { t.t = now + t.e; tm.push(t); } }
    now = son; const q = raf; raf = []; for (const r of q) try { r.fn(now); } catch (e) { console.error(e); }
    for (const a of document.getAnimations()) { if (!gor.has(a)) { gor.add(a); a.pause(); a.currentTime = 0; continue; } const bit = a.effect.getComputedTiming().endTime, c = a.currentTime + ms; if (c >= bit) a.finish(); else a.currentTime = c; } };
  let z = 7; Math.random = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296; };
  localStorage.setItem('hayatyolu.lang', dil);
  const P = CanvasRenderingContext2D.prototype, arc = P.arc, dash = P.setLineDash, lt = P.lineTo, ft = P.fillText; let kay = null;
  P.arc = function (x, y, r, a, b) { if (this.lineWidth === 3 && b === 7 && r >= 14 && r < 75) window.halka = r; return arc.apply(this, arguments); };
  P.setLineDash = function (d) { if (d.length) kay = []; else if (kay?.length) { window.cizgi = kay; kay = null; } return dash.apply(this, arguments); };
  P.lineTo = function (x, y) { if (kay) kay.push([x, y]); return lt.apply(this, arguments); };
  P.fillText = function (t) { if (/^\d+\.\d$/.test(t)) window.fiyat = +t; else if (/^📰/.test(t)) window.haber = t; return ft.apply(this, arguments); };
}
function yardim() { // sahne içi yardımcılar
  const p = document.createElement('div'); p.style.cssText = 'position:fixed;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;z-index:99999;pointer-events:none;background:#ffffff55;border:3px solid #fff;box-shadow:0 2px 10px #0008;display:none'; document.body.append(p);
  window.parmak = (x, y, bas) => { p.style.display = x == null ? 'none' : 'block'; if (x != null) p.style.transform = `translate(${x}px,${y}px) scale(${bas ? .78 : 1})`; };
  window.dokun = (k, at, el) => { if (k < at - 9 || k > at + 7) return; if (k <= at) { const e = el(); if (e) { const r = e.getBoundingClientRect(); window.yer = [r.left + r.width / 2, r.top + r.height / 2, e]; } } if (!window.yer) return; const [x, y, e] = window.yer; if (k === at) e.click(); k === at + 7 ? (parmak(), window.yer = null) : parmak(x, y, k >= at && k < at + 4); };
  window.sahne = () => document.querySelector('.mg-stage'); window.bas = (tip, x, y) => { const r = sahne().getBoundingClientRect(); sahne().dispatchEvent(new PointerEvent(tip, { clientX: r.left + x, clientY: r.top + y, bubbles: true })); };
  window.oyna = async (id, tohum, c = {}) => { const M = await import('/js/minigames/index.js'), R = await import('/js/core/rng.js'); R.fx.s = tohum; M.playMinigame(id, { skill: 85, stakes: 0.2, allowSkip: false, allowCancel: false, ...c }); };
  window.yasa = async (yas, is) => { const IS = ['kosu', 'arkadas', 'aile', 'kitap', 'dinlen']; const A = await import('/js/ui/app.js'), Y = await import('/js/sim/year.js'), C = await import('/js/sim/character.js'); if (!A.app.life) A.app.life = C.newLife({ seed: 'film3', name: 'Deniz', gender: 'k' }); const s = A.app.life; A.app.meta.seenTutorial = true; if (!s.year) Y.startYear(s);
    for (let n = 0; s.age < yas && n < 80; n++) { if (is && s.age >= 24 && !s.career.job) Y.hireJob(s, is); let q = 0; while (Y.epLeft(s) > 0 && q++ < 20) { s.energy.value = 150; try { Y.performAction(s, Y.workNeed(s) > s.year.workDone ? 'mesai' : IS[q % IS.length], 88); } catch { Y.performAction(s, 'dinlen', 60); } } let e, k = 0; while ((e = Y.nextEvent(s)) && k++ < 12) Y.resolveOption(s, e, 0, 80); s.year.tasks?.forEach(t => { t.done = true; }); Y.endYear(s); }
    s.energy.value = 150; A.save(); A.go('life'); window.scrollTo(0, 0); return s.age; };
}

(async () => {
  await new Promise(r => s.listen(0, r)); const URL0 = `http://localhost:${s.address().port}/`, b = await chromium.launch(); let hata = 0;
  async function ac() {
    const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3 }), p = await c.newPage(); p.on('pageerror', e => { console.log('HATA', e.message); hata = 1; });
    await p.route('**/js/core/audio.js', async r => { const t = fs.readFileSync(path.join(OYUN, 'js/core/audio.js'), 'utf8'), y = t.replace(/(function tone\([^)]*\) \{)/, '$1 window.__ses.push([freq, dur, type, vol, when, slide, window.simdi()]); return;'); if (y === t) throw new Error('ses kodu değişmiş'); r.fulfill({ contentType: 'text/javascript', body: y }); });
    await p.addInitScript(kur, DIL); await p.goto(URL0); for (let i = 0; i < 30; i++) { await p.evaluate(() => adim(150)); await bekle(8); }
    await p.evaluate(() => { document.getElementById('eg-intro')?.remove(); }); await p.evaluate(yardim); await p.evaluate(() => document.fonts.ready); return p;
  }
  // oyunu başlatır, tanıtımı ve geri sayımı geçer
  async function mini(id, tohum, ek) { const p = await ac(); await p.evaluate(([i, t, e]) => oyna(i, t, e), [id, tohum, ek]); await p.evaluate(() => { adim(33); document.querySelector('.mg .btn.primary').click(); }); for (let i = 0; i < 100; i++) if (await p.evaluate(() => { adim(33); return !document.querySelector('.countdown') && !!sahne()?.childElementCount; })) break; return p; }
  async function kayit(p, ad, kare, ms, olay, arg) {
    const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-r', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', g(ad + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }), son = new Promise(r => f.on('close', r));
    const t0 = await p.evaluate(() => { __ses.length = 0; return simdi(); }); await p.evaluate(`window.__olay=${olay}`);
    for (let k = 0; k < kare; k++) { await p.evaluate(async ([k, a, ms]) => { await __olay(k, a); adim(ms); }, [k, arg, ms]); const d = await p.screenshot({ type: 'jpeg', quality: 95 }); if (!f.stdin.write(d)) await new Promise(r => f.stdin.once('drain', r)); }
    f.stdin.end(); await son; const ses = await p.evaluate(t => __ses.map(x => [...x.slice(0, 6), x[6] - t]), t0); fs.writeFileSync(g(ad + '.json'), JSON.stringify(ses.map(x => [...x.slice(0, 6), x[6] / ms / FPS]))); console.log(ad, kare, 'kare', ses.length, 'ses'); await p.context().close();
  }
  const CEK = {
    async zar(n) { const p = await ac(); await p.evaluate(async () => { const A = await import('/js/ui/app.js'), C = await import('/js/sim/character.js'); A.app.meta.seenTutorial = true; for (let i = 1; i < 3000; i++) { const r = C.rollStart('film' + i); if (r.wealth === 'orta' && !r.rare) { A.app.meta.pendingRoll = { seed: 'film' + i }; break; } } A.go('create'); for (let i = 0; i < 24; i++) { adim(33); await null; } }); await kayit(p, 'zar', n, 33.333, `(k,a)=>{dokun(k,24,()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes(a[0])));dokun(k,56,()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes(a[1])))}`, EN ? ['Girl', 'Live this life'] : ['Kız', 'Bu hayatı yaşa']); },
    async bebek(n) { // doğru cevaplar önce denenerek bulunur, sonra aynı tohumla çekilir
      const T0 = 11, dogru = [];
      for (let tur = 0; tur < 2; tur++) for (let c = 0; c < 4; c++) { const p = await mini('kimin_yavrusu', T0); const iyi = await p.evaluate(([d, c]) => { const bt = () => [...sahne().querySelectorAll('button')]; return (async () => { for (const x of d) { bt()[x].click(); for (let i = 0; i < 40; i++) { adim(33); await null; await null; await null; await null; } } const e = bt()[c]; if (!e) return false; e.click(); return e.style.borderColor.includes('61, 220, 151'); })(); }, [dogru, c]); await p.context().close(); if (iyi) { dogru.push(c); break; } }
      const p = await mini('kimin_yavrusu', T0); await kayit(p, 'bebek', n, 33.333, `(k,a)=>{dokun(k,28,()=>sahne().querySelectorAll('button')[a[0]]);dokun(k,74,()=>sahne().querySelectorAll('button')[a[1]])}`, dogru); },
    async kafa(n) { const OL = `(k)=>{const w=sahne().clientWidth,h=sahne().clientHeight,r=sahne().getBoundingClientRect(),x=w*.86,y=h*.86;if(window.vur==null&&window.halka<=15.2){bas('pointerdown',x,y);window.vur=k}const v=window.vur;if(v==null?window.halka<34:k<v+8)parmak(r.left+x,r.top+y,v!=null&&k<v+4);else parmak()}`;
      for (let t = 1; t < 40; t++) { let p = await mini('kafa', t); const gol = await p.evaluate(`(async()=>{const o=${OL};for(let k=0;k<${n};k++){o(k);adim(27)}return document.querySelector('.mg-head .sc').textContent})()`); await p.context().close(); if (!gol.includes('1/1')) continue; p = await mini('kafa', t); return kayit(p, 'kafa', n, 27, OL); } throw new Error('gol yok'); },
    async sinav(n) { const p = await ac(); const d = await p.evaluate(async () => { const Q = await import('/js/sim/questions.js'); for (let i = 0; i < 400; i++) { const l = Q.pickQuestions(Q.levelFor ? Q.levelFor(17) : 'lise', 5), q = l.find(q => q.q.length > 24 && q.q.length < 62 && !/=/.test(q.q) && q.opts.every(o => o.length < 22)); if (q) { window.sorular = [q, ...l.filter(x => x !== q)]; return [q.q, q.opts, q.correct]; } } }); console.log('soru', JSON.stringify(d)); await p.evaluate(() => oyna('sinav', 3, { extra: { questions: sorular, prep: 60 } })); await p.evaluate(() => { adim(33); document.querySelector('.mg .btn.primary').click(); }); for (let i = 0; i < 100; i++) if (await p.evaluate(() => { adim(33); return !document.querySelector('.countdown') && !!document.querySelector('.qopt'); })) break; await kayit(p, 'sinav', n, 33.333, `(k,c)=>dokun(k,46,()=>document.querySelectorAll('.qopt')[c])`, d[2]); },
    async ameliyat(n) { const p = await mini('ameliyat', 5); await p.evaluate(() => { for (let i = 0; i < 3; i++) adim(33); }); await kayit(p, 'ameliyat', n, 33.333, `(k)=>{const c=window.yolum??=window.cizgi,r=sahne().getBoundingClientRect(),f=Math.max(0,Math.min(1,(k-10)/82)),q=c[Math.min(c.length-1,Math.round(f*(c.length-1)))];if(k===10)bas('pointerdown',...c[0]);if(k>10&&k<=94)bas('pointermove',...q);if(k>=2&&k<95)parmak(r.left+q[0],r.top+q[1],k>=10);else parmak();if(k===96)window.dispatchEvent(new PointerEvent('pointerup'))}`); },
    async borsa(n) { let en = [0]; for (let t = 1; t <= 16; t++) { const p = await mini('borsa', t); const f = await p.evaluate(() => { const o = []; for (let i = 0; i < 560; i++) { adim(50); o.push([fiyat, window.haber || '']); window.haber = ''; } return o; }); await p.context().close(); for (let k = 90; k < 560 - n; k++) { const kar = f[k + 88][0] / f[k + 28][0]; if (kar > en[0] && f.slice(k + 5, k + 28).some(x => x[1]) && f[k + 28][0] < f[k + 20][0] * 1.02 && f[k + 60][0] > f[Math.max(0, k - 180)][0]) en = [kar, t, k]; } }
      console.log('borsa kâr', en); const p = await mini('borsa', en[1]); await p.evaluate(n => { for (let i = 0; i < n; i++) adim(50); }, en[2]); await kayit(p, 'borsa', n, 50, `(k)=>{const w=sahne().clientWidth,h=sahne().clientHeight,r=sahne().getBoundingClientRect(),al=k<50,x=w*(al?.25:.75),y=h*.88,at=al?28:88;if(k===at)bas('pointerdown',x,y);if(k>at-10&&k<at+7)parmak(r.left+x,r.top+y,k>=at&&k<at+4);else parmak()}`); },
    async olay(n) { const p = await ac(); await p.evaluate(() => yasa(42, 'tasarimci')); await p.evaluate(async () => { const F = await import('/js/ui/flows.js'), E = await import('/js/sim/events.js'); window.kart = () => F.showEvent(E.cardById('unlu_urun')); }); await kayit(p, 'olay', n, 33.333, `(k)=>{if(k===1)kart();dokun(k,105,()=>document.querySelector('.sheet .opt'))}`); },
    async hayat(n) { const p = await ac(); console.log('yaş', await p.evaluate(() => yasa(45, 'doktor'))); await p.evaluate(() => { for (let i = 0; i < 90; i++) adim(50); }); await kayit(p, 'hayat', n, 33.333, `(k)=>{dokun(k,22,()=>[...document.querySelectorAll('button')].filter(b=>b.textContent.includes('💼')).pop());const f=Math.max(0,Math.min(1,(k-34)/32));if(k>30)window.scrollTo(0,210*f*f*(3-2*f))}`); },
  };
  const is = SAHNE.filter(x => !secili || secili.includes(x[0])); await Promise.all([0, 1, 2].map(async () => { for (let x; (x = is.shift());) await CEK[x[0]](Math.round(x[4] * FPS)); }));
  if (!secili || secili[0] === 'kur') await kurgu(); await b.close(); s.close(); process.exitCode = hata;

  async function kurgu() {
    const veri = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64'), svg = f => veri(path.join(SITE, 'assets/brand', f), 'image/svg+xml'), TOPLAM = SAHNE.reduce((a, x) => a + x[4], 0) + SON;
    const CSS = `@font-face{font-family:N;font-weight:900;src:url(${veri(path.join(OYUN, 'fonts/Nunito-900.ttf'), 'font/ttf')})}@font-face{font-family:N;font-weight:800;src:url(${veri(path.join(OYUN, 'fonts/Nunito-800.ttf'), 'font/ttf')})}*{margin:0;box-sizing:border-box}body{font-family:N;color:#fff}`;
    const png = async (w, h, html, ad) => { const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); await p.setContent(`<style>${CSS}</style>${html}`); await p.evaluate(() => document.fonts.ready); await bekle(150); await p.screenshot({ path: g(ad), omitBackground: true }); await p.context().close(); };
    // başlık şeridi: ömür çizgisi (0–80 yaş), yaş ve başlık
    const serit = (yas, y, w, bo) => `<div style="position:absolute;left:${w * .08}px;right:${w * .08}px;bottom:${bo * .2}px;text-align:center"><div style="font-weight:900;font-size:${bo}px;line-height:1.1;white-space:nowrap">${y}</div><div style="position:relative;height:${bo * .16}px;border-radius:99px;background:#ffffff26;margin-top:${bo * .62}px"><i style="position:absolute;left:0;top:0;bottom:0;width:${yas / 80 * 100}%;border-radius:99px;background:linear-gradient(90deg,#3ddc97,#ffd166)"></i><b style="position:absolute;left:clamp(${bo * .95}px,${yas / 80 * 100}%,100%);top:50%;transform:translate(-50%,-50%);background:#ffd166;color:#1b1840;font-weight:900;font-size:${bo * .5}px;line-height:1;padding:${bo * .12}px ${bo * .3}px;border-radius:99px;white-space:nowrap">${yas ? (EN ? 'Age ' + yas : yas + ' yaş') : (EN ? 'Birth' : 'Doğum')}</b></div></div>`;
    const X = 104, Y = 300, GW = 872, GH = Math.round(GW * H / W / 2) * 2, BG = 'radial-gradient(120% 60% at 50% 0,#4a3aa8,#17143a 70%)';
    for (const [ad, yas, tr, en] of SAHNE) { const y = EN ? en : tr;
      await png(720, 224, `<div style="position:absolute;inset:0;background:linear-gradient(#3a2f8c,#221c5c)"></div>${serit(yas, y, 720, y.length > 26 ? 43 : 46)}`, ad + '-yazi.png');
      await png(1080, 1920, `<svg width="1080" height="1920" style="position:absolute"><mask id="m"><rect width="1080" height="1920" fill="#fff"/><rect x="${X}" y="${Y}" width="${GW}" height="${GH}" rx="48" fill="#000"/></mask><defs><radialGradient id="z" cx=".5" cy="0" r="1"><stop stop-color="#5a48c8"/><stop offset=".75" stop-color="#17143a"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#z)" mask="url(#m)"/><rect x="${X}" y="${Y}" width="${GW}" height="${GH}" rx="48" fill="none" stroke="#ffffff55" stroke-width="6"/></svg><div style="position:absolute;left:0;top:0;width:1080px;height:${Y - 10}px">${serit(yas, y, 1080, y.length > 26 ? 66 : 72)}</div>`, ad + '-dik.png'); }
    const kapanis = (w, h) => `<div style="position:absolute;inset:0;background:${BG};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${w * .035}px"><img src="${veri(path.join(OYUN, 'icons/icon.svg'), 'image/svg+xml')}" style="width:${w * .4}px;border-radius:${w * .09}px;box-shadow:0 30px 80px #0009"><div style="font-weight:900;font-size:${w * .13}px;line-height:1.1">Lifetide</div><div style="font-weight:800;font-size:${w * .05}px;color:#cfc9ff">${EN ? 'Play the life you want to live.' : 'Yaşamak istediğin hayatı oyna.'}</div><div style="background:#fff;color:#1b1840;font-weight:900;font-size:${w * .044}px;padding:${w * .022}px ${w * .05}px;border-radius:99px;margin-top:${w * .02}px">${EN ? 'Coming soon to Google Play' : "Yakında Google Play'de"}</div><div style="position:absolute;bottom:${h * .07}px;display:flex;align-items:center;gap:${w * .025}px"><img src="${svg('mark.svg')}" style="width:${w * .09}px"><img src="${svg('wordmark.svg')}" style="height:${w * .04}px"></div></div>`;
    await png(720, 1536, kapanis(720, 1536), 'son-yazi.png'); await png(1080, 1920, kapanis(1080, 1920), 'son-dik.png');
    // ses
    let t0 = 0; const ses = []; for (const [ad, , , , sn] of SAHNE) { for (const x of JSON.parse(fs.readFileSync(g(ad + '.json')))) if (x[6] < sn) ses.push([...x.slice(0, 6), t0 + x[6]]); t0 += sn; }
    const p = await (await b.newContext()).newPage(); await p.goto('about:blank');
    const c64 = await p.evaluate(async ({ ses, D, SONT }) => {
      const SR = 48000, o = new OfflineAudioContext(2, Math.ceil(D * SR), SR), m = o.createDynamicsCompressor(); m.threshold.value = -16; m.ratio.value = 4; const cik = o.createGain(); m.connect(cik).connect(o.destination); cik.gain.setValueAtTime(1, D - 1.1); cik.gain.linearRampToValueAtTime(0, D - .02);
      const fx = o.createGain(); fx.gain.value = 1.7; fx.connect(m); const mz = o.createGain(); mz.gain.value = .9; mz.connect(m);
      const nota = (t, f, d, tip, v, hedef, sus = 0) => { const q = o.createOscillator(), g = o.createGain(); q.type = tip; q.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (sus || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(g).connect(hedef); q.start(t); q.stop(t + d + .02); return q; };
      for (const [f, d, tip, v, w, k, t] of ses) { const q = nota(t + w, f, d, tip, v, fx, .01); if (k) q.frequency.exponentialRampToValueAtTime(Math.max(40, f + k), t + w + d); }
      const hz = n => 440 * 2 ** ((n - 69) / 12), V = .6, AK = [[48, 64, 67, 72], [43, 62, 67, 71], [45, 64, 69, 72], [41, 65, 69, 72]], EZ = [76, 0, 79, 76, 0, 74, 72, 0, 74, 0, 79, 74, 0, 71, 67, 0, 72, 0, 76, 72, 0, 69, 72, 0, 77, 0, 76, 74, 0, 72, 74, 0];
      const gb = o.createBuffer(1, SR, SR), gd = gb.getChannelData(0); let z = 5; for (let i = 0; i < SR; i++) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; gd[i] = z / 2147483648 - 1; }
      const hs = (t, v, d) => { const q = o.createBufferSource(), f = o.createBiquadFilter(), g = o.createGain(); q.buffer = gb; f.type = 'highpass'; f.frequency.value = 6500; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(f).connect(g).connect(mz); q.start(t, (t * 7) % .8); q.stop(t + d); };
      const pad = o.createBiquadFilter(); pad.type = 'lowpass'; pad.frequency.value = 1100; pad.connect(mz); const yan = o.createDelay(1), geri = o.createGain(), es = o.createGain(); yan.delayTime.value = V * .75; geri.gain.value = .3; es.gain.value = .45; yan.connect(geri).connect(yan); yan.connect(es).connect(mz);
      for (let i = 0; i * V / 2 < D; i++) { const t = i * V / 2, a = AK[Math.floor(i / 8) % 4], son = t >= SONT; if (i % 8 === 0) for (const n of a.slice(1)) { nota(t, hz(n), 2.6, 'triangle', .03, pad, .35); nota(t, hz(n) * 1.004, 2.6, 'sine', .022, pad, .35); }
        if (son) continue; if (i % 4 === 0 || i % 8 === 3) nota(t, hz(a[0]), .5, 'triangle', .13, mz); const e = EZ[i % 32]; if (e) { const g = o.createGain(); g.connect(mz); g.connect(yan); nota(t, hz(e), .42, 'triangle', .07, g); nota(t, hz(e + 12), .2, 'sine', .025, g); }
        if (t >= 2.4) { if (i % 4 === 0) { const q = nota(t, 130, .2, 'sine', .32, mz); q.frequency.exponentialRampToValueAtTime(45, t + .16); } if (i % 4 === 2) hs(t, .09, .13); hs(t, i % 2 ? .035 : .02, .05); } }
      [60, 64, 67, 72, 76].forEach((n, i) => nota(SONT + i * .09, hz(n), 1.6, 'triangle', .1, mz));
      const y = await o.startRendering(), L = y.getChannelData(0), R = y.getChannelData(1), q = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { q[2 * i] = L[i]; q[2 * i + 1] = R[i]; } const u = new Uint8Array(q.buffer); let c = ''; for (let i = 0; i < u.length; i += 32768) c += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(c);
    }, { ses, D: TOPLAM, SONT: t0 }); fs.writeFileSync(g('ses.f32'), Buffer.from(c64, 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', g('ses.f32'), '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', g('ses.wav')]);
    const ad = SAHNE.map(x => x[0]), n = ad.length, kos = a => new Promise((c, x) => spawn('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] }).on('close', k => k ? x(new Error('ffmpeg ' + k)) : c()));
    const giris = ek => [...ad.flatMap(a => ['-i', g(a + '.mp4')]), ...ad.flatMap(a => ['-loop', '1', '-r', '30', '-i', g(a + ek)]), '-loop', '1', '-r', '30', '-t', String(SON), '-i', g('son' + ek), '-i', g('ses.wav')], bir = `;[${2 * n}:v]format=yuv420p,fade=in:st=0:d=0.3:color=0x17143a,setsar=1[v${n}];` + [...ad, 0].map((_, i) => `[v${i}]`).join('') + `concat=n=${n + 1}:v=1:a=0[o]`;
    const cik = (crf, f) => ['-map', '[o]', '-map', `${2 * n + 1}:a`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-t', TOPLAM.toFixed(3), f];
    await kos([...giris('-yazi.png'), '-filter_complex', ad.map((_, i) => `[${i}:v]scale=720:1312:flags=lanczos,pad=720:1536:0:224[c${i}];[c${i}][${n + i}:v]overlay=shortest=1,setsar=1,format=yuv420p[v${i}]`).join(';') + bir, ...cik(23, path.join(SITE, `assets/video/lifetide-${DIL}.mp4`))]);
    await kos([...giris('-dik.png'), '-filter_complex', ad.map((_, i) => `[${i}:v]scale=${GW}:${GH}:flags=lanczos,pad=1080:1920:${X}:${Y}[c${i}];[c${i}][${n + i}:v]overlay=shortest=1,setsar=1,format=yuv420p[v${i}]`).join(';') + bir, ...cik(20, path.join(CIKTI, `lifetide-reel-${DIL}.mp4`))]);
    console.log('süre', TOPLAM.toFixed(1), 'sn');
  }
})().catch(e => { console.error(e); process.exit(1); });
