// 會員系統（2026-11-23）：加入會員、登入、忘記密碼、我的紀錄；會員折價券 100 元 × 3 張（2026-12-08 改，12 月底前加入、用到 2027/6/30、聯名商品除外）
// 資料存在 Supabase，設定在 sb-config.js；沒設定時會員功能顯示「準備中」，報名照常
var MEM = { ready: false, off: false, user: null, profile: null, welcome: null, orders: null, admin: false, mode: 'login', msg: '' };
var sb = null;

// 從 Email 連結（重設密碼、確認信箱）回來時，網址後面會帶登入資訊，先收起來再交給頁面切換
(function () {
  var h = location.hash;
  if (/access_token=|error_description=/.test(h)) {
    MEM.authHash = h.slice(1);
    history.replaceState(null, '', location.pathname + location.search + '#' + (/type=recovery/.test(h) ? 'reset' : 'me'));
  }
  // 2026-12-14 學生頁：老師傳的個人加入連結 #join:<代碼>，加入會員（或登入）後把上課作品連到這個帳號
  var j = /^#join:([0-9a-f-]{36})$/i.exec(h);
  if (j) {
    try { localStorage.setItem('imk_join', j[1]); } catch (e) {}
    MEM.mode = 'signup';
    history.replaceState(null, '', location.pathname + location.search + '#me');
  }
})();
// 2026-12-16 從 LINE 綁定回來：網址帶 ?line=ok／cancel／expired／fail，記下來給登入後跳提示，再把網址清乾淨
(function () {
  var m = /[?&]line=(ok|cancel|expired|fail)\b/.exec(location.search);
  if (!m) return;
  MEM.lineBack = m[1];
  history.replaceState(null, '', location.pathname + '#me');
})();
function memJoinTok() { try { return localStorage.getItem('imk_join') || ''; } catch (e) { return ''; } }

function memEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function memDate(d) { if (!d) return ''; var x = new Date(d); return x.getFullYear() + '/' + (x.getMonth() + 1) + '/' + x.getDate(); }
function memBase() { return location.origin + location.pathname; }

function memInit() {
  if (!SB_URL || !SB_KEY || !window.supabase) { MEM.off = true; MEM.ready = true; memRender(); return; }
  sb = supabase.createClient(SB_URL, SB_KEY, { auth: { detectSessionInUrl: false, persistSession: true, autoRefreshToken: true, flowType: 'implicit' } });
  var p = Promise.resolve();
  if (MEM.authHash) {
    var q = new URLSearchParams(MEM.authHash);
    if (q.get('access_token') && q.get('refresh_token')) p = sb.auth.setSession({ access_token: q.get('access_token'), refresh_token: q.get('refresh_token') });
    else if (q.get('error_description')) MEM.msg = '連結已經失效或用過了，請重新申請一次';
  }
  if (memJoinTok()) sb.rpc('join_name', { p_token: memJoinTok() }).then(function (r) { if (r.data) { MEM.joinName = r.data; memRender(); } });
  memGallery();
  p.catch(function () {}).then(function () { return sb.auth.getSession(); }).then(function (r) {
    return memLoad(r.data.session ? r.data.session.user : null);
  }).then(memPromoAuto);
  sb.auth.onAuthStateChange(function (ev, s) {
    if (ev === 'SIGNED_OUT') setTimeout(function () { memLoad(null); }, 0);
    else if (ev === 'SIGNED_IN' && s && (!MEM.user || MEM.user.id !== s.user.id)) setTimeout(function () { memLoad(s.user); }, 0);
  });
}

function memLoad(user) {
  MEM.user = user; MEM.profile = null; MEM.welcome = null; MEM.orders = null; MEM.admin = false; MEM.stu = null; MEM.line = undefined; MEM.withc = [];
  if (!user) { MEM.ready = true; memAfter(); return Promise.resolve(); }
  // 用個人加入連結來的：先把學生檔連到這個帳號，再讀作品
  var tok = memJoinTok();
  var claim = tok ? sb.rpc('claim_student', { p_token: tok }).then(function (r) {
    if (r.data === 'ok' || r.data === 'used') { try { localStorage.removeItem('imk_join'); } catch (e) {} }
    if (r.data === 'ok') setTimeout(function () { toast('上課的作品已經放進妳的會員專區了 🌿'); }, 600);
  }).catch(function () {}) : Promise.resolve();
  return claim.then(function () { return Promise.all([
    sb.from('members').select('*').eq('id', user.id).maybeSingle(),
    sb.rpc('my_welcome'),
    sb.from('orders').select('order_no,created_at,kind,items,amount,discount,total,status,pay_method').eq('member_id', user.id).order('created_at', { ascending: false }),
    sb.rpc('admin_account').then(function (r) { return r.error ? sb.rpc('is_admin') : r; }),
    sb.rpc('my_student'),
    sb.rpc('my_line'),
    sb.rpc('my_with_courses')
  ]); }).then(function (r) {
    MEM.withc = r[6].error ? [] : (r[6].data || []);
    MEM.line = r[5].error ? undefined : (r[5].data || null);
    MEM.profile = r[0].data; MEM.welcome = r[1].data; MEM.orders = r[2].data || []; MEM.admin = !!r[3].data; MEM.stu = r[4].error ? null : r[4].data;
  }).catch(function () {}).then(function () { MEM.ready = true; memAfter(); memLineToast(); memLineAsk(); });
}
// 2026-12-16 新會員第一次進來（加入 7 天內、還沒綁 LINE）：跳一次「綁定 LINE」，可以先跳過；每個帳號只跳一次。外觀跟加入會員的彈窗同一套
function memLineAsk() {
  var u = MEM.user;
  if (!u || MEM.line !== null || MEM.lineBack || document.getElementById('mbLineAsk')) return;
  var k = 'imk_line_ask_' + u.id;
  try { if (localStorage.getItem(k)) return; } catch (e) { return; }
  if (!u.created_at || Date.now() - new Date(u.created_at).getTime() > 7 * 864e5) return;
  try { localStorage.setItem(k, '1'); } catch (e) {}
  setTimeout(function () {
    if (document.getElementById('mbLineAsk')) return;
    var el = document.createElement('div'); el.id = 'mbLineAsk'; el.className = 'mb-pop';
    el.innerHTML = '<div class="mb-pop-bx" role="dialog" aria-modal="true" aria-label="綁定 LINE">' +
      '<button class="mb-pop-x" data-lask="x" aria-label="關閉">×</button>' +
      '<div class="mb-pop-k">LAST STEP</div><div class="mb-pop-h">綁定 LINE，領生日禮</div>' +
      '<p class="mb-p" style="margin:12px 0 18px">綁好之後，生日優惠券會直接送到妳的 LINE。有來上課的話，作品照片和上課通知也會傳到 LINE 給妳。</p>' +
      '<button class="btn full mb-line-btn" data-mact="lineOn">綁定 LINE</button>' +
      '<button class="mb-link" data-lask="x">先跳過，之後在會員專區也能綁</button></div>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('on'); });
  }, 700);
}
function memLineAskClose() { var el = document.getElementById('mbLineAsk'); if (!el) return; el.classList.remove('on'); setTimeout(function () { el.remove(); }, 250); }
document.addEventListener('click', function (e) {
  if (!document.getElementById('mbLineAsk')) return;
  if (e.target.id === 'mbLineAsk' || e.target.closest('[data-lask]')) memLineAskClose();
});
function memLineToast() {
  var r = MEM.lineBack; if (!r || !MEM.user) return; MEM.lineBack = '';
  setTimeout(function () { toast({ ok: 'LINE 綁定好了 🌿', cancel: '已取消綁定 LINE', expired: '等太久了，請再按一次「綁定 LINE」', fail: 'LINE 綁定沒有成功，請再試一次，或私訊官方 LINE' }[r]); }, 500);
}

// 登入狀態改變後：更新會員頁、結帳頁，報名表自動帶入姓名手機
function memAfter() {
  memRender();
  if (MEM.profile) {
    [['suName', 'f_suName', MEM.profile.name], ['suPhone', 'f_suPhone', MEM.profile.phone]].forEach(function (a) {
      var el = document.getElementById(a[0]); if (el && !el.value && a[2]) { el.value = a[2]; S[a[1]] = a[2]; }
    });
  }
  document.querySelectorAll('[data-login]').forEach(function (b) { b.classList.toggle('in', !!MEM.user); });
  if (S.page === 'cart' && window.renderCart) renderCart();
}

// 會員還有幾張 100 元折價券可以用（給 shared.js 的 renderCart 用）；2026-12-08 起一人三張
function memLeft() { var w = MEM.welcome; if (!MEM.user || !w || !w.eligible) return 0; return w.left == null ? 1 : Math.max(0, +w.left || 0); }

// 結帳頁上方的會員提示
function memCkBanner() {
  var el = document.getElementById('ckMem'); if (!el) return;
  if (MEM.off || !MEM.ready) { el.innerHTML = ''; return; }
  if (!MEM.user) { if (!memPromoOn()) { el.innerHTML = ''; return; } el.innerHTML = '<button class="mb-ban" data-go="me"><b>加入會員，送 NT$300 折價券</b><span>12 月底前加入才享有，這次報名就能用 →</span></button>'; return; }
  var w = MEM.welcome;
  var used = (S.ckWC || 0) + (S.ckWP || 0);
  el.innerHTML = used ? '<p class="mb-ok">🌿 ' + memEsc(MEM.profile ? MEM.profile.name : '') + '，已幫妳用 ' + used + ' 張會員折價券，折 NT$' + used * 100 + (memLeft() > used ? '（還剩 ' + (memLeft() - used) + ' 張下次用）' : '') + '</p>'
    : w && w.eligible ? '<p class="mb-ok">🌿 妳還有 ' + memLeft() + ' 張 NT$100 折價券，報名課程或買商品時可以用</p>'
    : '<p class="mb-ok">🌿 已登入會員：' + memEsc(MEM.profile ? MEM.profile.name : MEM.user.email) + '</p>';
}

// 送出報名時記錄訂單；回傳 { order_no, discount, total }，會員系統沒開或失敗時回傳 null
function memPlace(o) {
  if (!sb) return Promise.resolve(null);
  return sb.rpc('place_order', { p: Object.assign({ brand: BRAND }, o) }).then(function (r) {
    if (r.error) return null;
    if (r.data && r.data.discount) { var lf = Math.max(0, memLeft() - r.data.discount / 100); MEM.welcome = Object.assign({}, MEM.welcome, { left: lf, eligible: lf > 0, used_at: new Date().toISOString() }); }
    if (MEM.user) setTimeout(function () { memLoad(MEM.user); }, 800);
    return r.data;
  }).catch(function () { return null; });
}

// 優惠券樣式（會員專區和彈出視窗共用）
function memTicket(cls, title, l1, l2) {
  return '<div class="mb-tk ' + cls + '"><div class="mb-tk-l"><small>NT$</small><b>100</b><em>OFF</em></div>' +
    '<div class="mb-tk-r"><span class="mb-tk-t">' + title + '</span><span>' + l1 + '</span><span>' + l2 + '</span></div></div>';
}

// ---- 新會員 NT$300 折價券彈出視窗（活動結束時把 sb-config.js 的 PROMO_ON 改成 false）----
// 什麼時候跳：①沒登入的人第一次逛網站（看過後 3 天內不再跳）②按「加入會員」時（每次進站只跳一次）
var MEM_POP_SHOWN = false;
// 活動到 PROMO_END（台灣時間）為止，時間到彈窗和「加入會員折 100」提示自動收起來
function memPromoOn() { return (typeof PROMO_ON === 'undefined' || PROMO_ON) && !(typeof PROMO_END === 'string' && Date.now() >= new Date(PROMO_END).getTime()); }
// 彈窗樣式：2026-12-14 起只留 b 深綠海報（NT$300）
function memPromoStyle() {
  return 'b'; // 2026-12-14：只剩 NT$300 這一版
}
function memPromoHTML(v, fromSignup) {
  var go = fromSignup ? '<button class="wpop-btn" data-pop="close">我知道了，開始填資料</button>'
                      : '<button class="wpop-btn" data-pop="join">加入會員・領取 NT$300</button>';
  var later = fromSignup ? '' : '<button class="wpop-later" data-pop="close">先逛逛</button>';
  var rule = '<p class="wpop-rule">12 月底前加入會員才享有・用到 2027/6/30<br>聯名商品除外</p>';
  var x = '<button class="wpop-x" data-pop="close" aria-label="關閉">×</button>';
  if (v === 'b') return '<div class="wpop wpop-b" role="dialog" aria-label="新會員優惠">' + x +
    '<p class="wpop-script">Welcome</p><p class="wpop-sub">｜ 新會員見面禮 ｜</p>' +
    '<div class="wpop-tix"><p class="wpop-tk">MEMBER COUPON</p><p class="wpop-amt"><small>NT$</small>300</p>' +
    '<p class="wpop-tline"></p><p class="wpop-tnote">一堂課或一件商品折 NT$100<br>可以分次使用</p></div>' + rule +
    '<div class="wpop-bar">' + go + '</div>' + (fromSignup ? '' : '<button class="wpop-later" data-pop="close">先逛逛</button>') + '</div>';
  return memPromoHTML('b', fromSignup); // 2026-12-14：只留 NT$300 這一版，舊的 100 元首購樣式拿掉
}
function memPromo(fromSignup, force) {
  if (!force && (!memPromoOn() || MEM.user || MEM.off || MEM_POP_SHOWN || document.getElementById('mbPop'))) return;
  MEM_POP_SHOWN = true;
  if (!force) try { localStorage.setItem('imk_promo_seen', String(Date.now())); } catch (e) {}
  var v = memPromoStyle();
  var el = document.createElement('div'); el.id = 'mbPop'; el.className = 'mb-pop pv-' + v;
  el.innerHTML = memPromoHTML(v, fromSignup);
  document.body.appendChild(el);
  requestAnimationFrame(function () { el.classList.add('on'); });
  trk('promo_view', { from: fromSignup ? 'signup' : 'visit', style: v });
}
function memPromoClose() { var el = document.getElementById('mbPop'); if (!el) return; el.classList.remove('on'); setTimeout(function () { el.remove(); }, 250); }
function memPromoAuto() {
  if (/[?&]pop=[a-d]/.test(location.search)) return;
  if (!memPromoOn() || MEM.user || MEM.off || S.page === 'reset' || S.page === 'me') return;
  var seen = 0; try { seen = +localStorage.getItem('imk_promo_seen') || 0; } catch (e) {}
  if (Date.now() - seen < 3 * 864e5) return;
  setTimeout(function () { if (!MEM.user) memPromo(false); }, 1500);
}
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-pop]');
  if (t) { var a = t.getAttribute('data-pop'); memPromoClose(); if (a === 'join') { MEM.mode = 'signup'; go('me'); trk('promo_join', {}); } return; }
  if (e.target.id === 'mbPop') { memPromoClose(); return; }
  if (e.target.closest('[data-mm="signup"]')) setTimeout(function () { memPromo(true); }, 50);
});

// ---- 會員頁 ----
function memRender() {
  memCkBanner();
  var box = document.getElementById('meBox'); if (!box) return;
  if (MEM.off) { box.innerHTML = '<div class="mb-card"><p class="mb-h">會員功能準備中</p><p class="mb-p">很快就能加入會員、查看自己的報名紀錄 🌿</p></div>'; return; }
  if (!MEM.ready) { box.innerHTML = '<p class="mb-p" style="text-align:center;padding:40px 0">載入中…</p>'; return; }
  var msg = MEM.msg ? '<p class="mb-msg">' + memEsc(MEM.msg) + '</p>' : '';
  if (!MEM.user) {
    var m = MEM.mode;
    if (memJoinTok()) msg = '<p class="mb-msg">' + (MEM.joinName ? memEsc(MEM.joinName) + '，' : '') + 'Kimi 老師幫妳保留了上課的作品照片。加入會員就看得到；已經是會員的話，直接登入就好 🌿</p>' + msg;
    var tabs = '<div class="mb-tabs"><button data-mm="login" class="' + (m === 'login' ? 'on' : '') + '">登入</button><button data-mm="signup" class="' + (m === 'signup' ? 'on' : '') + '">加入會員</button></div>';
    if (m === 'signup') box.innerHTML = tabs + msg +
      // 2026-12-20 Kimi：每一欄都跟生日一樣，左邊標籤、右邊填的字，填完也不要變藍底
      '<div class="fm mb-fm"><label class="mb-lb"><span>姓名</span><input id="mbName" autocomplete="name"></label><label class="mb-lb"><span>手機</span><input id="mbPhone" type="tel" inputmode="numeric" placeholder="09xx xxx xxx" autocomplete="tel"></label>' +
      '<label class="mb-lb"><span>生日</span><input id="mbBday" type="date" max="' + new Date().toISOString().slice(0, 10) + '"></label>' +
      '<label class="mb-lb"><span>Email</span><input id="mbEmail" type="email" placeholder="登入帳號，也會收到電子報" autocomplete="email"></label><label class="mb-lb"><span>密碼</span><input id="mbPw" type="password" placeholder="至少 8 碼" autocomplete="new-password"></label><label class="mb-lb"><span>確認密碼</span><input id="mbPw2" type="password" placeholder="再輸入一次" autocomplete="new-password"></label></div>' +
      '<label class="mb-agree"><input type="checkbox" id="mbAgree"><span>我已閱讀<a data-go="privacy" style="text-decoration:underline">隱私權政策</a>，並同意 imikdots 保存以上資料，用於會員服務、課程通知與電子報（電子報可隨時取消訂閱）。</span></label>' +
      '<button class="btn full" data-mact="signup">加入會員</button>';
    else if (m === 'forgot') box.innerHTML = tabs + msg +
      '<p class="mb-p">輸入註冊的 Email，我們會寄一封重設密碼的信給妳。</p><div class="fm"><input id="mbEmail" type="email" placeholder="Email" autocomplete="email"></div>' +
      '<button class="btn full" data-mact="forgot" style="margin-top:12px">寄重設密碼信</button><button class="mb-link" data-mm="login">回登入</button>';
    else box.innerHTML = tabs + msg +
      '<div class="fm"><input id="mbEmail" type="email" placeholder="Email" autocomplete="email"><input id="mbPw" type="password" placeholder="密碼" autocomplete="current-password"></div>' +
      '<button class="btn full" data-mact="login" style="margin-top:12px">登入</button><button class="mb-link" data-mm="forgot">忘記密碼？</button>' +
      '<p class="mb-p" style="text-align:center;margin-top:18px">還不是會員？<button class="mb-link in" data-mm="signup">加入會員，送 NT$300 折價券</button></p>';
    return;
  }
  var p = MEM.profile || {}, w = MEM.welcome || {};
  var cp;
  var nLeft = memLeft();
  if (nLeft) cp = memTicket('', '會員折價券・剩 ' + nLeft + ' 張', '有效期限 ' + memDate(w.expires), '一堂課或一件商品限用一張，聯名商品除外');
  else if (w.used_at && (w.left === 0 || w.left == null)) cp = memTicket('used', '會員折價券', '已全部使用完畢', '謝謝妳的支持 🌿');
  else if (w.left === 0 && !w.used_at) cp = '';
  else cp = memTicket('used', '會員折價券', '已過期', '已超過使用期限');
  var od = MEM.orders || [];
  var list = od.length ? od.map(function (o) {
    var names = (o.items || []).map(function (x) { return memEsc(x.name) + (x.detail ? '<small>' + memEsc(x.detail) + '</small>' : ''); }).join('');
    return '<div class="mb-od"><div class="mb-od-h"><span>' + memDate(o.created_at) + '・' + memEsc(o.order_no || '') + '</span><i class="st-' + memEsc(o.status) + '">' + memEsc(o.status) + '</i></div>' +
      '<div class="mb-od-n">' + names + '</div><div class="mb-od-t">' + (o.discount ? '<s>' + money(o.amount) + '</s> ' : '') + money(o.total) + '</div></div>';
  }).join('') : (MEM.withc && MEM.withc.length ? '' : '<p class="mb-p">還沒有紀錄，報名課程後會出現在這裡 🌿</p>');
  // 2026-12-16 朋友幫妳一起報名的課（同行者留了妳的手機，或後台幫妳掛上）
  list += (MEM.withc || []).map(function (w) {
    return '<div class="mb-od"><div class="mb-od-h"><span>' + memDate(w.at) + '・' + memEsc(w.by || '') + ' 幫妳一起報名</span><i class="st-' + memEsc(w.status) + '">' + memEsc(w.status) + '</i></div>' +
      '<div class="mb-od-n">' + memEsc(w.label || '課程') + '</div></div>';
  }).join('');
  box.innerHTML = msg + cp + '<p class="mb-hi">' + memEsc(p.name || '') + '，歡迎回來</p>' +
    '<p class="lbl">My Records　我的報名與訂單</p>' + list + memWorks() +
    '<p class="lbl">Profile　會員資料</p><div class="mb-card mb-pf">' +
    '<div><span>手機</span><b>' + memEsc(p.phone || '') + '</b></div><div><span>生日</span><b>' + memEsc(p.birthday || '未填') + '</b></div><div><span>Email</span><b>' + memEsc(p.email || MEM.user.email) + '</b></div>' +
    '<label class="mb-agree" style="margin:8px 0 0"><input type="checkbox" id="mbNews"' + (p.newsletter ? ' checked' : '') + '> 收到 imikdots 電子報</label></div>' + memLineCard() +
    (MEM.admin ? '<a class="btn full" href="admin.html" style="margin-top:14px">進入後台</a>' : '') +
    '<button class="btn full ghost" data-mact="logout" style="margin-top:12px">登出</button>' +
    '<p class="mb-p" style="font-size:11.5px;margin-top:14px">以前上過的課沒出現在這裡？歡迎<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>，我們幫妳補上紀錄</p>';
}

// 2026-12-16 會員專區「綁定 LINE」：資料庫還沒設定好（my_line 讀不到）時整塊不顯示
function memLineCard() {
  if (MEM.line === undefined) return '';
  var l = MEM.line;
  if (l) return '<p class="lbl">LINE　官方 LINE 綁定</p><div class="mb-card mb-line">' +
    (l.pic ? '<img src="' + memEsc(l.pic) + '" alt="">' : '<i class="mb-line-av"></i>') +
    '<div><b>' + memEsc(l.name || 'LINE') + '</b><span>已綁定曼陀羅官方 LINE</span></div>' +
    '<button class="mb-link" data-mact="lineOff">解除綁定</button></div>';
  return '<p class="lbl">LINE　官方 LINE 綁定</p><div class="mb-card mb-line">' +
    '<p class="mb-p" style="margin:0 0 10px">綁定 LINE，生日優惠券會直接送到妳的 LINE。有來上課的話，作品照片和上課通知也會傳到 LINE 給妳。</p>' +
    '<button class="btn full mb-line-btn" data-mact="lineOn">綁定 LINE</button></div>';
}

function memErr(e) {
  var t = (e && e.message) || '';
  if (/Invalid login/i.test(t)) return 'Email 或密碼不對，再試一次';
  if (/not confirmed/i.test(t)) return '還沒完成信箱驗證，請到信箱點確認連結';
  if (/already registered|already been registered/i.test(t)) return '這個 Email 已經註冊過了，直接登入就好';
  if (/Password should/i.test(t)) return '密碼至少要 8 碼';
  if (/rate limit|security purposes/i.test(t)) return '操作太頻繁，請等一分鐘再試';
  if (/Database error/i.test(t)) return '這支手機已經註冊過會員了';
  return '出了點問題，請稍後再試，或私訊官方 LINE';
}
function memV(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
function memBusy(btn, on, txt) { if (!btn) return; btn.disabled = on; if (on) { btn._t = btn.textContent; btn.textContent = txt || '處理中…'; } else if (btn._t) btn.textContent = btn._t; }

document.addEventListener('click', function (e) {
  var mm = e.target.closest('[data-mm]');
  if (mm) { MEM.mode = mm.dataset.mm; MEM.msg = ''; memRender(); return; }
  var a = e.target.closest('[data-mact]'); if (!a || !sb) return;
  var act = a.dataset.mact;
  if (act === 'login') {
    var em = memV('mbEmail'), pw = memV('mbPw');
    if (!em || !pw) { toast('請輸入 Email 和密碼'); return; }
    memBusy(a, true, '登入中…');
    sb.auth.signInWithPassword({ email: em, password: pw }).then(function (r) {
      memBusy(a, false);
      if (r.error) { toast(memErr(r.error)); return; }
      MEM.msg = ''; toast('登入成功 🌿'); memLoad(r.data.user);
    });
  } else if (act === 'signup') {
    var nm = memV('mbName'), ph = memV('mbPhone').replace(/\D/g, ''), bd = memV('mbBday'), em2 = memV('mbEmail'), pw2 = memV('mbPw');
    if (!nm || !ph || !bd || !em2 || !pw2) { toast('姓名、手機、生日、Email、密碼都要填喔'); return; }
    if (!/^09\d{8}$/.test(ph)) { toast('手機號碼格式是 09 開頭共 10 碼'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em2)) { toast('Email 格式好像不對'); return; }
    if (pw2.length < 8) { toast('密碼至少要 8 碼'); return; }
    if (pw2 !== memV('mbPw2')) { toast('兩次輸入的密碼不一樣，請再確認一次'); return; }
    if (!document.getElementById('mbAgree').checked) { toast('請勾選同意條款'); return; }
    memBusy(a, true, '加入中…');
    // 2026-12-08：不再先查「手機有沒有註冊過」（那個查詢任何人都能用，會洩漏誰是會員）；重複的手機由資料庫擋下，錯誤訊息一樣
    Promise.resolve().then(function () {
      return sb.auth.signUp({ email: em2, password: pw2, options: { emailRedirectTo: memBase(), data: { name: nm, phone: ph, birthday: bd, newsletter: true, brand: BRAND } } }).then(function (r2) {
        memBusy(a, false);
        if (r2.error) { toast(memErr(r2.error)); return; }
        if (r2.data.session) { trk('member_join', {}); toast('加入成功！NT$300 折價券已經可以用了 🌿'); memLoad(r2.data.user); }
        else if (r2.data.user && r2.data.user.identities && !r2.data.user.identities.length) { toast('這個 Email 已經註冊過了，直接登入就好'); MEM.mode = 'login'; memRender(); }
        else { trk('member_join', {}); MEM.mode = 'login'; MEM.msg = '快完成了！請到 ' + em2 + ' 收信，點確認連結後就能登入'; memRender(); }
      });
    });
  } else if (act === 'forgot') {
    var em3 = memV('mbEmail'); if (!em3) { toast('請輸入 Email'); return; }
    memBusy(a, true, '寄送中…');
    sb.auth.resetPasswordForEmail(em3, { redirectTo: memBase() }).then(function (r) {
      memBusy(a, false);
      if (r.error) { toast(memErr(r.error)); return; }
      MEM.mode = 'login'; MEM.msg = '如果這個 Email 有註冊，重設密碼的信已經寄出，請到信箱收信'; memRender();
    });
  } else if (act === 'reset') {
    var n1 = memV('rsPw1'), n2 = memV('rsPw2');
    if (n1.length < 8) { toast('密碼至少要 8 碼'); return; }
    if (n1 !== n2) { toast('兩次輸入的密碼不一樣'); return; }
    memBusy(a, true, '更新中…');
    sb.auth.updateUser({ password: n1 }).then(function (r) {
      memBusy(a, false);
      if (r.error) { toast(memErr(r.error)); return; }
      toast('密碼更新好了 🌿'); MEM.msg = ''; go('me');
    });
  } else if (act === 'lineOn') {
    memBusy(a, true, '前往 LINE…');
    sb.functions.invoke('line-login', { body: { action: 'start', acct: 'mandala', back: memBase() } }).then(function (r) {
      if (r.data && r.data.url) { location.href = r.data.url; return; }
      memBusy(a, false);
      toast('LINE 綁定還在準備中，請稍後再試，或私訊官方 LINE');
    });
  } else if (act === 'lineOff') {
    if (!confirm('確定要解除 LINE 綁定嗎？')) return;
    sb.rpc('my_line_unlink').then(function (r) {
      if (r.error) { toast('解除失敗，請稍後再試'); return; }
      MEM.line = null; toast('已解除 LINE 綁定'); memRender();
    });
  } else if (act === 'logout') {
    sb.auth.signOut().then(function () { toast('已登出'); MEM.mode = 'login'; memLoad(null); });
  }
});
document.addEventListener('change', function (e) {
  if (e.target.id === 'mbNews' && sb && MEM.user) {
    sb.from('members').update({ newsletter: e.target.checked }).eq('id', MEM.user.id).then(function (r) { toast(r.error ? '更新失敗，請稍後再試' : e.target.checked ? '已訂閱電子報' : '已取消訂閱電子報'); });
  }
});

// 重設密碼頁
function memResetRender() {
  var box = document.getElementById('rsBox'); if (!box) return;
  if (!MEM.ready) { box.innerHTML = '<p class="mb-p" style="text-align:center;padding:40px 0">載入中…</p>'; return; }
  if (!MEM.user) { box.innerHTML = '<p class="mb-msg">' + memEsc(MEM.msg || '重設密碼的連結已經失效，請回會員頁重新申請') + '</p><button class="btn full" data-go="me">回會員頁</button>'; return; }
  box.innerHTML = '<p class="mb-p">請設定新的密碼</p><div class="fm"><input id="rsPw1" type="password" placeholder="新密碼（至少 8 碼）" autocomplete="new-password"><input id="rsPw2" type="password" placeholder="再輸入一次" autocomplete="new-password"></div>' +
    '<button class="btn full" data-mact="reset" style="margin-top:12px">更新密碼</button>';
}

// 切到會員頁、重設密碼頁時畫出內容
var _memGo = go;
go = function (p, fromPop) {
  _memGo(p, fromPop);
  if (S.page === 'me') memRender();
  if (S.page === 'reset') memResetRender();
};
var _memRenderMain = memRender;
memRender = function () { _memRenderMain(); if (S.page === 'reset') memResetRender(); };

document.addEventListener('DOMContentLoaded', memInit);

// 預覽用：網址加 ?pop=a～d 會直接跳出該款彈窗（不管有沒有登入）
if (/[?&]pop=[a-d]/.test(location.search)) window.addEventListener('load', function () { setTimeout(function () { memPromo(false, true); }, 600); });

// ---- 2026-12-14 學生頁：我的作品、課堂照片、課堂資料（老師在後台上傳的） ----
var MEM_URL = {};
function memIsImg(p) { return /\.(jpe?g|png|webp|gif)$/i.test(p || ''); }
function memWorks() {
  var med = MEM.stu && MEM.stu.media || [];
  if (!med.length) return '';
  setTimeout(memUrls, 0);
  var grid = function (l) {
    return '<div class="mw-g">' + l.map(function (x) {
      return '<button class="mw-t" data-mwp="' + memEsc(x.path) + '"><img data-mwi="' + memEsc(x.path) + '" alt="' + memEsc(x.caption || x.kind) + '"><em>' + memEsc(x.label || x.caption || x.kind) + '</em></button>';
    }).join('') + '</div>';
  };
  var of = function (k) { return med.filter(function (x) { return x.kind === k; }); };
  var w = of('作品'), c = of('課堂照'), d = of('課堂資料');
  return (w.length ? '<p class="lbl">My Works　我的作品</p>' + grid(w) : '') +
    (c.length ? '<p class="lbl">Class Photos　課堂照片</p>' + grid(c) : '') +
    (d.length ? '<p class="lbl">Class Notes　課堂資料</p>' + d.map(function (x) {
      return '<button class="mb-od mw-d" data-mwd="' + memEsc(x.path) + '"><span>' + (memIsImg(x.path) ? '🖼 ' : '📄 ') + memEsc(x.file_name || '檔案') + '</span><small>' + memEsc([x.label, x.caption].filter(Boolean).join('・')) + '</small></button>';
    }).join('') : '');
}
function memUrls() {
  var need = {};
  document.querySelectorAll('img[data-mwi]').forEach(function (im) { var p = im.dataset.mwi; if (MEM_URL[p]) im.src = MEM_URL[p]; else need[p] = 1; });
  var paths = Object.keys(need); if (!paths.length || !sb) return;
  sb.storage.from('student-media').createSignedUrls(paths, 3600).then(function (r) {
    (r.data || []).forEach(function (x) { if (x.signedUrl) MEM_URL[x.path] = x.signedUrl; });
    document.querySelectorAll('img[data-mwi]').forEach(function (im) { if (MEM_URL[im.dataset.mwi]) im.src = MEM_URL[im.dataset.mwi]; });
  });
}
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-mwp],[data-mwd]'); if (!b || !sb) return;
  var p = b.dataset.mwp || b.dataset.mwd, w = window.open('', '_blank');
  sb.storage.from('student-media').createSignedUrl(p, 600, b.dataset.mwd ? { download: true } : undefined).then(function (r) {
    if (r.data && w) w.location = r.data.signedUrl; else if (w) w.close();
  });
});

// ---- 網站學生作品集：後台勾「放上網站」的作品，排在最前面 ----
function memGallery() {
  if (!sb) return;
  sb.rpc('gallery_items').then(function (r) {
    var list = r.data || []; if (r.error || !list.length) return;
    ['basic', 'teacher'].forEach(function (k) {
      var box = document.querySelector('[data-sg="' + k + '"]'); if (!box) return;
      var mine = list.filter(function (x) { return (k === 'teacher') === /進階/.test(x.course || ''); }); if (!mine.length) return;
      var g = box.querySelector('.sgrid');
      if (!g) { g = document.createElement('div'); g.className = 'sgrid'; box.appendChild(g); var n = box.querySelector('.snote'); if (n) n.textContent = '兩日進階班同學的作品 🌿'; }
      g.insertAdjacentHTML('afterbegin', mine.map(function (x) { return '<img src="' + memEsc(x.url) + '" alt="' + memEsc(x.caption || '學員作品') + '" loading="lazy">'; }).join(''));
    });
  });
}
