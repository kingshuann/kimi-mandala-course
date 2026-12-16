// 2026-12-16 後台 LINE 綁定：Kimi 手動把會員／學生對到 LINE、客服頁把 LINE 客人對到學生、貼 LINE Login 頻道鑰匙
// 資料庫設定：光之村系統整合/LINE綁定/LINE綁定_資料庫設定.sql；學生自己綁在 member.js（會員專區）
// 用 admin.html 已經有的：sb、esc、toast、dt、mdl、closeM、A.stu、A.members
// admin.html 要做的事：
//   1. 登入後呼叫 ALINE.load()，設定 ALINE.onChange = function () { render(); }
//   2. 會員列表一行的「已綁定／未綁定」：ALINE.isBound({ member_id: m.id }) ? '已綁定' : '未綁定'（學生列用 { student_id: s.id }）
//   3. 會員／學生詳細頁放 ALINE.block({ member_id, student_id, name })
//   4. 客服對話上方放 ALINE.personBtn(contact.user_id)
//   5. 設定頁（或客服頁「開始接上」旁邊）放 ALINE.keysBlock()
var ALINE = { off: true, links: [], cts: [], keys: null, acct: 'mandala', onChange: null, q: '' };

ALINE.load = function () {
  if (typeof sb === 'undefined' || !sb) return Promise.resolve();
  return Promise.all([
    sb.rpc('admin_line_links'),
    sb.from('line_contacts').select('acct,user_id,name,nick,pic,last_text,last_at').eq('acct', ALINE.acct).order('last_at', { ascending: false }).limit(1000),
    sb.rpc('line_login_status')
  ]).then(function (r) {
    ALINE.off = !!r[0].error;            // 資料庫還沒加 LINE 綁定的設定：全部不顯示，後台照舊
    ALINE.links = r[0].data || [];
    ALINE.cts = r[1].data || [];
    ALINE.keys = (r[2].data || []).filter(function (k) { return k.acct === ALINE.acct; })[0] || null;
  }).catch(function () { ALINE.off = true; });
};
ALINE.changed = function () { return ALINE.load().then(function () { if (ALINE.onChange) ALINE.onChange(); }); };

// 這個人有沒有綁（回傳那筆綁定，沒有就 null）
ALINE.isBound = function (p) {
  if (ALINE.off || !p) return null;
  return ALINE.links.filter(function (l) {
    return l.acct === ALINE.acct && ((p.member_id && l.member_id === p.member_id) || (p.student_id && l.student_id === p.student_id));
  })[0] || null;
};
ALINE.ofUser = function (uid) { return ALINE.links.filter(function (l) { return l.acct === ALINE.acct && l.line_user_id === uid; })[0] || null; };
ALINE.ctOf = function (uid) { return ALINE.cts.filter(function (c) { return c.user_id === uid; })[0] || null; };
ALINE.ctName = function (c) { return (c && (c.nick || c.name)) || 'LINE 使用者'; };

// 這筆綁定是誰（給客服頁、挑 LINE 時顯示「已綁定 王小明」）
ALINE.personName = function (l) {
  if (!l) return '';
  var s = (A.stu || []).filter(function (x) { return x.id === l.student_id; })[0];
  var m = (A.members || []).filter(function (x) { return x.id === l.member_id; })[0];
  return (m && m.name) || (s && s.name) || '';
};

function alAv(pic, name) {
  return pic ? '<img class="alav" src="' + esc(pic) + '" alt="">' : '<span class="alav">' + esc(String(name || '?').slice(0, 1)) + '</span>';
}
function alKey(p) { return 'data-almid="' + esc(p.member_id || '') + '" data-alsid="' + esc(p.student_id || '') + '" data-alnm="' + esc(p.name || '') + '"'; }

// 會員／學生詳細頁的一段
ALINE.block = function (p) {
  if (ALINE.off) return '';
  var k = ALINE.keys; if (!(k && k.has_id && k.has_secret)) return ALINE.blockIn(p) + ALINE.keysBlock(); // 鑰匙還沒貼：在會員頁就能貼，不用另外找設定頁
  return ALINE.blockIn(p);
};
ALINE.blockIn = function (p) {
  var l = ALINE.isBound(p);
  if (l) return '<div class="alblk"><small>LINE</small><div class="alrow">' + alAv(l.line_pic, l.line_name) +
    '<span class="alnm"><b>' + esc(l.line_name || 'LINE') + '</b><i>' + (l.by_who === 'self' ? '學生自己綁的' : '妳綁的') + '・' + dt(l.created_at) + '</i></span>' +
    '<button class="btn ghost sm" data-aline="pick" ' + alKey(p) + '>換一個</button><button class="btn ghost sm" data-aline="off" data-alid="' + esc(l.id) + '" data-alnm="' + esc(p.name || '') + '">解除</button></div></div>';
  return '<div class="alblk"><small>LINE</small><div class="alrow"><span class="alnm"><b class="muted">未綁定</b></span>' +
    '<button class="btn sm" data-aline="pick" ' + alKey(p) + '>綁定 LINE</button></div></div>';
};

// 客服對話上方：這位 LINE 客人是哪位學生
ALINE.personBtn = function (uid) {
  if (ALINE.off || !uid) return '';
  var l = ALINE.ofUser(uid);
  return l ? '<button class="alpb on" data-aline="person" data-aluid="' + esc(uid) + '">🌿 ' + esc(ALINE.personName(l) || '已綁定') + '</button>'
    : '<button class="alpb" data-aline="person" data-aluid="' + esc(uid) + '">對到學生</button>';
};

// 設定：LINE Login 頻道鑰匙
ALINE.keysBlock = function () {
  if (ALINE.off) return '';
  var k = ALINE.keys, ok = k && k.has_id && k.has_secret;
  return '<div class="card alkeys"><b>學生自己綁定 LINE</b><p class="muted" style="margin:4px 0 10px">' +
    (ok ? '已經接好了（' + dt(k.updated_at) + '），會員專區的「綁定 LINE」按鈕可以用。要換鑰匙再貼一次就好。' : '還沒接上：會員專區的「綁定 LINE」按鈕要等這裡貼好才會動。到 LINE Developers 的「LINE Login」頻道，把 Channel ID 和 Channel secret 貼過來。') +
    '</p><input id="alCid" placeholder="Channel ID" autocomplete="off" inputmode="numeric"><input id="alSec" placeholder="Channel secret" autocomplete="off" style="margin-top:8px">' +
    '<button class="btn sm" data-aline="keys" style="margin-top:10px">存起來</button></div>';
};

// 挑 LINE（從傳過訊息給官方帳號的人裡面挑）
ALINE.pickLine = function (p) {
  ALINE.cur = p; ALINE.q = ''; ALINE.mode = 'line';
  mdl.innerHTML = '<div class="mdl mc"><div class="mdl-b alpk"><h3>' + esc(p.name || '') + ' 綁定哪個 LINE？</h3>' +
    '<input id="alQ" type="search" placeholder="找 LINE 名字" autocomplete="off"><div id="alL"></div>' +
    '<p class="muted alhint">這裡只有傳過訊息給曼陀羅官方 LINE 的人。找不到的話，請學生先在 LINE 傳一句話，或請她到會員專區自己按「綁定 LINE」。</p></div></div>';
  ALINE.drawLines();
};
ALINE.drawLines = function () {
  var el = document.getElementById('alL'); if (!el) return;
  var q = ALINE.q.toLowerCase();
  var l = ALINE.cts.filter(function (c) { return !q || ALINE.ctName(c).toLowerCase().indexOf(q) >= 0 || String(c.name || '').toLowerCase().indexOf(q) >= 0; });
  el.innerHTML = l.length ? l.map(function (c) {
    var b = ALINE.ofUser(c.user_id), who = b ? ALINE.personName(b) : '';
    return '<button class="alrow alpick" data-aline="doLine" data-aluid="' + esc(c.user_id) + '">' + alAv(c.pic, ALINE.ctName(c)) +
      '<span class="alnm"><b>' + esc(ALINE.ctName(c)) + '</b><i>' + esc(c.last_text || '') + '</i></span>' +
      (who ? '<em class="altag">已綁 ' + esc(who) + '</em>' : '<em class="altag no">' + (c.last_at ? dt(c.last_at) : '') + '</em>') + '</button>';
  }).join('') : '<p class="muted" style="padding:14px 2px">' + (ALINE.cts.length ? '找不到「' + esc(ALINE.q) + '」' : '還沒有人傳訊息給官方 LINE') + '</p>';
};

// 客服頁：挑學生／會員
ALINE.pickPerson = function (uid) {
  ALINE.uid = uid; ALINE.q = ''; ALINE.mode = 'person';
  var c = ALINE.ctOf(uid), l = ALINE.ofUser(uid);
  mdl.innerHTML = '<div class="mdl mc"><div class="mdl-b alpk"><h3>LINE「' + esc(ALINE.ctName(c)) + '」是哪位？</h3>' +
    (l ? '<div class="alrow alnow"><span class="alnm"><b>現在綁的是 ' + esc(ALINE.personName(l)) + '</b><i>' + (l.by_who === 'self' ? '學生自己綁的' : '妳綁的') + '</i></span><button class="btn ghost sm" data-aline="off" data-alid="' + esc(l.id) + '" data-alnm="' + esc(ALINE.personName(l)) + '">解除</button></div>' : '') +
    '<input id="alQ" type="search" placeholder="找姓名或手機" autocomplete="off"><div id="alL"></div></div></div>';
  ALINE.drawPeople();
};
ALINE.people = function () {
  var out = [], seenM = {};
  (A.stu || []).forEach(function (s) { out.push({ name: s.name, phone: s.phone, student_id: s.id, member_id: s.member_id || null }); if (s.member_id) seenM[s.member_id] = 1; });
  (A.members || []).forEach(function (m) { if (!seenM[m.id] && (!m.brand || m.brand === 'mandala')) out.push({ name: m.name, phone: m.phone, member_id: m.id, student_id: null }); });
  return out;
};
ALINE.drawPeople = function () {
  var el = document.getElementById('alL'); if (!el) return;
  var q = ALINE.q.replace(/\s/g, '').toLowerCase();
  var l = ALINE.people().filter(function (p) { return !q || String(p.name || '').toLowerCase().indexOf(q) >= 0 || String(p.phone || '').replace(/\D/g, '').indexOf(q) >= 0; }).slice(0, 80);
  el.innerHTML = l.length ? l.map(function (p) {
    var b = ALINE.isBound(p);
    return '<button class="alrow alpick" data-aline="doPerson" ' + alKey(p) + '><span class="alnm"><b>' + esc(p.name || '') + '</b><i>' + esc(p.phone || '沒有手機') + (p.member_id ? '・會員' : '') + '</i></span>' +
      (b ? '<em class="altag">已綁 ' + esc(b.line_name || 'LINE') + '</em>' : '') + '</button>';
  }).join('') : '<p class="muted" style="padding:14px 2px">找不到「' + esc(ALINE.q) + '」</p>';
};

ALINE.link = function (uid, p) {
  return sb.rpc('admin_line_link', { p_acct: ALINE.acct, p_user_id: uid, p_member_id: p.member_id || null, p_student_id: p.student_id || null }).then(function (r) {
    if (r.error) { toast('綁定沒有成功：' + r.error.message); return; }
    closeM(); toast('綁好了 🌿'); return ALINE.changed();
  });
};

document.addEventListener('input', function (e) {
  if (e.target.id !== 'alQ') return;
  ALINE.q = e.target.value.trim();
  if (ALINE.mode === 'person') ALINE.drawPeople(); else ALINE.drawLines();
});
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-aline]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  var a = b.dataset.aline;
  var p = { member_id: b.dataset.almid || null, student_id: b.dataset.alsid || null, name: b.dataset.alnm || '' };
  if (a === 'pick') ALINE.pickLine(p);
  else if (a === 'person') ALINE.pickPerson(b.dataset.aluid);
  else if (a === 'doLine') {
    var c = ALINE.ctOf(b.dataset.aluid), old = ALINE.ofUser(b.dataset.aluid), cp = ALINE.cur;
    var who = old ? ALINE.personName(old) : '';
    if (!confirm('把 LINE「' + ALINE.ctName(c) + '」綁到 ' + cp.name + '？' + (who && who !== cp.name ? '\n（這個 LINE 原本綁的是 ' + who + '，會改掉）' : ''))) return;
    ALINE.link(b.dataset.aluid, cp);
  } else if (a === 'doPerson') {
    var c2 = ALINE.ctOf(ALINE.uid);
    if (!confirm('把 LINE「' + ALINE.ctName(c2) + '」綁到 ' + p.name + '？')) return;
    ALINE.link(ALINE.uid, p);
  } else if (a === 'off') {
    if (!confirm('解除 ' + (b.dataset.alnm || '這位') + ' 的 LINE 綁定？')) return;
    sb.rpc('admin_line_unlink', { p_id: b.dataset.alid }).then(function (r) {
      if (r.error) { toast('解除沒有成功：' + r.error.message); return; }
      closeM(); toast('解除了'); ALINE.changed();
    });
  } else if (a === 'keys') {
    var cid = (document.getElementById('alCid') || {}).value || '', sec = (document.getElementById('alSec') || {}).value || '';
    if (!cid.trim() && !sec.trim()) { toast('Channel ID 和 Channel secret 至少貼一個'); return; }
    sb.rpc('line_login_set', { p_acct: ALINE.acct, p_channel_id: cid, p_secret: sec }).then(function (r) {
      if (r.error) { toast('存不起來：' + r.error.message); return; }
      toast('存好了'); ALINE.changed();
    });
  }
}, true);

// 樣式（跟後台一致：一層框、細線分隔）
(function () {
  var s = document.createElement('style');
  s.textContent = '.alblk{padding:10px 0;border-top:1px solid #DCD5CA}.alblk>small{display:block;font-size:11.5px;color:var(--muted);margin-bottom:6px}' +
    '.alrow{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;font:inherit;color:inherit;text-align:left;padding:0}' +
    '.alpick{border-bottom:1px solid #DCD5CA;padding:10px 2px;cursor:pointer}.alnow{padding:8px 0 12px;border-bottom:1px solid #DCD5CA;margin-bottom:10px}' +
    '.alav{width:34px;height:34px;border-radius:50%;object-fit:cover;flex:none;background:#E4DED3;display:inline-flex;align-items:center;justify-content:center;font-size:13px;color:var(--muted)}' +
    '.alnm{flex:1;min-width:0}.alnm b{display:block;font-size:14px;font-weight:500}.alnm i{display:block;font-style:normal;font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.altag{flex:none;font-style:normal;font-size:11px;padding:2px 8px;border-radius:99px;background:#E4DED3;color:var(--ink)}.altag.no{background:none;color:var(--muted);padding:0}' +
    '.alpk #alQ{width:100%;margin-bottom:6px}.alhint{font-size:11.5px;margin-top:12px}' +
    '.alpb{font:inherit;font-size:12px;border:1px solid #06C755;color:#06A04A;background:none;border-radius:99px;padding:3px 10px;cursor:pointer}.alpb.on{background:#06C755;color:#fff}' +
    '.alkeys input{width:100%}';
  document.head.appendChild(s);
})();
