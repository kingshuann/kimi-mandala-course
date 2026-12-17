// 測試用的假 Supabase（只在本機測試，不會上網站）
(function () {
  var now = new Date().toISOString();
  var DB = window.__DB = {
    members: [{ id: 'u1', name: '王小明', phone: '0912-345-678', email: 'a@example.com', birthday: '', brand: 'mandala', newsletter: true, created_at: '2026-11-30T02:00:00Z' }],
    orders: [
      { id: 1, order_no: 'A001', member_id: 'u1', name: '王小明', phone: '0912345678', kind: 'course', status: '已對帳', items: [{ name: '初階班' }], total: 1800, amount: 1800, brand: 'mandala', created_at: '2026-12-01T02:00:00Z' },
      { id: 2, order_no: 'A002', member_id: null, name: '林美美', phone: '0922000111', line_name: '美美', kind: 'course', status: '已對帳', items: [{ name: '初階班' }], total: 3600, amount: 3600, brand: 'mandala', created_at: '2026-12-02T02:00:00Z' }],
    enrollments: [{ id: 1, order_id: 1, session_id: 10, status: '正常', qty: 1, label: '台中 12/20' }, { id: 2, order_id: 2, session_id: 10, status: '正常', qty: 2, label: '台中 12/20' }],
    sessions: [{ id: 10, course: 'beginner', date: '2026-12-20', time_start: '14:00', time_end: '17:00', location: '台中', mode: '實體', status: '開放', note: '' }],
    products: [],
    students: [{ id: 's1', name: '陳舊生', phone: null, line_name: 'chen', member_id: null, with_id: null, note: '', join_token: '11111111-2222-3333-4444-555555555555', created_at: '2026-10-01T00:00:00Z' }],
    student_media: [],
    files: {}
  };
  var seq = 100;
  var USER = window.__USER === undefined ? { id: 'u1', email: 'a@example.com' } : window.__USER;
  function uuid() { return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }); }
  function Q(t) { this.t = t; this.f = []; this.op = 'select'; this.one = 0; }
  Q.prototype.select = function () { if (this.op === 'select') this.op = 'select'; this.ret = 1; return this; };
  Q.prototype.order = function () { return this; }; Q.prototype.limit = function () { return this; };
  Q.prototype.eq = function (k, v) { this.f.push([k, v]); return this; };
  Q.prototype.maybeSingle = function () { this.one = 1; return this; }; Q.prototype.single = function () { this.one = 2; return this; };
  Q.prototype.insert = function (rows) { this.op = 'insert'; this.rows = [].concat(rows); return this; };
  Q.prototype.update = function (o) { this.op = 'update'; this.obj = o; return this; };
  Q.prototype.delete = function () { this.op = 'delete'; return this; };
  Q.prototype.then = function (res, rej) {
    var me = this, tb = DB[this.t]; if (!tb) return Promise.resolve({ error: { message: 'no table ' + this.t } }).then(res, rej);
    var match = function (r) { return me.f.every(function (x) { return r[x[0]] === x[1]; }); };
    var out;
    if (this.op === 'insert') { out = this.rows.map(function (r) { var n = Object.assign({ id: me.t === 'students' ? uuid() : seq++, created_at: new Date().toISOString() }, me.t === 'students' ? { note: '', join_token: uuid(), member_id: null, with_id: null } : {}, r); tb.push(n); return n; }); }
    else if (this.op === 'update') { out = tb.filter(match); out.forEach(function (r) { Object.assign(r, me.obj); }); }
    else if (this.op === 'delete') { out = tb.filter(match); DB[this.t] = tb.filter(function (r) { return !match(r); }); }
    else out = tb.filter(match);
    out = JSON.parse(JSON.stringify(out));
    var data = this.one ? out[0] || null : out;
    return Promise.resolve({ data: data, error: null }).then(res, rej);
  };
  var RPC = {
    admin_account: function () { return true; }, is_admin: function () { return true; },
    admin_sessions: function () { return DB.sessions; }, admin_session_save: function (a) { var e = a.p; if (e.id) { var i = DB.sessions.findIndex(function (x) { return x.id === e.id; }); if (i >= 0) DB.sessions[i] = e; } else { e.id = 100 + DB.sessions.length; e.status = e.status || '開放'; DB.sessions.push(e); } return e.id; }, admin_session_delete: function (a) { DB.sessions = DB.sessions.filter(function (x) { return x.id !== a.p_id; }); return null; }, my_welcome: function () { return { left: 3, expires: '2027-06-30' }; },
    my_student: function () {
      if (!USER) return null;
      var st = DB.students.filter(function (s) { return s.member_id === USER.id; })[0];
      if (!st) return null;
      return { name: st.name, media: DB.student_media.filter(function (m) { return m.student_id === st.id; }) };
    },
    join_name: function (a) { var s = DB.students.filter(function (x) { return x.join_token === a.p_token && !x.member_id; })[0]; return s ? s.name : null; },
    claim_student: function (a) { var s = DB.students.filter(function (x) { return x.join_token === a.p_token; })[0]; if (!s) return 'used'; s.member_id = USER.id; s.join_token = null; return 'ok'; },
    gallery_items: function () { return DB.student_media.filter(function (m) { return m.is_public; }).map(function (m) { return { url: m.public_url, course: m.course, caption: m.caption }; }); }
  };
  function bucket(b) {
    return {
      upload: function (p, blob) { DB.files[b + '/' + p] = blob; return Promise.resolve({ data: { path: p }, error: null }); },
      getPublicUrl: function (p) { var f = DB.files[b + '/' + p]; return { data: { publicUrl: f ? URL.createObjectURL(f) : '' } }; },
      createSignedUrls: function (ps) { return Promise.resolve({ data: ps.map(function (p) { var f = DB.files[b + '/' + p]; return { path: p, signedUrl: f ? URL.createObjectURL(f) : null }; }) }); },
      createSignedUrl: function (p) { var f = DB.files[b + '/' + p]; return Promise.resolve({ data: f ? { signedUrl: URL.createObjectURL(f) } : null }); },
      download: function (p) { return Promise.resolve({ data: DB.files[b + '/' + p], error: null }); },
      remove: function (ps) { ps.forEach(function (p) { delete DB.files[b + '/' + p]; }); return Promise.resolve({ data: [], error: null }); }
    };
  }
  window.supabase = { createClient: function () {
    return {
      from: function (t) { return new Q(t); },
      rpc: function (n, a) { var f = RPC[n]; return Promise.resolve(f ? { data: f(a || {}), error: null } : { data: null, error: { message: 'no rpc ' + n } }); },
      storage: { from: bucket },
      auth: {
        getSession: function () { return Promise.resolve({ data: { session: USER ? { user: USER } : null } }); },
        onAuthStateChange: function () { return { data: { subscription: { unsubscribe: function () {} } } }; },
        signOut: function () { return Promise.resolve({}); }, updateUser: function () { return Promise.resolve({ data: {} }); }, signUp: function () { return Promise.resolve({ data: {} }); },
        mfa: { getAuthenticatorAssuranceLevel: function () { return Promise.resolve({ data: { currentLevel: 'aal2' } }); } }
      }
    };
  } };
})();
