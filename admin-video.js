// 光之村後台｜客服傳影片（2026-12-31 Kimi：「後台可能也要做成能傳影片給客人」，2027-01-01「都做」）
//   打字框左邊的「影片」鈕：浪人有常用影片（cs_videos 表，點一下就放進來），也可以從手機選。放進來後跟照片一樣，按傳送才會傳出去。
//   手機選的影片在手機裡先壓小（長邊 960、每分鐘約 7 MB）、轉成 LINE 收得到的 mp4、拿掉拍攝地點，再存到 line-out。
//   壓縮用 mediabunny（MPL-2.0，原檔 mediabunny-1.66.8.min.js 沒有改過），只有真的選了手機影片才載入。
//   預覽圖跟影片同一個檔名，結尾是 _p.jpg（對話裡靠這個找預覽圖，不要改命名方式）。
function lvOn() { try { return localStorage.getItem('imk_vid') === '1'; } catch (e) { return false; } } // 測試中：先只有開了測試的電腦看得到
var LV_MAX = 300, LV_LONG = 960;
function lvPoster(u) { return String(u || '').replace(/\.mp4$/, '_p.jpg'); }
function lvT(s) { s = Math.round(s || 0); return s ? Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) : ''; }
var LV_IC = '<i class="lvp" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></i>';
function lvBub(u, pv, w) { return '<button class="lvb" data-lvplay="' + esc(u) + '" data-pv="' + esc(pv) + '" aria-label="播放' + esc(w || '影片') + '"><img class="lim" src="' + esc(pv) + '" alt="影片">' + LV_IC + '</button>'; }

// 播放視窗（對話裡的影片、還沒傳的影片都用這個看）
function lvPlay(u, pv, ttl) {
  var o = document.querySelector('.lvm'); if (o) o.remove();
  var d = document.createElement('div'); d.className = 'skm bkm lvm';
  d.innerHTML = '<div class="skmw" role="dialog" aria-modal="true" aria-label="影片"><div class="skmh"><div><b>' + esc(ttl || '影片') + '</b></div><button class="skmx" data-lvx aria-label="關閉">×</button></div><div class="skmb"><video src="' + esc(u) + '"' + (pv ? ' poster="' + esc(pv) + '"' : '') + ' controls autoplay playsinline></video></div></div>';
  var close = function () { var v = d.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } d.remove(); if (!document.querySelector('.skm')) document.body.classList.remove('skon'); };
  d.onclick = function (e) { if (e.target === d || e.target.closest('[data-lvx]')) close(); };
  document.body.appendChild(d); document.body.classList.add('skon');
}

// 常用影片
function lvLoad() {
  if (A.lm.lvP) return A.lm.lvP;
  return A.lm.lvP = sb.from('cs_videos').select('id,acct,title,video,preview,secs,sort').eq('active', true).order('sort').order('id').then(function (r) {
    if (r.error) { A.lm.lvP = null; return false; } A.lm.lvs = r.data || []; return true;
  }, function () { A.lm.lvP = null; return false; });
}
function lvMine() { return (A.lm.lvs || []).filter(function (z) { return z.acct === A.lm.acct; }); }
function lvFile() { var f = document.getElementById('lmVFile'); if (f) { f.value = ''; f.click(); } }
function lvOpen() {
  if ((A.lm.pics || []).length >= LM_PMAX) return toast('一次最多傳 ' + LM_PMAX + ' 個');
  if (A.lm.lvs && !lvMine().length) return lvFile(); // 沒有常用影片的帳號（曼陀羅、紋繡）直接選手機裡的
  var k0 = lmPendKey(), ed = 0, ing = 0, d = document.createElement('div'); d.className = 'skm bkm lvl';
  var close = function () { d.remove(); document.body.classList.remove('skon'); };
  var draw = function () {
    var L = lvMine(), ok = !!A.lm.lvs;
    var list = !ok ? '<p class="bkt">讀取中…</p>' : L.length ? L.map(function (z) {
      var im = '<span class="lvt"><img src="' + esc(lmPicUrl(z.preview)) + '" alt="" loading="lazy">' + (ed ? '' : LV_IC) + '</span>';
      return ed ? '<label class="lvr">' + im + '<input data-lvn="' + z.id + '" value="' + esc(z.title) + '" maxlength="40" aria-label="影片名字"></label>'
        : '<button class="lvr" data-lvpick="' + z.id + '">' + im + '<span class="lvn">' + esc(z.title) + '<small>' + lvT(z.secs) + '</small></span></button>';
    }).join('') : '<p class="bkt">還沒有常用影片</p>';
    d.innerHTML = '<div class="skmw" role="dialog" aria-modal="true" aria-label="傳影片"><div class="skmh"><div><b>' + (ed ? '改影片名字' : '傳影片') + '</b></div>' + (ok && L.length && !ed ? '<button class="lved" data-lved>改名字</button>' : '') + '<button class="skmx" data-lvx aria-label="關閉">×</button></div><div class="skmb">' + list + '</div><div class="skmf">' +
      (ed ? '<button class="btn" data-lvs>存</button><button class="btn gh" data-lvc>取消</button>' : '<button class="btn" data-lvf>從手機選影片</button><button class="btn gh" data-lvx>取消</button>') + '</div></div>';
  };
  d.onclick = function (e) {
    if (ing) return; var t = e.target;
    if ((t === d && !ed) || t.closest('[data-lvx]')) return close();
    if (t.closest('[data-lvf]')) { close(); return lvFile(); }
    if (t.closest('[data-lved]')) { ed = 1; return draw(); }
    if (t.closest('[data-lvc]')) { ed = 0; return draw(); }
    if (t.closest('[data-lvs]')) {
      var ch = [].slice.call(d.querySelectorAll('[data-lvn]')).map(function (i) { return { z: lvMine().filter(function (z) { return String(z.id) === i.dataset.lvn; })[0], t: i.value.trim() }; }).filter(function (c) { return c.z && c.t && c.t !== c.z.title; });
      if (!ch.length) { ed = 0; return draw(); }
      ing = 1; var b = t.closest('[data-lvs]'); b.disabled = true; b.textContent = '存檔中…';
      return Promise.all(ch.map(function (c) { return sb.from('cs_videos').update({ title: c.t, updated_at: new Date().toISOString() }).eq('id', c.z.id).select('id').then(function (r) { if (r.error || !(r.data || []).length) throw 0; c.z.title = c.t; }); }))
        .then(function () { ing = 0; ed = 0; toast('名字改好了'); draw(); }, function () { ing = 0; b.disabled = false; b.textContent = '存'; toast('沒存成功，再按一次'); });
    }
    var p = t.closest('[data-lvpick]'); if (!p) return;
    var z = lvMine().filter(function (x) { return String(x.id) === p.dataset.lvpick; })[0]; close(); if (!z || lmPendKey() !== k0) return;
    var u = lmPicUrl(z.video), pv = lmPicUrl(z.preview);
    if (!lmPkAdd({ vid: 1, url: u, pvu: pv, play: u, pv: pv, name: z.title, secs: z.secs, lib: 1 })) return toast('一次最多傳 ' + LM_PMAX + ' 個'); render();
  };
  draw(); document.body.appendChild(d); document.body.classList.add('skon');
  if (!A.lm.lvs) lvLoad().then(function (ok) { if (!d.isConnected) return; if (ok) return draw(); d.querySelector('.skmb').innerHTML = '<p class="bkw">常用影片沒有讀出來，關掉再開一次。</p>'; });
}

// 手機選的影片：先壓小
var LV_MB = null;
function lvLib() { return LV_MB || (LV_MB = import('./mediabunny-1.66.8.min.js').catch(function (e) { LV_MB = null; throw e; })); }
function lvErr(k) { var e = new Error(k); e.lv = k; return e; }
var LV_ERR = { long: '影片超過 5 分鐘，先剪短再傳', codec: '這支影片在這台裝置轉不出來，換手機或電腦選一次試試', open: '這支影片打不開，換一支試試', big: '影片壓完還是太大，先剪短再傳', lib: '網路不穩，影片沒有處理好，再選一次' };
function lvShot(mb, blob, secs) { // 預覽圖：從壓好的影片抓一格
  var inp = new mb.Input({ source: new mb.BlobSource(blob), formats: mb.ALL_FORMATS });
  return inp.getPrimaryVideoTrack().then(async function (t) {
    var w = await t.getDisplayWidth(), h = await t.getDisplayHeight(), k = Math.min(1, 640 / Math.max(w, h));
    var s = new mb.CanvasSink(t, { width: Math.round(w * k), height: Math.round(h * k), fit: 'fill' }), r = await s.getCanvas(await t.getFirstTimestamp() + Math.min(1, (secs || 0) / 3)), c = document.createElement('canvas');
    c.width = r.canvas.width; c.height = r.canvas.height; c.getContext('2d').drawImage(r.canvas, 0, 0);
    return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(lvErr('open')); }, 'image/jpeg', .82); });
  }).finally(function () { inp.dispose(); });
}
async function lvMake(file, z, tick) {
  var mb; try { mb = await lvLib(); } catch (e) { throw lvErr('lib'); }
  var inp = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  try {
    var vt, at, secs, w, h, codec;
    try { vt = await inp.getPrimaryVideoTrack(); if (!vt) throw 0; at = await inp.getPrimaryAudioTrack(); secs = await inp.computeDuration([vt]); w = await vt.getDisplayWidth(); h = await vt.getDisplayHeight(); codec = await vt.getCodec(); } catch (e) { throw lvErr('open'); }
    if (secs > LV_MAX + 1) throw lvErr('long');
    z.secs = secs; tick(0);
    var k = Math.min(1, LV_LONG / Math.max(w, h)), W = Math.max(2, Math.round(w * k / 2) * 2), H = Math.max(2, Math.round(h * k / 2) * 2);
    var want = Math.round(Math.min(1.1e6, Math.max(3.5e5, W * H / (960 * 540) * 1e6))), small = codec === 'avc' && Math.max(w, h) <= 1280 && file.size * 8 / secs <= 1.25e6, vo = { codec: 'avc' };
    if (!small) {
      var can = typeof VideoEncoder !== 'undefined' && await vt.canDecode() && await mb.canEncodeVideo('avc', { width: W, height: H, bitrate: want });
      if (can) {
        vo = { codec: 'avc', width: W, height: H, fit: 'fill', bitrate: want, allowTransformationMetadata: false, forceTranscode: true };
        var ps = await vt.computePacketStats(120); if (ps.averagePacketRate > 33) vo.frameRate = 30;
      } else if (codec !== 'avc') throw lvErr('codec'); // 舊手機不能壓，原本就是 H.264 的照原樣傳
    }
    var out = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() });
    var ac = at && await at.getCodec(), cv = await mb.Conversion.init({ input: inp, output: out, tracks: 'primary', video: vo, audio: ac === 'aac' ? {} : { codec: 'aac', bitrate: 96000 }, copy: { shiftTolerance: .3 }, tags: {}, showWarnings: false });
    if (!cv.isValid || !cv.utilizedTracks.some(function (t) { return t.type === 'video'; })) throw lvErr('codec');
    z.mute = !!at && !cv.utilizedTracks.some(function (t) { return t.type === 'audio'; });
    if (z.off) throw lvErr('off');
    z.stop = function () { cv.cancel(); }; cv.onProgress = tick;
    try { await cv.execute(); } catch (e) { throw lvErr(z.off ? 'off' : 'codec'); }
    var b = new Blob([out.target.buffer], { type: 'video/mp4' }); if (b.size > 49e6) throw lvErr('big');
    return { blob: b, pvb: await lvShot(mb, b, secs) };
  } finally { inp.dispose(); }
}
function lvTxt() { // 放在打字框上面那條的字
  var L = A.lm.pics || [], g = L.filter(function (z) { return z.ing; })[0]; if (g) return '影片壓縮中 ' + Math.min(99, Math.round((g.pg || 0) * 100)) + '%';
  var nv = L.filter(function (z) { return z.vid; }).length, ni = L.length - nv;
  if (L.length === 1) return nv ? (L[0].lib ? L[0].name : '影片') + (L[0].secs ? '・' + lvT(L[0].secs) : '') : L[0].name || '照片';
  return [ni ? ni + ' 張照片' : '', nv ? nv + ' 支影片' : ''].filter(Boolean).join('、');
}
document.addEventListener('change', function (e) {
  if (e.target.id !== 'lmVFile') return; var f = (e.target.files || [])[0]; if (!f) return;
  if (/^image\//.test(f.type)) return toast('這裡只能選影片，照片按旁邊的照片鈕');
  var k0 = lmPendKey(), z = { vid: 1, ing: 1, pg: 0, pv: '', name: '影片' }; if (!lmPkAdd(z)) return toast('一次最多傳 ' + LM_PMAX + ' 個'); render();
  lvMake(f, z, function (p) { z.pg = p; var t = document.getElementById('lmPkT'); if (t && lmPendKey() === k0) t.textContent = lvTxt(); }).then(function (r) {
    if (z.off) return; z.ing = 0; z.blob = r.blob; z.pvb = r.pvb; z.play = URL.createObjectURL(r.blob); z.pv = URL.createObjectURL(r.pvb);
    if (lmPendKey() !== k0) return; if (z.mute) toast('這支影片的聲音轉不出來，傳出去會沒有聲音'); render();
  }).catch(function (x) {
    if (z.off) return; z.ing = 0; A.lm.pics = (A.lm.pics || []).filter(function (y) { return y !== z; }); console.warn('video', x); toast(LV_ERR[x && x.lv] || LV_ERR.codec); if (lmPendKey() === k0) render();
  });
});
function lvDrop(z) { if (z && z.ing) { z.off = 1; if (z.stop) z.stop(); } }
function lvUp(z, acct) { // 存到 line-out，LINE 要公開網址才拿得到
  if (z.url) return Promise.resolve({ video: z.url, preview: z.pvu, name: z.lib ? z.name : '' });
  var k = acct + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8), st = sb.storage.from('line-out');
  return Promise.all([st.upload(k + '.mp4', z.blob, { contentType: 'video/mp4', cacheControl: '31536000' }), st.upload(k + '_p.jpg', z.pvb, { contentType: 'image/jpeg', cacheControl: '31536000' })]).then(function (rs) {
    if (rs[0].error || rs[1].error) throw new Error('up');
    z.url = st.getPublicUrl(k + '.mp4').data.publicUrl; z.pvu = st.getPublicUrl(k + '_p.jpg').data.publicUrl; return { video: z.url, preview: z.pvu, name: '' };
  });
}
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-lmvid],[data-lvplay],[data-lvchip]'); if (!t || t.disabled) return;
  if (t.hasAttribute('data-lmvid')) return lvOpen();
  if (t.hasAttribute('data-lvplay')) { if (!lmCapS()) lvPlay(t.dataset.lvplay, t.dataset.pv, '影片'); return; }
  var z = (A.lm.pics || [])[+t.dataset.lvchip]; if (z && z.play) lvPlay(z.play, z.pv, z.lib ? z.name : '影片');
});
