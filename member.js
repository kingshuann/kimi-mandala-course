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
})();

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
  p.catch(function () {}).then(function () { return sb.auth.getSession(); }).then(function (r) {
    return memLoad(r.data.session ? r.data.session.user : null);
  }).then(memPromoAuto);
  sb.auth.onAuthStateChange(function (ev, s) {
    if (ev === 'SIGNED_OUT') setTimeout(function () { memLoad(null); }, 0);
    else if (ev === 'SIGNED_IN' && s && (!MEM.user || MEM.user.id !== s.user.id)) setTimeout(function () { memLoad(s.user); }, 0);
  });
}

function memLoad(user) {
  MEM.user = user; MEM.profile = null; MEM.welcome = null; MEM.orders = null; MEM.admin = false;
  if (!user) { MEM.ready = true; memAfter(); return Promise.resolve(); }
  return Promise.all([
    sb.from('members').select('*').eq('id', user.id).maybeSingle(),
    sb.rpc('my_welcome'),
    sb.from('orders').select('order_no,created_at,kind,items,amount,discount,total,status,pay_method').eq('member_id', user.id).order('created_at', { ascending: false }),
    sb.rpc('admin_account').then(function (r) { return r.error ? sb.rpc('is_admin') : r; })
  ]).then(function (r) {
    MEM.profile = r[0].data; MEM.welcome = r[1].data; MEM.orders = r[2].data || []; MEM.admin = !!r[3].data;
  }).catch(function () {}).then(function () { MEM.ready = true; memAfter(); });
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
  if (!MEM.user) { if (!memPromoOn()) { el.innerHTML = ''; return; } el.innerHTML = '<button class="mb-ban" data-go="me"><b>加入會員，送 3 張 NT$100 折價券</b><span>12 月底前加入才享有，這次報名就能用 →</span></button>'; return; }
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

// ---- 新會員首購折 100 彈出視窗（活動結束時把 sb-config.js 的 PROMO_ON 改成 false）----
// 什麼時候跳：①沒登入的人第一次逛網站（看過後 3 天內不再跳）②按「加入會員」時（每次進站只跳一次）
var MEM_POP_SHOWN = false;
// 活動到 PROMO_END（台灣時間）為止，時間到彈窗和「加入會員折 100」提示自動收起來
function memPromoOn() { return (typeof PROMO_ON === 'undefined' || PROMO_ON) && !(typeof PROMO_END === 'string' && Date.now() >= new Date(PROMO_END).getTime()); }
// 彈窗樣式：sb-config.js 的 PROMO_STYLE（a 米色票根／b 深綠海報／c 橫式票券／d 底部滑出），網址加 ?pop=a～d 可直接預覽
function memPromoStyle() {
  var m = /[?&]pop=([a-d])/.exec(location.search); if (m) return m[1];
  return typeof PROMO_STYLE === 'string' ? PROMO_STYLE : 'a';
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
    '<p class="wpop-tline"></p><p class="wpop-tnote">NT$100 折價券 × 3 張<br>一堂課或一件商品限用一張</p></div>' + rule +
    '<div class="wpop-bar">' + go + '</div>' + (fromSignup ? '' : '<button class="wpop-later" data-pop="close">先逛逛</button>') + '</div>';
  if (v === 'c') return '<div class="wpop wpop-c" role="dialog" aria-label="新會員優惠">' + x +
    '<p class="wpop-line"></p><p class="wpop-k">COUPON</p><p class="wpop-h">加入會員，首購折 $100</p>' +
    '<div class="wpop-tix"><div class="wpop-main"><p class="wpop-amt"><small>NT$</small>100<em>OFF</em></p><p class="wpop-tnote">新會員首購優惠券</p><p class="wpop-tsm">課程報名・線上購物都能用</p></div>' +
    '<div class="wpop-stub"><span>WELCOME</span></div></div>' + rule + go + later + '<p class="wpop-line"></p><p class="wpop-sig">@imikdots</p></div>';
  if (v === 'd') return '<div class="wpop wpop-d" role="dialog" aria-label="新會員優惠">' + x +
    '<div class="wpop-row"><div class="wpop-mini"><small>NT$</small><b>100</b><em>OFF</em></div>' +
    '<div><p class="wpop-k">WELCOME GIFT</p><p class="wpop-h">加入會員送 $100 折價券</p><p class="wpop-tsm">第一次報名或購物自動折抵・12 月底前加入才享有</p></div></div>' +
    go + later + '</div>';
  return '<div class="wpop wpop-a" role="dialog" aria-label="新會員優惠">' + x +
    '<p class="wpop-k">WELCOME GIFT</p><p class="wpop-h">新會員見面禮</p>' +
    '<div class="wpop-tix"><p class="wpop-tk">SPECIAL COUPON</p><p class="wpop-amt"><small>NT$</small>100</p><p class="wpop-off">首 購 折 抵</p>' +
    '<div class="wpop-stub">12 月底前加入會員才享有</div></div>' +
    '<p class="wpop-rule">第一次報名課程或購物，結帳自動折抵<br>聯名商品除外・每人限用一次</p>' + go + later + '</div>';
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
    var tabs = '<div class="mb-tabs"><button data-mm="login" class="' + (m === 'login' ? 'on' : '') + '">登入</button><button data-mm="signup" class="' + (m === 'signup' ? 'on' : '') + '">加入會員</button></div>';
    if (m === 'signup') box.innerHTML = tabs + msg +
      '<div class="fm"><input id="mbName" placeholder="姓名" autocomplete="name"><input id="mbPhone" type="tel" inputmode="numeric" placeholder="手機號碼" autocomplete="tel">' +
      '<label class="mb-lb">生日<input id="mbBday" type="date" max="' + new Date().toISOString().slice(0, 10) + '"></label>' +
      '<input id="mbEmail" type="email" placeholder="Email（登入帳號，也會收到電子報）" autocomplete="email"><input id="mbPw" type="password" placeholder="設定密碼（至少 8 碼）" autocomplete="new-password"><input id="mbPw2" type="password" placeholder="再輸入一次密碼" autocomplete="new-password"></div>' +
      '<label class="mb-agree"><input type="checkbox" id="mbAgree"><span>我已閱讀<a data-go="privacy" style="text-decoration:underline">隱私權政策</a>，並同意 imikdots 保存以上資料，用於會員服務、課程通知與電子報（電子報可隨時取消訂閱）。</span></label>' +
      '<button class="btn full" data-mact="signup">加入會員</button>';
    else if (m === 'forgot') box.innerHTML = tabs + msg +
      '<p class="mb-p">輸入註冊的 Email，我們會寄一封重設密碼的信給妳。</p><div class="fm"><input id="mbEmail" type="email" placeholder="Email" autocomplete="email"></div>' +
      '<button class="btn full" data-mact="forgot" style="margin-top:12px">寄重設密碼信</button><button class="mb-link" data-mm="login">回登入</button>';
    else box.innerHTML = tabs + msg +
      '<div class="fm"><input id="mbEmail" type="email" placeholder="Email" autocomplete="email"><input id="mbPw" type="password" placeholder="密碼" autocomplete="current-password"></div>' +
      '<button class="btn full" data-mact="login" style="margin-top:12px">登入</button><button class="mb-link" data-mm="forgot">忘記密碼？</button>' +
      '<p class="mb-p" style="text-align:center;margin-top:18px">還不是會員？<button class="mb-link in" data-mm="signup">加入會員，送 3 張 NT$100 折價券</button></p>';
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
  }).join('') : '<p class="mb-p">還沒有紀錄，報名課程後會出現在這裡 🌿</p>';
  box.innerHTML = msg + cp + '<p class="mb-hi">' + memEsc(p.name || '') + '，歡迎回來</p>' +
    '<p class="lbl">My Records　我的報名與訂單</p>' + list +
    '<p class="lbl">Profile　會員資料</p><div class="mb-card mb-pf">' +
    '<div><span>手機</span><b>' + memEsc(p.phone || '') + '</b></div><div><span>生日</span><b>' + memEsc(p.birthday || '未填') + '</b></div><div><span>Email</span><b>' + memEsc(p.email || MEM.user.email) + '</b></div>' +
    '<label class="mb-agree" style="margin:8px 0 0"><input type="checkbox" id="mbNews"' + (p.newsletter ? ' checked' : '') + '> 收到 imikdots 電子報</label></div>' +
    (MEM.admin ? '<a class="btn full" href="admin.html" style="margin-top:14px">進入後台</a>' : '') +
    '<button class="btn full ghost" data-mact="logout" style="margin-top:12px">登出</button>' +
    '<p class="mb-p" style="font-size:11.5px;margin-top:14px">以前上過的課沒出現在這裡？歡迎<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>，我們幫妳補上紀錄</p>';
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
        if (r2.data.session) { trk('member_join', {}); toast('加入成功！3 張 NT$100 折價券已經可以用了 🌿'); memLoad(r2.data.user); }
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
