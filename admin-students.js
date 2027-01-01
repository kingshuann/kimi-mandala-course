// ================= 學生頁（2026-12-14） =================
// 每個上過課的人一個學生檔（還不是會員的舊生也有）：上過的課、作品照片、課堂照、課堂資料、老師備註、個人加入連結
// 資料表：students、student_media（SQL 在 Kimi 電腦「光之村系統整合/學生頁_資料庫設定.sql」，不放公開 repo）
// 檔案：student-media（不公開，只有後台和學生本人看得到）；勾「放上網站」的作品另外複製一份到 gallery（公開）
var STU_COURSES = ['初階班', '進階班', '其他'];
var STU_KINDS = ['作品', '課堂照', '課堂資料'];
var STU_UPHINT = {
  作品: '學生自己畫的作品。勾「放上網站」才會出現在網站學生作品集，不勾就只有學生自己看得到。',
  課堂照: '上課過程的照片，只有收到的學生看得到，不會放上網站。',
  課堂資料: '測牌結果、講義、PDF 都可以，只有收到的學生看得到，不會放上網站。'
};
var STU_HINT = {
  作品: '學生自己畫的作品。學生在會員專區看得到；勾「放上網站」才會出現在網站學生作品集。',
  課堂照: '上課過程的照片。整堂課的照片到「排課」那堂課上傳，一次給全班比較快。',
  課堂資料: '測牌結果、講義、PDF 這類檔案，只有這位學生看得到，不會放上網站。'
};

function dg(p) { return String(p || '').replace(/\D/g, ''); }
function stuQ() {
  return [sb.from('students').select('*').order('created_at', { ascending: false }).limit(5000),
    sb.from('student_media').select('*').order('created_at', { ascending: false }).limit(20000)];
}
function stuSet(r1, r2) { A.stuOff = !!(r1.error || r2.error); A.stu = r1.data || []; A.media = r2.data || []; }
function stuById(id) { return A.stu.filter(function (s) { return s.id === id; })[0]; }
function stuOfMember(m) {
  if (!m || !m.id) return null;
  return A.stu.filter(function (s) { return s.member_id === m.id; })[0] ||
    (dg(m.phone) ? A.stu.filter(function (s) { return !s.member_id && dg(s.phone) === dg(m.phone); })[0] : null) || null;
}
function memOfStu(st) { return st && st.member_id ? A.members.filter(function (m) { return m.id === st.member_id; })[0] : null; }
function isImg(p) { return /\.(jpe?g|png|webp|gif|heic)$/i.test(p || ''); }
function stuLink(st) { return st && st.join_token ? location.origin + location.pathname.replace(/[^/]*$/, '') + '#join:' + st.join_token : ''; }

// 這個人的課程訂單（會員帳號下的，或同一支手機下的）
function stuOrders(st, m) {
  var mid = m ? m.id : st && st.member_id, ph = dg((m && m.phone) || (st && st.phone));
  return A.orders.filter(function (o) {
    return o.kind === 'course' && o.status !== '已取消' && ((mid && o.member_id === mid) || (ph && dg(o.phone) === ph));
  });
}
// 上過的課：每張訂單的每個場次一行
function stuCourses(st, m) {
  var rows = [];
  stuOrders(st, m).forEach(function (o) {
    var es = A.enr.filter(function (e) { return e.order_id === o.id; });
    if (es.length) es.forEach(function (e) {
      var s = sessOf(e.session_id);
      rows.push({ d: s ? s.date : o.created_at.slice(0, 10), t: s ? CNAME[s.course] : e.label, w: s ? sLabel(s) : (e.label || ''), st: e.status, q: e.qty || 1, sid: s ? s.id : null });
    });
    else rows.push({ d: o.created_at.slice(0, 10), t: (o.items || []).map(function (x) { return x.name; }).join('、'), w: o.backfill ? '補登紀錄' : (o.items || []).map(function (x) { return x.detail || ''; }).join(' '), st: '', q: 1 });
  });
  rows.sort(function (a, b) { return b.d.localeCompare(a.d); });
  return rows;
}
function stuCourseHtml(rows) {
  if (!rows.length) return '<p class="muted">還沒有找到上課紀錄（用會員帳號和手機號碼對）。</p>';
  return '<div class="sc-l">' + rows.map(function (r) {
    return '<div><b>' + esc(r.t) + (r.q > 1 ? '　<span class="tag">' + r.q + ' 人一起報名</span>' : '') + (r.st && r.st !== '正常' ? '　<span class="tag o">' + esc(r.st) + '</span>' : '') + '</b><small>' + esc(r.w) + '</small></div>';
  }).join('') + '</div>';
}

function mediaOf(st) { return st ? A.media.filter(function (x) { return x.student_id === st.id; }) : []; }
function thumbs(list) {
  return '<div class="sm-g">' + list.map(function (x) {
    var inner = isImg(x.path) ? '<img data-sp="' + esc(x.path) + '" alt="">' : '<span class="sm-f">📄<small>' + esc(x.file_name || '檔案') + '</small></span>';
    return '<button class="sm-t" data-smid="' + x.id + '">' + inner + (x.is_public ? '<i class="pub">網站上</i>' : '') + (x.label || x.course ? '<em>' + esc(x.label || x.course) + '</em>' : '') + '</button>';
  }).join('') + '</div>';
}

// 2027-01-01 Kimi：會員頁要看得到這個人有哪些折價券、到期日、用在哪張訂單（只看，不能改；張數和到期日跟官網結帳用同一份資料）
// 每一種券回一筆：{ name 券名, amt 一張折多少, left 還能用幾張, used 用掉幾張, unit 張／次, end 到期日, note 使用規則, uses 用在哪些訂單 }
// 以後有節日券、自動派發的券，在這裡多 push 一筆就會自己多一組；同一種券到期日不同就分成兩筆
function memTkKinds(m) {
  var w = { name: '會員折價券', amt: 100, left: welcomeLeft(m), used: 0, unit: '張', end: welcomeEnd(m), note: '一堂課或一件商品用一張，聯名商品除外。', uses: [] }, pc = {}, L = [];
  A.orders.forEach(function (o) {
    if (o.member_id !== m.id) return;
    var off = o.status === '已取消', cd = /優惠碼 ([a-z0-9_-]+)/i.exec((o.items || []).map(function (x) { return x.detail || ''; }).join(' '));
    var u = function (n) { return { no: o.order_no || '', n: n, off: off, at: o.created_at, items: (o.items || []).map(function (x) { return x.name + (x.detail && x.detail !== '—' ? ' ' + x.detail : ''); }).join('、') }; };
    if (o.discount > 0) { var n = Math.max(1, Math.round(o.discount / 100)); if (!off) w.used += n; w.uses.push(u(n)); }
    if (cd) {
      var k = cd[1].toLowerCase(), c = (A.pc || []).filter(function (x) { return String(x.code).toLowerCase() === k; })[0] || {};
      var g = pc[k] || (pc[k] = { name: '優惠碼 ' + cd[1], amt: c.amount || 0, left: null, used: 0, unit: '次', end: c.ends_at ? new Date(c.ends_at + 'T23:59:59+08:00') : null, uses: [] });
      if (!off) g.used++; g.uses.push(u(1));
    }
  });
  if (w.left || w.uses.length) L.push(w);
  Object.keys(pc).forEach(function (k) { L.push(pc[k]); });
  var ok = function (k) { return k.left > 0 && !tkOver(k) ? 0 : 1; }; // 還能用的排前面，快到期的先
  return L.sort(function (a, b) { return ok(a) - ok(b) || (a.end ? a.end.getTime() : Infinity) - (b.end ? b.end.getTime() : Infinity) || 0; });
}
function tkOver(k) { return !!k.end && k.end.getTime() < Date.now(); }
// 2027-01-01 20:18 Kimi：折價券是獨立的東西，深色、收起來，點了才展開，跟下面上過的課那些不同類；之後會有很多種
function memTix(m) {
  if (!m || !m.id) return '';
  var L = memTkKinds(m), on = A.tkOn === m.id, n = L.reduce(function (t, k) { return t + (tkOver(k) ? 0 : k.left || 0); }, 0);
  var f = function (l, v) { return '<div><small>' + l + '</small><b>' + v + '</b></div>'; };
  return '<div class="tkb"><button class="tkh" data-tkgo="' + esc(m.id) + '" aria-expanded="' + on + '"><b>折價券</b><span>' + (n ? '還能用 ' + n + ' 張' : L.length ? '都用完或過期了' : '目前沒有') + '</span><svg viewBox="0 0 24 24"><path d="m6 9.5 6 6 6-6"/></svg></button>' +
    (on ? '<div class="tkl">' + (L.length ? L.map(function (k) {
      var ov = tkOver(k);
      return '<div class="tkk"><h4>' + esc(k.name) + (k.amt ? '<i>折 ' + money(k.amt) + '</i>' : '') + '</h4><div class="tkg">' + (k.left == null ? '' : f(ov && k.left ? '過期沒用' : '還能用', k.left + ' ' + k.unit)) + f('用掉', k.used + ' ' + k.unit) + (k.end ? f(ov ? '已到期' : '到期日', dt(k.end)) : '') + '</div>' + (k.note ? '<p>' + esc(k.note) + '</p>' : '') +
        k.uses.map(function (u) { return '<div class="tku"><b>' + esc(u.no) + '　用 ' + u.n + ' ' + k.unit + (u.off ? '（訂單已取消）' : '') + '</b><small>' + dt(u.at) + ' 下單・' + esc(u.items) + '</small></div>'; }).join('') + '</div>';
    }).join('') : '<p>這位會員還沒有折價券。</p>') + '</div>' : '') + '</div>';
}
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-tkgo]'); if (!b) return;
  var id = b.dataset.tkgo, m = A.members.filter(function (x) { return x.id === id; })[0], w = b.closest('.tkb'); if (!m || !w) return;
  A.tkOn = A.tkOn === id ? '' : id; w.outerHTML = memTix(m);
  var n = document.querySelector('[data-tkgo="' + id + '"]'); if (n) n.focus({ preventScroll: true });
});

// 學生區塊：會員頁和「還不是會員」的學生頁都用這一段
function stuSection(st, m) {
  if (A.stuOff) return '<div class="card" style="margin:12px 0"><b>學生頁還差一步</b><p class="muted" style="margin-top:6px">資料庫還沒加上學生頁的設定。請把「光之村系統整合/學生頁_資料庫設定.sql」貼進 Supabase 的 SQL Editor 按一次 Run，再回來按「重新整理資料」。</p></div>';
  var key = st ? 's:' + st.id : 'm:' + m.id;
  var med = mediaOf(st), of = function (k) { return med.filter(function (x) { return x.kind === k; }); };
  var main = st && st.with_id ? stuById(st.with_id) : null;
  var comps = st ? A.stu.filter(function (x) { return x.with_id === st.id; }) : [];
  var h = memTix(m) + '<div class="sx">';
  h += '<div class="sx-c"><h4>上過的課</h4>' + stuCourseHtml(stuCourses(st, m)) + '</div>';
  STU_KINDS.forEach(function (k) {
    var l = of(k);
    h += '<div class="sx-c"><div class="sx-h"><h4>' + k + '</h4><button class="btn sm" data-sup1="' + key + '" data-kind="' + k + '">＋ 上傳' + k + '</button></div>' +
      (l.length ? thumbs(l) : '<p class="muted">' + STU_HINT[k] + '</p>') + '</div>';
  });
  h += '<div class="sx-c"><h4>老師備註 <small class="muted">只有後台看得到</small></h4><textarea class="sx-n" data-snote="' + key + '" placeholder="例如：喜歡藍綠色、想開課、手比較會抖">' + esc(st ? st.note : '') + '</textarea></div>';
  h += '<div class="sx-c"><h4>一起報名的人</h4>' +
    (main ? '<p>和 <button class="lk" data-sgo="' + main.id + '">' + esc(main.name) + '</button> 一起報名</p>' : '') +
    (comps.length ? '<p>' + comps.map(function (c) { return '<button class="lk" data-sgo="' + c.id + '">' + esc(c.name) + '</button>'; }).join('、') + '</p>' : '') +
    (!main && !comps.length ? '<p class="muted">兩個人一起報名時，另一位在這裡加，他也會有自己的學生檔。</p>' : '') +
    (main ? '' : '<button class="btn sm gh" data-scomp="' + key + '">＋ 加一起報名的人</button>') + '</div>';
  if (st && !st.member_id) {
    h += '<div class="sx-c"><h4>還不是會員</h4><p class="muted">把這個連結傳給他（LINE 私訊），他用這個連結加入會員，就會連到這份學生檔，看得到自己的作品。用過一次就失效。</p>' +
      (st.join_token ? '<div class="sx-lk"><input readonly value="' + esc(stuLink(st)) + '"><button class="btn sm" data-scopy="' + st.id + '">複製連結</button></div>' : '') + '</div>';
  }
  return h + '</div>';
}

// 還不是會員的學生：單獨一頁
function stuPage(id) {
  var st = stuById(id);
  if (!st) return '<button class="btn gh back" data-tab="members">← 回會員列表</button><p class="muted">找不到這位學生，可能已經合併到會員了。</p>';
  var m = memOfStu(st);
  return '<button class="btn gh back" data-tab="members">← 回會員列表</button>' +
    '<div class="card" style="margin-bottom:12px"><div class="sx-h"><b style="font-size:16px">' + esc(st.name) + '</b><button class="btn sm gh" data-sedit="' + st.id + '">改名字／手機</button></div><p class="muted">' +
    [st.phone ? esc(st.phone) : '沒有手機', st.line_name ? 'LINE ' + esc(st.line_name) : '', m ? '已是會員：' + esc(m.name) : '還不是會員', dt(st.created_at) + ' 建立'].filter(Boolean).join('・') + '</p></div>' +
    (typeof ALINE !== 'undefined' ? ALINE.block({ student_id: st.id, member_id: st.member_id, name: st.name }) : '') +
    stuSection(st, m);
}

// 會員列表下面：還不是會員的學生
function stuList(q) {
  if (A.stuOff) return '';
  var list = A.stu.filter(function (s) { return !s.member_id && (!q || [s.name, s.phone, s.line_name].join(' ').toLowerCase().indexOf(q) >= 0); });
  var pg = mPage('s', list, q || '');
  return '<div class="sx-h" style="margin:22px 0 8px"><h3 style="font-size:15px;color:var(--olive)">還不是會員的學生（' + list.length + ' 位）</h3><button class="btn sm" data-snew>＋ 新增學生</button></div>' +
    '<div class="mlist" data-mpgl="s">' + (list.length ? pg.l.map(function (s) {
      return '<button class="mrow" data-sgo="' + s.id + '"><span class="mnm"><b>' + esc(s.name) + '</b><small>' + esc(s.phone || '沒有手機') + '</small></span><span class="mpill">' + mediaOf(s).length + ' 張作品</span></button>';
    }).join('') : '<p class="muted" style="padding:14px 2px">還沒有。舊生沒有加入會員的話，按「新增學生」或在排課那堂課上傳照片時，會自動幫他建一份。</p>') + '</div>' + pg.nav;
}

// 找到或建立學生檔：info = { name, phone, line_name, member_id, with_id }
function stuEnsure(info) {
  var ex = (info.member_id && A.stu.filter(function (s) { return s.member_id === info.member_id; })[0]) ||
    (dg(info.phone) && A.stu.filter(function (s) { return dg(s.phone) === dg(info.phone) && (!s.member_id || !info.member_id || s.member_id === info.member_id); })[0]);
  if (ex) {
    if (info.member_id && !ex.member_id) return sb.from('students').update({ member_id: info.member_id }).eq('id', ex.id).select().single().then(stuPut);
    return Promise.resolve(ex);
  }
  return sb.from('students').insert({ name: info.name || '（沒有姓名）', phone: info.phone || null, line_name: info.line_name || null, member_id: info.member_id || null, with_id: info.with_id || null }).select().single().then(stuPut);
}
function stuPut(r) {
  if (r.error) throw r.error;
  A.stu = A.stu.filter(function (s) { return s.id !== r.data.id; }); A.stu.unshift(r.data); return r.data;
}
// key：'s:<學生id>' 或 'm:<會員id>'
function stuFromKey(key) {
  if (key.indexOf('s:') === 0) return Promise.resolve(stuById(key.slice(2)));
  var m = A.members.filter(function (x) { return x.id === key.slice(2); })[0];
  return stuEnsure({ name: m.name, phone: m.phone, member_id: m.id });
}

// ---- 上傳：從學生頁（一位）或從排課那堂課（勾選學生） ----
// o = { title, people: [{ key, name, sub, info, on }], kind, label, course, session_id, kinds }
function stuUpload(o) {
  var st = { kind: o.kind || '作品', pub: false, cap: '', label: o.label || '', course: o.course || '初階班', files: [], busy: '' };
  function draw() {
    var pick = o.people.length > 1;
    mdl.innerHTML = '<div class="mdl" id="mBg"><div class="mdl-b"><h3>' + esc(o.title) + '</h3>' +
      '<p class="hint" style="margin:-6px 0 12px">' + STU_UPHINT[st.kind] + '</p>' +
      (pick ? '<div class="fld"><label>給誰（' + o.people.filter(function (p) { return p.on; }).length + ' 位）' + (st.kind === '作品' ? '　勾這次上傳的作品是誰畫的' : '') + '</label><div class="tk">' +
        o.people.map(function (p, i) { return '<label><input type="checkbox" data-up="' + i + '"' + (p.on ? ' checked' : '') + '> ' + esc(p.name) + (p.sub ? '<small>' + esc(p.sub) + '</small>' : '') + '</label>'; }).join('') +
        '</div><button class="lk" data-uall>全部勾</button>　<button class="lk" data-unone>全部不勾</button></div>' : '') +
      (o.session_id ? '' : '<div class="fld"><label>哪一堂課</label>' + sessPick(o.mine || [], st.sid) +
        (st.sid ? '' : '<p class="hint">不確定是哪一堂的話，選大概是哪一種課就好</p><div class="seg">' + STU_COURSES.map(function (c) { return '<button data-uc="' + c + '" class="' + (st.course === c ? 'on' : '') + '">' + c + '</button>'; }).join('') + '</div>') + '</div>') +
      '<div class="fld"><label>檔案（可以一次選好幾個）</label><div><label class="btn gh" style="display:inline-block">' + (st.files.length ? '已選 ' + st.files.length + ' 個，重選' : '選檔案') +
        '<input type="file" id="uF" multiple ' + (st.kind === '課堂資料' ? '' : 'accept="image/*"') + ' hidden></label></div></div>' +
      '<div class="fld"><label>說明（選填）</label><input id="uC" value="' + esc(st.cap) + '" placeholder="例如：第一幅作品"></div>' +
      (st.kind === '作品' ? '<label class="ck"><input type="checkbox" id="uP"' + (st.pub ? ' checked' : '') + '> 放上網站學生作品集（不勾就只有學生自己看得到）</label>' : '') +
      '<div class="mdl-f"><button class="btn gh" data-x>取消</button><button class="btn" data-uok' + (st.busy ? ' disabled' : '') + '>' + (st.busy || '上傳') + '</button></div></div></div>';
    var f = document.getElementById('uF');
    if (f) f.onchange = function () { grab(); st.files = Array.prototype.slice.call(f.files || []); draw(); };
  }
  function grab() {
    var g = function (id) { var x = document.getElementById(id); return x ? x.value.trim() : null; };
    if (g('uC') != null) st.cap = g('uC');
    var ss = document.getElementById('uS');
    if (ss) { st.sid = +ss.value || null; var s0 = st.sid && sessOf(st.sid); st.label = s0 ? sLabel(s0) + ' ' + CNAME[s0.course] : ''; if (s0) st.course = CNAME[s0.course]; }
    var p = document.getElementById('uP'); if (p) st.pub = p.checked;
  }
  if (o.mine && o.mine.length) st.sid = o.mine[0];
  draw();
  mdl.onchange = function (ev) { if (ev.target.id === 'uS') { grab(); draw(); } };
  mdl.onclick = function (ev) {
    var t = ev.target, b;
    if (st.busy) return;
    if (t.id === 'mBg' || t.closest('[data-x]')) return closeM();
    if ((b = t.closest('[data-uc]'))) { grab(); st.course = b.dataset.uc; draw(); return; }
    if (t.matches('[data-up]')) { o.people[+t.dataset.up].on = t.checked; grab(); draw(); return; }
    if (t.closest('[data-uall]') || t.closest('[data-unone]')) { var v = !!t.closest('[data-uall]'); o.people.forEach(function (p) { p.on = v; }); grab(); draw(); return; }
    if (t.closest('[data-uok]')) {
      grab();
      var who = o.people.filter(function (p) { return p.on; });
      if (!who.length) return alert('請勾要給哪些學生');
      if (!st.files.length) return alert('請選檔案');
      st.busy = '準備中…'; draw();
      var ids = [], rows = [], done = 0;
      who.reduce(function (pr, p) { return pr.then(function () { return p.info().then(function (s) { ids.push(s.id); }); }); }, Promise.resolve())
        .then(function () {
          return st.files.reduce(function (pr, file) {
            return pr.then(function () {
              var img = /^image\//.test(file.type) && !/gif/.test(file.type);
              var ext = img ? 'jpg' : ((file.name.match(/\.([a-z0-9]{1,5})$/i) || [, 'bin'])[1]).toLowerCase();
              var path = new Date().toISOString().slice(0, 7) + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
              return (img ? shrink(file) : Promise.resolve(file)).then(function (blob) {
                var ct = img ? 'image/jpeg' : (file.type || 'application/octet-stream');
                return sb.storage.from('student-media').upload(path, blob, { contentType: ct }).then(function (r) {
                  if (r.error) throw r.error;
                  if (!(st.pub && img)) return null;
                  return sb.storage.from('gallery').upload(path, blob, { contentType: ct }).then(function (g) {
                    if (g.error) throw g.error;
                    return sb.storage.from('gallery').getPublicUrl(path).data.publicUrl;
                  });
                }).then(function (url) {
                  ids.forEach(function (sid) {
                    rows.push({ student_id: sid, session_id: o.session_id || st.sid || null, label: st.label, course: o.session_id ? o.course : st.course, kind: st.kind, path: path, file_name: file.name, caption: st.cap, is_public: !!url, public_url: url });
                  });
                  done++; st.busy = '上傳中 ' + done + '／' + st.files.length; draw();
                });
              });
            });
          }, Promise.resolve());
        })
        .then(function () { return sb.from('student_media').insert(rows); })
        .then(function (r) {
          if (r.error) throw r.error;
          closeM(); load(true).then(function () { toast('上傳好了，' + ids.length + ' 位學生的會員專區看得到了'); });
        })
        .catch(function (e) { st.busy = ''; draw(); alert('上傳失敗：' + (e.message || e)); });
    }
  };
}

// 選班次：這位學生報名過的排最前面，再來是排課裡所有已經上過的班次（新到舊），最後可以選不確定
function sessPick(mine, cur) {
  var t = today(), opt = function (s) { return '<option value="' + s.id + '"' + (s.id === cur ? ' selected' : '') + '>' + esc(sLabel(s) + ' ' + CNAME[s.course]) + '</option>'; };
  var my = mine.map(sessOf).filter(Boolean);
  var past = shownSess().filter(function (s) { return s.date <= t && s.status === '開放' && mine.indexOf(s.id) < 0; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
  return '<select id="uS"><option value="">不確定是哪一堂／排課裡找不到</option>' +
    (my.length ? '<optgroup label="他報名過的">' + my.map(opt).join('') + '</optgroup>' : '') +
    (past.length ? '<optgroup label="其他上過的班次">' + past.map(opt).join('') + '</optgroup>' : '') + '</select>' +
    (my.length ? '' : '<p class="hint">他在網站沒有報名紀錄，從下面所有上過的班次裡挑。找不到那堂課的話，先選「不確定」，再跟 Claude 說是哪天的課，建好之後這裡就選得到。</p>');
}

// 從學生頁上傳
function stuUploadOne(key, kind) {
  var st = key.indexOf('s:') === 0 ? stuById(key.slice(2)) : null;
  var m = key.indexOf('m:') === 0 ? A.members.filter(function (x) { return x.id === key.slice(2); })[0] : memOfStu(st);
  var mine = stuCourses(st || stuOfMember(m), m).filter(function (r) { return r.sid; }).map(function (r) { return r.sid; });
  stuUpload({ title: '上傳' + kind + '給 ' + ((st && st.name) || (m && m.name)), kind: kind, mine: mine,
    people: [{ name: '', on: true, info: function () { return stuFromKey(key); } }] });
}

// 從排課那堂課上傳：這堂的學生（和一起報名的人）都列出來
function stuUploadSess(sid, kind) {
  var s = sessOf(+sid) || sessOf(sid); if (!s) return;
  var people = [];
  enrOf(s.id).filter(function (e) { return e.status === '正常'; }).forEach(function (e) {
    var od = orderOf(e), info = { name: od.name, phone: od.phone, line_name: od.line_name, member_id: od.member_id };
    var ex = (od.member_id && A.stu.filter(function (x) { return x.member_id === od.member_id; })[0]) || (dg(od.phone) && A.stu.filter(function (x) { return dg(x.phone) === dg(od.phone); })[0]);
    people.push({ name: od.name || '（沒有姓名）', sub: (e.qty > 1 ? e.qty + ' 人一起報名的主要報名人' : '') + (od.member_id ? '' : (e.qty > 1 ? '・' : '') + '還不是會員'), on: kind !== '作品', info: function () { return stuEnsure(info); } });
    if (ex) A.stu.filter(function (c) { return c.with_id === ex.id; }).forEach(function (c) { people.push({ name: c.name, sub: '和 ' + (od.name || '') + ' 一起報名', on: kind !== '作品', info: function () { return Promise.resolve(c); } }); });
  });
  if (!people.length) return alert('這堂還沒有學生');
  stuUpload({ title: '上傳' + kind + '：' + CNAME[s.course] + '　' + sLabel(s), kind: kind, session_id: s.id, course: CNAME[s.course], label: sLabel(s) + ' ' + CNAME[s.course], people: people });
}

// 點一張照片：看大圖、放上網站、刪除
function stuMediaView(id) {
  var x = A.media.filter(function (y) { return y.id === +id; })[0]; if (!x) return;
  var same = A.media.filter(function (y) { return y.path === x.path; });
  var url = A.surl[x.path] || '';
  mdl.innerHTML = '<div class="mdl" id="mBg"><div class="mdl-b"><h3>' + esc(x.kind) + (x.label ? '・' + esc(x.label) : '') + '</h3>' +
    (isImg(x.path) ? '<img src="' + esc(url) + '" alt="" style="width:100%;border-radius:10px;margin-bottom:10px">' : '<p><button class="btn gh" data-sdl>打開 ' + esc(x.file_name || '檔案') + '</button></p>') +
    (x.caption ? '<p>' + esc(x.caption) + '</p>' : '') +
    '<p class="muted">' + dt(x.created_at) + ' 上傳・' + (same.length > 1 ? '同一個檔案給了 ' + same.length + ' 位學生' : '只給這位學生') + '</p>' +
    (x.kind === '作品' && isImg(x.path) ? '<label class="ck"><input type="checkbox" id="vP"' + (x.is_public ? ' checked' : '') + '> 放上網站學生作品集</label>' : '') +
    '<div class="mdl-f"><button class="btn wr" data-vdel style="margin-right:auto">從這位學生拿掉</button><button class="btn gh" data-x>關閉</button></div></div></div>';
  mdl.onclick = function (ev) {
    var t = ev.target;
    if (t.id === 'mBg' || t.closest('[data-x]')) return closeM();
    if (t.closest('[data-sdl]')) { sb.storage.from('student-media').createSignedUrl(x.path, 600).then(function (r) { if (r.data) window.open(r.data.signedUrl, '_blank'); }); return; }
    if (t.id === 'vP') {
      t.disabled = true;
      var on = t.checked;
      (on ? sb.storage.from('student-media').download(x.path).then(function (r) {
        if (r.error) throw r.error;
        return sb.storage.from('gallery').upload(x.path, r.data, { contentType: 'image/jpeg', upsert: true });
      }).then(function (r) {
        if (r.error) throw r.error;
        return sb.storage.from('gallery').getPublicUrl(x.path).data.publicUrl;
      }) : sb.storage.from('gallery').remove([x.path]).then(function () { return null; }))
        .then(function (u) { return sb.from('student_media').update({ is_public: on, public_url: u }).eq('path', x.path); })
        .then(function (r) { if (r.error) throw r.error; closeM(); load(true).then(function () { toast(on ? '放上網站了' : '從網站拿下來了'); }); })
        .catch(function (e) { t.disabled = false; t.checked = !on; alert('沒有改成功：' + (e.message || e)); });
      return;
    }
    if (t.closest('[data-vdel]')) {
      if (!confirm('確定從這位學生拿掉？' + (same.length > 1 ? '其他學生還看得到。' : '檔案會一起刪掉。'))) return;
      sb.from('student_media').delete().eq('id', x.id).then(function (r) {
        if (r.error) return alert(r.error.message);
        var last = same.length <= 1;
        return Promise.all([last ? sb.storage.from('student-media').remove([x.path]) : null, last && x.is_public ? sb.storage.from('gallery').remove([x.path]) : null]);
      }).then(function () { closeM(); load(true).then(function () { toast('拿掉了'); }); });
    }
  };
}

// 新增學生／改名字
function stuEditor(st, withId) {
  var e = st || { name: '', phone: '', line_name: '' };
  mdl.innerHTML = '<div class="mdl" id="mBg"><div class="mdl-b"><h3>' + (st ? '改學生資料' : withId ? '加一起報名的人' : '新增學生') + '</h3>' +
    (st ? '' : '<p class="muted" style="margin-bottom:10px">' + (withId ? '他會有自己的學生檔，作品分開放。' : '還不是會員的舊生。沒有手機也可以，之後傳個人加入連結給他。') + '</p>') +
    '<div class="fld"><label>姓名</label><input id="sN" value="' + esc(e.name) + '"></div>' +
    '<div class="row2"><div class="fld"><label>手機（選填）</label><input id="sP" type="tel" value="' + esc(e.phone || '') + '"></div>' +
    '<div class="fld"><label>LINE 名稱（選填）</label><input id="sL" value="' + esc(e.line_name || '') + '"></div></div>' +
    (st ? '<p class="hint">手機改成跟某個會員一樣的話，那個會員下次登入會自動連上這份學生檔。</p>' : '') +
    '<div class="mdl-f">' + (st && !st.member_id ? '<button class="btn wr" data-sdel style="margin-right:auto">刪除這位學生</button>' : '') + '<button class="btn gh" data-x>取消</button><button class="btn" data-sok>存檔</button></div></div></div>';
  mdl.onclick = function (ev) {
    var t = ev.target;
    if (t.id === 'mBg' || t.closest('[data-x]')) return closeM();
    if (t.closest('[data-sdel]')) {
      if (!confirm('確定刪除 ' + st.name + '？他的作品照片紀錄也會一起拿掉')) return;
      sb.from('students').delete().eq('id', st.id).then(function (r) { if (r.error) return alert(r.error.message); closeM(); A.tab = 'members'; load(true).then(function () { toast('刪除了'); }); });
      return;
    }
    if (t.closest('[data-sok]')) {
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var p = { name: v('sN'), phone: v('sP') || null, line_name: v('sL') || null };
      if (!p.name) return alert('請填姓名');
      t.disabled = true;
      (st ? sb.from('students').update(p).eq('id', st.id).select().single() : withId ? Promise.resolve().then(function () { p.with_id = withId; return sb.from('students').insert(p).select().single(); }) : sb.from('students').insert(p).select().single())
        .then(function (r) {
          if (r.error) { t.disabled = false; return alert(r.error.message); }
          closeM(); if (!st && !withId) A.tab = 'stu:' + r.data.id;
          load(true).then(function () { toast('存好了'); });
        });
    }
  };
}

// 排課那堂課上，已上傳幾個檔案
function sessMediaCount(sid, k) {
  var p = {}; A.media.forEach(function (x) { if (x.session_id === sid && (!k || x.kind === k)) p[x.path] = 1; }); return Object.keys(p).length;
}

// 照片縮圖：不公開的檔案要先拿臨時網址（一小時有效）
function stuThumbs() {
  var els = document.querySelectorAll('img[data-sp]'), need = {};
  els.forEach(function (im) { var p = im.dataset.sp; if (A.surl[p]) im.src = A.surl[p]; else need[p] = 1; });
  var paths = Object.keys(need); if (!paths.length) return;
  sb.storage.from('student-media').createSignedUrls(paths, 3600).then(function (r) {
    (r.data || []).forEach(function (x) { if (x.signedUrl) A.surl[x.path] = x.signedUrl; });
    document.querySelectorAll('img[data-sp]').forEach(function (im) { if (A.surl[im.dataset.sp]) im.src = A.surl[im.dataset.sp]; });
  });
}

function stuBind() {
  document.querySelectorAll('[data-sgo]').forEach(function (b) { b.onclick = function () { A.tab = 'stu:' + b.dataset.sgo; A.q = ''; render(); window.scrollTo(0, 0); }; });
  document.querySelectorAll('[data-snew]').forEach(function (b) { b.onclick = function () { stuEditor(null); }; });
  document.querySelectorAll('[data-sedit]').forEach(function (b) { b.onclick = function () { stuEditor(stuById(b.dataset.sedit)); }; });
  document.querySelectorAll('[data-sup1]').forEach(function (b) { b.onclick = function () { stuUploadOne(b.dataset.sup1, b.dataset.kind); }; });
  document.querySelectorAll('[data-sup]').forEach(function (b) { b.onclick = function () { stuUploadSess(b.dataset.sup, b.dataset.kind); }; });
  document.querySelectorAll('[data-smid]').forEach(function (b) { b.onclick = function () { stuMediaView(b.dataset.smid); }; });
  document.querySelectorAll('[data-scomp]').forEach(function (b) { b.onclick = function () { stuFromKey(b.dataset.scomp).then(function (s) { stuEditor(null, s.id); }).catch(function (e) { alert(e.message || e); }); }; });
  document.querySelectorAll('[data-scopy]').forEach(function (b) {
    b.onclick = function () { var v = stuLink(stuById(b.dataset.scopy)); (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast('複製好了，貼到 LINE 給他'); }, function () { prompt('長按複製這個連結', v); }); };
  });
  document.querySelectorAll('[data-snote]').forEach(function (ta) {
    ta.onchange = function () {
      var v = ta.value;
      stuFromKey(ta.dataset.snote).then(function (s) { return sb.from('students').update({ note: v }).eq('id', s.id).select().single(); }).then(stuPut)
        .then(function () { toast('備註存好了'); }).catch(function (e) { alert('備註沒存到：' + (e.message || e)); });
    };
  });
  stuThumbs();
}
