// 2026-12-09：魔法牌卡收藏簿
// 每抽到一張牌就收進收藏簿（22 格），看得到已收集幾張、缺哪幾張、連續抽牌幾天。
// 沒登入：存在這支手機／這台電腦的瀏覽器；登入會員：同步存到會員帳號（換手機也看得到）。
// 需要 index.html 裡的 DECK、DK_ASP、DK_READ（抽牌資料）。
(function () {
  var KEY = 'imk_cards', N = DECK.length;
  function day(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.c) return v; } catch (e) {} return { c: {}, d: [] }; }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  var A = load();
  // 收藏簿上線前就抽過牌的人：把最後一次抽到的那張先收進來
  (function () { try { var r = JSON.parse(localStorage.getItem('imk_magic_draw') || 'null'); if (r && r.i != null && !A.c[r.i]) { A.c[r.i] = { n: 1, f: r.at, l: r.at }; if (A.d.indexOf(day(r.at)) < 0) A.d.push(day(r.at)); save(A); } } catch (e) {} })();

  function have() { return Object.keys(A.c).length; }
  function streak() {
    var s = {}; A.d.forEach(function (x) { s[x] = 1; });
    var t = new Date(); if (!s[day(t)]) t.setDate(t.getDate() - 1);
    var n = 0; while (s[day(t)]) { n++; t.setDate(t.getDate() - 1); }
    return n;
  }
  function merge(a, b) {
    var o = { c: {}, d: [] };
    [a, b].forEach(function (x) {
      if (!x || !x.c) return;
      Object.keys(x.c).forEach(function (k) {
        var p = o.c[k], q = x.c[k];
        o.c[k] = p ? { n: Math.max(p.n, q.n), f: Math.min(p.f, q.f), l: Math.max(p.l, q.l) } : { n: q.n, f: q.f, l: q.l };
      });
      (x.d || []).forEach(function (y) { if (o.d.indexOf(y) < 0) o.d.push(y); });
    });
    o.d.sort(); o.d = o.d.slice(-120);
    return o;
  }
  // 會員：收藏簿存在會員帳號裡（不用另外開資料表）
  var syncing = false;
  function push() {
    if (!window.sb || !window.MEM || !MEM.user || syncing) return;
    syncing = true;
    sb.auth.updateUser({ data: { cards: A } }).then(function (r) { if (r && r.data && r.data.user) MEM.user = r.data.user; }).catch(function () {}).then(function () { syncing = false; });
  }
  function pull() {
    if (!window.MEM || !MEM.user) return;
    var remote = (MEM.user.user_metadata || {}).cards, m = merge(A, remote);
    var changed = JSON.stringify(m) !== JSON.stringify(remote || null);
    A = m; save(A); paintStrip();
    if (changed) push();
  }

  // 抽到一張牌：收進收藏簿，回傳這張是不是新收藏
  window.cardAdd = function (i) {
    var now = Date.now(), c = A.c[i], isNew = !c;
    A.c[i] = c ? { n: c.n + 1, f: c.f, l: now } : { n: 1, f: now, l: now };
    if (A.d.indexOf(day(now)) < 0) A.d.push(day(now));
    save(A); push();
    lastDraw = { i: i, isNew: isNew };
    if (window.trk) trk('album_add', { card: i, is_new: isNew ? 1 : 0, total: have() });
    return isNew;
  };
  var lastDraw = null;

  // 抽牌視窗下方的小條：已收集幾張＋打開收藏簿
  function paintStrip() {
    var el = document.getElementById('dkAl'); if (!el) return;
    var h = have(), s = streak(), head = '';
    if (lastDraw) {
      var c = A.c[lastDraw.i];
      head = lastDraw.isNew ? '<b class="al-new">✦ 新收藏！「' + DECK[lastDraw.i].t + '」收進收藏簿了</b>'
        : '<b class="al-new">這是妳第 ' + c.n + ' 次遇見「' + DECK[lastDraw.i].t + '」</b>';
    }
    el.innerHTML = head + '<button type="button" class="al-strip" data-album><span class="al-ic">' + bookIcon + '</span><span class="al-st"><em>我的牌卡收藏簿</em><small>已收集 ' + h + ' / ' + N + ' 張' + (s > 1 ? '・連續抽牌 ' + s + ' 天' : '') + '</small></span><span class="al-go">打開 ›</span></button>';
  }
  var bookIcon = '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4.2 9.2 4.2 12 5.8c2.8-1.6 5.5-1.6 8 -.3V19c-2.5-1.3-5.2-1.3-8 .3-2.8-1.6-5.5-1.6-8-.3z"/><path d="M12 5.8v13.5"/></svg>';

  // 收藏簿視窗
  var box = document.createElement('div');
  box.className = 'mkm al-m'; box.id = 'al'; box.hidden = true;
  box.innerHTML = '<div class="dk-bg" data-alx></div><div class="dk-box al-box"><button class="dk-x" data-alx aria-label="關閉">×</button><div id="alBody"></div></div>';
  document.body.appendChild(box);

  function img(i) { return 'img_magic/card' + ('0' + i).slice(-2) + '.jpg'; }
  function fmt(t) { var d = new Date(t); return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate(); }
  function guest() { return !(window.MEM && MEM.user); }

  function renderGrid() {
    var h = have(), s = streak(), pct = Math.round(h / N * 100), done = h >= N;
    var cells = DECK.map(function (c, i) {
      var g = A.c[i];
      if (!g) return '<div class="al-c miss"><span class="al-b"></span><i>' + c.n + '</i><small>？？？</small></div>';
      return '<button type="button" class="al-c got" data-alc="' + i + '"><img src="' + img(i) + '" alt="" loading="lazy">' + (g.n > 1 ? '<em>×' + g.n + '</em>' : '') + '<small>' + c.t + '</small></button>';
    }).join('');
    var foot = guest()
      ? '<div class="al-save"><b>收藏簿目前只存在這支手機裡</b><p>換手機、清除瀏覽器紀錄就會不見。加入會員就能永久保存，還送 NT$300 折價券 🌿</p><button class="btn full" data-alsign>加入會員，保存我的收藏簿</button><button class="al-lg" data-alsign="login">已經是會員？登入同步</button></div>'
      : (window.MEM && MEM.user ? '<p class="al-ok">🌿 收藏簿已存在妳的會員帳號，換手機登入也看得到</p>' : '');
    document.getElementById('alBody').innerHTML =
      '<small class="dk-ey">MY CARD ALBUM</small><h3>我的牌卡收藏簿</h3>' +
      '<p class="al-sum"><b>' + h + '</b> / ' + N + ' 張' + (s ? '<span>・連續抽牌 ' + s + ' 天</span>' : '') + '</p>' +
      '<div class="al-bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="al-tip">' + (done ? '✦ 恭喜妳集滿 22 張魔法牌卡！' : h === 0 ? '每抽到一張牌，就會收進收藏簿' : '還差 ' + (N - h) + ' 張就集滿了，明天再來抽一張吧') + '</p>' +
      '<div class="al-grid">' + cells + '</div>' +
      '<p class="al-hint">點一下收藏過的牌，可以重看它的訊息和六個面向解讀</p>' + foot;
  }
  function renderOne(i, a) {
    var c = DECK[i], g = A.c[i], r = DK_READ[i] || [];
    document.getElementById('alBody').innerHTML =
      '<button type="button" class="al-back" data-alback>‹ 回收藏簿</button>' +
      '<div class="al-face"><i class="dk-n">' + c.n + '</i><img src="' + img(i) + '" alt=""><b>' + c.t + '</b><small>' + c.en + '</small><hr><p>' + c.m.replace(/\n/g, '<br>') + '</p></div>' +
      '<p class="al-meta">第一次遇見 ' + fmt(g.f) + '・一共遇見 ' + g.n + ' 次</p>' +
      '<div class="dk-rd"><small class="dk-rh">看看不同面向的解讀</small><div class="dk-tabs">' + DK_ASP.map(function (x, j) { return '<button type="button" data-ala="' + i + ',' + j + '"' + (j === a ? ' class="on"' : '') + '>' + x + '</button>'; }).join('') + '</div><p class="al-rt">' + (r[a] || '') + '</p></div>';
    document.querySelector('#al .dk-box').scrollTop = 0;
  }
  function open() {
    renderGrid(); box.hidden = false;
    requestAnimationFrame(function () { box.classList.add('on'); });
    if (window.trk) trk('album_open', { total: have() });
  }
  function close() { box.classList.remove('on'); setTimeout(function () { box.hidden = true; }, 250); }
  window.albumOpen = open;

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-album]')) { e.preventDefault(); open(); return; }
    if (e.target.closest('[data-alx]')) { close(); return; }
    if (e.target.closest('[data-alback]')) { renderGrid(); return; }
    var c = e.target.closest('[data-alc]'); if (c) { renderOne(+c.dataset.alc, 0); return; }
    var t = e.target.closest('[data-ala]'); if (t) { var v = t.dataset.ala.split(','); renderOne(+v[0], +v[1]); return; }
    var sg = e.target.closest('[data-alsign]');
    if (sg) {
      close(); var dk = document.getElementById('dk'); if (dk) { dk.classList.remove('on'); dk.hidden = true; }
      if (window.MEM) MEM.mode = sg.dataset.alsign === 'login' ? 'login' : 'signup';
      go('me');
      if (sg.dataset.alsign !== 'login' && window.memPromo) setTimeout(function () { memPromo(true); }, 300);
      if (window.trk) trk('album_signup_click', {});
    }
  });

  // 每次打開抽牌視窗、抽完牌，都更新下方小條
  var dkBox = document.getElementById('dk');
  if (dkBox) new MutationObserver(function () { if (!dkBox.hidden) paintStrip(); }).observe(dkBox, { attributes: true, attributeFilter: ['hidden'] });
  paintStrip();

  // 登入／登出後：把手機裡的收藏和會員帳號裡的合併
  if (typeof memAfter === 'function') {
    var _ma = memAfter;
    memAfter = function () { _ma(); pull(); meEntry(); };
  }
  // 會員專區：加一張「我的牌卡收藏簿」入口
  function meEntry() {
    var b = document.getElementById('meBox'); if (!b || !window.MEM || !MEM.user || b.querySelector('.al-me')) return;
    var d = document.createElement('div'); d.className = 'al-me';
    d.innerHTML = '<p class="lbl">Collection　我的祕密收藏</p><button type="button" class="al-strip" data-album><span class="al-ic">' + bookIcon + '</span><span class="al-st"><em>我的牌卡收藏簿</em><small>已收集 ' + have() + ' / ' + N + ' 張</small></span><span class="al-go">打開 ›</span></button>';
    var pf = b.querySelector('.mb-pf'); if (pf) pf.after(d); else b.appendChild(d);
    var hr = document.createElement('hr'); hr.className = 'al-hr'; d.after(hr);
  }
  if (typeof memRender === 'function') { var _mr = memRender; memRender = function () { _mr(); meEntry(); }; }
  window.albumPaint = paintStrip;
})();
