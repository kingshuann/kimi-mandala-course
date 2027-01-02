/* 電腦版排版（2026-12-29 Kimi「重新設計網頁版後台的排版方式」）。只在電腦寬度生效，手機完全不受影響。
   做法：不改原本的函式內容，只在電腦寬度時換掉「怎麼擺」；資料、按鈕、存檔都沿用原本的。 */
(function () {
  var MQ = window.matchMedia('(min-width:1080px)');
  function on() { return PP && MQ.matches && !window.DK_OFF; }
  window.dkOn = on;
  var S = A.dk = { rm: '', mb: '', ro: '', mo: '', sv: '' }; // 每一頁右邊正在看哪一筆
  function dom(h) { var t = document.createElement('div'); t.innerHTML = h; return t; }
  function wrap(name, fn) { var o = window[name]; window[name] = function () { return on() ? fn.apply(this, [o].concat([].slice.call(arguments))) : o.apply(this, arguments); }; }
  var WK = '日一二三四五六';

  /* ── 卡片的頭：圓圖示＋明體標題＋一行說明，右邊放動作 ── */
  function hd(ic, t, sub, act) { return '<div class="dkch"><i class="dkci">' + ic + '</i><div><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + (act || '') + '</div>'; }
  function lnk(attr, t) { return '<button class="dkgo" ' + attr + '>' + t + IC_NE + '</button>'; }
  /* ── 每頁開頭：大標＋一行現在的狀況，右邊搜尋 ── */
  function subT(cur) {
    var now = new Date(), t = today(), w = A.lm.off ? 0 : lmWait('mandala') + lmWait('ronin');
    if (cur === 'home') return (now.getMonth() + 1) + '月' + now.getDate() + '日（' + WK[now.getDay()] + '）' + (w ? '・' + w + ' 位客人在等妳回' : '');
    if (cur === 'soon:msg') return lmWait(A.lm.acct) ? lmWait(A.lm.acct) + ' 位在等妳回' : '都回完了';
    if (cur === 'soon:rsvc') { var V = vsS(), R = ((V.d[V.day] || {}).rows || []).filter(function (r) { return r.st !== 'cancel'; }), un = R.filter(function (r) { return ['ask', 'wait', 'here'].indexOf(r.st) >= 0; }).length; return (V.day === t ? '今天' : vsDayL(V.day)) + (R.length ? ' ' + R.length + ' 位' + (un && V.day <= t ? '，' + un + ' 位還沒結帳' : '') : '還沒有客人'); }
    if (cur === 'soon:rorders') return roLast() ? 'EasyStore 每小時更新，上次 ' + dt(roLast(), 1).slice(-5) : 'EasyStore 每小時更新一次';
    if (cur === 'orders') return A.orders.filter(function (o) { return o.status === '待對帳'; }).length + ' 筆等對帳';
    if (cur === 'soon:rmembers') return (A.rm || []).length + ' 位客人，點一位，右邊直接看資料';
    if (cur === 'members') return A.members.length + ' 位會員，點一位，右邊直接看資料';
    if (cur === 'todo') return todoOpen().length + ' 件還沒做，' + todoOpen().filter(function (x) { return x.due && x.due <= addDays(t, 7); }).length + ' 件一週內到期';
    if (cur === 'sched') return '點日期就能開課、看報名';
    return '';
  }
  wrap('deskHead', function (o, cur) {
    var h = new Date().getHours(), t = '', seg = '', act = '';
    if (A.tab === 'home') t = (h < 5 ? '夜深了' : h < 11 ? '早安' : h < 14 ? '午安' : h < 18 ? '下午好' : '晚安') + '，<em>' + esc(A.nick || 'Kimi 老大') + '</em>';
    else {
      t = cur === 'soon:rsvc' ? '現場<em>服務</em>' : esc(A.tab === cur ? pageLabel(cur) || '會員' : stuOrMemberName());
      var m = BIZ[cur] ? cur : RBIZ[cur];
      if (m && !/supply/.test(cur)) seg = '<div class="seg hbtabs dkseg"><button data-tab="' + m + '" class="' + (cur === m ? 'on' : '') + '">曼陀羅</button><button data-tab="' + BIZ[m] + '" class="' + (cur === m ? '' : 'on') + '">浪人</button></div>';
      if (cur === 'soon:msg' && !A.lm.off) { seg = '<div class="seg hbtabs dkseg">' + LM_ACCTS.map(function (z) { var w = lmWait(z[0]); return '<button' + (z[0] === A.lm.acct ? ' class="on"' : ' data-lmacct="' + z[0] + '"') + '>' + z[1] + (w ? '<i class="dkn">' + w + '</i>' : '') + '</button>'; }).join('') + '</div>'; }
      if (cur === 'sched') act = '<button class="btn" data-home="today">＋ 開課</button>';
      if (cur === 'shop') act = '<button class="btn" data-home="unpaid">去對帳</button>';
    }
    return '<div class="dkbar"><div class="dkt"><h2>' + t + '</h2><p id="dkSub">' + subT(cur) + '</p></div>' + seg + '<div class="dkr">' + act + gsBox('gq', '搜尋訂單、客人、代辦、功能頁') +
      '<button class="ib" data-act="reload" title="重新整理資料">' + IC.reload + '</button></div></div>';
  });

  /* ── 左邊選單：常用一行一個，其他五類兩個一排，全部攤開不用捲 ── */
  wrap('chrome', function (o) {
    var g0 = A.gopen; A.gopen = {}; NAV_GROUPS.forEach(function (g, i) { A.gopen[i] = 1; });
    o(); A.gopen = g0 || { 1: 1, 2: 1 };
    var sn = document.querySelector('#side .sn'); if (!sn) return;
    var lg = document.querySelector('#side .lg'); if (lg && !document.querySelector('.dkadd')) lg.insertAdjacentHTML('afterend', '<div class="dkadd"><button data-dkadd aria-label="快速新增">＋<span> 快速新增</span></button></div>');
    if (lg && !document.querySelector('.dkpin')) lg.insertAdjacentHTML('beforebegin', '<button class="dkpin" data-dkpin></button>');
    var box = null; [].slice.call(sn.children).forEach(function (e) {
      if (e.classList.contains('all')) { var p = document.createElement('p'); p.className = 'ngh'; p.textContent = e.textContent.trim(); sn.replaceChild(p, e); box = document.createElement('div'); box.className = 'dkg'; sn.insertBefore(box, p.nextSibling); return; }
      if (box) box.appendChild(e);
    });
    // 收起來時只留常用的圖示；正在看的頁不在常用裡，就把它的圖示接在下面
    var g = sn.querySelector('.ngh ~ .ngh'), c = sn.querySelector('.dkg .on'), k = c && c.dataset.tab, un = [].slice.call(sn.querySelectorAll('.dkg .bd')).reduce(function (a, b) { return a + (+b.textContent || 0); }, 0);
    if (g) g.insertAdjacentHTML('beforebegin', (k ? '<button class="on dkcur" data-tab="' + k + '" title="' + esc(c.textContent.trim()) + '">' + navIc(k) + '</button>' : '') + '<button class="dkexp" data-dkexp aria-label="打開側邊欄" title="打開側邊欄"><svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg>' + (un ? '<i class="bd">' + un + '</i>' : '') + '</button>');
    sideHook(); sideSt();
  });

  /* ── 側邊欄：平常收成一條，滑過去或點一下打開；按鎖頭就固定開著（這台電腦會記得） ── */
  var pin = (function () { try { return localStorage.getItem('imk_dkpin') === '1'; } catch (e) { return false; } })(), sOp = false, sT = 0;
  var LK = '<svg viewBox="0 0 24 24"><rect x="5.5" y="11" width="13" height="9" rx="2.2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>', UL = '<svg viewBox="0 0 24 24"><rect x="5.5" y="11" width="13" height="9" rx="2.2"/><path d="M8.5 11V7.5a3.5 3.5 0 0 1 6.8-1.2"/></svg>';
  function sideSt() {
    var h = document.documentElement.classList; h.toggle('dkmini', !pin); h.toggle('dkopen', !pin && sOp);
    var b = document.querySelector('.dkpin'); if (b) { b.innerHTML = pin ? LK : UL; b.title = pin ? '已鎖住，按一下改回自動收起來' : '鎖住，一直開著'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', pin); }
  }
  function sideOp(v, ms) { clearTimeout(sT); sT = setTimeout(function () { if (!v && document.querySelector('.dkpop')) return; sOp = v; sideSt(); }, ms); }
  function sideHook() {
    var sd = document.getElementById('side'); if (!sd || sd._dk) return; sd._dk = 1;
    sd.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') sideOp(true, 120); });
    sd.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') sideOp(false, 260); });
  }

  /* ── 首頁：一週一條，下面左邊今天要做的事，右邊錢和提醒，一塊一張卡 ── */
  function waitBox() { // 等妳回的客人：直接看到最後一句，點了就到對話
    if (A.lm.off) return '';
    var L = (A.lm.cts || []).filter(function (c) { return c.status === 'wait' && !lmHid(c) && LM_ACCTS.some(function (z) { return z[0] === c.acct; }); }).sort(function (a, b) { return a.last_at < b.last_at ? 1 : -1; });
    return '<section class="dkc dkw">' + hd(navIc('soon:msg'), '等妳回的客人', L.length ? '最久的等了 ' + ago(L[L.length - 1].last_at) : '都回完了', lnk('data-tab="soon:msg"', '到客服')) + L.slice(0, 4).map(function (c) {
      return '<button class="krow" data-dkmsg="' + esc(c.acct + '|' + c.user_id) + '"><i class="dkb ' + (c.acct === 'ronin' ? 'r' : 'm') + '">' + lmBrand(c.acct) + '</i><span class="km"><b>' + esc(lmNP(c)[0]) + '</b><small>' + esc(c.last_text || '') + '</small></span><span class="kr">' + lmT(c.last_at) + '</span></button>';
    }).join('') + (L.length > 4 ? '<button class="klnk kmore" data-tab="soon:msg">還有 ' + (L.length - 4) + ' 位' + IC_NE + '</button>' : '') + '</section>';
  }
  function ago(at) { var m = Math.round((Date.now() - new Date(at)) / 6e4); return m < 60 ? m + ' 分鐘' : m < 1440 ? Math.round(m / 60) + ' 小時' : Math.round(m / 1440) + ' 天'; }
  wrap('vsHome', function (o) {
    var k = dom(o()), b = k.querySelector('.vshb'), R = ((vsS().d[today()] || {}).rows || []).filter(function (r) { return r.st !== 'cancel'; }), pd = R.filter(function (r) { return r.st === 'paid'; });
    return hd(navIc('soon:rsvc'), '今天的現場服務', R.length ? R.length + ' 位，' + pd.length + ' 位結帳了' + (pd.length ? '・' + money(Math.round(pd.reduce(function (a, r) { return a + (+r.amt || 0); }, 0))) : '') : '浪人', lnk('data-vsh=""', '看全部')) + (b ? b.outerHTML : '');
  });
  wrap('ppHome', function (o, os, mo) {
    (A.rAlert = A.rAlert || {}).wait = A.lm.off ? 0 : lmWait('ronin'); // 店舖提醒的「客人等回覆」原本漏算浪人
    var k = dom(o(os, mo)).firstChild, P = { card: '', todo: '', shop: '', cls: '' }, at = '';
    [].slice.call(k.children).forEach(function (e) {
      if (/\b(ktop|khd)\b/.test(e.className) || e.id === 'vsH') return;
      if (e.classList.contains('kcard')) { P.card = e.outerHTML; return; }
      if (e.classList.contains('klab')) { at = /今日代辦/.test(e.textContent) ? 'todo' : /店舖提醒/.test(e.textContent) ? 'shop' : 'cls'; return; }
      P[at] += e.outerHTML;
    });
    return '<div class="kp dkhome"><section class="dkc dkwkc">' + week(1) + '</section><div class="dkcol"><section class="dkc" id="vsH">' + vsHome() + '</section>' +
      (tdOff() ? '' : '<section class="dkc">' + hd(navIc('todo'), '今日代辦', '先做一週內到期的', lnk('data-tab="todo"', '全部 ' + todoOpen().length)) + P.todo + '</section>') + '</div>' +
      '<div class="dkcol">' + P.card + '<section class="dkc dkst">' + P.shop + '</section>' + waitBox() + '<section class="dkc dkcls">' + hd(navIc('sched'), '接下來兩週的課', '曼陀羅', lnk('data-tab="sched"', '排課')) + P.cls + '</section></div></div>';
  });

  /* ── 兩欄：把原本由上往下一長串的區塊，分成左右兩欄 ── */
  function two(html, isHead, pick) {
    var t = dom(html), top = '', G = [], cur = null;
    [].slice.call(t.children).forEach(function (e) { if (isHead(e)) { cur = []; G.push(cur); } if (cur) cur.push(e.outerHTML); else top += e.outerHTML; });
    if (!G.length) return html; if (G.length < 2) return '<div class="dkpre">' + top + '</div><section class="dkc dk1">' + G[0].join('') + '</section>';
    var L = '', R = '', a = 0, b = 0;
    G.forEach(function (g, i) { var s = '<section class="dkc">' + g.join('') + '</section>', w = s.length, r = pick ? pick(i, G.length) : a > b; if (r) { R += s; b += w; } else { L += s; a += w; } });
    return '<div class="dkpre">' + top + '</div><div class="dk2"><div class="dkcol">' + L + '</div><div class="dkcol">' + R + '</div></div>';
  }
  var isPlb = function (e) { return e.classList.contains('plb'); };
  wrap('ppShop', function (o, a, b) { return two(o(a, b), isPlb, function (i, n) { return i === n - 1; }); });
  wrap('ppRshop', function (o) { return two(o(), isPlb, function (i, n) { return i === n - 1; }); });
  wrap('todoView', function (o) { return two(o(), function (e) { return e.classList.contains('sec'); }); });
  wrap('ppHbToday', function (o) {
    var h = two('<p class="plb dkhide"></p>' + o(), isPlb, function (i) { return i >= 2; });
    return h;
  });

  /* ── 清單＋右邊直接看：訂單、會員、現場服務共用 ── */
  function pane(h) { return '<aside class="dkp" id="dkP">' + h + '</aside>'; }
  function kv(L) { return L.filter(function (m) { return m[1]; }).map(function (m) { return '<p class="cot">' + m[0] + '</p><p class="cop">' + m[1] + '</p>'; }).join(''); }
  function custHd(c) {
    var n = +c.orders_count || 0;
    return (c.line_user_id || c.oa_chat_id ? '<button class="dkbt on" data-rmgo="' + esc(c.id) + '">看對話</button>' : '<button class="dkbt" data-rmlk="' + esc(c.id) + '">綁定 LINE</button>') + (A.tab === 'soon:rmembers' ? '' : '<button class="dkbt" data-dkrm="' + esc(c.id) + '">會員資料</button>') + (n ? '<small>消費 ' + n + ' 次・' + money(+c.total_spent || 0) + '</small>' : '');
  }
  function custOf(c) { return A.lm.cts.filter(function (x) { return x.acct === 'ronin' && x.user_id === c.line_user_id; })[0] || { acct: 'ronin', user_id: c.line_user_id || 'rm:' + c.id, name: c.name, nick: c.name, rmr: c }; }
  function rvRead(c) { // 只讀整理好的回顧和照片（不叫 AI）
    var K = lmRvKey(c), uid = c.user_id, R = A.lm.rv = A.lm.rv || {}; if (R[uid]) return;
    var dn = function () { poll(); if (A.tab === 'soon:msg') lmRvPaint(uid); }, v = R[uid] = { t: {}, p: [], at: 0 }, ks = [K.ph, K.uid].filter(Boolean), ors = []; if (K.ph) ors.push('phone.eq.' + K.ph); if (/^U[0-9a-f]{32}$/.test(uid)) ors.push('user_id.eq.' + uid);
    sb.from('ronin_visit_reviews').select('ckey,day,text,manual').in('ckey', ks).then(function (b) { (b.data || []).forEach(function (x) { v.t[x.day] = x; }); dn(); });
    if (ors.length) sb.from('ronin_photos').select('*').or(ors.join(',')).order('id').limit(200).then(function (b) { v.p = b.data || []; return vpSign(vpPaths(v.p)); }).then(dn, function () { });
  }
  // 客服的客人背景現在一直開著：先讀整理好的，停在這位 5 秒以上才請 AI 補整理，快速切換不會一直花錢
  var rt = 0; wrap('lmRvLoad', function (o, c) { if (A.tab !== 'soon:msg') return o(c); rvRead(c); clearTimeout(rt); rt = setTimeout(function () { var n = lmCur(); if (A.tab === 'soon:msg' && n && n.user_id === c.user_id) o(c); }, 5000); });
  function custBg(c) { var x = custOf(c); rvRead(x); return '<div class="lmbgp still">' + lmBgIn(x, poll, true).body + '</div>'; }
  var srcT = { pos: ['現場', 'a'], cp: ['代寄', 'b'] };
  function src(o) { var z = srcT[o.channel] || ['網路', 'c']; return '<i class="dkb o' + z[1] + '">' + z[0] + '</i>'; }
  function itNm(i) { return i.name + (i.variant ? '（' + i.variant + '）' : '') + (i.qty > 1 ? ' ×' + i.qty : ''); }
  function itShort(L) { var a = (L || []).map(function (i) { return /穿洞/.test(i.name) && i.variant ? '穿洞 ' + i.variant : i.name.split('｜')[0]; }); return a.filter(function (x, i) { return a.indexOf(x) === i; }).join('、'); }

  /* 浪人訂單 */
  function roList() {
    var F = roF(), sg = (A.pgSeg || {}).rorders || '全部';
    return (A.ro || []).filter(function (o) {
      var k = roKind(o), d = ymd(new Date(o.created_at)); if (k === 'pre' || (k === 'svc' && o.cancelled)) return false;
      return (!F.src.length || F.src.indexOf(k === 'svc' ? '現場' : '網路') >= 0) && (!F.from || d >= F.from) && (!F.to || d <= F.to);
    }).filter(function (o) { return sg === '全部' || roSt(o)[0] === sg; });
  }
  function roLine(o, cl) {
    var st = roSt(o), done = st[0] === '已完成';
    return '<button class="dko' + (cl || '') + (String(o.id) === S.ro && !cl ? ' on' : '') + '" data-dko="' + esc(o.id) + '"><em>' + esc(o.number || '') + '</em><b>' + esc(roName(o.customer) || '沒有留名字') + '</b>' + src(o) + '<span class="d">' + roMD(o.created_at) + '</span><span class="i">' + esc(itShort(o.items)) + '</span><span class="n">' + (+o.total || 0).toLocaleString('en-US') + '</span><span class="s' + (done ? '' : ' w') + '">' + st[0] + '</span></button>';
  }
  function roPane() {
    var o = (A.ro || []).filter(function (x) { return String(x.id) === S.ro; })[0]; if (!o) return '<p class="dke">點左邊的訂單，明細會顯示在這裡</p>';
    var st = roSt(o), c = roCustOf(o), oth = c ? rmOrders(c).filter(function (x) { return x.id !== o.id; }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }) : [];
    return '<div class="dkph"><div><b>' + esc(o.number || '') + '　' + esc(roName(o.customer) || '') + '</b>' + src(o) + '</div><span class="s' + (st[0] === '已完成' ? '' : ' w') + '">' + st[0] + '</span></div>' +
      '<p class="dkh">訂單明細</p><div class="dkit">' + (o.items || []).map(function (i) { return '<p><span>' + esc(i.name) + (i.variant ? '<small>' + esc(i.variant) + '</small>' : '') + '</span><em>×' + (i.qty || 1) + '</em></p>'; }).join('') + '<p class="t"><span>合計</span><em>' + money(+o.total || 0) + '</em></p></div>' +
      '<div class="dkkv">' + kv([['下單', dt(o.created_at, 1)], ['付款', o.paid_at ? dt(o.paid_at, 1) : '還沒付款'], ['運費', +o.shipping ? money(+o.shipping) : ''], ['退款', +o.refund ? money(+o.refund) : ''], ['電話', esc(o.phone || '')], ['備註', esc(o.note || '')]]) + '</div>' +
      (roIsPre(o) && ((A.ron || {})[o.id] || {}).how === '寄出' && st[0] === '待出貨' ? '<p><button class="dkbt" data-roback="' + esc(o.id) + '">放回預購追蹤</button></p>' : '') +
      (c ? '<p class="dkh">這位客人</p><div class="dkac">' + custHd(c) + '</div>' + (cvTr(c) ? lmBgSum(cvTr(c), '') : '') + (oth.length ? '<p class="dkh">其他訂單</p><div class="dkol">' + oth.slice(0, 6).map(function (x) { return roLine(x, ' sm'); }).join('') + '</div>' : '') : '');
  }
  wrap('pgView', function (o, k, P) {
    if (k !== 'rorders' || A.tab !== 'soon:rorders') return o(k, P);
    var L = roList(); if (!L.some(function (x) { return String(x.id) === S.ro; })) S.ro = L.length ? String(L[0].id) : '';
    var bar = P.filter(function (b) { return b.seg || b.html; }), st = P.filter(function (b) { return b.stats; });
    return '<div class="dktop">' + o(k, st) + '<div class="dkfl">' + o(k, bar) + '</div></div>' + (L.length ? '<div class="dkl dkc"><div class="dko hd"><em>編號</em><b>姓名</b><i>來源</i><span class="d">日期</span><span class="i">品項</span><span class="n">金額</span><span class="s">狀態</span></div>' + L.map(function (x) { return roLine(x); }).join('') + '</div>' : '<p class="muted pgn">沒有符合的訂單。</p>') + pane(roPane());
  });

  /* 曼陀羅訂單 */
  function moLine(o, cl) {
    return '<button class="dko mo' + (cl || '') + (String(o.id) === S.mo && !cl ? ' on' : '') + '" data-dkmo="' + esc(o.id) + '"><em>' + esc(o.order_no || '') + '</em><b>' + esc(o.name || '') + '</b><i class="dkb ' + (o.kind === 'course' ? 'oa' : 'ob') + '">' + (o.kind === 'course' ? '課程' : '商品') + '</i><span class="d">' + roMD(o.created_at) + '</span><span class="i">' + esc((o.items || []).map(function (x) { return x.name; }).join('、')) + '</span><span class="n">' + (+o.total || 0).toLocaleString('en-US') + '</span><span class="s' + (o.status === '待對帳' ? ' w' : '') + '">' + esc(o.status || '') + '</span></button>';
  }
  function moPane(o) {
    if (!o) return '<p class="dke">點左邊的訂單，明細會顯示在這裡</p>';
    var m = A.members.filter(function (x) { return x.id === o.member_id || (o.phone && x.phone === o.phone); })[0], oth = A.orders.filter(function (x) { return x.id !== o.id && (x.phone && x.phone === o.phone); });
    return '<div class="dkph"><div><b>' + esc(o.order_no || '') + '　' + esc(o.name || '') + '</b></div><span class="s' + (o.status === '待對帳' ? ' w' : '') + '">' + esc(o.status || '') + '</span></div>' +
      '<div class="moa">' + (o.backfill ? '<button class="btn sm gh" data-bfdel="' + o.id + '">刪除補登</button>' : '<select data-oid="' + o.id + '" class="st-' + esc(o.status) + '">' + STATUS.map(function (s) { return '<option' + (o.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>') + '<input class="note pnt" data-nid="' + o.id + '" value="' + esc(o.admin_note || '') + '" placeholder="寫備註"></div>' +
      '<p class="dkh">訂單明細</p><div class="dkit">' + (o.items || []).map(function (i) { return '<p><span>' + esc(i.name) + (i.detail ? '<small>' + esc(i.detail) + '</small>' : '') + '</span><em>×' + (i.qty || 1) + '</em></p>'; }).join('') + '<p class="t"><span>合計</span><em>' + money(o.total) + '</em></p></div>' +
      '<div class="dkkv">' + kv([['下單', dt(o.created_at, 1)], ['付款', esc((o.pay_method || '') + (o.last5 ? ' 後五碼 ' + o.last5 : ''))], ['會員折', o.discount ? money(o.discount) : ''], ['運費', o.ship_fee ? money(o.ship_fee) : ''], ['電話', esc(o.phone || '')], ['LINE', esc(o.line_name || '')], ['寄給', o.kind === 'product' && o.ship_name ? esc([o.ship_name, o.ship_phone, o.ship_method, o.ship_address].filter(Boolean).join('　')) : '']]) + '</div>' +
      (m ? '<p class="dkh">這位會員</p><div class="dkac"><button class="dkbt" data-dkmb="' + esc(m.id) + '">會員資料</button><small>加入 ' + dt(m.created_at) + '</small></div>' : '') + (oth.length ? '<p class="dkh">其他訂單</p><div class="dkol">' + oth.slice(0, 6).map(function (x) { return moLine(x, ' sm'); }).join('') + '</div>' : '');
  }
  wrap('orderTable', function (o, L) {
    if (A.tab !== 'orders') return o(L);
    var c = L.filter(function (x) { return String(x.id) === S.mo; })[0] || L[0]; S.mo = c ? String(c.id) : '';
    return (L.length ? '<div class="dkl dkc"><div class="dko mo hd"><em>編號</em><b>姓名</b><i>類別</i><span class="d">日期</span><span class="i">內容</span><span class="n">金額</span><span class="s">狀態</span></div>' + L.map(function (x) { return moLine(x); }).join('') + '</div>' : '<p class="muted pgn">沒有符合的訂單。</p>') + pane(moPane(c));
  });

  /* 會員 */
  function rmPane() {
    var c = rmById(S.rm); if (!c) return '<p class="dke">點左邊的客人，資料會顯示在這裡</p>';
    if (!A.rct && !A.rctIng) { A.rctIng = true; rmCtLoad().then(function () { A.rctIng = false; poll(); }); }
    var L = rmOrders(c).slice().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }), n = +c.orders_count || 0;
    return '<div class="dkph"><div><b>' + esc(roName(c.name) || c.oa_name || '沒有名字') + '</b><small>' + esc(c.phone || '') + '</small></div></div><div class="dkac">' + custHd(c) + '</div>' + custBg(c) +
      (L.length ? '<p class="dkh">消費紀錄</p><div class="dkol">' + L.map(function (x) { return roLine(x, ' sm'); }).join('') + '</div>' : '') +
      '<p class="dkh">基本資料</p><div class="dkkv">' + kv([['第一次消費', n ? rmD(c.first_order_at) : ''], ['最近消費', n ? rmD(c.last_order_at) : ''], ['Email', esc(c.email || '')], ['來源', esc({ easystore: 'EasyStore', line: '只在官方 LINE', timetree: '只在 TimeTree' }[c.source] || c.source || '')]]) + '</div>' + rmLineBlk(c);
  }
  wrap('rmView', function (o) {
    var h = o(); if (!S.rm || !rmById(S.rm)) { var m = /data-rmid="([^"]+)"/.exec(h); S.rm = m ? m[1] : ''; }
    return h.replace('data-rmid="' + S.rm + '" class="mrow rmr"', 'data-rmid="' + S.rm + '" class="mrow rmr on"') + pane(rmPane());
  });
  function mbPane() {
    var m = A.members.filter(function (x) { return String(x.id) === String(S.mb); })[0]; if (!m) return '<p class="dke">點左邊的會員，資料會顯示在這裡</p>';
    var mo = A.orders.filter(function (o) { return o.member_id === m.id || (m.phone && o.phone === m.phone); }), sum = mo.filter(function (o) { return o.status !== '已取消'; }).reduce(function (a, o) { return a + o.total; }, 0);
    return '<div class="dkph"><div><b>' + esc(m.name || '') + '</b><small>' + esc(m.phone || '') + '</small></div><button class="dkbt" data-dkfull="' + esc(m.id) + '">完整資料</button></div>' + (mo.length ? '<div class="dkac"><small>訂單 ' + mo.length + ' 筆・' + money(sum) + '</small></div>' : '') +
      '<div class="dkkv">' + kv([['生日', esc(m.birthday || '未填')], ['Email', esc(m.email || '')], ['加入日期', dt(m.created_at)], ['電子報', m.newsletter ? '有訂' : '沒訂']]) + '</div>' + (typeof ALINE !== 'undefined' ? ALINE.block({ member_id: m.id, student_id: (stuOfMember(m) || {}).id, name: m.name }) : '') +
      (mo.length ? '<p class="dkh">報名和訂單</p><div class="dkol">' + mo.map(function (x) { return moLine(x, ' sm'); }).join('') + '</div>' : '');
  }
  wrap('stuList', function (o, q) { var id = S.mb || (A.members[0] || {}).id; S.mb = id; setTimeout(function () { var e = app.querySelector('[data-mid="' + id + '"]'); if (e) e.classList.add('on'); }, 0); return o(q) + pane(mbPane()); });

  /* 現場服務：上面一週一排，左邊名單，右邊這位客人 */
  wrap('vsRow', function (o, r, i) { return o(r, i).replace('class="co vsr', 'data-dkv="' + i + '" class="co vsr' + (S.svi === i ? ' on' : '')); });
  function svPane(r, i) {
    if (!r) return '<p class="dke">點左邊的客人，資料會顯示在這裡</p>';
    var V = vsS(), c = r.cid && rmById(r.cid), its = []; (r.orders || []).forEach(function (o) { its = its.concat(o.items || []); });
    var no = (r.orders || []).map(function (o) { return o.number || ''; }).join('、'), sub = r.k === 'b' ? bkNote(r.purpose, r.item) : '現場';
    return '<div class="dkph"><div><b>' + esc(r.name) + '</b><small>' + esc(r.phone || '') + '</small></div></div>' + (c ? '<div class="dkac">' + custHd(c) + '</div>' : '') +
      '<p class="dkh">' + (V.day === today() ? '今天' : mcMD(V.day)) + '<small>' + (r.at ? vsHm(r.at) + '　' : '') + esc(sub) + '</small></p>' + (r.note ? '<p class="dknt">' + esc(r.note) + '</p>' : '') +
      (its.length && !r.with ? '<div class="dkit">' + its.map(function (z) { return '<p><span>' + esc(z.name) + (z.variant ? '<small>' + esc(z.variant) + '</small>' : '') + '</span><em>×' + (z.qty || 1) + '</em></p>'; }).join('') + '<p class="t"><span>' + esc(no) + '</span><em>' + money(Math.round(+r.amt || 0)) + '</em></p></div>' : r.with ? '<p class="dknt">跟 ' + esc(r.with) + ' 一起結帳　' + esc(no) + '</p>' : '') + vpStrip(r, i) +
      (c ? '<p class="dkh">客人背景</p>' + custBg(c) : '');
  }
  function week(home) { // 一週一條：圈起來的是正在看的那天，下面寫幾位客人、幾堂課
    var V = vsS(), day = home ? today() : V.day, d0 = new Date(day + 'T12:00:00'), mon = addDays(day, -((d0.getDay() + 6) % 7)), h = '';
    for (var i = 0; i < 7; i++) { var d = addDays(mon, i), c = V.d[d] || {}; if (!c.at && !c.ing) vsLoad(d);
      var R = (c.rows || []).filter(function (r) { return r.st !== 'cancel'; }), un = d <= today() && R.some(function (r) { return r.st === 'ask'; }), cl = home ? shownSess().filter(function (s) { return s.status === '開放' && s.date <= d && (s.end_date || s.date) >= d; }).length : 0;
      h += '<button ' + (home ? 'data-dkday' : 'data-vsgo') + '="' + d + '" class="' + (d === day ? 'on' : '') + '"><small>' + (d === today() ? '今天' : '週' + '一二三四五六日'[i]) + '</small><b>' + (+d.slice(8)) + '</b><em' + (un ? ' class="w"' : '') + '>' + (c.rows ? [R.length ? R.length + ' 位' : '', cl ? cl + ' 堂課' : ''].filter(Boolean).join('・') || '–' : '') + '</em></button>'; }
    return '<div class="dkwk">' + (home ? '' : '<button class="ar" data-vsgo="' + addDays(day, -7) + '" aria-label="上一週">‹</button>') + h + (home ? '' : '<button class="ar" data-vsgo="' + addDays(day, 7) + '" aria-label="下一週">›</button>') + '</div>';
  }
  wrap('vsView', function (o) {
    var V = vsS(), R = (V.d[V.day] || {}).rows || [], key = S.sv.split('|');
    if (key[0] !== V.day || !R[+key[1]]) { var j = 0; for (var i = 0; i < R.length; i++) if (['ask', 'wait', 'here'].indexOf(R[i].st) >= 0) { j = i; break; } S.sv = V.day + '|' + j; }
    S.svi = +S.sv.split('|')[1]; var h = o(); S.svi = -1; var i0 = +S.sv.split('|')[1];
    return '<div class="dktop dkc dkwkc">' + week() + '</div><div class="dkl dksv dkc">' + h + '</div>' + (R.length ? pane(svPane(R[i0], i0)) : pane('<p class="dke">這天還沒有客人</p>'));
  });
  wrap('vsPaint', function (o) { o(); weekT(); });
  var wt = 0; function weekT() { clearTimeout(wt); wt = setTimeout(function () { var w = document.querySelector('.dkwk'); var p = document.getElementById('dkSub'); if (!w || !on() || (A.tab !== 'soon:rsvc' && A.tab !== 'home')) return; w.outerHTML = week(A.tab === 'home'); if (p) p.textContent = subT(navKey()); }, 250); }
  wrap('vsLoad', function (o, d) { o(d); weekT(); setTimeout(weekT, 900); });

  /* 右邊的內容讀到新資料時，只換右邊 */
  function paneNow() {
    if (A.tab === 'soon:rorders') return roPane(); if (A.tab === 'soon:rmembers') return rmPane();
    if (A.tab === 'soon:rsvc') { var V = vsS(), i = +S.sv.split('|')[1], r = ((V.d[V.day] || {}).rows || [])[i]; return r ? svPane(r, i) : null; } return null;
  }
  var pt = 0; function poll() { clearTimeout(pt); pt = setTimeout(function () { var p = document.getElementById('dkP'); if (!p || !on()) return; var ae = document.activeElement; if (ae && p.contains(ae)) return; var h = paneNow(), y = p.scrollTop; if (h != null && p._h !== h) { p.innerHTML = p._h = h; p.scrollTop = y; } }, 60); }

  /* ── 客服：名單、對話、客人背景三欄，背景一直開著 ── */
  // 找客人的放大鏡放在名單上面；沒有人在等回覆時，一進來先看全部
  wrap('msgView', function (o) { return o().replace(/(<button data-lmf="check"[^>]*>[^<]*<\/button>)/, function (m) { return m + lmSrchBtn(); }); });
  wrap('lmBg', function (o, c) {
    if (A.tab !== 'soon:msg' || A.lm.bgEd) return o(c);
    A.lm.bgOn = 1; var h = o(c); A.lm.bgOn = 0; var r = lmRc(c);
    return h.replace('class="lmbgw on"', 'class="lmbgw on dkbg"').replace('<div class="lmbgp">', '<div class="dkac">' + (r ? custHd(r).replace(/<button class="dkbt on".*?<\/button>/, '') : '<small>這位還沒對到會員</small>') + '</div><div class="lmbgp still">');
  });
  wrap('lmConv', function (o) { // 曼陀羅的客人：右邊放會員、報名和訂單
    var h = o(), c = lmCur(); if (!c || c.acct !== 'mandala') return h;
    var w = lmWho(c), m = w && A.members.filter(function (x) { return x.name === w.n && (!w.p || lmPh(x.phone) === w.p); })[0], mo = m ? A.orders.filter(function (x) { return x.member_id === m.id; }) : [];
    return h.replace('<div class="lmm"', '<div class="lmbgw on dkbg"><div class="lmbgc"><div class="lmbgh"><b>學生資料</b></div>' + (m ? '<div class="dkac"><button class="dkbt" data-dkmb="' + esc(m.id) + '">會員資料</button><small>訂單 ' + mo.length + ' 筆</small></div><div class="lmbgp still"><div class="dkol">' + mo.map(function (x) { return moLine(x, ' sm'); }).join('') + '</div></div>' : '<div class="dkac"><small>這個 LINE 還沒對到會員，在會員頁綁定後，這裡會顯示報名和訂單</small></div>') + '</div></div><div class="lmm"');
  });

  /* ── 排課：右邊平常列接下來的課 ── */
  wrap('schedView', function (o) {
    var h = o(); if (A.day) return h; var t = today(), L = shownSess().filter(function (s) { return s.status === '開放' && s.date >= t; }).sort(function (a, b) { return (a.date + a.time_start).localeCompare(b.date + b.time_start); }).slice(0, 12);
    return h.replace(/<p class="muted" style="margin-top:12px">點月曆上的日期[^<]*<\/p>/, hd(navIc('sched'), '接下來的課', '點日期後，這裡換成那天的報名') + (L.length ? L.map(function (s) { var n = heads(enrOf(s.id)); return '<button class="krow" data-home="' + s.date + '"><span class="kt">' + mcMD(s.date) + '</span><span class="km"><b>' + CNAME[s.course] + '・' + sTime(s) + '</b><small>' + esc(s.location) + '・週' + WK[new Date(s.date + 'T00:00:00').getDay()] + '</small></span><span class="kr">' + (n ? n + ' 人' : '還沒有人') + ' ›</span></button>'; }).join('') : '<p class="kempty">還沒有排課</p>') + '');
  });

  wrap('render', function (o) { if (A.tab !== 'soon:msg') S.lmIn = 0; else if (!S.lmIn && (A.lm.cts || []).length) { S.lmIn = 1; if (A.lm.f === 'wait' && !lmWait(A.lm.acct)) A.lm.f = 'all'; } document.documentElement.classList.add('dk'); app.dataset.dkf = A.lm.f; /* 不能叫 data-lmf：那是客服分頁按鈕的記號，掛在整頁上會讓每一下空白點擊都重畫（2027-01-02 待對帳選單一點就閃掉） */ app.dataset.pg = String(A.tab).replace(/[^a-z]/gi, ''); return o(); });
  var r1 = window.render; window.render = function () { if (!on()) document.documentElement.classList.remove('dk'); return r1.apply(this, arguments); };

  /* 右邊改了訂單狀態，存好後左邊那一行、右上角的字跟著換 */
  document.addEventListener('change', function (e) {
    var t = e.target; if (!on() || A.tab !== 'orders' || !t.matches || !t.matches('#dkP select[data-oid]')) return;
    var id = +t.dataset.oid, v = t.value, n = 0;
    (function w() { var o = A.orders.filter(function (x) { return x.id === id; })[0]; if (o && o.status === v) { if (A.tab === 'orders') keep(render); return; } if (++n < 40) setTimeout(w, 200); })();
  });

  /* ── 點清單：右邊換內容，不跳頁 ── */
  window.addEventListener('click', function (e) {
    if (!on() || !e.target.closest) return; var t = e.target, b, stop = function () { e.preventDefault(); e.stopImmediatePropagation(); };
    var pop = document.querySelector('.dkpop'); if (pop && !t.closest('.dkadd')) pop.remove();
    if ((b = t.closest('[data-dkpin]'))) { stop(); pin = !pin; sOp = !pin; try { localStorage.setItem('imk_dkpin', pin ? '1' : '0'); } catch (x) { } return sideSt(); }
    if (t.closest('[data-dkexp]')) { stop(); return sideOp(true, 0); }
    if (sOp && !t.closest('#side')) sideOp(false, 0);
    if ((b = t.closest('[data-dkadd]'))) { stop(); sideOp(true, 0); if (pop) return pop.remove(); return b.insertAdjacentHTML('afterend', '<div class="dkpop">' + (tdOff() ? '' : '<button data-dkq="meal">記一餐</button>') + '<button data-dkq="cls">開一堂課</button><button data-dkq="vs">現場補一位客人</button><button data-dkq="mc">新的客製畫</button></div>'); }
    if ((b = t.closest('[data-dkq]'))) { stop(); pop.remove(); var k = b.dataset.dkq; if (k === 'meal') { A.tab = 'meal'; render(); } else if (k === 'cls') { A.tab = 'sched'; A.day = today(); A.ym = A.day.slice(0, 7); render(); } else if (k === 'vs') { var vv = vsS(); vv.day = today(); vv.add = {}; A.tab = 'soon:rsvc'; render(); } else { A.tab = 'soon:pre'; mcOpen(null); A.mcEdit = 'new'; render(); } return window.scrollTo(0, 0); }
    if ((b = t.closest('[data-dkday]'))) { stop(); vsS().day = b.dataset.dkday; vsS().add = null; A.tab = 'soon:rsvc'; render(); return window.scrollTo(0, 0); }
    if ((b = t.closest('[data-dkmsg]'))) { stop(); var q = b.dataset.dkmsg.split('|'); return goMsg({ acct: q[0], uid: q[1], list: 1 }); }
    if ((b = t.closest('[data-dko]'))) { stop(); S.ro = b.dataset.dko; if (A.tab !== 'soon:rorders') { A.tab = 'soon:rorders'; A.roF = null; if (A.pgSeg) A.pgSeg.rorders = '全部'; render(); return window.scrollTo(0, 0); } return sel(b, '[data-dko]', '.dkl [data-dko="' + S.ro + '"]'); }
    if ((b = t.closest('[data-dkmo]'))) { stop(); S.mo = b.dataset.dkmo; A.tab = 'orders'; return keep(render); }
    if ((b = t.closest('[data-dkrm]'))) { stop(); S.rm = b.dataset.dkrm; A.tab = 'soon:rmembers'; A.q = ''; A.mpgTo = { k: 'r', id: S.rm }; render(); return near(); }
    if ((b = t.closest('[data-dkmb]'))) { stop(); S.mb = b.dataset.dkmb; A.tab = 'members'; A.q = ''; A.mpgTo = { k: 'm', id: S.mb }; render(); return near(); }
    if ((b = t.closest('[data-dkfull]'))) { stop(); A.tab = b.dataset.dkfull; render(); return window.scrollTo(0, 0); }
    if (A.tab === 'soon:rmembers' && (b = t.closest('.mlist [data-rmid]')) && !t.closest('[data-rmgo],[data-rmlk]')) { stop(); S.rm = b.dataset.rmid; return sel(b, '.mlist [data-rmid]'); }
    if (A.tab === 'members' && (b = t.closest('.mlist [data-mid]')) && !t.closest('.rmck')) { stop(); S.mb = b.dataset.mid; return keep(render); }
    if (A.tab === 'soon:rsvc' && (b = t.closest('.dksv [data-dkv]')) && !t.closest('.vsw,.vpa,.ttlk,.vpr,.vpsb')) { stop(); S.sv = vsS().day + '|' + b.dataset.dkv; return sel(b, '.dksv [data-dkv]'); }
  }, true);
  function near() { var x = app.querySelector('.mrow.on'); if (x) x.scrollIntoView({ block: 'center' }); }
  function keep(f) { var w = document.querySelector('.wrap.in'), y = w.scrollTop; f(); w.scrollTop = y; }
  function sel(b, all, me) { app.querySelectorAll(all + '.on').forEach(function (x) { x.classList.remove('on'); }); var x = me ? app.querySelector(me) : b; if (x) x.classList.add('on'); var p = document.getElementById('dkP'), h = paneNow(); if (p && h != null) { p.innerHTML = p._h = h; p.scrollTop = 0; } }
  // 上下鍵換下一筆
  document.addEventListener('keydown', function (e) {
    if (!on() || !/^Arrow(Up|Down)$/.test(e.key) || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)) return;
    var L = [].slice.call(app.querySelectorAll('.dkl>[data-dko],.dkl>[data-dkmo],.mlist [data-rmid],.mlist [data-mid],.dksv [data-dkv]')), i = L.findIndex(function (x) { return x.classList.contains('on'); }); if (i < 0) return;
    var n = L[i + (e.key === 'ArrowDown' ? 1 : -1)]; if (!n) return; e.preventDefault(); n.click(); n = [].slice.call(app.querySelectorAll('.dkl>[data-dkmo].on,.mlist .on'))[0] || n; n.scrollIntoView({ block: 'nearest' });
  });
  if (app.classList.contains('in')) render();
})();
