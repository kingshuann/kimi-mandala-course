// 課表解析：跟後台 admin.html 同一套（2026-12-25），貼課表時抓動作、組數、次數、重量
function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
var LIFT_UNI = ['側棒', '側平板', '側撐', '哥本哈根', '分腿蹲', '保加利亞', '後腳抬高', '單腳', '單腿', '單邊', '單手', '單臂', '弓步', '箭步', '登階', '側抬腿', '蚌殼'];
var LIFT_SYN = [[/扶手後腳抬高蹲|後腳抬高蹲|後腳抬高分腿蹲|保加利亞分腿蹲|保加利亞蹲|bulgarian split squat/i, '保加利亞分腿蹲'], [/哥本哈根側棒式|哥本哈根側平板|哥本哈根/, '哥本哈根側棒式'], [/側棒式|側平板|側撐/, '側棒式'],
  [/高位下拉|滑輪下拉|坐姿滑輪下拉|lat\s*pull\s*down/i, '高位下拉'], [/胸推|chest\s*press/i, '胸推'], [/海豹划船|seal\s*row/i, '海豹划船'], [/坐姿划船|坐姿滑輪划船|滑輪划船/, '坐姿划船'],
  [/單腳\s*RDL|單腿\s*RDL|單腳羅馬尼亞硬舉/i, '單腳 RDL'], [/羅馬尼亞硬舉\s*(?:RDL)?|RDL/i, 'RDL'], [/臀推|hip\s*thrust/i, '臀推'], [/反哈克深蹲/, '反哈克深蹲'], [/哈克深蹲/, '哈克深蹲']];
var LIFT_PLACE = [[/社區健身房|社區|大樓健身房/, '社區健身房'], [/居家|在家|家裡/, '居家'], [/健身房|gym/i, '健身房']];
function liftNorm(s) {
  return String(s || '').replace(/[０-９Ａ-Ｚａ-ｚ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); }).replace(/[ｘＸ×✕✖＊*]/g, 'x').replace(/．/g, '.').replace(/[／]/g, '/').replace(/[，、]/g, ',').replace(/\u3000/g, ' ');
}
function liftDate(l, today) {
  var m, y0 = +String(today || '').slice(0, 4) || new Date().getFullYear();
  if ((m = l.match(/^(\d{2,4})\s*[\/.\-年]\s*(\d{1,2})\s*[\/.\-月]\s*(\d{1,2})\s*日?$/))) { var y = +m[1]; if (y < 1000) y += 1911; return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2); }
  if ((m = l.match(/^(\d{1,2})\s*[\/.\-月]\s*(\d{1,2})\s*日?(?:\s*[（(]?[週星期周][一二三四五六日天][）)]?)?$/))) return y0 + '-' + ('0' + m[1]).slice(-2) + '-' + ('0' + m[2]).slice(-2);
  return '';
}
function liftCanon(n) { var t = String(n).replace(/^(?:器械|啞鈴|槓鈴|史密斯|cable|滑輪)\s*/i, '').trim(); var h = LIFT_SYN.filter(function (x) { var m = t.match(x[0]); return m && m[0].length === t.length; })[0]; return h ? h[1] : n; }
// 重量欄：有數字 → 'wt'；沒負重 → 'bw'（自重）；一定要器材卻沒寫 → 'need'（還沒填）；看不出來 → ''（留空，不猜）
var LIFT_LOADED = /下拉|划船|胸推|臥推|腿推|硬舉|RDL|彎舉|肩推|推舉|飛鳥|夾胸|腿彎|腿伸|哈克|史密斯|滑輪|器械|啞鈴|槓鈴|壺鈴|cable|面拉|三頭|二頭|平舉|臀推|髖推|聳肩/i;
var LIFT_BWX = /棒式|平板|伏地挺身|徒手|分腿蹲|深蹲|橋式|引體|死蟲|鳥狗|捲腹|仰臥起坐|抬腿|蚌殼|登階|弓步|箭步|撐體|髖內外轉|開合跳|登山者|波比|超人/;
function liftWtKind(e) {
  if (!e) return '';
  if (e.wt != null) return 'wt';
  if (e.bw === true) return 'bw';
  var n = (e.name || '') + ' ' + (e.canon || '');
  if (LIFT_LOADED.test(n)) return 'need';
  if (e.bw !== false && LIFT_BWX.test(n)) return 'bw'; // 編輯時取消「自重」就存 bw:false
  return '';
}
function liftDose(o) {
  var k = liftWtKind(o), w = o.wt != null ? o.wt + (o.unit || 'kg') + (o.per === 'side' ? '/邊' : '') + ' ' : k === 'bw' ? '自重 ' : ''; // 2026-12-25 Kimi：重量寫「5kg/邊」；沒負重寫「自重」
  var wmiss = k === 'need' ? '・重量還沒填' : '';
  var each = o.sec > 0 ? o.sec + '秒' : o.reps > 0 ? o.reps + '下' : '';
  if (o.sets > 0 && each) return w + o.sets + '×' + each + (o.bi ? '・左右各' : '') + wmiss;
  var miss = [!(o.sets > 0) ? '組數' : '', !each ? '次數' : ''].filter(Boolean).join('、');
  return w + (o.sets > 0 ? o.sets + ' 組・' : '') + (each ? '每組 ' + each + '・' : '') + miss + '還沒填';
}
// 2026-12-25 Kimi：週頁、今日頁的動作條列：「2 組・左右各 8 下・4kg」「3 組・10 下・一邊 20kg」（舊紀錄只有 dose 字串的，從 dose 抓）
function liftFmt(e) {
  if (!e) return '';
  var o = e;
  if (o.reps == null && o.sec == null && o.dose && !o.need) { var q = liftLine(liftNorm(o.dose)); o = { sets: q.sets || o.sets, reps: q.reps, sec: q.sec, wt: q.wt, unit: q.unit, per: q.per, bi: o.bi } ; if (q.reps == null && q.sec == null) return String(e.dose); }
  var each = o.sec > 0 ? o.sec + ' 秒' : o.reps > 0 ? o.reps + ' 下' : '';
  var parts = [o.sets > 0 ? o.sets + ' 組' : '', each ? (o.bi ? '左右各 ' : '') + each : '', o.wt != null ? o.wt + (o.unit || 'kg') + (o.per === 'side' ? '/邊' : '') : liftWtKind(e) === 'bw' ? '自重' : liftWtKind(e) === 'need' ? '重量還沒填' : ''].filter(Boolean);
  if (e.need || !(o.sets > 0) || !each) parts.push((!(o.sets > 0) ? '組數' : '') + (!(o.sets > 0) && !each ? '、' : '') + (!each ? '次數' : '') + '還沒填');
  return parts.join('・');
}
// 一行裡抓數字；回傳 {name, sets, reps, sec, wt, unit, per, has}
function liftLine(l0) {
  var l = ' ' + l0 + ' ', o = { sets: null, reps: null, sec: null, wt: null, unit: '', per: '' }, m;
  function cut(re) { l = l.replace(re, ' '); }
  // 2026-12-25 Kimi：沒負重寫「自重」；貼上時 自重/徒手/BW/無負重 都認得（徒手留在名稱裡，例：徒手深蹲）
  if (/自重|徒手|無負重|bodyweight|\bBW\b/i.test(l)) { o.bw = true; cut(/自重|無負重|bodyweight|\bBW\b/ig); }
  // 重量：一邊 20 kg、各20kg、5kg/邊、5kg每邊
  if ((m = l.match(/(一邊|每邊|單邊|各)\s*(\d+(?:\.\d+)?)\s*(kg|公斤|lbs?|磅)?/i))) { o.wt = +m[2]; o.unit = /lb|磅/i.test(m[3] || '') ? 'lb' : 'kg'; o.per = 'side'; cut(m[0]); }
  else if ((m = l.match(/(\d+(?:\.\d+)?)\s*(kg|公斤|lbs?|磅)\s*(\/\s*邊|每邊|一邊|\/\s*side|each)?/i))) { o.wt = +m[1]; o.unit = /lb|磅/i.test(m[2]) ? 'lb' : 'kg'; if (m[3]) o.per = 'side'; cut(m[0]); }
  // 組×次：2x8、2x30sec、3x1min、2 x 8 下
  if ((m = l.match(/(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(secs?|s\b|秒|mins?|分鐘|分|下|次|reps?)?/i))) { o.sets = +m[1]; var v = +m[2], u = (m[3] || '').toLowerCase(); if (/^s|秒/.test(u)) o.sec = v; else if (/min|分/.test(u)) o.sec = Math.round(v * 60); else o.reps = v; cut(m[0]); }
  else if ((m = l.match(/(\d+)\s*組\s*[,x]?\s*(?:每組\s*)?(\d+(?:\.\d+)?)\s*(下|次|秒|secs?|s\b|分鐘|分)/i))) { o.sets = +m[1]; if (/秒|^s/i.test(m[3])) o.sec = +m[2]; else if (/分/.test(m[3])) o.sec = Math.round(+m[2] * 60); else o.reps = +m[2]; cut(m[0]); }
  else if ((m = l.match(/(\d+(?:\.\d+)?)\s*(下|次|秒|secs?|s\b)\s*[,x]?\s*(\d+)\s*組/i))) { o.sets = +m[3]; if (/秒|^s/i.test(m[2])) o.sec = +m[1]; else o.reps = +m[1]; cut(m[0]); }
  else {
    if ((m = l.match(/(\d+)\s*組/))) { o.sets = +m[1]; cut(m[0]); }
    if ((m = l.match(/(\d+(?:\.\d+)?)\s*(secs?|秒)/i))) { o.sec = +m[1]; cut(m[0]); }
    else if ((m = l.match(/(\d+(?:\.\d+)?)\s*(mins?|分鐘)/i))) { o.sec = Math.round(+m[1] * 60); cut(m[0]); }
    else if ((m = l.match(/(\d+)\s*(下|次|reps?)/i))) { o.reps = +m[1]; cut(m[0]); }
  }
  o.has = o.sets != null || o.reps != null || o.sec != null || o.wt != null;
  o.name = l.replace(/[,:：\-–~|｜()（）\[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
  return o;
}
function hbLift(text, today) {
  var out = { date: '', place: '', ex: [], lost: [], min: 0 }, pend = null;
  function add(name, d, raw) {
    var o = { name: name, canon: liftCanon(name), sets: d ? d.sets : null, reps: d ? d.reps : null, sec: d ? d.sec : null, wt: d ? d.wt : null, unit: d ? d.unit : '', per: d ? d.per : '', bw: d && d.bw && d.wt == null ? true : undefined, raw: raw };
    o.bi = LIFT_UNI.some(function (k) { return name.indexOf(k) >= 0; });
    o.need = !(o.sets > 0) || !(o.reps > 0 || o.sec > 0);
    o.place = out.place || '';
    o.dose = liftDose(o); o.note = '';
    out.ex.push(o);
  }
  String(text || '').split(/\r?\n/).forEach(function (raw0) {
    var raw = raw0.trim(); if (!raw) return;
    var l = liftNorm(raw).replace(/^\s*(?:[-•・‧●○◦▪︎►▶✔✓☑️]+|\d{1,2}[.)、]\s+(?=\D))\s*/, '').trim(); if (!l) return;
    var dt = liftDate(l, today); if (dt) { if (!out.date) out.date = dt; return; }
    var pl = LIFT_PLACE.filter(function (x) { return x[0].test(l); })[0];
    if (pl && l.replace(pl[0], '').replace(/[\s:：,]/g, '').length === 0) { out.place = pl[1]; return; }
    var mm = l.match(/^(?:共|總共|做了|全部)?\s*(\d+)\s*(分鐘|分|min)\s*$/i); if (mm) { out.min = +mm[1]; return; }
    var d = liftLine(l);
    if (pl && d.name.indexOf(pl[1].slice(0, 2)) === 0) { out.place = out.place || pl[1]; d.name = d.name.replace(pl[0], '').trim(); }
    if (!d.has) {
      if (/\d/.test(l) || !/[\u4e00-\u9fffA-Za-z]/.test(l)) { if (pend) { add(pend.n, null, pend.r); pend = null; } out.lost.push(raw); return; }
      if (pend) add(pend.n, null, pend.r);
      pend = { n: d.name, r: raw }; return;
    }
    if (!d.name) { if (pend) { add(pend.n, d, pend.r + ' / ' + raw); pend = null; } else out.lost.push(raw); return; }
    if (pend) { add(pend.n, null, pend.r); pend = null; }
    add(d.name, d, raw);
  });
  if (pend) add(pend.n, null, pend.r);
  return out;
}
// 2026-12-16 Kimi：記運動可以直接貼整份課表（ChatGPT 寫的分段課表、或老師寫的「動作 重量 組數×次數」），網站自己整理成分段清單
function hbRichWorkout(text) {
  // 2026-12-25 沒有分段（「1｜暖身 10 分鐘」那種）的課表，走新的課表解析
  if (!/^\s*\d{1,2}\s*[｜|]/m.test(String(text || ''))) { var L = hbLift(text, today()); if (!L.ex.length) return null; return { plan: '', secs: [], ex: L.ex, est: L.min, date: L.date, place: L.place, lost: L.lost, lift: true }; }
  var lines = String(text || '').split(/\r?\n/).map(function (l) { return l.replace(/\s+$/, ''); }).filter(function (l) { return l.trim(); });
  var plan = '', secs = [], ex = [], cur = null, pend = null, kgR = /([\d.]+)\s*(kg|公斤|lb)/i, sxR = /(\d+)\s*[×xX＊*]\s*([\d.]+(?:\s*[–~-]\s*[\d.]+)?)\s*(步|秒|下|次)?/, zuR = /(\d+)\s*組(?:\s*(\d+)\s*(?:下|次))?/;
  function isDose(l) { return /^\s*([\d.]+|輕|中|重|徒手)/.test(l) || /^\s*\d+\s*[×xX＊*]/.test(l); }
  function dose(d) { var o = { dose: '', note: '' }, parts = d.trim().split(/　|\s{2,}/); o.dose = parts.shift().trim(); o.note = parts.join(' ').trim(); var m = o.note.match(/主：([^｜|]+)/); if (m) o.mus = m[1]; var z = o.dose.match(sxR) || o.dose.match(zuR); o.sets = z ? +z[1] : 1; return o; }
  function push(name, d) { var o = d ? dose(d) : { dose: '', note: '', sets: 1 }; o.name = name.trim(); o.sec = cur ? cur.no : ''; ex.push(o); }
  lines.forEach(function (raw) {
    var l = raw.trim(), m;
    if (!plan && !secs.length && !ex.length && !pend && /^[A-Za-z0-9][\w.-]*$/.test(l) && /\d/.test(l) && /-/.test(l)) { plan = l; return; }
    if ((m = l.match(/^(\d{1,2})\s*[｜|]\s*(.+?)(?:\s+([\d.]+(?:\s*[–~-]\s*[\d.]+)?)\s*分鐘)?\s*$/)) && !/kg|×/.test(l)) {
      if (pend) { push(pend); pend = null; }
      var r = m[3] ? m[3].split(/\s*[–~-]\s*/).map(Number) : null; cur = { no: m[1], title: m[2].trim(), range: m[3] || '', min: r ? (r.length > 1 ? (r[0] + r[1]) / 2 : r[0]) : 0 }; secs.push(cur); return;
    }
    if (pend && isDose(l)) { push(pend, l); pend = null; return; }
    if (pend) { push(pend); pend = null; }
    // 老師寫法：同一行有動作和組數，例如「深蹲 20kg 3x10」「臀推 40 公斤 4組12下」
    var one = l.match(/^([^\d]+?)\s+((?:[\d.]+\s*(?:kg|公斤|lb)\s*)?(?:\d+\s*[×xX＊*]\s*[\d.]+.*|\d+\s*組.*))$/i);
    if (one) { push(one[1], one[2]); return; }
    if (/^\d+\s*(分|分鐘|min)\s*$/i.test(l)) return;
    pend = l;
  });
  if (pend) push(pend);
  if (!ex.length) return null;
  var est = Math.round(secs.reduce(function (a, x) { return a + x.min; }, 0));
  return { plan: plan, secs: secs.map(function (x) { return { no: x.no, title: x.title, range: x.range }; }), ex: ex, est: est };
}
