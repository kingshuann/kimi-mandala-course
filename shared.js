// 三個版本共用：資料來自正式網站的 data.js（課程、場次），這裡只管頁面切換、選單、購物車
// 圖片直接讀正式網站的 img 資料夾，不另外複製
var IMG = '';
var ICONS = {
  home: '<svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5h-15a.5.5 0 0 1-.5-.5z"/><circle cx="12" cy="14.6" r="2.8"/><circle cx="12" cy="14.6" r=".4"/></svg>',
  shop: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
  lotus: '<svg viewBox="0 0 24 24"><path d="M12 18c-3-2-4-5-4-8 2 1 3.4 2.6 4 4.5.6-1.9 2-3.5 4-4.5 0 3-1 6-4 8z"/><path d="M12 18c-4 0-7-1.6-8.5-4 2.2-.3 4.2.2 5.8 1.3M12 18c4 0 7-1.6 8.5-4-2.2-.3-4.2.2-5.8 1.3"/><path d="M12 14.5C11 11 11.5 7.5 12 5c.5 2.5 1 6 0 9.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
  candle: '<svg viewBox="0 0 24 24"><path d="M12 3.5c1.4 1.7 1.5 2.9.6 3.8-.3.3-.9.3-1.2 0-.9-.9-.8-2.1.6-3.8z"/><path d="M12 8v2"/><rect x="7" y="10" width="10" height="10" rx="1.8"/><path d="M7 14h10"/></svg>',
  brush: '<svg viewBox="0 0 24 24"><g transform="rotate(45 12 12)"><rect x="10.6" y="2" width="2.8" height="10" rx="1.4"/><path d="M9.8 12h4.4v2.2c0 2.2-1 4.4-2.2 6.3-1.2-1.9-2.2-4.1-2.2-6.3z"/></g><circle cx="16.3" cy="19.6" r=".5"/><circle cx="19.6" cy="16.3" r=".5"/></svg>',
  mag: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1.2"/><path d="M8 6.8h8"/><circle cx="12" cy="13.2" r="3.2"/><circle cx="12" cy="13.2" r=".4"/></svg>',
  store: '<svg viewBox="0 0 24 24"><path d="M4 9 5.6 4.5h12.8L20 9"/><path d="M4 9a2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0"/><path d="M5.5 11v8.5h13V11"/><circle cx="12" cy="15.3" r="2.4"/><circle cx="12" cy="15.3" r=".4"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4.5 7.5h15M4.5 12h15M4.5 16.5h15"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.3-3.6 4.2-5.4 7.5-5.4s6.2 1.8 7.5 5.4"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  leaf: '<svg viewBox="0 0 120 160" class="lf"><path d="M20 155C40 110 70 60 110 5"/><path d="M38 118c-14-18-12-40 2-52 6 20 4 38-2 52z"/><path d="M38 118c22-2 38 8 46 24-22 2-38-8-46-24z"/><path d="M60 84c-12-18-8-38 6-50 4 20 2 36-6 50z"/><path d="M60 84c22-2 36 8 44 22-20 2-36-6-44-22z"/><path d="M82 50c-8-16-4-32 8-42 2 16 0 30-8 42z"/><path d="M82 50c18-2 30 6 36 20-18 2-30-6-36-20z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M9.5 7V5h5v2M7 7l1 12h8l1-12"/></svg>'
};
var NAV = [['home', '首頁', 'home'], ['shop', '課程介紹', 'brush'], ['goods', '商店', 'store']];
var NOTES = ['台中班、線上課 1 人就開班，時間可討論；台中以外的縣市滿 3 人才開班。最晚於開課前一週通知，未成功開班全額退費，也可延期或轉讓。', '完成轉帳後如因個人因素無法參加，可延期補課或轉讓他人，恕不退費。', '大人與小朋友同價，歡迎攜伴，請家長協助照顧。', '課堂中老師會側拍作品分享到 IG，不想入鏡請告訴老師。'];
// 兩日進階班改版（2026-11-25 Kimi 定案）：「兩日師資班」改名「進階：創作兩日進階班」，開課陪跑計劃改成加購
// 只改新網站：在這裡覆寫 data.js 的 COURSES.teacher，舊首頁不受影響
(function () {
  var t = window.COURSES && COURSES.teacher; if (!t) return;
  t.tag = '進階'; t.name = '點點曼陀羅・兩日進階班：職人研修'; t.short = '兩日進階班：職人研修';
  t.sub = '學會進階技法與大幅構圖技巧，畫出有質感的作品';
  t.orig = ''; t.badges = ['🌱 進階創作', '可分期'];
  t.chips = ['進階技法', '大幅構圖', '4 件作品', '立體精緻升級']; // 2026-11-28 Kimi：兩日進階班標籤改強調技法；2026-12-05 終生問答改立體精緻升級
  t.info = [['課程時長', '兩日 09:00–17:00'], ['課程內容', '4 大主題・21 個單元'], ['課後成果', '4 件不同材質的作品'], ['附贈', '完整材料包＋獨家講義與練習本'], ['餐點', '含兩日午餐＋下午茶'], ['名額', '每梯限定 4 人'], ['報名條件', '上過「初階班」<br>任何老師的初階班都可以']];
  t.perks = (t.perks || []).map(function (x) { return x.replace('師資社群', '學員社群'); });
  t.who = ['想一次完整學會進階技法', '想學會創作更大幅作品（如找圓心）', '想跳脫簡單構圖，讓作品更有層次', '想把畫畫得更美，做出有質感的作品', '不一定想當老師，喜歡畫畫就可以來', '想親手做禮物，送朋友當入厝禮、生日禮物', '單純喜歡 Kimi，想開心共度兩日'];
  t.compare = [['學習重點', '單一技法', '進階技法＋大幅構圖'], ['作品', '一堂一件小作品', '兩天完成 4 件不同材質作品'], ['材料', '要自己準備', '材料全包・顏料用到飽'], ['課後服務', '課程結束就結束', '終生問答服務']];
})();
// 零基礎班「你是不是也這樣？」（2026-11-26 Kimi，取自品牌根系 A｜零基礎班受眾的心聲與沒持續的原因）
// 兩日進階班優惠券「了解詳情」彈窗：三種情況怎麼送（2026-11-26 Kimi）
// 2026-11-27 Kimi：上過零基礎再升級改成現折 1,800（對外寫「原價 26,800 只要 25,000」，不寫折多少；舊生優惠碼 stu1800）；課後複習影片＋30 日練習本只送 Kimi 自己的學生，網站不寫，Kimi 上完課當面宣傳（2026-11-27）
// 2026-11-28 Kimi：優惠彈窗「零基礎」統一叫「初階班」
var CPN_HOW = [['還沒上過初階班', '一起報名，初階班免費', '報名兩日進階班時，順便選一堂初階班場次，先上初階班、再上兩日進階班。'],
  ['上過 Kimi 的初階班', '原價 <s>$26,800</s>，只要 $25,000', '上完初階班 2 週內報名兩日進階班，登入會員，系統會自動折抵。'],
  ['已報名其他老師的初階班', '送一堂線上初階回訓', '材料自備，課前提供材料清單，報名後小幫手用 LINE 跟你約時間。']];
function cpnOpen() {
  var m = document.getElementById('cpm');
  if (!m) {
    m = document.createElement('div'); m.id = 'cpm'; m.className = 'cpm';
    m.innerHTML = '<div class="cpm-bg" data-cpx></div><div class="cpm-box"><button class="cpm-x" data-cpx aria-label="關閉">×</button><small>BONUS・兩日進階班限定</small><h3>報名優惠怎麼算？</h3>' +
      CPN_HOW.map(function (r, i) { return '<div class="cpm-r"><p class="cpm-k"><i class="cpm-n">' + (i + 1) + '</i>' + r[0] + '</p><b>→ ' + r[1] + '</b><span>' + r[2] + '</span></div>'; }).join('') +
      '<button class="btn full" data-cpx>我知道了</button></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (ev) { if (ev.target.closest('[data-cpx]')) { ev.stopPropagation(); m.hidden = true; } });
  }
  m.hidden = false;
}
var BEGINNER_PAIN = [['每天都好累', '工作、家庭、小孩，好像只有自己不在裡面'], ['想到待辦就焦慮', '想留一段時間，只給自己'], ['喜歡欣賞療癒的畫作，也想動手畫', '但總覺得「我不會畫畫」'], ['上過手作體驗課', '帶了一個成品回家，回家後無法繼續創作']];
var TEACHER_PAIN = [['畫了一陣子', '作品卻一直停在小卡片'], ['想畫大幅作品', '不知道怎麼找圓心、分割'], ['構圖總是同心圓', '想讓作品更有層次'], ['想試不同材質', '木板、畫布、石膏都想畫']];
// 零基礎優惠：三種學生
// 2026-11-26 Kimi：精簡成一張表，放在兩日進階班頁最前面
var BASE_DEALS = [
  ['還沒上過初階班', '一起報，初階班免費'],
  ['上過 Kimi 的初階班', '2 週內報名，只要 $25,000'],
  ['已報名其他老師的初階班', '送一堂線上初階回訓']
];
// 加購：開課陪跑計劃（3 個月）
var COACH = { price: 13000, later: 16800 }; // 2026-11-27 Kimi：單買改 16,800，跟兩日進階班一起加購 13,000（省 3,800）
// 等級（2026-11-26 Kimi 定案）：零基礎、線上＝初階，兩日進階班＝進階，陪跑計劃是兩日進階班的加購；三堂比較表在「全部課程」頁最上面
var COACH_FOR = [ // 2026-12-05 Kimi：8 條歸類成 5 條
  ['想多一份斜槓收入', '想用點點曼陀羅開課，或替現有的身心靈、手作課多一個項目'],
  ['想當老師，卻不知道從哪開始', '不知道一堂課的流程和內容要怎麼安排'],
  ['不知道怎麼招生', '第一批學生要從哪裡來？'],
  ['想經營 IG，又怕像在推銷', '想分享作品和開課資訊，讓更多人看見你的價值'],
  ['想有一個報名頁面', '讓學生看課程、直接報名，卻不知道從何做起']
];
var COACH_OUT = [ // 2026-12-05 Kimi：結訓後你會得到（標題＋說明，跟「上完課，你會帶走」同樣式）
  ['一份屬於自己的開課計劃書', '教誰、在哪開、怎麼定價都想清楚，照著計劃一步步執行'],
  ['完整教材與授權', '拿到就能直接帶課，教材更新時也會拿到更新檔'],
  ['能持續招生的 IG 經營方式', 'IG 輪播貼文模板＋填好就能用的報名表單，限動、貼文、Reels 都知道怎麼做'],
  ['開出第一堂課的信心', '一路有 Kimi 陪跑，身邊還有一群一起前進的老師']
];
var COACH_GETS = [
  ['完整教材授權', '可以用 Kimi 的教材和教案開課；教材更新時，也會拿到更新檔'],
  ['師資專屬社群', '每月一次線上直播，回答你的開課問題、分享最新觀念；開課資料也會持續更新，隨時回來拿'],
  ['開課懶人工具包', '提供 IG 輪播貼文模板，和填好就能用的招生表單；限動、貼文、Reels 怎麼做、為什麼這樣做，也會一併教會你，讓開課變得更輕鬆。'],
  ['一對一線上會議', '總共進行 4 次，每次 30 分鐘。從課程規劃一路陪你走到開課。'],
  ['開課計劃書指導', '由你寫下自己的開課計劃書，Kimi 親自看過、和你討論並給建議，陪你照自己的步調一步步執行'],
  ['材料廠商清單', '開課用的材料、工具去哪裡買？直接給你 Kimi 整理好的廠商清單，省下到處找、到處比的時間'],
  ['師資結業證書', '課後將頒發專屬陪跑計劃學員的結業證書']
];
var COACH_STEPS = [['第 1 週', '定位與目標：想教誰、在哪裡開、怎麼定價'], ['第 3～4 週', '開課計劃書討論、課程流程、材料準備'], ['第 2 個月', '招生與宣傳'], ['第 3 個月', '開課前最後確認，或第一堂課後檢討']]; // 2026-12-05 Kimi：一對一線上會議 4 次、每次 30 分鐘
var TEACHER_QA = [
  ['兩日進階班一定要想當老師嗎？', '不用！兩日進階班是給想把畫畫得更美、做出有質感大作品的人。想開課的話，再加購開課陪跑計劃就好。'],
  ['只上兩日進階班，可以用學到的東西開課嗎？', '兩日進階班是陪你把作品畫得更好，不包含教學授權。如果你想用這套教材開課，開課陪跑計劃會給你完整的教材授權，還有我一路陪你走到開課。'],
  ['上完兩日進階班之後，還能買陪跑計劃嗎？', '可以！陪跑計劃可以單獨購買，價格是 $16,800；報名兩日進階班時一起加購只要 $13,000，可以省下 $3,800。'],
  ['已報名其他老師的初階班，可以報兩日進階班嗎？', '可以！不管你在哪裡學過初階班，都歡迎來兩日進階班。我們會贈送一堂「線上初階回訓」，材料自備，課前會提供材料清單，讓大家從同一個起點出發。'],
  ['完全沒學過可以直接報名嗎？', '可以！初階班＋兩日進階班一起報，初階班免費。報名時順便選一堂初階班場次，先上完初階班，再來上兩日進階班。'],
  ['上過 Kimi 的初階班，再報兩日進階班有優惠嗎？', '有！上完初階班 2 週內報名兩日進階班，原價 $26,800，只要 $25,000。登入會員，系統會自動幫你折抵。'],
  ['陪跑學員拿到的教材可以修改嗎？', '可以依照你的風格調整，用在自己的課程裡；教材檔案僅限本人使用，請勿轉賣或分享給他人。'],
  ['開課的材料要去哪裡買？', '陪跑計劃附有廠商資料，可以照清單自己買，也可以直接跟 Kimi 購買。'],
  ['兩日進階班可以分期嗎？', '可以，用中租零卡分期，不需要信用卡，可以分 3～24 期。也可以用 LINE Pay 刷卡，但 LINE Pay 要一次付清，想分期請自己跟發卡銀行申請。'],
  ['上完會有證書嗎？', '兩日進階班沒有證書。參加「開課陪跑計劃」並結業，才會拿到師資結業證書。']
];
// 2026-11-28 Kimi：初階班也要有常見問題（內容取自網站 FAQ 頁和課程資料，沒有新增規則）
var BEGINNER_QA = [
  ['完全沒畫過畫可以嗎？', '可以！初階班就是為新手設計的，一個下午茶的時間完整教會基本功。'],
  ['要帶什麼東西？', '什麼都不用帶，開心的來就可以囉！工具和材料都包含在工具大禮包裡，怕餓歡迎帶零食飲料～'],
  ['兩個人一起報名有優惠嗎？', '有！兩人同行 $6,666，每人只要 $3,333。'],
  ['人數不夠會開班嗎？', '台中班、線上課 1 人就開班，時間可討論；台中以外的縣市滿 3 人才開班。最晚於開課前一週通知，未成功開班全額退費，也可延期或轉讓。'],
  ['臨時不能來怎麼辦？', '完成轉帳後如因個人因素無法參加，可延期補課或轉讓他人，恕不退費。'],
  ['有線上課嗎？', '有！選「視訊線上課」填好報名資料送出，我們會用 LINE 跟你約上課時間。工具材料包會寄到家，上課時在家透過視訊跟著老師一起畫。線上課 1 人就開班，每人 $3,333，已含材料包與運費。'],
  ['可以帶小朋友嗎？', '大人與小朋友同價，歡迎攜伴，但請家長協助照顧。'],
  ['上完想繼續學，有進階課嗎？', '有！上完初階班 2 週內報名兩日進階班，原價 $26,800，只要 $25,000；還沒上過的話，初階班和兩日進階班一起報名，初階班免費送。']
];
var TEACHER_COND = '報名條件：上過「初階班」（任何老師的都可以）。還沒上過的話，可以初階班＋兩日進階班一起報，初階班免費。';
var EXTRA = { online: { key: 'online', short: '線上課', name: '點點曼陀羅・線上課', sub: '材料包寄到家，在家視訊上課', price: 3333, priceText: '$3,333', orig: '$3,980', img: 'img/work5.jpg', tag: '在家上課', hours: '3 小時 30 分鐘' } };
(function () { if (window.COURSES && COURSES.beginner) { COURSES.beginner.tag = '初階'; COURSES.beginner.short = '初階班'; } EXTRA.online.tag = '初階・線上'; })();
// 課程階段標誌（2026-11-26 Kimi）：初階萌芽🌱、進階綻放🌸、陪跑成林🌳
var STG_SVG = {
  b: '<path d="M12 21v-8"/><path d="M12 13C12 9 9.5 7 5 7c0 4 2.5 6 7 6z"/><path d="M12 11c0-3 2.5-5 6.5-5 0 3.5-2.5 5-6.5 5z"/>',
  t: '<circle cx="12" cy="10" r="1.8"/><path d="M12 8.2C10.2 5 11 3 12 3s1.8 2 0 5.2zM13.7 9.4c3-1.9 5-1.3 5.3-.4.3 1-1.4 2.2-5 1.9zM13.2 11.6c1.9 3 1.3 5 .4 5.3-1 .3-2.2-1.4-1.9-5zM10.8 11.6c-1.9 3-1.3 5-.4 5.3 1 .3 2.2-1.4 1.9-5zM10.3 9.4C7.3 7.5 5.3 8.1 5 9c-.3 1 1.4 2.2 5 1.9z"/><path d="M12 17v4"/>',
  c: '<path d="M12 21v-5"/><path d="M12 3C8.7 3 6.4 5.5 6.4 8.3c0 .9.2 1.7.7 2.4C6 11.5 5.3 12.6 5.3 13.8 5.3 15.6 7 17 9 17h6c2 0 3.7-1.4 3.7-3.2 0-1.2-.7-2.3-1.8-3.1.5-.7.7-1.5.7-2.4C17.6 5.5 15.3 3 12 3z"/>'
};
var STG_TXT = { b: '萌芽', t: '綻放', c: '成林' };
function stg(k) { return '<span class="stg stg-' + k + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + STG_SVG[k] + '</svg>' + STG_TXT[k] + '</span>'; }
// 開課陪跑計劃單買（2026-11-27 Kimi）：原價 16,800，網站直接結帳。
// 2026-11-27 Kimi：舊師資班學生只有 3 位，直接送陪跑（當實驗），不做優惠碼 → 陪跑頁先不顯示優惠碼欄；之後要開放改成 true（資料庫 promo_codes，course = 'coach'）
var COACH_CODE = false;
EXTRA.coach = { key: 'coach', short: '開課陪跑計劃', name: '點點曼陀羅・開課陪跑計劃', sub: '3 個月一對一陪跑', price: 16800, priceText: '$16,800', img: 'img_banner/teacher.jpg', tag: '陪跑' };
function C(k) { return COURSES[k] || EXTRA[k]; }
// 課程代號 → 網址名稱（兩日進階班內部叫 teacher，網址用 advanced；teacher 留給開課陪跑計劃）
function courseSlug(k) { return k === 'teacher' ? 'advanced' : k; }
function money(n) { return '$' + n.toLocaleString('en-US'); }

// ---- 訪客分析：拿到 ID 後貼在引號裡（空白就不啟用） ----
var TRACK = {
  clarity: 'zvtd8lunru',   // Microsoft Clarity 的 Project ID（2026-12-20 Kimi 建立）
  ga4: ''        // Google Analytics 的評估 ID，G- 開頭
};
(function () {
  if (TRACK.clarity) {
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', TRACK.clarity);
  }
  if (TRACK.ga4) {
    var g = document.createElement('script'); g.async = 1; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + TRACK.ga4; document.head.appendChild(g);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', TRACK.ga4, { send_page_view: false });
  }
})();
// 記一個事件（GA4 和 Clarity 都收）
function trk(name, params) {
  try { if (window.gtag && TRACK.ga4) gtag('event', name, params || {}); } catch (e) {}
  try { if (window.clarity && TRACK.clarity) clarity('event', name); } catch (e) {}
  // 換頁時幫 Clarity 標上頁名，熱點圖可以用「頁面」篩選
  try { if (name === 'page_view' && window.clarity && TRACK.clarity && params && params.page_title) clarity('set', '頁面', params.page_title); } catch (e) {}
}
var PG_NAME = { home: '首頁', shop: '課程介紹', course: '課程內頁', goods: '商店', cart: '結帳', done: '完成', works: '點點月刊', me: '會員', reset: '重設密碼' };

// ---- 收款資訊：Kimi 自己把 ★ 的地方換成真的資料 ----
var PAYINFO = {
  bank: '台新銀行 (812）',
  account: '28881000341346',
  holder: '金淑安',
  linepayQR: 'img_pay/linepay_qr.png'  // LINE Pay 收款條碼圖片，存成這個檔名放進 img_pay 資料夾
};
var S = { page: 'home', k: 'beginner', city: null, sess: null, cart: [], pay: 'transfer' };

// ---- 共用元件 ----
function topbar(sub) {
  // 字標靠左（內頁前面多一個返回鍵），右邊依序：會員、購物車、選單（2026-11-24 Kimi）
  return '<header class="tb"><div class="tb-lw">' + (sub ? '<button class="tb-l tb-bk" data-back aria-label="返回">' + ICONS.back + '</button>' : '') +
    '<div class="wm" data-go="home"><b>imikdots</b><small>Kimi 點點曼陀羅</small></div></div>' + tbnav() +
    '<div class="tb-r"><button data-login aria-label="會員登入">' + ICONS.user + '</button><button data-go="cart" aria-label="購物車">' + ICONS.shop + '<em class="cnt"></em></button><button class="tb-mn" data-menu aria-label="選單"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><button class="tb-cta" data-go="shop">立即報名</button></div></header>';
}
// 2026-12-04 Kimi：電腦版頂部橫向選單（手機版藏起來，照舊用右上角選單）。[連到哪, 名稱, 下拉子項目]
var TBN = [['home', '首頁'], ['about', '關於 Kimi'], ['shop', '課程介紹', [['course:beginner', '初階班'], ['course:advanced', '兩日進階班：職人研修'], ['course:teacher', '開課陪跑計劃']]],
  ['students', '學生作品'], ['works', '點點月刊'], ['goods', '商店'], ['faq', '常見問題'], ['contact', '聯繫我']];
function tbnav() {
  return '<nav class="tbn">' + TBN.map(function (n) {
    return '<div class="tbn-i"><button data-go="' + n[0] + '">' + n[1] + (n[2] ? '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>' : '') + '</button>' +
      (n[2] ? '<div class="tbn-dd">' + n[2].map(function (x) { return '<button data-go="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') + '</div>';
  }).join('') + '</nav>';
}
function navbar() {
  return '<nav class="nav">' + NAV.map(function (n) { return '<button data-go="' + n[0] + '">' + navIcon(n[2]) + '<span>' + n[1] + '</span></button>'; }).join('') +
    '<button data-menu>' + navIcon('menu') + '<span>選單</span></button></nav>';
}
// 點點月刊目前是第幾期：每月出新一期時改這一行
var JOURNAL_ISSUE = '2027.1 創刊'; // 2026-11-28 Kimi：1 月才發行創刊號
// 底部列圖示：AI 統一風格（米色去背 PNG），沒有對應圖時用原本的線條
var NAV_IMG = { home: 'nav_home', brush: 'nav_course', store: 'nav_store', menu: 'nav_menu' };
function navIcon(k) { return NAV_IMG[k] ? '<img class="nav-ic" src="img_icons/' + NAV_IMG[k] + '.png?v=4" alt="">' : ICONS[k]; }
// 選單下方的社群連結：[名稱, 網址, 圖示]。要加 Facebook、Threads 就照格式多一行
var SOCIAL = [
  ['Instagram', 'https://www.instagram.com/imikdots', '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>'],
  ['LINE 官方帳號', 'https://lin.ee/5rqtuQw', '<b>LINE</b>']
];
function drawer() {
  // [連到哪, 英文小字, 名稱, 是否子項目, 即將推出]
  var it = [['home', 'HOME', '首頁'], ['about', 'ABOUT', '關於 Kimi'], ['works', 'JOURNAL', '點點月刊 <i>' + JOURNAL_ISSUE + '</i>'], ['shop', 'COURSES', '全部課程', 0, 0, 1],
    ['course:beginner', '', '初階班' + stg('b'), 1], ['course:advanced', '', '兩日進階班：職人研修' + stg('t'), 1], ['course:teacher', '', '開課陪跑計劃' + stg('c'), 1], ['', '', '主題課程', 1, 1],
    ['students', 'WORKS', '學生作品'], ['goods#art', 'ART', '原創畫作'], ['goods', 'SHOP', '商店'], ['faq', 'Q&A', '常見問題'], ['contact', 'CONTACT', '聯繫我']];
  return '<div class="dbg" data-close></div><aside class="drw"><div class="drw-h"><span>MENU</span><button data-close aria-label="關閉">×</button></div>' +
    it.map(function (x, n) {
      var prevSub = n > 0 && it[n - 1][3], nextSub = it[n + 1] && it[n + 1][3], h = '';
      if (x[3]) {
        h = '<button class="drw-i sub' + (x[4] ? ' soon' : '') + '" ' + (x[4] ? 'data-soon' : 'data-go="' + x[0] + '"') + '>' + x[2] + (x[4] ? ' <i>Coming Soon</i>' : '') /* 2026-12-05 Kimi：改英文、前面不要 — */ + '</button>';
        if (!nextSub) h += '</div></div>';
        return h;
      }
      // 有子項目的（全部課程）：預設收起，點了展開
      if (x[5]) return '<div class="drw-i drw-acc"><button class="drw-acc-t" data-go="' + x[0] + '">' + x[2] + '</button><button class="drw-acc-c" data-acc aria-expanded="false" aria-label="展開子項目"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></div><div class="drw-sub"><div>';
      return '<button class="drw-i" data-go="' + x[0] + '"><small>' + x[1] + '</small>' + x[2] + '</button>';
    }).join('') +
    '<div class="drw-soc">' + SOCIAL.map(function (s) { return '<a href="' + s[1] + '" target="_blank" rel="noopener" aria-label="' + s[0] + '">' + s[2] + '</a>'; }).join('') + '</div>' +
    '</aside><div class="toast" id="toast"></div>';
}
function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2000); }

// ---- 頁面切換 ----
function go(p, fromPop) {
  var y0 = pageYOffset; // 換頁前先記住目前捲到哪（頁面一切換位置就會歸零）
  var anc = p.split('#')[1]; p = p.split('#')[0];
  // 2026-12-07 Kimi：網址分開 → #course:advanced＝兩日進階班、#course:teacher＝開課陪跑計劃（程式內部課程代號仍叫 teacher）
  //   陪跑計劃是獨立的一頁，不會跳到進階班；直接打開網址時，按「返回」回首頁
  if (p === 'course:teacher') {
    document.body.classList.remove('dopen');
    if (!window._pgInit) go('home', true); // 直接開陪跑網址：底下先放首頁，網址仍是 #course:teacher
    coachOpen(fromPop); return;
  }
  var parts = p.split(':'); var page = parts[0];
  if (page === 'course' && parts[1] === 'advanced') parts[1] = 'teacher';
  // 2026-12-05 Kimi：完成頁重新整理時，顯示剛剛那筆報名／訂單，不要變成空白的預設畫面；沒有紀錄就回首頁
  if (page === 'done') {
    var dnb = document.querySelector('[data-pg="done"] .dn');
    if (!fromPop) { try { sessionStorage.setItem('imkDone', dnb.innerHTML); } catch (e) {} }
    else { var sv = null; try { sv = sessionStorage.getItem('imkDone'); } catch (e) {}
      if (sv) dnb.innerHTML = sv; else { p = page = 'home'; try { history.replaceState({ y: 0 }, '', '#home'); } catch (e) {} } }
  }
  if (page === 'course') { S.k = parts[1] || S.k; S.city = null; S.sess = null; renderCourse(); }
  if (page === 'cart') renderCart();
  S.page = page; window._pgInit = 1;
  document.querySelectorAll('.pg').forEach(function (x) { x.classList.toggle('on', x.dataset.pg === page); });
  document.querySelectorAll('.nav [data-go]').forEach(function (b) { b.classList.toggle('on', b.dataset.go === (page === 'course' ? 'shop' : page)); });
  document.querySelectorAll('.tbn-i > [data-go]').forEach(function (b) { b.classList.toggle('on', b.dataset.go === (page === 'course' ? 'shop' : page)); });
  document.body.classList.remove('dopen');
  // 每換一頁就記一筆瀏覽紀錄：手機從螢幕左邊往右滑＝上一頁、右邊往左滑＝下一頁（瀏覽器內建手勢）
  if (!fromPop && location.hash.slice(1) !== p) {
    try { history.replaceState({ y: y0 }, '', location.hash || '#home'); history.pushState({ y: 0 }, '', '#' + p); } catch (e) {}
  }
  window.scrollTo(0, 0);
  var vp = page === 'course' ? 'course/' + S.k : page;
  if (window._lastVp !== vp) { window._lastVp = vp; trk('page_view', { page_title: (PG_NAME[page] || page) + (page === 'course' ? '｜' + S.k : ''), page_location: location.origin + location.pathname + '#' + vp }); }
  if (page === 'cart') trk('begin_checkout', {});
  if (anc === 'coach') { setTimeout(coachOpen, 80); anc = null; }
  if (anc) setTimeout(function () { var el = document.getElementById(anc); if (el && window.bookTo && window.bookTo(el)) return; if (el) window.scrollTo({ top: el.getBoundingClientRect().top + pageYOffset - 70, behavior: 'smooth' }); }, 50);
}

// ---- 課程詳情 ----
function sessionsFor(k) {
  if (k === 'online') return [];
  // 2026-12-05 Kimi：當天的場次不開放報名（來不及備料、可能排了別的事），只顯示明天以後
  var t = todayStr();
  return upcoming(SESSIONS[k] || []).filter(function (s) { return s.date > t && !isPrivate(s); });
}
// 2026-11-28 Kimi：四欄大數字（放在「課程單元」最上面）
var HL4 = { teacher: [['4+1', '板材＋媒材'], ['3', '種筆刷組合圖形'], ['5', '種特殊構圖'], ['獨家', '找圓心方法']],
  beginner: [['3+3', '基礎＋變化'], ['9', '色顏料'], ['15cm', '當天帶回家'], ['10', '件課後作品']] };
// 2026-11-28 Kimi：改回一開始的「— 條列」，關鍵字加螢光筆底線
var HL4S = {
  teacher: ['<b>4 種板材＋1 種複合媒材</b> 一次學會應用方式', '<b>3 種筆刷組合圖形</b> 更顯精緻與層次', '<b>5 種特殊構圖</b> 告別單一構圖', '<b>獨家找圓心方法</b> 大幅作品也不怕'],
  beginner: ['<b>6 個基礎與變化圖形</b>可靈活運用', '<b>9 色顏料</b>配出自己的顏色', '<b>15 cm 作品</b>當天就能完成', '<b>10 件作品</b>回家繼續畫'] };
function hl4Html(k) { return HL4S[k] ? '<ul class="uhl2">' + HL4S[k].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : ''; }
function renderCourse() {
  var c = C(S.k), host = document.querySelector('[data-pg="course"]'); if (!host) return;
  host.querySelectorAll('[data-f]').forEach(function (e) { var v = c[e.dataset.f]; if (v != null) e.textContent = v; });
  host.querySelectorAll('[data-img]').forEach(function (e) { e.src = S.k === 'teacher' ? 'img_banner/teacher-43.jpg' : S.k === 'online' ? IMG + 'img/work5.jpg' : 'img_banner/beginner-43.jpg'; /* 2026-11-27 Kimi：課程主圖改 4:3 橫式，AI 擴圖不裁畫作 */ });
  host.querySelectorAll('[data-chips]').forEach(function (e) { e.innerHTML = (c.chips || ['在家上課', '材料包寄到家', '時間彈性']).map(function (x) { return '<span>' + x + '</span>'; }).join(''); });
  // 2026-11-28 Kimi：課程標籤下面改成「大數字＋小字」四欄，講清楚學到什麼，不跟標籤重複
  var HL = HL4[S.k];
  // 2026-11-28 Kimi：價格優惠下面（選擇地區上面）也放課程單元那四句重點
  host.querySelectorAll('[data-perks]').forEach(function (e) { var HS = HL4S[S.k]; e.className = 'pk' + (HS ? ' uhl2' : ''); if (HS) { e.innerHTML = HS.map(function (x) { return '<li>' + x + '</li>'; }).join(''); return; } e.innerHTML = (c.perks || ['材料包寄到家', '視訊一對一帶畫', '時間報名後用 LINE 約']).slice(0, 4).map(function (x) { return '<li>' + x + '</li>'; }).join(''); });
  var en = host.querySelector('[data-en]'); if (en) en.textContent = { beginner: 'BEGINNER CLASS', teacher: 'ADVANCED CLASS', online: 'ONLINE CLASS' }[S.k] || '';
  var up = host.querySelector('[data-upn]'); if (up) { up.hidden = false; up.className = 'upn' + (S.k === 'teacher' ? ' big' : '');
    // 2026-11-26 Kimi：兩日進階班頁最上面放聳動標題，三種學生一行一句
    // 2026-11-26 Kimi：改成優惠券樣式，細節點「了解詳情」彈窗看
    up.innerHTML = S.k === 'teacher' ? '📚 報<em class="upk">兩日進階班</em>，<button class="upk" data-go="course:beginner">初階班</button>免費送<small>上完初階班 2 週內再報，只要 $25,000・<button data-cpn>了解詳情 ›</button></small>' /* 2026-11-28 Kimi：改成跟初階班一樣的淡底提示框 */
      : '📚 <em class="upk">初階班</em>和<button class="upk" data-go="course:advanced">兩日進階班</button>一起報名，初階班免費送<small>上完初階班 2 週內再報，兩日進階班只要 $25,000</small>'; }
  // 2026-11-26 Kimi：初階／進階直接寫在班名前面，兩日進階班加「兩日」；線上併在零基礎班裡，標題一樣
  var pin = host.querySelector('[data-pins]'); if (pin) pin.hidden = S.k !== 'teacher'; // 2026-12-05 Kimi：兩日進階班價格旁標可刷卡、可分期
  var h1 = host.querySelector('h1[data-f]'); if (h1) h1.innerHTML = S.k === 'teacher' ? stg('t') + '<span class="h1s">兩日進階班：</span>職人研修' : stg('b') + '初階班';
  var lh = host.querySelector('[data-lvh]'); if (lh) { lh.textContent = ''; lh.hidden = true; }
  var lv = host.querySelector('[data-lv]'); if (lv) lv.innerHTML = ''; // 2026-11-26 Kimi：課程頁先不放「看比較表」連結，比較表只在全部課程頁
  if (up) up.className = 'upn upb';
  var cb = host.querySelector('[data-cpn]'); if (cb) cb.onclick = function (ev) { ev.stopPropagation(); cpnOpen(); };
  var dt = host.querySelector('[data-detail]'); if (dt) dt.innerHTML = detailHtml(S.k);
  renderPick();
}
// 課程詳細介紹：內容取自舊網站（data.js 的 COURSES）
// 初階班「關於課程」圖文版（2026-11-27 Kimi 參考 Hahow：緣起 → 痛點 → 特色 → 生活場景 → 課程資訊，照片穿插在文字裡）
// 文案依 品牌/我的品牌根系.md；不把曼陀羅說成心理治療。照片在 img_class/（素材/2026-11-27_課程照片相機質感/初階班，同編號）
// 2026-11-27 Kimi：橫幅改扁的（參考 Hahow），純色底＋點點紋，文字清楚，旁邊只放一小張圓形作品圖點綴
function bnr(n, en, zh, c) { return '<div class="bnr2 ' + (c || 'c1') + '"><div class="bt"><small>' + en + '</small><b>' + zh + '</b></div><span class="bi"><img src="img_class/' + n + '.jpg" alt="" loading="lazy"></span></div>'; }
// 課程特色總覽圖（2026-11-27 Kimi）：第二版改用 Higgsfield 生的桌面俯拍圖（img_class/fmap.jpg），4 個特色疊在 4 個角的小物旁邊
// 左上工具＝1、右上木板畫布＝2、左下燭台＝3、右下禮物盒＝4
// 2026-11-27 Kimi 第四版：雜誌風／簡報插圖風（淺米白底、細線條手繪圖示，不用照片、不要深綠神秘感）
var FT_ICON = {
  pen: '<path d="M14 34 L30 18" /><path d="M30 18 l3 -3" stroke-width="3"/><circle cx="12" cy="36" r="1.6" fill="currentColor"/><circle cx="16" cy="40" r="2.2" fill="currentColor" stroke="none"/><circle cx="22" cy="41" r="1.6" fill="currentColor" stroke="none"/><circle cx="27" cy="39" r="1.1" fill="currentColor" stroke="none"/>',
  easel: '<circle cx="24" cy="19" r="10"/><circle cx="24" cy="19" r="2"/><circle cx="24" cy="12.5" r="1.2" fill="currentColor"/><circle cx="24" cy="25.5" r="1.2" fill="currentColor"/><circle cx="17.5" cy="19" r="1.2" fill="currentColor"/><circle cx="30.5" cy="19" r="1.2" fill="currentColor"/><path d="M17 29 l-4 12 M31 29 l4 12 M24 29 v9 M14 33 h20"/>',
  kit: '<rect x="9" y="17" width="30" height="22" rx="3"/><path d="M19 17 v-4 h10 v4"/><circle cx="17" cy="25" r="2.6"/><circle cx="24" cy="25" r="2.6"/><circle cx="31" cy="25" r="2.6"/><circle cx="17" cy="32" r="2.6"/><circle cx="24" cy="32" r="2.6"/><circle cx="31" cy="32" r="2.6"/>',
  gift: '<rect x="10" y="21" width="28" height="18" rx="2"/><rect x="8" y="16" width="32" height="6" rx="1.5"/><path d="M24 16 v23"/><path d="M24 16 c-3 -7 -11 -6 -8 -1 c1.5 2 5 1.5 8 1 z M24 16 c3 -7 11 -6 8 -1 c-1.5 2 -5 1.5 -8 1 z"/>',
  compass: '<circle cx="24" cy="10" r="2.5"/><path d="M23 12 L15 38 M25 12 L33 38"/><path d="M14 30 q10 8 20 0" stroke-dasharray="2 2"/><path d="M9 42 h30" /><path d="M12 42 v-3 M18 42 v-2 M24 42 v-3 M30 42 v-2 M36 42 v-3"/>',
  layers: '<rect x="8" y="13" width="20" height="20" rx="2"/><circle cx="31" cy="28" r="9"/><circle cx="31" cy="28" r="4"/><path d="M15 36 h10 v6 h-10 z"/><path d="M20 36 c-2 -3 2 -4 0 -7"/>',
  petal: '<circle cx="24" cy="24" r="3"/><path d="M24 21 c-3 -6 -3 -10 0 -14 c3 4 3 8 0 14"/><path d="M27 24 c6 -3 10 -3 14 0 c-4 3 -8 3 -14 0"/><path d="M24 27 c3 6 3 10 0 14 c-3 -4 -3 -8 0 -14"/><path d="M21 24 c-6 3 -10 3 -14 0 c4 -3 8 -3 14 0"/><circle cx="24" cy="24" r="15" stroke-dasharray="1 3"/>'
};
// 2026-11-27 Kimi 第五版：四大拼圖（2×2 拼圖塊，深淺交錯，凸出的圓扣拼在一起；中間小圓放課名）
// 2026-11-28 Kimi：拼圖片改成真的拼圖輪廓（凸片有脖子＋圓頭，對面有放大一點的凹口，片與片之間留空隙）
var PZ_PATH = ["M0,0 L 100,0 L 100,36 C 100,40 104,42 108,40 C 115,36 123,40 123,50 C 123,60 115,64 108,60 C 104,58 100,60 100,64 L 100,100 L 64,100 C 60,100 58,104 60,108 C 64,115 60,123 50,123 C 40,123 36,115 40,108 C 42,104 40,100 36,100 L 0,100 L 0,0 Z", "M0,0 L 100,0 L 100,100 L 64,100 C 60,100 58,104 60,108 C 64,115 60,123 50,123 C 40,123 36,115 40,108 C 42,104 40,100 36,100 L 0,100 L -0,65.96 C -0,61.4 4.4,59.12 8.8,61.4 C 16.5,65.96 25.3,61.4 25.3,50 C 25.3,38.6 16.5,34.04 8.8,38.6 C 4.4,40.88 -0,38.6 -0,34.04 L 0,0 Z", "M0,0 L 34.04,-0 C 38.6,-0 40.88,4.4 38.6,8.8 C 34.04,16.5 38.6,25.3 50,25.3 C 61.4,25.3 65.96,16.5 61.4,8.8 C 59.12,4.4 61.4,-0 65.96,-0 L 100,0 L 100,34.04 C 100,38.6 95.6,40.88 91.2,38.6 C 83.5,34.04 74.7,38.6 74.7,50 C 74.7,61.4 83.5,65.96 91.2,61.4 C 95.6,59.12 100,61.4 100,65.96 L 100,100 L 0,100 L 0,0 Z", "M0,0 L 34.04,-0 C 38.6,-0 40.88,4.4 38.6,8.8 C 34.04,16.5 38.6,25.3 50,25.3 C 61.4,25.3 65.96,16.5 61.4,8.8 C 59.12,4.4 61.4,-0 65.96,-0 L 100,0 L 100,100 L 0,100 L 0,64 C 0,60 -4,58 -8,60 C -15,64 -23,60 -23,50 C -23,40 -15,36 -8,40 C -4,42 0,40 0,36 L 0,0 Z"];
function ftMap(kind, nodes, center) {
  return '<div class="fmap5"><p class="fm5-cap">這堂課的四個特色</p>' + // 2026-11-28 Kimi：上方已有「課程特色」橫幅，拿掉重複的大標題
    '<div class="pz">' + nodes.map(function (n, i) { return '<div class="pz-t t' + (i + 1) + '"><span class="pz-ic"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + FT_ICON[n[2]] + '</svg></span><i>0' + (i + 1) + '</i><span class="pz-tx"><b>' + n[0] + '</b><small>' + n[1] + '</small></span></div>'; }).join('') +
    '</div></div>'; // 2026-11-28 Kimi：拼圖改成 4 個圓角方塊，拿掉中間圓
}
// 2026-11-27 Kimi：「上完課，你會帶走」（課後收穫，跟課程特色分開）；放在特色細節之後、把作品帶回生活之前
function takeHome(kind, rows) {
  // 2026-11-28 Kimi：跟「你是不是也這樣？」「誰適合這堂課」同一套樣式（圓圈＋虛線分隔），拿掉白卡和英文
  // 2026-11-28 Kimi：改成跟「你是不是也這樣？」完全一樣（左直線標題、沒有數字、虛線分隔）
  return '<div class="tkh"><h4 class="stt">上完課，你會帶走</h4><ul class="gets pain">' +
    rows.map(function (r) { return '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; }).join('') + '</ul></div>';
}
function aboutBeginner(b, info, gets) {
  var ft = [
    ['b01-natural', '零基礎也畫得出來', '從怎麼拿筆、怎麼沾顏料、點出第一個圓點開始，一步一步帶你畫。不用會素描，也不需要美術底子，上完課你會發現：原來我也可以。'],
    ['easel-natural', '不是臨摹，是你自己的作品', '這堂課教的是點、線、配色與構圖的方法，不是照著一張圖抄。同一堂課，每個人畫出來都不一樣，因為那是你自己的作品。'],
    ['kit-natural', '帶走工具，回家繼續畫', '報名即贈送<em class="hlk">工具大禮包</em>！講義、工具筆、顏料和 10 件材料都讓你帶回家。很多手作課上完就結束了，這堂課希望你下課以後，還能自己繼續畫。'],
    ['gift-friends-natural', '親手畫的禮物', '親手畫一幅曼陀羅，朋友入厝、生日都送得出手，一點一點畫出來的心意，對方一看就懂。']
  ];
  return bnr('b09', 'Why Dot Mandala', '為什麼是點點曼陀羅', 'c1') +
    '<h4 class="stt">從「我不會畫畫」開始</h4>' +
    '<figure class="wrapfig sq"><img src="img_class/story-gold.jpg" alt="Kimi 的原創作品〈金色曼陀羅〉"></figure>' /* 2026-12-05 Kimi：照片換成自己的作品（正本在 產品/原創作品/金色曼陀羅/） */ + // 2026-11-28 Kimi：雜誌風，照片在右、文字繞圖
    // 2026-12-05 Kimi：故事重寫，讓「不會畫畫 → 遇見點點曼陀羅 → 成為老師」接得順，文字繞著照片寫滿
    '<p class="sp">我從小就被說不會畫畫、沒有創意，久了，我自己也這樣相信。長大後創業做美業，一做就是 8 年，每天被預約和工作追著跑，畫畫離我的生活越來越遠。</p>' +
    '<p class="sp">直到人生最低潮的時候，我遇見了點點曼陀羅。它不需要會畫畫，只要拿起點點筆，一個點、一個點慢慢點下去。專心在眼前的那一個點上，腦袋裡的雜音不見了，心也跟著安靜下來。</p>' +
    '<p class="sp">畫著畫著我才發現，原來我不是不會畫，只是從來沒有人給我一個簡單、能跟著做的方法。就這樣一點一點地畫，一年內我畫了 200 多幅，後來也成為曼陀羅老師。</p>' +
    '<p class="sp" style="clear:both">所以我很確定：只要方法對了，<b>零基礎，真的畫得出來。</b></p>' +
    '<h4 class="stt" style="margin-top:30px;clear:both">你是不是也這樣？</h4>' + gets(BEGINNER_PAIN, 'pain') + '<blockquote class="pq">初階班要做的，<br>就是陪你留一段時間給自己，<br>畫出第一幅屬於你的作品。</blockquote>' +
    bnr('b11', 'Features', '課程特色', 'c2') +
    ftMap('beginner', [['零基礎也能畫', '我敢保證！即便完全沒有美術基礎，也可以完成<span style="white-space:nowrap">作品。</span>', 'pen'], ['獨創作品', '不是按照模板臨摹，而是獨立創作出自己的原創<span style="white-space:nowrap">作品</span>', 'easel'], ['回家繼續畫', '工具大禮包帶回家還能再畫 10 個作品', 'kit'], ['親手畫的禮物', '可應用在馬克杯、筆記本、書籤等，療癒自己、送禮都適用', 'gift']], '初階班<br>點點曼陀羅') +
    ft.map(function (f, i) { return '<div class="cft"><img src="img_class/' + f[0] + '.jpg" alt="" loading="lazy" data-zoom><h4 class="stt"><i>0' + (i + 1) + '</i>' + f[1] + '</h4><p class="sp">' + f[2] + '</p></div>'; }).join('') +
    takeHome('beginner', [['一幅 15cm 的曼陀羅作品', '課堂上親手完成，放上木質小畫架就能展示'], ['工具大禮包（價值 $680）', '講義、工具和顏料一次備齊，回家拿出來就能畫，不用自己到處找材料'] /* 2026-12-05 Kimi：不逐項列工具，改講對學生的好處 */, ['回家還能完成 10 件作品', '材料都帶回家，下課以後還能繼續畫'], ['獨立創作的能力', '學會點、線、配色與構圖的方法，不用再照著圖臨摹']]) +
    bnr('b14', 'In Your Life', '把作品帶回生活', 'c3') +
    // 2026-11-28 Kimi：改寫成「建立生活儀式感、創造自己想要的生活方式」
    // 2026-11-28 Kimi：初階班 15cm 黑卡紙作品放在玄關小畫架、書桌（AI 生成）；大畫掛牆的兩張移到兩日進階班
    '<div class="pair2"><img src="img_class/card-entry2.jpg" alt="15cm 作品放在玄關小畫架" loading="lazy"><img src="img_class/card-desk2.jpg" alt="15cm 作品放在書桌" loading="lazy"></div>' +
    '<h4 class="stt">這不只是一堂畫畫課，而是生活儀式感</h4>' +
    '<p class="sp">畫好的作品放在書桌、床頭或玄關，每天看到，都會想起那個只屬於自己的下午。每週留一段時間給自己，一個點、一個點畫下去，畫畫會慢慢變成生活裡的<b>小儀式</b>。</p>' +
    '<p class="sp">更重要的是，你會發現：<b>你有能力，親手創造自己想要的生活方式。</b>把自己的創意和感受，畫進每天會用到、會看到的地方，讓生活一點一點，變成你喜歡的樣子。</p>' +
    // 2026-11-27 Kimi 的送禮故事
    // 2026-11-28 Kimi：同一個圖案畫在筆記本、書籤、馬克杯上（AI 生成準備包裝的禮物），三張並排
    '<div class="trio"><img src="img_class/gift-bookmark4.jpg" alt="書籤禮物" loading="lazy"><img src="img_class/gift-notebook.jpg" alt="筆記本禮物" loading="lazy"><img src="img_class/gift-mug3.jpg" alt="馬克杯禮物" loading="lazy"></div>' +
    '<h4 class="stt">親手畫出最有誠意的禮物</h4>' +
    // 2026-12-05 Kimi：改得口語一點，不要像廣告
    '<p class="sp">你是不是也有過這種經驗？想送朋友一份禮物，在店裡逛了好久，還是不知道該買什麼。買太普通怕沒誠意，買太特別又怕對方用不到。</p>' +
    '<p class="sp">之前有位同學來上課，就是想親手畫一幅曼陀羅，送給剛搬新家的朋友當入厝禮。一點一點畫的時候，想的都是那個要收到它的人。<b>這樣的心意，不用多說，對方一看就懂。</b></p>' +
    '<p class="sp">比起買一份禮物，親手畫一份，本身就是一件很有儀式感的事。</p>' +
    '<div class="pair2"><img src="img_class/teach1.jpg" alt="Kimi 拿著圓板講解" loading="lazy" data-zoom><img src="img_class/teach2.jpg" alt="Kimi 在學員身邊指導" loading="lazy" data-zoom></div>' + // 2026-11-28 Kimi：課程資訊上面放兩張教課照片
    '<p class="dk dkc ab">課程資訊</p><ul class="rows">' + info.map(function (r) { return '<li><span>' + r[0] + '</span><span>' + r[1] + '</span></li>'; }).join('') + '</ul>';
}
// 兩日進階班「關於課程」圖文版（2026-11-27 Kimi，跟初階班同架構）。內容取自 COURSES.teacher 的單元／材料，照片 img_class/t01～t11
function aboutTeacher(b, info, gets, cmp) {
  var ft = [
    ['t05n', '學會大幅構圖', '獨家找圓心方法，加上直尺、模具尺、量角器精準分割畫面，搭配繪畫轉盤與大圓規，從 15 公分的小卡片，一路畫到 30 公分的圓形畫布。'],
    ['t08n', '多元材質與立體創作', '卡紙、木板、畫布、石膏、竹板，每種材質的打稿、底色和顏料附著方法都不一樣。課堂上會帶你畫立體石膏燭台，也學會用環氧樹脂保護作品。'],
    ['t06n', '告別單一構圖，更顯精緻與層次', '3 種筆刷組合圖形、5 種特殊構圖實作，再加上配色層次的練習，讓作品不再只是一圈一圈往外畫，而是有深度、有自己的風格。'],
    ['t11e', '送得出手的禮物', '學會不同材質之後，杯墊、燭台、畫布都能變成親手做的禮物。朋友入厝、生日，不用再煩惱該送什麼。']
  ];
  return bnr('t09', 'Next Step', '為什麼要進階', 'c1') +
    '<h4 class="stt">從小卡片，到掛在牆上的作品</h4>' +
    '<p class="sp">很多同學上完初階班後，會一直畫 15 公分的小卡片。越畫越熟，卻開始卡住：想畫大一點，不知道圓心怎麼找、畫面怎麼分割；構圖來來去去，總是同心圓。</p>' +
    '<p class="sp">我自己也走過這一段。一年內畫了超過 200 幅作品，從卡紙畫到木板、畫布和石頭，才慢慢整理出一套方法。</p>' +
    '<p class="sp">兩日進階班，就是把這套方法完整教給你。<b>兩天，陪你把作品一點一點畫得更美。</b></p>' +
    '<h4 class="stt" style="margin-top:30px;clear:both">你是不是也這樣？</h4>' + gets(TEACHER_PAIN, 'pain') + '<blockquote class="pq">兩日進階班要做的，<br>就是陪你把作品，一點一點畫得更美。</blockquote>' +
    bnr('t10', 'Features', '課程特色', 'c2') +
    ftMap('teacher', [['大幅構圖', '找圓心・精準分割', 'compass'], ['多元材質', '木板・畫布・石膏', 'layers'], ['構圖層次', '告別單一構圖', 'petal'], ['送得出手的禮物', '入厝・生日・親手做', 'gift']], '兩日進階<br>職人研修') +
    ft.map(function (f, i) { return '<div class="cft"><img src="img_class/' + f[0] + '.jpg" alt="" loading="lazy" data-zoom><h4 class="stt"><i>0' + (i + 1) + '</i>' + f[1] + '</h4><p class="sp">' + f[2] + '</p></div>'; }).join('') +
    '<p class="dk dkc ab">跟一般繪畫課有什麼不同？</p>' + cmp +
    takeHome('teacher', [['4 件不同材質的作品', '厚木板・竹製杯墊・立體石膏燭台・圓形畫布含框'], ['完整材料包＋獨家講義與練習本', '4 件作品的材料、專業筆刷與構圖工具一次備齊，顏料無限用到飽；另附獨家講義與 30 日練習本，一天一頁小圖示練習，回家也能天天畫'], ['大幅構圖的完整方法', '找圓心、精準分割、筆刷組合圖形與特殊構圖，回家也能自己畫大作品'], ['學員社群＋終身問答', '加入學員社群交流分享，之後創作遇到問題隨時可以問']]) +
    bnr('t11', 'In Your Life', '把作品帶回生活', 'c3') +
    '<div class="pair2"><img src="img_class/home-entry3.jpg" alt="作品掛在玄關" loading="lazy"><img src="img_class/home-living3.jpg" alt="作品掛在客廳" loading="lazy"></div>' + // 2026-11-28 從初階班移過來
    '<p class="sp">兩天完成 4 件作品：15 公分厚木板、竹製杯墊、立體石膏燭台，還有一幅 30 公分含框的圓形畫布。掛在客廳或臥室，就是家裡最有溫度的一幅畫；燭台點上蠟燭，就是只屬於你的安靜角落。</p>' +
    // 2026-11-27 Kimi 的送禮故事（綠色大作品那位同學 → 照片 t04）
    '<h4 class="stt">把創作變成送得出手的禮物</h4>' +
    '<p class="sp">課堂上有位同學，畫完那幅綠色的大作品就決定：要把它送給剛搬新家的朋友，當作入厝禮。</p>' +
    '<div class="cft"><img src="img_class/t4n.jpg" alt="" loading="lazy" data-zoom></div>' +
    '<p class="sp">送禮最怕不知道對方需要什麼、買了又用不到。學會在不同材質上創作之後，你不一定只能送畫：杯墊、燭台，甚至馬克杯、筆記本，都可以放上你自己的創作。<b>親手做的心意，就是最有誠意的禮物。</b></p>' +
    '<p class="sp">想再往前走一步，學會的技法也能延伸到更多材質，慢慢發展出自己的作品。想開自己的課，可以再加購「開課陪跑計劃」。</p>' +
    '<div class="pair2 sq"><img src="img_class/t2n.jpg" alt="" loading="lazy"><img src="img_class/t7n.jpg" alt="" loading="lazy"></div>' +
    '<p class="dk dkc ab">課程資訊</p><ul class="rows">' + info.map(function (r) { return '<li><span>' + r[0] + '</span><span>' + r[1] + '</span></li>'; }).join('') + '</ul>';
}
// 2026-11-27 Kimi：做成 LINE 對話框的樣子（變數叫 LINE_REVIEWS，不要叫 REVIEWS，那是 data.js 首頁評價用的）。[署名, LINE 上的日期, [一個泡泡一則訊息]]；原本分開傳的訊息就分開放；頭像用預設圖，不放學員照片
// 2026-11-27 Kimi：心得頭像改 Q 版小人（程式畫的，不是學員本人），4 種髮型
function chibi(t) {
  var bg = { long: '#F6DCCB', bun: '#DCE8D2', boy: '#D7E3F1', bob: '#F3E1EC' }[t] || '#EEE';
  var hair = { long: '#6B4A3A', bun: '#4A3A33', boy: '#3E3633', bob: '#2F2A2A' }[t];
  var back = t === 'long' ? '<path d="M8 22c0-9 5-14 12-14s12 5 12 14v12H8z" fill="' + hair + '"/>' : t === 'bob' ? '<path d="M8.5 22c0-8.5 5-13 11.5-13s11.5 4.5 11.5 13v6H8.5z" fill="' + hair + '"/>' : '';
  var top = t === 'bun' ? '<circle cx="20" cy="7.5" r="4.2" fill="' + hair + '"/><path d="M9 21c0-7 4.8-11 11-11s11 4 11 11c-3-3.5-7-5-11-5s-8 1.5-11 5z" fill="' + hair + '"/>'
    : t === 'boy' ? '<path d="M9 20c0-7 4.8-11 11-11s11 4 11 11c-1.5-2-3-3-4.5-3.5l-1 2-2-2.5-2 2.5-2-2.5-2 2.5-1.5-2.5C12 16.5 10.5 18 9 20z" fill="' + hair + '"/>'
    : '<path d="M9 21c0-7 4.8-11 11-11s11 4 11 11c-2.5-1-5-3.5-6-5.5-2 2.5-7.5 4.5-16 5.5z" fill="' + hair + '"/>';
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="' + bg + '"/>' + back +
    '<ellipse cx="20" cy="23" rx="10.5" ry="10" fill="#FFE6D3"/>' + top +
    '<ellipse cx="16" cy="24" rx="1.4" ry="1.8" fill="#3A2E2A"/><ellipse cx="24" cy="24" rx="1.4" ry="1.8" fill="#3A2E2A"/>' +
    '<circle cx="16.5" cy="23.4" r=".5" fill="#FFF"/><circle cx="24.5" cy="23.4" r=".5" fill="#FFF"/>' +
    '<ellipse cx="13.6" cy="27.3" rx="2" ry="1.2" fill="#F4A6A6" opacity=".6"/><ellipse cx="26.4" cy="27.3" rx="2" ry="1.2" fill="#F4A6A6" opacity=".6"/>' +
    '<path d="M18.3 28.2q1.7 1.4 3.4 0" stroke="#B5655A" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>';
}
// 依日期排序：最新的在前面（2026-11-27 Kimi）；同一天的照原本順序
function lrSorted() {
  function key(r) { var m = (r[1] || '').match(/(\d+)\/(\d+)/); return m ? (+m[1]) * 100 + (+m[2]) : -1; }
  return LINE_REVIEWS.map(function (r, i) { return [r, i]; }).sort(function (a, b) { return key(b[0]) - key(a[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
}
var LINE_REVIEWS = [
  // 2026-11-27 Kimi 提供截圖（10/31 台北班），Kimi 指定原文分三段，做成三張卡並排
  ['台北・初階班學員', '10/31（六）', ['由衷感謝金老師的用心教導！在金老師的帶領下，我們學習繪畫曼陀羅，不僅收穫了豐富的繪畫知識與技巧，更在每一次的創作過程中，體驗到內心的平靜與美好。'], 'bun'],
  ['台北・初階班學員', '10/31（六）', ['金老師細心、耐心的引導，讓我們能夠自在地探索色彩與線條，從中發現自己的創造力，也獲得許多意想不到的收穫。'], 'bun'],
  ['台北・初階班學員', '10/31（六）', ['非常感謝金老師的專業與熱忱，讓這段學習旅程充滿意義與感動。遇見金老師，學習曼陀羅，真的是一件非常幸福的事！'], 'bun'],
  ['台中・初階班學員', '7/30（四）', ['昨天心情不是很好，為了靜心隨手畫了一幅，覺得好神奇，真的有被療癒到'], 'long'],
  ['台中・初階班學員', '9/23（三）', ['真的很療癒。', '未來你有新的作品或才藝，如果我有喜歡的，也會繼續和您學習。'], 'bun'],
  ['新竹・初階班學員', '10/19（一）', ['我回到家了，今天的體驗我很喜歡', '等我明天多畫幾張再傳給老師'], 'boy'],
  ['線上課・初階班學員', '11/1（日）', ['老師今天謝謝您', '很療癒', '想問老師兩日進階班的課程內容是會教哪些進階技法呢？'], 'bob'], // 2026-12-05 Kimi：這位是線上課同學
  // 舊版網站的學員評價（正式網站/data.js 的 REVIEWS，原文照搬）；日期與地區 2026-11-27 Kimi 更正
  ['台中・初階班學員', '10/12（一）', ['我才發現已經好久沒有把自己的時間排進生活裡了，原來陪伴自己可以這麼放鬆，完成之後又這麼有成就感！'], 'bob'],
  ['高雄・初階班學員', '8/22（六）', ['非常喜歡自己做的成品，沒想到我能這樣畫畫。我是容易緊張的人，沒想到整堂課開心又放鬆！'], 'long'],
  ['高雄・初階班學員', '8/22（六）', ['謝謝老師今天的療癒時光，我已經買了好多顏料準備要開始大畫特畫啦！'], 'bun'],
  ['台中・初階班學員', '5/16（六）', ['美麗的老師！療癒的課程。很放鬆，真的有療癒到我。'], 'long']
];
function detailHtml(k) {
  var b = COURSES[k === 'teacher' ? 'teacher' : 'beginner'], on = k === 'online';
  var info = b.info.filter(function (r) { return !(k !== 'teacher' && r[0] === '餐點'); }).map(function (r) { return [r[0], r[1].replace(/<a[^>]*>|<\/a>/g, '')]; }); // 2026-11-28 Kimi：初階班課程資訊拿掉「餐點」
  if (on) info = [['課程時長', '3 小時 30 分鐘（時間報名後用 LINE 約）'], ['上課方式', '在家視訊，老師一步步帶畫'], ['材料', '工具材料包寄到家（含運費）'], ['開班', '1 人就開班']].concat(info.filter(function (r) { return r[0] === '課程內容'; }));
  var cmp = b.compare.length === 1 ? '<p class="dp"><b>' + b.compare[0][0] + '：</b>' + b.compare[0][2] + '</p>' :
    '<div class="vtb"><div class="vtb-r vtb-h"><span></span><span>一般繪畫課</span><span>這堂課</span></div>' + b.compare.map(function (r) { return '<div class="vtb-r"><b>' + r[0] + '</b><span>' + r[1] + '</span><span>' + r[2] + '</span></div>'; }).join('') + '</div>';
  var n = 0, no = function () { n++; return (n < 10 ? '0' : '') + n + '　'; }, T = k === 'teacher';
  function gets(list, cls) { return '<ul class="gets' + (cls ? ' ' + cls : '') + '">' + list.map(function (g) { return '<li><b>' + g[0] + '</b><span>' + g[1] + '</span></li>'; }).join('') + '</ul>'; }
  // 2026-11-27 Kimi（參考 Hahow，第二版）：拿掉 01～07 編號，分成四區
  // ① 關於課程：痛點、課程資訊、創作比較、工具大禮包一起收合（查看更多），之後照片也放這裡
  // ② 上課須知：一張卡片，誰適合／攜帶物品／注意事項，點了才展開
  // ③ 課程單元：一個主題一條，點了展開，可全部展開
  // ④ 常見問題（兩日進階班）
  function ir(t, body, open) { return '<div class="ir' + (open ? ' on' : '') + '"><button class="ir-h" data-ir>' + t + '<i></i></button><div class="ir-b">' + body + '</div></div>'; }
  var nItems = b.lessons.reduce(function (a, l) { return a + l[1].length; }, 0);
  var tabs = [['ds-about', '關於課程']].concat(T ? [] : [['ds-works', '學員作品']], [['ds-units', '課程單元'], ['ds-who', '上課須知']], [['ds-qa', '常見問題']]);
  return '<nav class="dtab">' + tabs.map(function (x, i) { return '<button data-dtab="' + x[0] + '"' + (i ? '' : ' class="on"') + '>' + x[1] + '</button>'; }).join('') + '</nav>' +
    // 2026-11-27 Kimi：課堂紀錄相簿（素材/2026-11-27_課程照片相機質感，只挑沒拍到臉的、調成相機質感），左右滑、點了放大
    '<section class="ds clp" id="ds-about"><div class="clb">' + (T ? aboutTeacher(b, info, gets, cmp) : aboutBeginner(b, info, gets)) +
    '</div><button class="clm" data-clm>查看更多</button></section>' +
    // 2026-11-27 Kimi：學員作品牆（初階班／線上），先放 9 張，「看更多作品」展開到 18 張；照片 img_class/w01～w18（素材/2026-11-27_課程照片相機質感/學員作品牆）
    (T ? '' : '<section class="ds dcard" id="ds-works"><div class="uh"><b>學員作品</b><span>初階班同學在課堂上完成的第一幅作品</span></div><div class="wall">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map(function (i) { return '<img src="img_class/w' + (i < 10 ? '0' : '') + i + '.jpg?v=1205r" alt="學員作品" loading="lazy" data-zoom>'; }).join('') +
      '</div><button class="clm" data-wall>看更多作品</button>' +
      // 2026-11-27 Kimi：學員心得（取自官方 LINE，Kimi 決定不具名：只留原話＋地區，名字頭像都不放；清單在 素材/學員心得/2026-11-27_官方LINE心得候選.md）
      '<div class="uh rv-h"><b>學員心得</b><span>來自 LINE 的真實回饋</span></div><div class="lchats">' + lrSorted().map(function (r) { return '<div class="lcard"><div class="lhd"><i>‹</i><b>' + r[0] + '</b></div><div class="lbody">' + (r[1] ? '<span class="ldate">' + r[1] + '</span>' : '') + '<div class="lc"><span class="lav">' + chibi(r[3]) + '</span><div class="lcb">' + r[2].map(function (m, i) { return '<p class="lbub' + (i ? '' : ' t') + '">' + m + '</p>'; }).join('') + '</div></div></div></div>'; }).join('') + '</div><p class="cgal-n">左右滑動看更多 →</p></section>') +
    '<section class="ds dcard" id="ds-units"><div class="uh"><b>課程單元</b><span>' + b.lessons.length + ' 大主題・' + nItems + ' 個重點</span><button data-uall>全部展開</button></div>' + /* 2026-11-28 Kimi：購買區上面已經有這四句，這裡拿掉 */
      b.lessons.map(function (l, i) { return '<div class="un' + (i ? '' : ' on') + '"><button class="un-h lh" data-un><span>主題' + '一二三四五六七八'[i] + '</span>' + l[0] + '<i></i></button><ul class="dl un-b">' + l[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }).join('') +
    '</section>' +
    '<section class="ds dcard" id="ds-who"><div class="uh"><b>上課須知</b></div><div class="icard qac">' + /* 2026-11-28 Kimi：加標題，答案樣式跟常見問題一樣 */
      ir('誰適合這堂課？', '<ul class="gets pain who">' + b.who.map(function (x) { return '<li><b>' + x + '</b></li>'; }).join('') + '</ul>', 1) +
      ir('攜帶物品', '<p class="dp">' + (on ? '什麼都不用準備，材料包會寄到家！' : b.bring) + '</p>') +
      ir('注意事項', '<ul class="dl">' + NOTES.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>') /* 2026-11-28 Kimi：注意事項改點點，不用數字 */ +
      (T ? ir('報名條件', '<p class="dp">' + TEACHER_COND + '</p>') : '') +
    '</div></section>' +
    (1 ? '<section class="ds dcard" id="ds-qa"><div class="uh"><b>常見問題</b></div><div class="icard qac">' + /* 2026-11-28 Kimi：常見問題改成跟上課須知一樣的摺疊卡片 */ (T ? TEACHER_QA : BEGINNER_QA).map(function (q) { return ir(q[0], '<p class="qa-a">' + q[1] + '</p>', 0); }).join('') + '</div></section>' : '');
}
// 陪跑計劃獨立頁（2026-11-26 Kimi：不放在兩日進階班頁下面，點「看陪跑計劃內容」才打開）
function coachOpen(noPush) {
  var m = document.getElementById('cop');
  if (!m) {
    m = document.createElement('div'); m.id = 'cop'; m.className = 'cop'; document.body.appendChild(m);
    m.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-copx]')) { ev.stopPropagation(); copClose(); }
      else if (ev.target.closest('[data-cplan]')) { ev.stopPropagation(); var cp = ev.target.closest('[data-cplan]').dataset.cplan; S.cPlan = S.cPlan === cp ? null : cp; copRender(); }
      else if (ev.target.closest('[data-cpick]')) { ev.stopPropagation(); toast('先選一個方案喔'); var px = m.querySelector('.cpx'); if (px) m.scrollTo({ top: px.offsetTop - 80, behavior: 'smooth' }); }
      else if (ev.target.closest('[data-copbuy]')) { ev.stopPropagation(); coachBuy(); }
      else if (ev.target.closest('[data-ccode]')) { ev.stopPropagation(); cUseCode(); }
      else if (ev.target.closest('[data-ccx]')) { ev.stopPropagation(); S.cCode = null; S.cCr = 0; copRender(); }
      else if (ev.target.closest('[data-copadd]')) { ev.stopPropagation(); var wasT = S.page === 'course' && S.k === 'teacher'; S.tAdd = 1; if (wasT) copClose(); else { m.hidden = true; document.body.style.overflow = ''; try { history.replaceState({ y: 0 }, '', '#course:advanced'); } catch (e) {} go('course:advanced', true); } renderTOpt();
        setTimeout(function () { var o = document.querySelector('[data-tadd]'); if (o) window.scrollTo({ top: o.getBoundingClientRect().top + pageYOffset - 120, behavior: 'smooth' }); }, 120); }
    });
  }
  copRender();
  m.hidden = false; m.scrollTop = 0; document.body.style.overflow = 'hidden';
  // 2026-12-05 Kimi：手機左滑（上一頁）要能關掉陪跑頁 → 打開時多記一筆瀏覽紀錄
  // 2026-12-07：陪跑頁有自己的網址 #course:teacher；從瀏覽紀錄（上一頁／下一頁）回來的不再多記一筆
  if (!noPush && !(history.state && history.state.cop)) { try { history.pushState({ y: pageYOffset, cop: 1 }, '', '#course:teacher'); } catch (e) {} }
}
// 關掉陪跑頁：有記瀏覽紀錄就退一步（由 popstate 收掉畫面），沒有就直接收
function copClose() {
  var m = document.getElementById('cop'); if (!m || m.hidden) return;
  m.hidden = true; document.body.style.overflow = '';
  if (history.state && history.state.cop) { window._copBack = 1; history.back(); }
  // 直接打開陪跑網址再按返回：網址換回底下那一頁
  else if (location.hash === '#course:teacher') { try { history.replaceState({ y: 0 }, '', '#' + (S.page === 'course' ? 'course:' + courseSlug(S.k) : S.page || 'home')); } catch (e) {} }
}
// 陪跑頁畫面（2026-11-27 Kimi：要跟其他課程頁一樣，一看就知道在「開課陪跑計劃」頁）
function copRender() {
  var m = document.getElementById('cop'); if (!m) return;
  var st = m.scrollTop, pay = EXTRA.coach.price - (S.cCr || 0), inT = S.page === 'course' && S.k === 'teacher';
  m.innerHTML = '<div class="cop-hd"><button data-copx aria-label="返回">‹ 返回' + (inT ? '兩日進階班' : '') + '</button><span>開課陪跑計劃</span></div><div class="cop-bd">' + coachHtml() + '</div>' +
    '<div class="cop-ft stk2"><div><b>' + (S.cPlan === 'add' ? '+' + money(COACH.price) : money(pay)) + '</b><small>' + (S.cPlan === 'add' ? '加購價' : S.cCode ? '已用優惠碼' : '單買') + '</small></div>' +
    (S.cPlan === 'add' ? '<button class="btn" data-copadd>回兩日進階班一起報名</button>' : S.cPlan === 'single' ? '<button class="btn" data-copbuy>單買，加入購物車</button>' : '<button class="btn" data-cpick>選擇方案</button>') + '</div>';
  m.scrollTop = st;
  var ci = m.querySelector('#cCode'); if (ci) ci.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); cUseCode(); } };
}
function cUseCode() {
  var el = document.getElementById('cCode'), msg = document.getElementById('cCodeMsg'), v = el ? el.value.trim() : '';
  if (!v) { if (msg) msg.textContent = '請輸入優惠碼'; return; }
  if (!window.sb) { if (msg) msg.textContent = '現在連不上，請稍後再試'; return; }
  if (msg) msg.textContent = '檢查中…';
  sb.rpc('check_promo', { p_code: v }).then(function (r) {
    var d = r.data || {};
    if (r.error || !d.ok) { if (msg) msg.textContent = d.msg || '優惠碼不正確'; return; }
    if ((d.course || (d.code === 'teacher' ? 'coach' : 'teacher')) !== 'coach') { if (msg) msg.textContent = '這個優惠碼不能用在陪跑計劃喔'; return; }
    S.cCode = d.code; S.cCr = Math.min(d.amount, EXTRA.coach.price); copRender();
  }).catch(function () { if (msg) msg.textContent = '現在連不上，請稍後再試'; });
}
function coachBuy() {
  if (S.cart.some(function (x) { return x.k === 'teacher' && x.addon; })) { toast('購物車裡的兩日進階班已經加購陪跑計劃了喔'); return; }
  S.cart = S.cart.filter(function (x) { return x.k !== 'coach'; });
  S.cart.push({ k: 'coach', s: { coach: 1 }, qty: 1, price: EXTRA.coach.price, credit: S.cCr || 0, code: S.cCode || null });
  copClose();
  updateCount(); toast('已加入購物車 🌿'); setTimeout(function () { go('cart'); }, 500);
}
function coachHtml() {
  var codeBox = S.cCode ? '<div class="tok">✓ 已套用優惠碼，折抵 ' + money(S.cCr || 0) + '<button data-ccx>取消</button></div>'
    : '<div class="tcode"><input id="cCode" placeholder="輸入優惠碼" autocomplete="off" autocapitalize="off"><button data-ccode>使用</button></div><p class="tcmsg" id="cCodeMsg"></p>';
  return '<div class="cc cop-cb"><div class="cop-hero"><img class="cop-hi" src="img_class/teach1.jpg" alt="Kimi 拿著圓板講解"><div class="cop-hb"><small class="ey">TEACHING MENTORSHIP PROGRAM</small><h1 class="cop-h1">開課陪跑計劃</h1>' +
    '<p class="sub">3 個月一對一陪跑，從定位一路陪你走到第一堂課</p>' +
    '<div class="pr"><b>$16,800</b></div>' +
    '<div class="ck"><span>教材授權</span><span>結業證書</span><span>開課懶人工具包</span></div>' +
    '<p class="cc-lead">如果你想用這套教材開課，陪跑計劃會給你完整授權，還有我一路陪你走到開課。</p></div></div>' + /* 2026-12-05 Kimi：上方介紹包成深綠卡片 */
    /* 2026-12-05 Kimi：「選擇方案」橫幅不要放 */
    '<div class="cpx"><button class="cpx-i' + (S.cPlan === 'add' ? ' on' : '') + '" data-cplan="add"><span class="cpx-r"></span><div class="cpx-t"><em class="pill">加購價・省 $3,800</em><b>跟兩日進階班一起報名</b></div><div class="cpx-p"><s>$16,800</s><b>+$13,000</b></div></button>' +
    '<button class="cpx-i' + (S.cPlan === 'single' ? ' on' : '') + '" data-cplan="single"><span class="cpx-r"></span><div class="cpx-t"><b>單買陪跑計劃</b><span>已完成師資培訓，希望有人陪伴、協助走到開課的老師，可單獨報名</span></div><div class="cpx-p"><b>$16,800</b></div></button></div>' +
    (S.cPlan === 'single' && COACH_CODE ? '<p class="tq">有優惠碼嗎？</p>' + codeBox : '') +

    bnr('t10', 'Who It\'s For', '適合這樣的你', 'c2') + '<div class="tkh"><ul class="gets pain">' + COACH_FOR.map(function (r) { return '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; }).join('') + '</ul></div>' /* 2026-12-05 Kimi：標題拿掉編號；清單改成跟「你是不是也這樣？」一樣 */ +
    bnr('t11', 'Highlights', '陪跑計劃七大亮點', 'c3') + '<ol class="cc-list cc-hl">' + COACH_GETS.map(function (g, i) { return '<li><img class="cc-img" src="img_class/coach-hl' + (i + 1) + '.jpg?v=1205d" alt="' + g[0] + '" loading="lazy"><div class="cc-t"><b>' + g[0] + '</b><span>' + g[1] + '</span></div></li>'; }).join('') + '</ol>' /* 2026-12-05 Kimi：每個亮點上面加一張 4:3 圖 */ +
    bnr('t09', 'After Training', '結訓後你會得到', 'c1') + '<div class="tkh"><ul class="gets pain">' + COACH_OUT.map(function (r) { return '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; }).join('') + '</ul></div>' + /* 2026-12-05 Kimi：時間軸上面加「結訓後你會得到」 */
    '<div class="cc-tbox"><p class="cc-tbt">4 次一對一會議・每次 30 分鐘</p><div class="cc-htl"><div class="tl-ln"><i style="left:20%"></i><i style="left:40%"></i><i style="left:60%"></i><i style="left:80%"></i></div>' + COACH_STEPS.map(function (g, i) { return '<div class="tl-i tl-' + (i + 1) + '"><b>' + g[0] + '</b><span>' + g[1] + '</span></div>'; }).join('') + '</div>' + '</div>' + /* 2026-12-05 Kimi：時間軸改橫式，第 1、3 次在線上，第 2、4 次在線下 */
    '</div>'; // 2026-12-05 Kimi：最後那段說明刪掉
}
function renderPick() {
  var L = sessionsFor(S.k), cities = [];
  L.forEach(function (s) { if (cities.indexOf(s.location) < 0) cities.push(s.location); });
  if (!S.city || cities.indexOf(S.city) < 0) S.city = cities[0] || null;
  var ce = document.querySelector('[data-cities]'), de = document.querySelector('[data-dates]');
  if (!ce) return;
  // 線上課併在初階零基礎班裡（2026-11-26 Kimi）：地區多一顆「視訊線上課」，點了在同一頁切換實體／線上
  function swap(k, city) { S.k = k; S.city = city || null; S.sess = null; try { history.replaceState(null, '', '#course:' + courseSlug(k)); } catch (e) {} renderCourse(); }
  if (S.k === 'online') {
    var bc = []; sessionsFor('beginner').forEach(function (s) { if (bc.indexOf(s.location) < 0) bc.push(s.location); });
    ce.innerHTML = bc.map(function (ct) { return '<button class="chip" data-bcity="' + ct + '">' + ct + '</button>'; }).join('') + '<span class="chip on">視訊線上課</span>';
    ce.querySelectorAll('[data-bcity]').forEach(function (btn) { btn.onclick = function (ev) { ev.stopPropagation(); swap('beginner', btn.dataset.bcity); }; });
    var od = de.parentNode && de.parentNode.querySelector('.dpk'); if (od) od.remove();
    de.innerHTML = '<p class="hint">材料包寄到家，報名後小幫手會用 LINE 跟你約上課時間</p>'; S.sess = ONLINE_FLEX; renderTOpt(); return; }
  ce.innerHTML = cities.length ? cities.map(function (ct) { return '<button class="chip' + (ct === S.city ? ' on' : '') + '" data-city="' + ct + '">' + ct + '</button>'; }).join('') : '<p class="hint">目前沒有公告場次，歡迎<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>開班</p>';
  var old = de.parentNode && de.parentNode.querySelector('.dpk'); if (old) old.remove();
  var byDay = S.k === 'beginner', ds = L.filter(function (s) { return s.location === S.city; });
  de.classList.remove('days');
  if (byDay) dayCells(de, ds, S.sess, function (s) { S.sess = s; renderPick(); trk('select_session', { course: S.k, city: S.city }); });
  else ds = ds.slice(0, 12), de.innerHTML = ds.map(function (s, i) { var p = s.date.split('-'); return '<button class="dt' + (s.endDate ? ' dt2' : '') + (S.sess === s ? ' on' : '') + '" data-si="' + i + '">' + (s.endDate ? dt2Html(s) : '<small>' + (+p[1]) + '月</small><b>' + (+p[2]) + '</b><span>' + (S.k === 'teacher' ? '兩日' : slotEmo(s.time)) + '</span>' + (S.k !== 'teacher' && s.time ? '<em class="tm">' + s.time.replace(/\s*[－—–-]\s*/, '–') + '</em>' : '')) + '</button>' /* 2026-12-05 Kimi：場次格子加上幾點到幾點 */; }).join('');
  de._list = ds;
  // 2026-11-26 Kimi：兩日進階班場次少，格子旁補「這場的細節」，下面加「許願開班」
  var ow = de.parentNode && de.parentNode.querySelector('.wish'); if (ow) ow.remove();
  if (S.k === 'teacher') {
    var ss = S.sess || (ds.length === 1 ? ds[0] : null);
    if (ss && ds.length <= 2) {
      var wk = function (d) { var x = new Date(d + 'T00:00:00'); return '（' + '日一二三四五六'[x.getDay()] + '）'; }, q = ss.date.split('-');
      de.insertAdjacentHTML('beforeend', '<div class="dti"><b>' + (+q[1]) + '/' + (+q[2]) + wk(ss.date) + (ss.endDate ? '～' + (+ss.endDate.split('-')[1]) + '/' + (+ss.endDate.split('-')[2]) + wk(ss.endDate) : '') + '</b><span>09:00–17:00・' + ss.location + '</span><span>每梯限 4 人</span></div>');
    }
    de.insertAdjacentHTML('afterend', '<p class="wish">🌿 時間無法配合嗎？ <a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>許願開班</p>');
  }
  // 2026-11-28 Kimi：場次下面加「查看完整月曆」，點了跳出整個月的行事曆
  // 2026-11-28 Kimi：月曆連結放在「選擇場次」標題的右上角
  var oc = de.parentNode && de.parentNode.querySelector('.calk'); if (oc) oc.remove();
  var allS = L.filter(function (s) { return s.location === S.city; }), lb = de.previousElementSibling;
  if (allS.length && lb) { lb.insertAdjacentHTML('beforeend', '<button class="calk" data-calk>📅 查看完整課表 ›</button>'); lb.querySelector('[data-calk]').onclick = function (ev) { ev.stopPropagation(); openCal(allS); }; }
  if (S.k === 'beginner') { ce.insertAdjacentHTML('beforeend', '<button class="chip" data-gon>視訊線上課</button>'); ce.querySelector('[data-gon]').onclick = function (ev) { ev.stopPropagation(); swap('online'); }; }
  // 直接綁在每顆按鈕上（不靠整頁的點擊判斷），第一個場次也點得到
  ce.querySelectorAll('[data-city]').forEach(function (btn) { btn.onclick = function (ev) { ev.stopPropagation(); S.city = btn.dataset.city; S.sess = null; renderPick(); }; });
  de.querySelectorAll('[data-si]').forEach(function (btn) { btn.onclick = function (ev) { ev.stopPropagation(); var ns = ds[+btn.dataset.si]; S.sess = S.sess === ns ? null : ns; renderPick(); trk('select_session', { course: S.k, city: S.city }); }; });
  renderTOpt();
}
// 2027-01-01 Kimi：初階班場次一天一格，格子寫那天有哪些班；點那天再從下面滑出來選早班／午班／晚班
// 那天只有一班就直接選起來；格子下面固定一行字，寫目前選到哪一天、哪一班、幾點
var DAY_X = 0; // 免費初階班那區每次會整塊重畫，記住滑到哪裡
function slotT(s) { return (s.time || '').replace(/\s*[－—–-]\s*/, '–'); }
function dayGroups(list) {
  var out = [], at = {};
  list.forEach(function (s) { if (!at[s.date]) { at[s.date] = { date: s.date, ss: [] }; out.push(at[s.date]); } at[s.date].ss.push(s); });
  out.forEach(function (g) { g.ss.sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); }); });
  return out;
}
function dayCells(el, list, sel, onPick) {
  var gs = dayGroups(list), cur = list.indexOf(sel) >= 0 ? sel : null, free = el.hasAttribute('data-fdates');
  el.classList.add('days');
  el.innerHTML = gs.map(function (g, i) {
    var p = g.date.split('-'), on = cur && cur.date === g.date, ns = [];
    (on ? [cur] : g.ss).forEach(function (s) { var n = slotName(s.time); if (ns.indexOf(n) < 0) ns.push(n); });
    var txt = ns.length > 1 ? ns.map(function (n) { return n.replace('班', ''); }).join('・') : ns[0];
    return '<button class="dt' + (on ? ' on' : '') + '" data-day="' + i + '" aria-pressed="' + !!on + '"><small>' + (+p[1]) + '月</small><b>' + (+p[2]) + '</b><span' + (ns.length > 2 ? ' class="m3"' : '') + '>' + txt + '</span></button>';
  }).join('');
  if (gs.length) el.insertAdjacentHTML('afterend', '<p class="dpk' + (cur ? ' on' : '') + '">' + (cur ? '已選　' + dateLabel(cur) + slotName(cur.time) + (cur.time ? '　' + slotT(cur) : '') : '點日期，選想上的時段') + '</p>');
  el.querySelectorAll('[data-day]').forEach(function (b) { b.onclick = function (ev) {
    ev.stopPropagation(); var g = gs[+b.dataset.day];
    if (g.ss.length === 1) onPick(cur === g.ss[0] ? null : g.ss[0]); else openDay(g, cur, onPick);
  }; });
  if (free) { el.scrollLeft = DAY_X; el.onscroll = function () { DAY_X = el.scrollLeft; }; }
  // 從完整課表選到後面的日子時，把那一格滑到看得到的地方
  var o = el.querySelector('.dt.on'); if (!o) return;
  var x = o.getBoundingClientRect().left - el.getBoundingClientRect().left;
  if (x < 0 || x + o.offsetWidth > el.clientWidth) el.scrollLeft += x - (el.clientWidth - o.offsetWidth) / 2;
}
function openDay(g, cur, onPick) {
  var ov = document.createElement('div'); ov.className = 'dso';
  ov.innerHTML = '<div class="dsb" role="dialog" aria-modal="true" aria-label="選擇時段"><button class="calx" data-dx aria-label="關閉">×</button><p class="dst">' + dateLabel(g) + '</p><p class="dsh">想上哪一班？</p>' +
    g.ss.map(function (s, i) { return '<button class="dsi' + (s === cur ? ' on' : '') + '" data-ds="' + i + '"><b>' + slotEmo(s.time).replace(slotName(s.time), '<i>$&</i>') + '</b><span>' + slotT(s) + '</span></button>'; }).join('') + '</div>';
  function shut() { document.removeEventListener('keydown', esc); window.removeEventListener('popstate', shut); ov.classList.remove('in'); setTimeout(function () { ov.remove(); }, 260); }
  function esc(e) { if (e.key === 'Escape') shut(); }
  ov.onclick = function (ev) {
    ev.stopPropagation(); if (!ov.classList.contains('in')) return;
    var t = ev.target.closest('button');
    if (ev.target === ov || (t && t.hasAttribute('data-dx'))) return shut();
    if (!t) return;
    var s = g.ss[+t.dataset.ds]; shut(); onPick(s === cur ? null : s); // 再點一次已選的 → 取消，跟原本一樣
  };
  document.addEventListener('keydown', esc); window.addEventListener('popstate', shut);
  document.body.appendChild(ov); void ov.offsetWidth; ov.classList.add('in');
}
// 2026-11-28 Kimi：月曆彈窗（整個月的開課時間，點日期看場次、點場次直接選）
function calOn(s, k) { return s.date === k || (s.endDate && s.date < k && k <= s.endDate); }
function openCal(list, onPick, city) {
  var first = list[0].date.split('-'), Y = +first[0], M = +first[1] - 1, pick = null;
  var ov = document.createElement('div'); ov.className = 'calo';
  function draw() {
    var d0 = new Date(Y, M, 1), n = new Date(Y, M + 1, 0).getDate(), pad = (d0.getDay() + 6) % 7, cells = '' /* 2026-12-05 Kimi：週一當第一天 */, ym = Y + '-' + ('0' + (M + 1)).slice(-2);
    for (var i = 0; i < pad; i++) cells += '<span></span>';
    // 2026-12-05 Kimi：今天要明確標出來（深色底＋「今天」；當天不開放報名，所以不會有場次）
    var tn = new Date(), tdk = tn.getFullYear() + '-' + ('0' + (tn.getMonth() + 1)).slice(-2) + '-' + ('0' + tn.getDate()).slice(-2);
    for (var d = 1; d <= n; d++) {
      // 2026-12-05 Kimi：兩日進階班兩天都要顯示（第 2 天標「第2天」）
      var key = ym + '-' + ('0' + d).slice(-2), cv = list.filter(function (s) { return calOn(s, key); }), has = cv.length, td = key === tdk ? ' td' : '';
      var lb = has && cv.length === 1 && cv[0].endDate ? '第' + (Math.round((new Date(key) - new Date(cv[0].date)) / 864e5) + 1) + '天' : has + '場';
      cells += has ? '<button class="cd has' + td + (pick === key ? ' on' : '') + '" data-cd="' + key + '">' + d + '<i>' + lb + '</i></button>' : '<span class="cd' + td + '">' + d + (td ? '<i>今天</i>' : '') + '</span>';
    }
    var day = pick ? list.filter(function (s) { return calOn(s, pick); }) : [];
    // 2026-11-28 Kimi：左右箭頭要能點 → 從這個月起，至少能往後看 3 個月（場次更晚就看到最後一場）
    var now = new Date(), fm = function (y, m) { var d = new Date(y, m, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); };
    var firstM = fm(now.getFullYear(), now.getMonth()), lastM = list[list.length - 1].date.slice(0, 7), minLast = fm(now.getFullYear(), now.getMonth() + 3);
    if (lastM < minLast) lastM = minLast;
    var mHas = list.some(function (s) { return s.date.slice(0, 7) === ym; });
    ov.innerHTML = '<div class="calb"><button class="calx" data-cx>×</button><p class="calt">' + (city || S.city || '') + '・開課月曆</p>' +
      '<div class="calm"><button data-cm="-1"' + (ym <= firstM ? ' disabled' : '') + '>‹</button><b>' + Y + ' 年 ' + (M + 1) + ' 月</b><button data-cm="1"' + (ym >= lastM ? ' disabled' : '') + '>›</button></div>' +
      '<div class="calg"><em>一</em><em>二</em><em>三</em><em>四</em><em>五</em><em>六</em><em>日</em>' + cells + '</div>' +
      (!mHas ? '<p class="calh">這個月還沒有公告場次，歡迎<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>詢問 🌿</p>' : pick ? '<div class="cals"><p>' + (+pick.split('-')[1]) + '/' + (+pick.split('-')[2]) + ' 的場次</p>' + day.map(function (s) { return '<button data-cs="' + list.indexOf(s) + '">' + (s.endDate || (!onPick && S.k === 'teacher') ? '兩日 09:00–17:00' : slotEmo(s.time) + (s.time ? '　' + s.time : '')) + '<span>選這場 ›</span></button>'; }).join('') + '</div>' : '<p class="calh">點有標示的日期，看當天場次</p>') + '</div>';
  }
  ov.onclick = function (ev) {
    ev.stopPropagation(); var t = ev.target.closest('button');
    if (ev.target === ov || (t && t.hasAttribute('data-cx'))) { ov.remove(); return; }
    if (!t) return;
    if (t.dataset.cm) { M += +t.dataset.cm; if (M < 0) { M = 11; Y--; } if (M > 11) { M = 0; Y++; } pick = null; draw(); }
    else if (t.dataset.cd) { pick = pick === t.dataset.cd ? null : t.dataset.cd; draw(); }
    else if (t.dataset.cs && onPick) { ov.remove(); onPick(list[+t.dataset.cs]); }
    else if (t.dataset.cs) { S.sess = list[+t.dataset.cs]; ov.remove(); renderPick(); trk('select_session', { course: S.k, city: S.city, from: 'calendar' }); }
  };
  draw(); document.body.appendChild(ov);
}
// 兩日進階班「零基礎在哪上」：登入會員自動查折抵（2026-11-25 Kimi 定案）
// 查到 2 週內上過 Kimi 的零基礎 → 自動折抵；查到但超過 2 週 → 不折；查不到 → 只顯示其他老師／一起報
// 舊生優惠碼 stu1800（2026-11-27 取代 kimi3500）：登入會員、限用一次、折 1,800，由資料庫 check_promo() 檢查（會員系統/6_研修班零基礎折抵.sql）
function tBaseHtml(ob) {
  S.tCodeHtml = ''; // 優惠碼框放在總金額上面（2026-11-26 Kimi），這裡只決定要不要顯示
  var uid = window.MEM && MEM.user ? MEM.user.id : null;
  if (S.bcU !== uid) { S.bcU = uid; S.bc = null; if (S.tBase === 'kimi') { S.tBase = null; S.tCr = null; S.tCode = null; } if (uid) tLoadBC(); }
  var codeBox = S.tCode ? '<div class="tok">✓ 已套用優惠碼，折抵 ' + money(S.tCr || 0) + '<button data-tcx>取消</button></div>'
    : '<div class="tcode"><input id="tCode" placeholder="輸入優惠碼" autocomplete="off" autocapitalize="off"><button data-tcode>使用</button></div><p class="tcmsg" id="tCodeMsg"></p>';
  var line = '<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>';
  // 選了「其他老師」才在選項正下方展開說明，左邊一條線（2026-11-26 Kimi）
  // 2026-12-05 Kimi：選項上不放小字，點了才在下面展開說明
  var nNote = S.tBase === 'none' ? '<p class="tsub">初階班＋兩日進階班一起報，初階班免費送<br>在下面選一堂初階班場次就可以囉</p>' : '';
  var oNote = S.tBase === 'other' ? '<p class="tsub">贈送一堂「線上初階回訓」📚<br>報名後<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>領取唷！</p>' /* 2026-12-05 Kimi：材料、約時間那兩行不顯示 */ : '';
  // 2026-12-05 Kimi：改成三個選項（上過 Kimi 的／其他老師的／還沒），上過 Kimi 的點了才展開登入查折抵
  // 2026-12-05 Kimi：選了一個之後，沒選到的變灰（還是可以點來改選），選到的維持正常顏色
  var pk = ['mine', 'other', 'none'].indexOf(S.tBase) >= 0;
  var opts = function (mNote) { return '<div class="obg' + (pk ? ' pk' : '') + '">' + ob('base', 'mine', S.tBase === 'mine', '有！已經上過 Kimi 老師的初階班') + (S.tBase === 'mine' ? mNote : '') +
    ob('base', 'other', S.tBase === 'other', '有！我曾報名其他老師的初階課程') + oNote + ob('base', 'none', S.tBase === 'none', '還沒，想一起報名') + nNote + '</div>'; };
  if (!uid) return opts('<div class="tsub">登入會員，系統會自動幫你查學費折抵 🌿<br><button class="btn ghost" data-login style="margin-top:8px">登入／加入會員</button></div>');
  if (!S.bc) return S.tBase === 'mine' ? opts('<p class="tsub">正在查你的初階班紀錄…</p>') : opts('');
  var b = S.bc, d = b.date ? (+b.date.split('-')[1]) + '/' + (+b.date.split('-')[2]) : '';
  if (b.found) {
    S.tBase = 'kimi';
    // 2026-12-05 Kimi：系統查到紀錄 → 直接幫她選「上過 Kimi 的初階班」，不能選別的
    var lk = ob('base', 'kimi', true, '有！已經上過 Kimi 老師的初階班').replace('data-to=', 'data-lock=').replace('<button ', '<button style="cursor:default" ');
    if (b.credit) { S.tCr = b.credit; S.tCode = null; return lk + '<div class="tok">✓ 查到你 ' + d + ' 在' + b.location + '上過 Kimi 的初階班，兩日進階班只要 ' + money(COURSES.teacher.price - b.credit) + '</div>'; }
    if (!S.tCode) S.tCr = 0;
    S.tCodeHtml = '<p class="tq">有優惠碼嗎？</p>' + codeBox;
    return lk + '<div class="tok off">查到你 ' + d + ' 在' + b.location + '上過 Kimi 的初階班' + (b.used ? '，這堂已經折抵過兩日進階班了' : '，已經超過 2 週，這次沒有自動折抵') + '。</div>';
  }
  // 2026-12-07 Kimi：查不到紀錄 → 就在這裡放「舊生優惠碼」輸入框（原本放在總金額上面），沒有碼再私訊 LINE
  if (S.tCode) return ob('base', 'mine', true, '有！已經上過 Kimi 老師的初階班') + '<div class="tsub tsc">' + codeBox + '</div>';
  return opts('<div class="tsub tsc">系統查詢不到你的初階班上課紀錄⋯<br>有<b>舊生優惠碼</b>的話，輸入就能折抵學費 🌿' + codeBox + '<span class="tsl">沒有優惠碼？請' + line + '，我們幫你查詢 🔍</span></div>');
}
function tLoadBC() {
  var uid = S.bcU;
  if (!window.sb) { S.bc = { login: true, found: false }; return; }
  sb.rpc('my_beginner_credit').then(function (r) { if (S.bcU !== uid) return; S.bc = r.error || !r.data ? { login: true, found: false } : r.data; renderTOpt(); })
    .catch(function () { if (S.bcU !== uid) return; S.bc = { login: true, found: false }; renderTOpt(); });
}
function tUseCode() {
  var el = document.getElementById('tCode'), msg = document.getElementById('tCodeMsg'), v = el ? el.value.trim() : '';
  if (!v) { if (msg) msg.textContent = '請輸入優惠碼'; return; }
  if (!window.sb) { if (msg) msg.textContent = '現在連不上，請稍後再試'; return; }
  if (msg) msg.textContent = '檢查中…';
  sb.rpc('check_promo', { p_code: v }).then(function (r) {
    var d = r.data || {};
    if (r.error || !d.ok) { if (msg) msg.textContent = d.msg || '優惠碼不正確'; return; }
    if ((d.course || (d.code === 'teacher' ? 'coach' : 'teacher')) !== 'teacher') { if (msg) msg.textContent = '這個優惠碼是陪跑計劃用的，請到陪跑計劃頁使用'; return; }
    S.tCode = d.code; S.tCr = d.amount; S.tBase = 'kimi'; S.fSess = null; renderTOpt();
  }).catch(function () { if (msg) msg.textContent = '現在連不上，請稍後再試'; });
}
// 兩日進階班報名選項：加購陪跑、零基礎在哪上（一起報的話再選一堂免費零基礎）
function renderTOpt() {
  var h = document.querySelector('[data-topt]'); if (!h) return;
  // 2026-11-26 Kimi：零基礎／線上頁不在報名時推兩日進階班（參考國外賣課網站：大方案不塞在結帳），改到報名完成頁＋上完課的 LINE 追蹤；renderUpsell 先留著備用
  if (S.k !== 'teacher') {
    // 2026-12-08 Kimi：初階班頁先問「只報初階班，還是跟兩日進階班一起報（初階班免費）」，跟兩日進階班頁問「上過初階班嗎」一樣
    if (S.bqK !== S.k) { S.bqK = S.k; S.bq = 1; S.uAdd = 0; S.uSess = null; }
    if (S.uAdd == null) S.uAdd = 0;
    var tp = COURSES.teacher.price, bp = S.k === 'online' || (S.sess && S.sess.flex) ? ONLINE.price : C(S.k).price;
    var uob = function (v, t, pl) { return '<button class="box ob' + (S.uAdd === v ? ' on' : '') + '" data-uo="' + v + '"><span class="ob-t"><em>' + t + (pl ? ' <span style="display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;margin-left:6px;border-radius:6px;background:var(--rose,#b9776b);color:#fff;vertical-align:1px">' + pl + '</span>' : '') + '</em></span><span class="r"></span></button>'; };
    var html = '<p class="lbl">03　報名班別</p><div class="obg pk">' +
      uob(0, '只報初階班') + (S.uAdd === 0 ? '<p class="tsub">上完初階班 2 週內再報兩日進階班，只要 $25,000 🌿</p>' : '') +
      uob(1, '初階班＋兩日進階班一起報', '初階班免費') + (S.uAdd === 1 ? '<p class="tsub">這堂初階班 <s>' + money(bp) + '</s> 免費送' + (S.tAdd ? '<br>加購開課陪跑計劃 <s>' + money(COACH.later) + '</s> ' + money(COACH.price) : '') + '<br>總金額 ' + money(tp + (S.tAdd ? COACH.price : 0)) + '</p>' : '') + '</div>';
    if (S.uAdd !== 1) {
      // 只報初階班：原本的「選擇人數」，兩人以上同行每人 3,333
      var on = S.k === 'online' || (S.sess && S.sess.flex), unit = on || S.bq >= 2 ? 3333 : C(S.k).price;
      html += '<p class="lbl">04　選擇人數</p><div class="pq2"><button data-pq="-1" aria-label="少一位"' + (S.bq <= 1 ? ' disabled' : '') + '><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button><b>' + S.bq + ' 人</b><button data-pq="1" aria-label="多一位"' + (S.bq >= 4 ? ' disabled' : '') + '><svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12"/></svg></button>' +
        '<span>' + (on ? '線上課每人 $3,333' : S.bq >= 2 ? '同行優惠：每人 $3,333' : '兩人以上同行，每人 $3,333') + '</span></div>' +
        (S.bq >= 2 ? '<div class="tled"><p><span>' + C(S.k).short + ' × ' + S.bq + ' 人</span><span>' + money(unit) + ' / 人</span></p><p class="tot"><span>合計</span><b>' + money(unit * S.bq) + '</b></p></div>' : '');
      h.innerHTML = html;
      document.querySelectorAll('[data-pg="course"] .stk b').forEach(function (e) { e.textContent = money(unit * S.bq); });
      document.querySelectorAll('[data-pg="course"] .stk small').forEach(function (e) { e.textContent = S.bq >= 2 ? '／' + S.bq + ' 人' : '／人'; });
    } else {
      // 一起報：選兩日進階班場次（只列初階班之後的）→ 加購陪跑 → 一行一項的帳
      if (S.tAdd == null) S.tAdd = 0;
      html += '<p class="lbl stp" data-ulbl><i>4</i><span>選一堂兩日進階班場次</span></p><div class="chips" data-ucities></div><div class="dates" data-udates></div>' +
        '<p class="lbl">05　是否加購「開課陪跑計劃」</p>' +
        '<button class="box ad adc' + (S.tAdd ? ' on' : '') + '" data-tadd><span class="ad-bdg">' + (S.tAdd ? '✓ 已加購' : '未加購・點一下加入') + '</span><img class="ad-img" src="img_class/addon-teach2.jpg" alt="老師在畫室指導學員" loading="lazy"><span class="ad-row"><span class="ad-t"><span class="ad-h">開課陪跑計劃<em class="ad-hp">+ $13,000</em></span><small>想成為授課老師嗎？一起加入陪跑計劃吧 🙌🏻</small></span><span class="ad-c"></span></span></button>' +
        '<button class="adl" data-coach>看陪跑計劃內容 ›</button>';
      var utot = tp + (S.tAdd ? COACH.price : 0);
      html += '<div class="tled"><p><span>初階班（一起報）</span><span><s>' + money(bp) + '</s> 免費</span></p>' +
        '<p><span>兩日進階班：職人研修</span><span>' + money(tp) + '</span></p>' +
        (S.tAdd ? '<p><span>加購開課陪跑計劃</span><span>+' + money(COACH.price) + '</span></p>' : '') +
        '<p class="tot"><span>合計</span><b>' + money(utot) + '</b></p></div>';
      h.innerHTML = html;
      document.querySelectorAll('[data-pg="course"] .stk b').forEach(function (e) { e.textContent = money(utot); });
      document.querySelectorAll('[data-pg="course"] .stk small').forEach(function (e) { e.textContent = '／人'; });
      var lim = S.sess && !S.sess.flex && S.sess.date, L = sessionsFor('teacher').filter(function (s) { return !lim || s.date > lim; }), cs = [];
      L.forEach(function (s) { if (cs.indexOf(s.location) < 0) cs.push(s.location); });
      if (!S.uCity || cs.indexOf(S.uCity) < 0) S.uCity = cs[0];
      if (S.uSess && L.indexOf(S.uSess) < 0) S.uSess = null;
      var fc = h.querySelector('[data-ucities]'), fd = h.querySelector('[data-udates]');
      fc.innerHTML = cs.map(function (c) { return '<button class="chip' + (c === S.uCity ? ' on' : '') + '" data-uc="' + c + '">' + c + '</button>'; }).join('');
      var uAll = L.filter(function (s) { return s.location === S.uCity; }), ds = uAll.slice(0, 12);
      fd.innerHTML = ds.map(function (s, i) { var p = s.date.split('-'); return '<button class="dt' + (s.endDate ? ' dt2' : '') + (S.uSess === s ? ' on' : '') + '" data-ui="' + i + '">' + (s.endDate ? dt2Html(s) : '<small>' + (+p[1]) + '月</small><b>' + (+p[2]) + '</b><span>兩日</span>') + '</button>'; }).join('') ||
        '<p class="hint">初階班之後目前沒有公告的兩日進階班場次，歡迎<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>預約下一梯</p>';
      var ul = h.querySelector('[data-ulbl]');
      if (ul && uAll.length) { ul.insertAdjacentHTML('beforeend', '<button class="calk" data-ucal>📅 查看完整課表 ›</button>'); ul.querySelector('[data-ucal]').onclick = function (ev) { ev.stopPropagation(); openCal(uAll, function (s) { S.uSess = s; renderTOpt(); }, S.uCity); }; }
      fc.querySelectorAll('[data-uc]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.uCity = b.dataset.uc; S.uSess = null; renderTOpt(); }; });
      fd.querySelectorAll('[data-ui]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); var nu = ds[+b.dataset.ui]; S.uSess = S.uSess === nu ? null : nu; renderTOpt(); }; });
      var ta2 = h.querySelector('[data-tadd]'); if (ta2) ta2.onclick = function (ev) { ev.stopPropagation(); S.tAdd = S.tAdd ? 0 : 1; renderTOpt(); };
      var tl2 = h.querySelector('[data-coach]'); if (tl2) tl2.onclick = function (ev) { ev.stopPropagation(); coachOpen(); };
    }
    h.querySelectorAll('[data-uo]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.uAdd = +b.dataset.uo; if (S.uAdd === 1) S.bq = 1; renderTOpt(); }; });
    h.querySelectorAll('[data-pq]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.bq = Math.max(1, Math.min(4, S.bq + (+b.dataset.pq))); renderTOpt(); }; });
    return;
  }
  document.querySelectorAll('[data-pg="course"] .stk small').forEach(function (e) { e.textContent = '／人'; });
  function ob(a, v, on, t, sm) { return '<button class="box ob' + (on ? ' on' : '') + '" data-to="' + a + '" data-v="' + v + '"><span class="ob-t"><em>' + t + '</em>' + (sm ? '<small>' + sm + '</small>' : '') + '</span><span class="r"></span></button>'; }
  // 順序（2026-11-26 Kimi）：先問零基礎 → 一起報的選免費場次 → 最後才問加購陪跑
  var bh = tBaseHtml(ob), found = window.MEM && MEM.user && S.bc && S.bc.found;
  var html = '<p class="lbl">03　' + (found ? '你的初階班' : '你上過初階班嗎？') + '</p>' + bh, n = 4;
  if (S.tBase === 'none') html += '<p class="lbl stp" data-flbl><i>' + (n++) + '</i><span>選一堂初階班場次（免費）</span></p><div class="chips" data-fcities></div><div class="dates" data-fdates></div><p class="tnote">若時間無法配合，請先<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>來和 Kimi 老師討論</p>';
  // 2026-11-26 Kimi：陪跑不給「先上兩日進階班就好」選項，改成勾選加購；內容放獨立頁（coachOpen）
  if (S.tAdd == null) S.tAdd = 0;
  html += '<p class="lbl">0' + n + '　是否加購「開課陪跑計劃」</p>' +
    '<button class="box ad adc' + (S.tAdd ? ' on' : '') + '" data-tadd><span class="ad-bdg">' + (S.tAdd ? '✓ 已加購' : '未加購・點一下加入') + '</span><img class="ad-img" src="img_class/addon-teach2.jpg" alt="老師在畫室指導學員" loading="lazy"><span class="ad-row"><span class="ad-t"><span class="ad-h">開課陪跑計劃<em class="ad-hp">+ $13,000</em></span><small>想成為授課老師嗎？一起加入陪跑計劃吧 🙌🏻</small></span><span class="ad-c"></span></span></button>' /* 2026-12-05 Kimi：加購框改成上圖（16:9）下文的卡片 */ +
    '<button class="adl" data-coach>看陪跑計劃內容 ›</button>';
  var cr = S.tBase === 'kimi' ? (S.tCr || 0) : 0, tot = COURSES.teacher.price + (S.tAdd ? COACH.price : 0) - cr;
  if (S.tCodeHtml) html += '<div class="tcwrap">' + S.tCodeHtml + '</div>';
  // 2026-11-27 Kimi：像會計帳一樣一行一項，最後合計
  html += '<div class="tled">' + (S.tBase === 'none' ? '<p><span>初階班（一起報）</span><span><s>' + money(C('beginner').price) + '</s> 免費</span></p>' : '') +
    '<p><span>兩日進階班：職人研修</span><span>' + money(COURSES.teacher.price) + '</span></p>' +
    (S.tAdd ? '<p><span>加購開課陪跑計劃</span><span>+' + money(COACH.price) + '</span></p>' : '') +
    (cr ? '<p><span>上過初階班・升級折抵</span><span>−' + money(cr) + '</span></p>' : '') +
    '<p class="tot"><span>合計</span><b>' + money(tot) + '</b></p></div>';
  h.innerHTML = html;
  document.querySelectorAll('[data-pg="course"] .stk b').forEach(function (e) { e.textContent = money(tot); });
  var ta = h.querySelector('[data-tadd]'); if (ta) ta.onclick = function (ev) { ev.stopPropagation(); S.tAdd = S.tAdd ? 0 : 1; renderTOpt(); };
  var tl = h.querySelector('[data-coach]'); if (tl) tl.onclick = function (ev) { ev.stopPropagation(); coachOpen(); };
  h.querySelectorAll('[data-to]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); var a = b.dataset.to, v = b.dataset.v;
    if (a === 'add') S.tAdd = S.tAdd === +v ? null : +v; else { S.tBase = v && S.tBase !== v ? v : null; S.tCr = null; S.tCode = null; S.fSess = null; } // 2026-12-05 Kimi：再點一次已選的 → 取消，回到三個都沒選
    renderTOpt(); }; });
  var cb = h.querySelector('[data-tcode]'); if (cb) cb.onclick = function (ev) { ev.stopPropagation(); tUseCode(); };
  var ci = h.querySelector('#tCode'); if (ci) ci.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); tUseCode(); } };
  var cx = h.querySelector('[data-tcx]'); if (cx) cx.onclick = function (ev) { ev.stopPropagation(); S.tCode = null; S.tCr = null; if (!(S.bc && S.bc.found)) S.tBase = 'mine'; renderTOpt(); };
  if (S.tBase !== 'none') return;
  // 免費零基礎：只列兩日進階班之前的場次，加上「線上・時間另約」
  var lim = S.sess && S.sess.date, L = sessionsFor('beginner').filter(function (s) { return !lim || s.date < lim; }), cs = [];
  L.forEach(function (s) { if (cs.indexOf(s.location) < 0) cs.push(s.location); }); cs.push('線上');
  if (!S.fCity || cs.indexOf(S.fCity) < 0 || (!S.fPick && S.fCity === '線上')) S.fCity = cs[0];
  var fc = h.querySelector('[data-fcities]'), fd = h.querySelector('[data-fdates]');
  fc.innerHTML = cs.map(function (c) { return '<button class="chip' + (c === S.fCity ? ' on' : '') + '" data-fc="' + c + '">' + c + '</button>'; }).join('');
  var ds = L.filter(function (s) { return s.location === S.fCity; });
  if (S.fSess && !S.fSess.flex && L.indexOf(S.fSess) < 0) S.fSess = null; // 改選比較早的進階班後，排在它後面的初階班要重選
  if (S.fCity === '線上') { fd.innerHTML = '<p class="hint">報名後小幫手會用 LINE 跟你約上課時間</p>'; S.fSess = ONLINE_FLEX; }
  else if (ds.length) dayCells(fd, ds, S.fSess, function (s) { S.fSess = s; renderTOpt(); });
  else fd.innerHTML = '<p class="hint">兩日進階班之前沒有公告場次，可以選「線上」，或<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>約時間</p>';
  // 2026-12-07 Kimi：免費初階班這區也加「查看完整課表」，排到 2～3 個月後的場次也看得到
  var fl = h.querySelector('[data-flbl]'), fAll = L.filter(function (s) { return s.location === S.fCity; });
  if (fl && fAll.length) { fl.insertAdjacentHTML('beforeend', '<button class="calk" data-fcal>📅 查看完整課表 ›</button>'); fl.querySelector('[data-fcal]').onclick = function (ev) { ev.stopPropagation(); openCal(fAll, function (s) { S.fSess = s; renderTOpt(); }, S.fCity); }; }
  fc.querySelectorAll('[data-fc]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.fCity = b.dataset.fc; S.fPick = 1; S.fSess = null; renderTOpt(); }; });
}
// 零基礎班／線上課頁：加購兩日進階班，零基礎這堂免費（2026-11-26 Kimi）
function renderUpsell(h) {
  function ob(a, v, on, t, sm) { return '<button class="box ob' + (on ? ' on' : '') + '" data-uo="' + a + '" data-v="' + v + '"><span class="ob-t"><em>' + t + '</em>' + (sm ? '<small>' + sm + '</small>' : '') + '</span><span class="r"></span></button>'; }
  var tp = COURSES.teacher.price, html = '<p class="lbl">03　要不要加購兩日進階班？</p>' +
    ob('up', 1, S.uAdd === 1, '加購兩日進階班：職人研修', '這堂初階班免費・只付兩日進階班 ' + money(tp)) +
    ob('up', 0, S.uAdd === 0, '先上初階班就好', '上完 2 週內報兩日進階班，只要 $25,000');
  var base = C(S.k).price, tot = base;
  if (S.uAdd === 1) {
    html += '<p class="lbl">04　選兩日進階班場次</p><div class="chips" data-ucities></div><div class="dates" data-udates></div>' +
      '<p class="lbl">05　是否加購「開課陪跑計劃」</p>' +
      ob('add', 1, S.tAdd === 1, '一起加購開課陪跑計劃', '+$13,000') +
      ob('add', 0, S.tAdd === 0, '先上兩日進階班就好', '之後想開課，還是可以單買（$16,800）');
    tot = tp + (S.tAdd ? COACH.price : 0);
    html += '<div class="tsum"><span>初階班 <s>' + money(base) + '</s> 免費＋兩日進階班 ' + money(tp) + (S.tAdd ? '＋陪跑 ' + money(COACH.price) : '') + '</span><b>' + money(tot) + '</b></div>';
  }
  h.innerHTML = html;
  document.querySelectorAll('[data-pg="course"] .stk b').forEach(function (e) { e.textContent = S.uAdd === 1 ? money(tot) : C(S.k).priceText; });
  h.querySelectorAll('[data-uo]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); var uv = +b.dataset.v; if (b.dataset.uo === 'up') S.uAdd = S.uAdd === uv ? null : uv; else S.tAdd = S.tAdd === uv ? null : uv; renderTOpt(); }; });
  if (S.uAdd !== 1) return;
  var lim = S.sess && S.sess.date, L = sessionsFor('teacher').filter(function (s) { return !lim || s.date > lim; }), cs = [];
  L.forEach(function (s) { if (cs.indexOf(s.location) < 0) cs.push(s.location); });
  if (!S.uCity || cs.indexOf(S.uCity) < 0) S.uCity = cs[0];
  if (S.uSess && L.indexOf(S.uSess) < 0) S.uSess = null;
  var fc = h.querySelector('[data-ucities]'), fd = h.querySelector('[data-udates]');
  fc.innerHTML = cs.map(function (c) { return '<button class="chip' + (c === S.uCity ? ' on' : '') + '" data-uc="' + c + '">' + c + '</button>'; }).join('');
  var ds = L.filter(function (s) { return s.location === S.uCity; }).slice(0, 12);
  fd.innerHTML = ds.map(function (s, i) { var p = s.date.split('-'); return '<button class="dt' + (s.endDate ? ' dt2' : '') + (S.uSess === s ? ' on' : '') + '" data-ui="' + i + '">' + (s.endDate ? dt2Html(s) : '<small>' + (+p[1]) + '月</small><b>' + (+p[2]) + '</b><span>' + '兩日' + '</span>') + '</button>'; }).join('') ||
    '<p class="hint">初階班之後目前沒有公告的兩日進階班場次，歡迎<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>預約下一梯</p>';
  fc.querySelectorAll('[data-uc]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.uCity = b.dataset.uc; S.uSess = null; renderTOpt(); }; });
  fd.querySelectorAll('[data-ui]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); var nu = ds[+b.dataset.ui]; S.uSess = S.uSess === nu ? null : nu; renderTOpt(); }; });
}
function addToCart() {
  if (!S.sess) { toast('先選地區和場次喔'); var p = document.querySelector('[data-cities]'); if (p) window.scrollTo({ top: p.getBoundingClientRect().top + pageYOffset - 140, behavior: 'smooth' }); return; }
  var c = C(S.k);
  if (S.k === 'teacher') {
    var miss = !S.tBase ? '先選一下你有沒有上過初階班' :
      S.tBase === 'kimi' && S.tCr == null ? '正在查你的初階班紀錄，請稍等一下' : S.tBase === 'mine' && !(window.MEM && MEM.user) ? '先登入會員，系統才能幫你查學費折抵' : S.tBase === 'none' && !S.fSess ? '選一堂免費的初階班場次' :
      S.tAdd == null ? '要不要加購開課陪跑計劃，選一下喔' : '';
    if (miss) { toast(miss); var o = document.querySelector('[data-topt]'); if (o) window.scrollTo({ top: o.getBoundingClientRect().top + pageYOffset - 120, behavior: 'smooth' }); return; }
    S.cart = S.cart.filter(function (x) { return x.k !== 'teacher' && !x.free; });
    // 2026-12-09 Kimi：購物車順序 初階 → 兩日進階 → 陪跑
    if (S.tBase === 'none') S.cart.push({ k: S.fSess.flex ? 'online' : 'beginner', s: S.fSess, qty: 1, price: 0, free: 1 });
    S.cart.push({ k: 'teacher', s: S.sess, qty: 1, price: c.price + (S.tAdd ? COACH.price : 0), addon: S.tAdd, base: S.tBase, credit: S.tBase === 'kimi' ? (S.tCr || 0) : 0, code: S.tBase === 'kimi' ? S.tCode || null : null });
  } else if (S.uAdd === 1) {
    // 加購兩日進階班：兩日進階班＋這堂零基礎（贈送 0 元），跟兩日進階班頁「還沒上過，想一起報」一樣
    var um = !S.uSess ? '選一堂兩日進階班場次' : '';
    if (um) { toast(um); var uo = document.querySelector('[data-topt]'); if (uo) window.scrollTo({ top: uo.getBoundingClientRect().top + pageYOffset - 120, behavior: 'smooth' }); return; }
    S.cart = S.cart.filter(function (x) { return x.k !== 'teacher' && !x.free && x.k !== S.k; });
    S.cart.push({ k: S.sess.flex ? 'online' : S.k, s: S.sess, qty: 1, price: 0, free: 1 });
    S.cart.push({ k: 'teacher', s: S.uSess, qty: 1, price: C('teacher').price + (S.tAdd ? COACH.price : 0), addon: S.tAdd, base: 'none', credit: 0, code: null });
  } else {
    S.cart = S.cart.filter(function (x) { return x.k !== S.k || x.free; });
    S.cart.push({ k: S.k, s: S.sess, qty: Math.max(1, Math.min(4, S.bq || 1)), price: c.price });
  }
  updateCount(); toast('已加入購物車 🌿'); setTimeout(function () { go('cart'); }, 500);
}
// 報名表、訂單上的兩日進階班註記：加購陪跑、零基礎在哪上、折抵金額
function tTag(x) {
  if (x.free) return '・兩日進階班贈送初階班';
  if (x.k === 'coach') return '・單買陪跑' + (x.code ? '・優惠碼 ' + x.code + '（折 ' + x.credit + '）' : '');
  if (x.k !== 'teacher') return '';
  return (x.addon ? '・加購陪跑' : '') + (x.base ? '・' + BASE_NAME[x.base] + (x.credit ? '（折抵 ' + x.credit + '）' : '') : '') + (x.code ? '・優惠碼 ' + x.code : '');
}
var BASE_NAME = { kimi: '上過 Kimi 初階班', mine: '上過 Kimi 初階班（待查）', other: '＋贈線上初階回訓', none: '＋初階班一起報（免費）' }; // 2026-12-05 Kimi：購物車一行放得下
function updateCount() { var n = S.cart.reduce(function (a, x) { return a + x.qty; }, 0); document.querySelectorAll('.cnt').forEach(function (e) { e.textContent = n || ''; }); }

// ---- 報名結帳 ----
function renderCart() {
  var host = document.querySelector('[data-items]'); if (!host) return;
  var tpl = document.getElementById('tpl-item').innerHTML;
  var ck = host.closest('.ck2'); if (ck) ck.classList.toggle('empty', !S.cart.length);
  if (!S.cart.length) { var t0 = document.getElementById('ckTitle'); if (t0) t0.textContent = '購物車'; host.innerHTML = '<p class="ck-empty">購物車還是空的，去逛逛課程或商品吧 🌿</p><button class="btn full" data-go="shop">看課程</button><button class="btn full ghost" data-go="goods" style="margin-top:10px">逛商店</button>'; ckSave(); return; }
  host.innerHTML = S.cart.map(function (x, i) {
    if (x.prod) return tpl.replace(/{img}/g, x.img).replace(/{name}/g, x.prod.name).replace(/{meta}/g, x.opt).replace(/{price}/g, money(x.price * x.qty)).replace(/{qty}/g, x.qty).replace(/{i}/g, i);
    var c = C(x.k);
    if (x.k === 'coach') return tpl.replace(/{img}/g, 'img_banner/teacher.jpg').replace(/{name}/g, c.short).replace(/{meta}/g, '單買・3 個月一對一陪跑' + (x.code ? '<br>優惠碼 ' + x.code + ' 折 ' + money(x.credit) : '')).replace(/{price}/g, money(x.price * x.qty)).replace(/{qty}/g, x.qty).replace(/{i}/g, i);
    var meta = (x.s.flex ? '線上・時間另約' : x.s.location + '・' + dateLabel(x.s) + (x.k === 'teacher' ? '' : '・' + x.s.time)) +
      (x.k === 'teacher' ? (x.base ? '<br>' + BASE_NAME[x.base] : '') : '') + (x.free ? '<br>跟兩日進階班一起報・免費' : '');
    return tpl.replace(/{img}/g, (x.k === 'teacher' ? 'img_banner/teacher.jpg' : IMG + (x.k === 'online' ? 'img/work5.jpg' : 'img/mandala-beige.jpg')))
      .replace(/{name}/g, x.free ? '初階班' : c.short).replace(/{meta}/g, meta).replace(/{price}/g, x.k === 'teacher' && x.addon ? money(x.price - COACH.price) : x.free ? '<s style="color:var(--muted);font-weight:400;margin-right:6px">' + money(x.k === 'online' || (x.s && x.s.flex) ? ONLINE.price : C('beginner').price) + '</s>$0' : money(x.price * x.qty)).replace(/{qty}/g, x.qty).replace(/{i}/g, i);
  }).join('');
  // 兩日進階班、贈送的零基礎一次一位，不能改人數；贈送的零基礎跟著兩日進階班，不能單獨刪
  S.cart.forEach(function (x, i) { if (x.k !== 'teacher' && x.k !== 'coach' && !x.free) return; var el = host.children[i]; if (!el) return; var q = el.querySelector('.qty'); if (q) q.style.visibility = 'hidden'; if (x.free) { var d = el.querySelector('.del'); if (d) d.style.visibility = 'hidden'; } });
  // 2026-12-09 Kimi：加購的陪跑計劃在購物車自己一行（只顯示，刪兩日進階班會一起刪）
  for (var ai = S.cart.length - 1; ai >= 0; ai--) { var ax = S.cart[ai]; if (ax.k !== 'teacher' || !ax.addon || !host.children[ai]) continue;
    var aw = document.createElement('div'); aw.innerHTML = tpl.replace(/{img}/g, 'img_class/addon-teach2.jpg').replace(/{name}/g, '開課陪跑計劃').replace(/{meta}/g, '跟兩日進階班一起加購・3 個月一對一陪跑').replace(/{price}/g, '<s style="color:var(--muted);font-weight:400;margin-right:6px">' + money(COACH.later) + '</s>' + money(COACH.price)).replace(/{qty}/g, 1).replace(/{i}/g, '');
    var ar = aw.firstElementChild; ar.querySelectorAll('.qty,.del').forEach(function (e) { e.style.visibility = 'hidden'; e.removeAttribute('data-del'); e.querySelectorAll('[data-q]').forEach(function (q) { q.removeAttribute('data-q'); }); });
    host.children[ai].after(ar); }
  var sub = S.cart.reduce(function (a, x) { return a + x.price * x.qty; }, 0);
  var cr = S.cart.reduce(function (a, x) { return a + (x.credit || 0); }, 0);
  document.querySelectorAll('[data-cr]').forEach(function (e) { e.textContent = '− ' + money(cr); });
  document.querySelectorAll('[data-crrow]').forEach(function (e) { e.style.display = cr ? '' : 'none'; });
  // 零基礎班兩人同行每人 3,333
  var off = S.cart.filter(function (x) { return x.k === 'beginner' && x.qty >= 2; }).reduce(function (a, x) { return a + (3500 - 3333) * x.qty; }, 0);
  document.querySelectorAll('[data-sub]').forEach(function (e) { e.textContent = money(sub); });
  document.querySelectorAll('[data-off]').forEach(function (e) { e.textContent = off ? '− ' + money(off) : '—'; });
  document.querySelectorAll('[data-offrow]').forEach(function (e) { e.style.display = off ? '' : 'none'; });
  var prodSum = S.cart.filter(function (x) { return x.prod; }).reduce(function (a, x) { return a + x.price * x.qty; }, 0);
  var hasP = prodSum > 0, hasC = S.cart.some(function (x) { return !x.prod; });
  var ship = hasP ? (prodSum >= 1500 ? 0 : 80) : 0;
  document.querySelectorAll('[data-ship]').forEach(function (e) { e.textContent = ship ? money(ship) : '免運'; });
  document.querySelectorAll('[data-shiprow],[data-shipform]').forEach(function (e) { e.style.display = hasP ? '' : 'none'; });
  // 會員折價券（2026-12-08 改三張 100 元）：每一堂課、每一件商品各可用一張，聯名商品不算
  // 兩人以上同行的課已享同行優惠，不能再用券（2026-11-25 Kimi 定案）；同一張購物車的商品照樣可以用
  var left = window.memLeft ? memLeft() : 0;
  var eligC = S.cart.filter(function (x) { return !x.prod && !x.free && x.qty < 2 && x.price * x.qty - (x.credit || 0) >= 100; }).length;
  var eligP = S.cart.filter(function (x) { return x.prod && x.prod.cat !== 'collab' && x.price * x.qty >= 100; }).length;
  var nC = Math.min(left, eligC), nP = Math.min(left - nC, eligP);
  var grp = S.cart.some(function (x) { return !x.prod && !x.free && x.qty >= 2; });
  var mOff = (nC + nP) * 100, wProd = nP > 0;
  S.ckWC = nC; S.ckWP = nP; S.ckWProd = wProd;
  S.ckAmt = sub - off - cr + ship; S.ckMOff = mOff;
  document.querySelectorAll('[data-moff]').forEach(function (e) { e.textContent = '− ' + money(mOff); });
  document.querySelectorAll('[data-mrow]').forEach(function (e) { e.style.display = mOff ? '' : 'none'; });
  if (window.memCkBanner) memCkBanner();
  var mb = document.getElementById('ckMem'); if (grp && mb && window.MEM && !MEM.off && MEM.ready) mb.innerHTML = '<p class="mb-ok">🌿 兩人以上同行已享同行優惠，同行的課不能再用折價券' + (mOff ? '，這次幫妳用了 ' + (nC + nP) + ' 張、折 ' + money(mOff) : left ? '，券會幫妳留著，下次報名或買商品時可以用' : '') + '</p>';
  document.querySelectorAll('[data-total]').forEach(function (e) { e.textContent = money(sub - off - cr - mOff + ship); });
  var t = document.getElementById('ckTitle'); if (t) t.textContent = hasP && !hasC ? '購物車結帳' : hasP ? '報名與購物結帳' : '報名結帳';
  var b = document.getElementById('ckBtn'); if (b) b.textContent = hasP ? '確認付款 ' + money(sub - off - cr - mOff + ship) : '送出報名';
  document.querySelectorAll('[data-pay="card"]').forEach(function (e) { e.style.display = hasP ? '' : 'none'; });
  if (hasP && S.pay === 'transfer' && !S.payPicked) S.pay = 'card';
  document.querySelectorAll('[data-pay]').forEach(function (e) { e.classList.toggle('on', e.dataset.pay === S.pay && !!S.payPicked); });
  var hasT = S.cart.some(function (x) { return x.k === 'teacher' || x.k === 'coach'; });
  document.querySelectorAll('[data-pay="installment"]').forEach(function (e) { e.style.display = hasT ? '' : 'none'; });
  renderComp(); renderCkPay(); ckSave();
}
// 兩人以上同行：每位同行者都要填姓名（2026-11-25 Kimi 定案）；手機 2026-12-16 起改選填
function cEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function renderComp() {
  var box = document.querySelector('[data-compform]'); if (!box) return;
  var rows = '';
  S.cart.forEach(function (x, i) {
    if (x.prod || x.free || x.qty < 2) { if (x.comp) delete x.comp; return; }
    x.comp = (x.comp || []).slice(0, x.qty - 1); while (x.comp.length < x.qty - 1) x.comp.push({ n: '', p: '' });
    rows += '<p class="cpn-t">' + C(x.k).short + '・同行的同學（' + (x.qty - 1) + ' 位）</p>' + x.comp.map(function (c, j) {
      return '<div class="fm cpn-r"><input data-cmp="' + i + '-' + j + '-n" placeholder="同行者' + (x.qty > 2 ? ' ' + (j + 1) : '') + ' 姓名" value="' + cEsc(c.n) + '"><input data-cmp="' + i + '-' + j + '-p" type="tel" placeholder="手機（選填）" value="' + cEsc(c.p) + '"></div>'; }).join('');
  });
  // 2026-12-16 Kimi：同行者姓名必填、手機選填；留手機的話，對方之後用同一支手機註冊會員，課程和作品會自動算到對方名下
  box.innerHTML = rows ? '<p class="lbl" style="margin-top:6px">Companions　同行者資料</p>' + rows +
    '<p class="cpn-n">🌿 每位同行者的姓名都要填。<br>想讓老師之後也把作品照片傳給對方，請留對方的手機：對方用這支手機加入會員，課程和作品就會自動出現在會員專區。沒留也沒關係，照片會傳給報名的妳。</p>' : '';
}
function compList(x) { return (x.comp || []).map(function (c) { return { name: c.n.trim(), phone: c.p.replace(/\D/g, '') }; }); }
function compTag(x) { var l = compList(x); return l.length ? '・同行：' + l.map(function (c) { return c.name + (c.phone ? ' ' + c.phone : ''); }).join('、') : ''; }


// ---- 結帳頁：選了付款方式就先顯示轉帳資訊／LINE Pay 條碼，付完才能送出 ----
function renderCkPay() {
  var box = document.getElementById('ckPay'), btn = document.getElementById('ckBtn'); if (!box) return;
  var hasC = S.cart.some(function (x) { return !x.prod; }), hasP = S.cart.some(function (x) { return x.prod; });
  var tot = (document.querySelector('[data-total]') || {}).textContent || '';
  if (btn && hasC && S.payPicked) btn.textContent = S.pay === 'transfer' ? '已轉帳，送出報名' : S.pay === 'linepay' ? '已付款，送出報名' : hasP ? btn.textContent : '送出報名';
  var sel = document.querySelector('[data-pg="cart"] [data-pay="' + S.pay + '"]'); if (sel && S.payPicked && sel.nextElementSibling !== box) sel.after(box); // 資訊放在選中的付款方式正下方
  var key = hasC && S.payPicked ? S.pay + '|' + tot + '|' + (S.inst || '') : '';
  if (box._key === key) return; box._key = key;
  box.hidden = true; box.innerHTML = '';
  if (!hasC || !S.payPicked) { if (btn && !hasP) btn.textContent = '送出報名'; return; }
  if (S.pay === 'transfer') {
    box.innerHTML = /* 2026-12-05 Kimi：拿掉步驟編號，小標改「轉帳資訊」 */ '<p class="pi-t">轉帳資訊</p>' +
      '<div class="pi-row"><span>金額</span><b>' + tot + '</b></div>' +
      '<div class="pi-row"><span>銀行</span><b>' + PAYINFO.bank + '</b></div>' +
      '<div class="pi-row"><span>帳號</span><b id="piAcc">' + PAYINFO.account + '</b><button class="pi-cp" id="piCopy">複製</button></div>' +
      '<div class="pi-row"><span>戶名</span><b>' + PAYINFO.holder + '</b></div>' +
      '<p class="pi-t" style="margin-top:14px">轉帳完請填寫</p>' +
      '<div class="pi-l5"><input id="ckL5" inputmode="numeric" maxlength="5" placeholder="帳號後五碼" value="' + (S.l5 || '') + '"></div>'; // 2026-12-05 Kimi：刪掉「去銀行 App 轉帳再回來…」那句
    if (btn) btn.textContent = '已轉帳，送出報名';
  } else if (S.pay === 'linepay') {
    box.innerHTML = '<p class="pi-t">用 LINE Pay 付款　' + tot + '</p>' +
      '<img class="pi-qr" src="' + PAYINFO.linepayQR + '" alt="LINE Pay 收款條碼">' +
      '<p class="pi-n">用手機報名的話：長按條碼存到相簿，打開 LINE →「錢包」→「掃描」→ 右上角從相簿選這張圖</p>' +
      '<label class="pi-ck"><input type="checkbox" id="ckLp"' + (S.lp ? ' checked' : '') + '> 我已完成 LINE Pay 付款</label>';
    if (btn) btn.textContent = '已付款，送出報名';
  } else if (S.pay === 'installment') {
    // 2026-12-05 Kimi：中租分期 3／6／9／12／24 期試算。費率＝中租零卡公開的消費者手續費率（綠界公告），總額＝金額×(1＋費率)，每期無條件進位
    var amt = +String(tot).replace(/[^\d]/g, '') || 0;
    box.innerHTML = '<p class="pi-t">選擇分期期數</p>' + INST_RATES.map(function (r) {
      var all = Math.ceil(amt * (1 + r[1])), per = Math.ceil(all / r[0]);
      return '<button class="pi-in' + (S.inst === r[0] ? ' on' : '') + '" data-inst="' + r[0] + '"><b>' + r[0] + ' 期</b><span>每期約 <em>' + money(per) + '</em></span></button>'; // 2026-12-05 Kimi：不寫總額
    }).join('') + '<p class="pi-n">金額為試算，實際以中租審核結果為準。送出後 Kimi 會在官方 LINE 傳分期申請連結給妳 🌿</p>';
  } else { if (btn && !hasP) btn.textContent = '送出報名'; return; }
  box.hidden = false;
}
document.addEventListener('input', function (e) {
  if (e.target.id === 'ckL5') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 5); S.l5 = e.target.value; }
  if (/^su(Name|Phone|Line)$/.test(e.target.id)) S['f_' + e.target.id] = e.target.value;
  var cm = e.target.dataset && e.target.dataset.cmp; if (cm) { var q = cm.split('-'), it = S.cart[+q[0]]; if (it && it.comp && it.comp[+q[1]]) it.comp[+q[1]][q[2]] = e.target.value; }
  ckSave();
});
document.addEventListener('change', function (e) { if (e.target.id === 'ckLp') { S.lp = e.target.checked; ckSave(); } });

// ---- 切去銀行 App 再回來，報名清單和填好的資料不會消失（存在這支手機，1 天後清掉） ----
var CK_KEY = 'imk_checkout';
var INST_RATES = [[3, .026], [6, .045], [9, .055], [12, .075], [24, .125]]; // 中租零卡分期手續費率（2026-12-05 查綠界公告）
function ckSave() { try { localStorage.setItem(CK_KEY, JSON.stringify({ t: Date.now(), cart: S.cart, pay: S.pay, picked: S.payPicked, l5: S.l5, lp: S.lp, n: S.f_suName, p: S.f_suPhone, l: S.f_suLine })); } catch (e) {} }
function ckClear() { try { localStorage.removeItem(CK_KEY); } catch (e) {} S.lp = false; S.f_suName = S.f_suPhone = S.f_suLine = ''; ['suName', 'suPhone', 'suLine'].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; }); }
(function () {
  try {
    var v = JSON.parse(localStorage.getItem(CK_KEY) || 'null');
    if (!v || Date.now() - v.t > 864e5) return;
    S.cart = (v.cart || []).filter(function (x) { return !x.demo; }); S.cart.forEach(function (x) { x.touched = 1; });
    S.pay = v.pay || S.pay; S.payPicked = v.picked; S.l5 = v.l5 || ''; S.lp = !!v.lp; S.f_suName = v.n || ''; S.f_suPhone = v.p || ''; S.f_suLine = v.l || '';
  } catch (e) {}
})();
document.addEventListener('DOMContentLoaded', function () {
  [['suName', 'f_suName'], ['suPhone', 'f_suPhone'], ['suLine', 'f_suLine']].forEach(function (a) { var el = document.getElementById(a[0]); if (el && S[a[1]]) el.value = S[a[1]]; });
  updateCount();
});

// ---- 報名完成頁（舊版，保留備用）：轉帳資訊＋後五碼、LINE Pay 條碼 ----
function showPayInfo(pay, tot) {
  var box = document.getElementById('dnPay'), msg = document.getElementById('dnMsg');
  if (!box) return;
  box.hidden = true; box.innerHTML = '';
  if (pay === 'transfer') {
    msg.innerHTML = '請在 3 天內轉帳，轉完在下面填帳號後五碼，<br>Kimi 對完帳會在官方 LINE 跟妳確認 🌿';
    box.innerHTML = '<p class="pi-t">轉帳資訊</p>' +
      '<div class="pi-row"><span>金額</span><b>' + tot + '</b></div>' +
      '<div class="pi-row"><span>銀行</span><b>' + PAYINFO.bank + '</b></div>' +
      '<div class="pi-row"><span>帳號</span><b id="piAcc">' + PAYINFO.account + '</b><button class="pi-cp" id="piCopy">複製</button></div>' +
      '<div class="pi-row"><span>戶名</span><b>' + PAYINFO.holder + '</b></div>' +
      '<p class="pi-t" style="margin-top:14px">轉完填後五碼</p>' +
      '<div class="pi-l5"><input id="l5In" inputmode="numeric" maxlength="5" placeholder="帳號後五碼"><button class="btn" id="l5Btn">送出</button></div>' +
      '<p class="pi-n" id="l5Msg">也可以晚點再回來填，或直接在 LINE 告訴我們</p>';
    box.hidden = false;
  } else if (pay === 'linepay') {
    msg.innerHTML = '請用 LINE Pay 掃下面的條碼付款，<br>付完把「付款成功」畫面截圖傳到官方 LINE 🌿';
    box.innerHTML = '<p class="pi-t">LINE Pay 付款　' + tot + '</p>' +
      '<img class="pi-qr" src="' + PAYINFO.linepayQR + '" alt="LINE Pay 收款條碼" onerror="this.replaceWith(Object.assign(document.createElement(\'p\'),{className:\'pi-n\',textContent:\'（條碼圖片還沒放上來）\'}))">' +
      '<p class="pi-n">用手機報名的話：長按條碼存到相簿，打開 LINE →「錢包」→「掃描」→ 右上角從相簿選這張圖</p>';
    box.hidden = false;
  } else {
    msg.innerHTML = '我們已經收到妳的報名資料。<br>請加入官方 LINE，Kimi 會在 LINE 上跟妳確認場次與付款方式。';
  }
}
document.addEventListener('click', function (e) {
  if (e.target.id === 'piCopy') {
    var v = document.getElementById('piAcc').textContent.replace(/[^\d]/g, '');
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast('帳號已複製'); }, function () { toast('請長按帳號複製'); });
  }
  if (e.target.id === 'l5Btn') {
    var inp = document.getElementById('l5In'), v = (inp.value || '').trim(), b = e.target;
    if (!/^\d{5}$/.test(v)) { toast('後五碼是 5 個數字喔'); inp.focus(); return; }
    b.disabled = true; b.textContent = '送出中…';
    var who = S.lastSign || {};
    fetch(APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ action: 'last5', name: who.name || '', phone: who.phone || '', last5: v, submittedAt: new Date().toISOString() }) })
      .then(function () { trk('submit_last5', {}); document.querySelector('.pi-l5').innerHTML = '<p class="pi-ok">已收到後五碼 ' + v + '，對完帳會在 LINE 通知妳 ✓</p>'; document.getElementById('l5Msg').remove(); })
      .catch(function () { b.disabled = false; b.textContent = '送出'; toast('送出失敗，請直接在官方 LINE 告訴我們後五碼'); });
  }
});

// ---- 作品、評價 ----
function fillCommon() {
  document.querySelectorAll('[data-works]').forEach(function (e) {
    var n = +e.dataset.works || 9; if (n === 8) n = 9;
    e.innerHTML = [1, 6, 9, 2, 5, 7, 3, 4, 8].slice(0, n).map(function (i) { return '<img src="img_sq/gallery' + i + '.jpg" alt="學生作品" loading="lazy">'; }).join('');
  });
  document.querySelectorAll('[data-reviews]').forEach(function (e) {
    e.innerHTML = REVIEWS.slice(0, +e.dataset.reviews || 3).map(function (r) { return '<div class="rv"><div class="stars" aria-label="五星好評">★★★★★</div><p>' + r.text + '</p><small>— ' + r.who + '</small></div>'; }).join('');
  });
  document.querySelectorAll('img[data-src]').forEach(function (e) { e.src = IMG + e.dataset.src; });
  document.querySelectorAll('[data-icon]').forEach(function (e) { e.innerHTML = ICONS[e.dataset.icon]; });
}

// ---- 啟動 ----
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-top]').forEach(function (e) { e.outerHTML = (window.TOPBAR || topbar)(e.dataset.top === 'sub'); });
  document.querySelector('.app').insertAdjacentHTML('beforeend', navbar() + drawer());
  fillCommon();
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go],[data-menu],[data-close],[data-login],[data-soon],[data-back],[data-city],[data-si],[data-add],[data-q],[data-del],[data-pay],[data-submit],[data-inst]');
    if (!t) return;
    if (t.tagName === 'A' && t.hasAttribute('data-login')) e.preventDefault();
    var d = t.dataset;
    if (d.go) go(d.go);
    else if ('menu' in d) document.body.classList.add('dopen');
    else if ('close' in d) document.body.classList.remove('dopen');
    else if ('login' in d) go('me');
    else if ('soon' in d) toast('即將推出，敬請期待');
    else if ('back' in d) go(S.page === 'course' ? 'shop' : 'home');
    else if (d.city) { S.city = d.city; S.sess = null; renderPick(); }
    else if (d.si != null) { var ns = document.querySelector('[data-dates]')._list[+d.si]; S.sess = S.sess === ns ? null : ns; renderPick(); trk('select_session', { course: S.k, city: S.city }); }
    else if ('add' in d) { addToCart(); trk('add_to_cart', { course: S.k }); }
    else if (d.q) { var x = S.cart[+d.i]; if (x.k === 'teacher' || x.k === 'coach' || x.free) return; x.qty = Math.max(1, Math.min(x.prod ? (x.prod.stock || 9) : 4, x.qty + (+d.q))); updateCount(); renderCart(); }
    else if (d.del) { var dx = S.cart.splice(+d.del, 1)[0]; if (dx && dx.k === 'teacher') S.cart = S.cart.filter(function (y) { return !y.free; }); updateCount(); renderCart(); }
    else if (d.inst) { S.inst = S.inst === +d.inst ? 0 : +d.inst; renderCkPay(); trk('select_installment', { n: +d.inst }); }
    else if (d.pay) { if (S.pay === d.pay && S.payPicked) S.payPicked = 0; else { S.pay = d.pay; S.payPicked = 1; } renderCart(); /* 2026-12-05 Kimi：再點一次取消 */ trk('select_payment', { method: d.pay }); }
    else if ('submit' in d) {
      var courses = S.cart.filter(function (x) { return !x.prod; });
      if (courses.length) {
        var nm = (document.getElementById('suName').value || '').trim(), ph = (document.getElementById('suPhone').value || '').trim(), ln = (document.getElementById('suLine').value || '').trim();
        if (!nm || !ph || !ln) { toast('姓名、手機、LINE 名稱都要填寫喔'); document.getElementById('suName').focus(); return; }
        // 2026-12-05：報名人手機也檢查格式（之前只檢查同行者），存成純數字
        ph = ph.replace(/\D/g, '');
        if (!/^09\d{8}$/.test(ph)) { toast('手機號碼格式是 09 開頭共 10 碼'); var pi = document.getElementById('suPhone'); pi.focus(); pi.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
        var badC = document.querySelector('[data-compform] input'), cOk = true;
        S.cart.forEach(function (x, i) { (x.comp || []).forEach(function (c, j) { if (!cOk) return; if (!c.n.trim()) { cOk = false; badC = document.querySelector('[data-cmp="' + i + '-' + j + '-n"]'); } else if (c.p.trim() && !/^09\d{8}$/.test(c.p.replace(/\D/g, ''))) { cOk = false; badC = document.querySelector('[data-cmp="' + i + '-' + j + '-p"]'); } }); });
        if (!cOk) { toast('請填好每位同行者的姓名；有留手機的話，格式是 09 開頭 10 碼'); if (badC) { badC.focus(); badC.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return; }
        if (!S.payPicked) { toast('請選擇付款方式'); return; }
        var PAYL = { transfer: '轉帳', linepay: 'LINE Pay 掃碼', installment: '中租分期', card: '信用卡' };
        var l5 = '';
        if (S.pay === 'transfer') { l5 = (document.getElementById('ckL5') || {}).value || ''; l5 = l5.trim(); if (!/^\d{5}$/.test(l5)) { toast('轉帳完成後，請填帳號後五碼（5 個數字）'); var li = document.getElementById('ckL5'); if (li) { li.focus(); li.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return; } }
        if (S.pay === 'installment' && !S.inst) { toast('請選擇想分幾期'); var pb = document.getElementById('ckPay'); if (pb) pb.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
        if (S.pay === 'linepay' && !(document.getElementById('ckLp') || {}).checked) { toast('LINE Pay 付款完成後，請勾選「我已完成付款」'); return; }
        var payNow = S.pay; S.lastSign = { name: nm, phone: ph };
        var btn = document.getElementById('ckBtn'); btn.disabled = true; btn.textContent = '送出中…';
        var useW = S.ckWC || 0;
        var items = courses.map(function (x) { var s = x.s || {}; return { name: C(x.k).short + (x.free ? '（兩日進階班贈送）' : ''), detail: (x.k === 'coach' ? '開課陪跑計劃（單買・3 個月）' : s.flex ? '時間另約' : (s.location || '') + ' ' + dateLabel(s) + (s.time ? ' ' + s.time : '')) + '・' + x.qty + ' 人' + tTag(x) + compTag(x), companions: compList(x), k: x.k, qty: x.qty, price: x.price, sid: s.id || null, date: s.date || '', location: s.location || '', time: s.time || '' }; });
        var ord = null;
        function post(o) { return fetch(APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(o) }); }
        // 一筆一筆送，避免同時寫入同一列；轉帳的話每筆報名再補上後五碼
        (window.memPlace ? memPlace({ kind: 'course', items: items, amount: S.ckAmt, use_welcome: useW, pay_method: PAYL[S.pay] || S.pay, last5: l5, name: nm, phone: ph, line_name: ln }) : Promise.resolve(null)).then(function (r) { ord = r; }).then(function () {
        var tag = (ord && ord.discount ? '｜會員折' + ord.discount : '') + (ord && ord.order_no ? '｜' + ord.order_no : '');
        // 2026-12-05：會員折價券寫進課程「報名費」，試算表／工作台營業額才會對；2026-12-08 起一堂課折一張（100）
        var dLeft = ord && ord.discount ? ord.discount : 0;
        return courses.reduce(function (p, x, xi) {
          var fee = x.k === 'teacher' || x.k === 'coach' || x.free ? x.price * x.qty - (x.credit || 0) : undefined;
          if (dLeft && !x.free && x.qty < 2 && x.price * x.qty - (x.credit || 0) >= 100) { fee = (fee == null ? x.price * x.qty : fee) - 100; dLeft -= 100; }
          var s = x.s || {}, rng = s.endDate && s.endDate !== s.date;
          if (x.k === 'coach') s = { flex: 0, date: '', location: '線上', time: '' };
          var payload = { course: x.k === 'online' ? 'beginner' : x.k, session: x.k === 'coach' ? '開課陪跑計劃' : s.flex ? '時間另約' : rng ? s.date + '~' + s.endDate : s.date,
            dateLabel: x.k === 'coach' ? '開課陪跑計劃（單買・3 個月）' : s.flex ? '時間另約' : dateLabel(s), location: s.location || (x.k === 'online' ? '線上' : ''), time: s.time || '',
            name: nm, phone: ph, lineName: ln, partySize: x.qty + '人', paymentMethod: (PAYL[S.pay] || S.pay) + (payNow === 'installment' && S.inst ? S.inst + '期' : '') + (payNow === 'linepay' ? '（已勾選付款完成）' : '') + tTag(x).replace(/・/g, '｜') + tag,
            fee: fee,
            companions: compTag(x).replace('・同行：', '') || undefined, submittedAt: new Date().toISOString(),
            enrollId: ord && ord.enrollments ? ord.enrollments[xi] || null : null };
          return p.then(function () { return post(payload); }).then(function () { if (l5) return post({ action: 'last5', name: nm, phone: ph, last5: l5, submittedAt: new Date().toISOString() }); });
        }, Promise.resolve()); }).then(function () {
          document.querySelector('[data-pg="done"] h1').textContent = '報名完成';
          document.getElementById('dnNo').textContent = nm + '，謝謝妳的報名 🌿' + (ord && ord.order_no ? '\n編號 ' + ord.order_no : ''); // 2026-12-05 Kimi：編號自己一行
          // 2026-12-05 Kimi：「加入官方 LINE」按鈕夾在兩段文字中間（上：已收到；下：接下來在 LINE 做什麼）
          var m1 = payNow === 'transfer' ? '<span class="ph">已收到妳的報名和轉帳後五碼 <b>' + l5 + '</b></span>'
            : payNow === 'linepay' ? '已收到妳的報名。' : '我們已經收到妳的報名資料';
          var m2 = payNow === 'transfer' ? '<span class="ph">Kimi 對完帳</span><span class="ph">會在官方 LINE 跟妳確認 🌿</span>'
            : payNow === 'linepay' ? '<span class="ph">請把 LINE Pay「付款成功」畫面</span><span class="ph">截圖傳到官方 LINE，</span><br><span class="ph">Kimi 確認後會回覆妳 🌿</span>'
            : '請主動私訊我！<br><span class="ph">Kimi 會跟您核對分期方式</span>'; // 2026-12-05 Kimi 指定文字
          document.getElementById('dnMsg').innerHTML = m1;
          var dm2 = document.getElementById('dnMsg2'); if (dm2) { dm2.innerHTML = m2; dm2.hidden = false; }
          document.getElementById('dnList').innerHTML = courses.map(function (x) { return '<div><span>' + C(x.k).short + (x.free ? '（贈送）' : x.addon ? '＋陪跑計劃' : '') + '<small>' + (x.k === 'coach' ? '3 個月陪跑' : x.s && x.s.date ? '<span class="ph">' + dateLabel(x.s) + '</span> <span class="ph">' + (x.s.time || '') + '</span>' : '時間另約') + '</small></span><span>' + x.qty + ' 人</span></div>'; }).join('') +
            (ord && ord.discount ? '<div><span>會員折價券</span><span>− ' + money(ord.discount) + '</span></div>' : '') + (ord ? '<div><span>實付</span><span>' + money(ord.total) + '</span></div>' : '');
          document.getElementById('dnLine').hidden = false;
          // 報名零基礎（沒報兩日進階班）→ 完成頁邀請下一步：兩日進階班
          var du = document.getElementById('dnUp'), isB = courses.some(function (x) { return (x.k === 'beginner' || x.k === 'online') && !x.free; }), hasT = courses.some(function (x) { return x.k === 'teacher'; });
          if (du) { du.hidden = !(isB && !hasT); du.innerHTML = '<small>NEXT STEP・進階</small><b>上完課，想把作品畫得更美？</b><p>上完初階班 2 週內報名「兩日進階班：職人研修」，兩日進階班原價 <s>$26,800</s>，<b>只要 $25,000</b>。先好好享受這堂課，畫完再決定就好 🌿</p><button class="btn ghost full" data-go="course:advanced">看兩日進階班</button>'; }
          var dp = document.getElementById('dnPay'); if (dp) dp.hidden = true; var dn = document.getElementById('dnNote'); if (dn) dn.hidden = true;
          trk('sign_up', { method: payNow, courses: courses.length });
          S.cart = []; S.l5 = ''; S.payPicked = 0; S.inst = 0; ckClear(); updateCount(); go('done');
        }).catch(function () { toast('送出失敗，請稍後再試，或直接私訊官方 LINE 報名'); })
          .then(function () { btn.disabled = false; renderCart(); });
        return;
      }
      var no = 'IMK' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + String(Math.floor(Math.random() * 900) + 100);
      var tot = document.querySelector('[data-total]').textContent;
      document.getElementById('dnNo').textContent = '訂單編號 ' + no;
      var dm2s = document.getElementById('dnMsg2'); if (dm2s) dm2s.hidden = true; var dls = document.getElementById('dnLine'); if (dls) dls.hidden = true;
      document.getElementById('dnList').innerHTML = S.cart.map(function (x) { return '<div><span>' + (x.prod ? x.prod.name + '<small>' + x.opt + '</small>' : C(x.k).short) + '</span><span>× ' + x.qty + '　' + money(x.price * x.qty) + '</span></div>'; }).join('') + '<div><span>合計（含運）</span><span>' + tot + '</span></div>';
      var du2 = document.getElementById('dnUp'); if (du2) du2.hidden = true;
      S.cart = []; updateCount(); go('done');
    }
  });
  var h = location.hash.slice(1) || 'home';
  try { history.replaceState({ y: 0 }, '', '#' + h); } catch (e) {}
  go(h, true);
  // 滑回上一頁／下一頁時，切到那一頁並回到原本捲到的位置
  window.addEventListener('popstate', function (e) {
    // 2026-12-05：陪跑頁開著時按上一頁／左滑 → 只關掉陪跑頁，留在原本的課程頁
    var cm = document.getElementById('cop');
    if (window._copBack) { window._copBack = 0; return; }
    if (cm && !cm.hidden) { cm.hidden = true; document.body.style.overflow = ''; return; }
    go(location.hash.slice(1) || 'home', true);
    var y = e.state && e.state.y; if (y) setTimeout(function () { window.scrollTo(0, y); }, 30);
  });
  loadLiveSessions(function () { if (window.renderUpcoming) renderUpcoming(); if (S.page === 'course') renderPick(); if (S.page === 'cart') renderCart(); });
});

// 選單：全部課程預設收起，點一下展開／收起
document.addEventListener('click', function (e) {
  // 2026-11-28 Kimi：整行（箭頭以外）點了都跳到全部課程，只有箭頭負責展開
  var row0 = e.target.closest('.drw-acc');
  if (row0 && !e.target.closest('[data-acc]') && !e.target.closest('.drw-acc-t')) { row0.querySelector('.drw-acc-t').click(); return; }
  var t = e.target.closest('[data-acc]'); if (!t) return;
  var row = t.closest('.drw-acc') || t, open = row.classList.toggle('open'); t.setAttribute('aria-expanded', open);
});

// 場次改讀「imikdots 後台 → 排課」（2026-11-24）：直接讀資料庫，比較快；讀不到或後台還沒排課，才照舊讀 Google 試算表
(function () {
  var sheetLoad = window.loadLiveSessions;
  window.loadLiveSessions = function (cb) {
    if (typeof SB_URL === 'undefined' || !SB_URL || !SB_KEY) return sheetLoad(cb);
    var t = new Date(Date.now() - 864e5), from = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    fetch(SB_URL + '/rest/v1/sessions?select=id,course,date,end_date,time_start,time_end,location&status=eq.' + encodeURIComponent('開放') + '&date=gte.' + from + '&order=date,time_start',
      { headers: { apikey: SB_KEY } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows) || !rows.length) throw 0;
        var out = { beginner: [], teacher: [] };
        rows.forEach(function (r) {
          var o = { id: r.id, date: r.date, location: r.location, time: r.time_start + '－' + r.time_end };
          if (r.end_date && r.end_date !== r.date) o.endDate = r.end_date;
          (out[r.course] || out.beginner).push(o);
        });
        SESSIONS.beginner = out.beginner; SESSIONS.teacher = out.teacher;
        if (cb) cb();
      })
      .catch(function () { sheetLoad(cb); });
  };
})();

// 課程階段標誌：把頁面上 data-stg 的空格子填成 萌芽／綻放／成林（2026-11-26）
(function () {
  function fill() { [].forEach.call(document.querySelectorAll('i[data-stg]'), function (e) { var k = e.getAttribute('data-stg'); e.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + STG_SVG[k] + '</svg>' + STG_TXT[k]; e.removeAttribute('data-stg'); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();


// 兩日場次格子：像兩個一般日期格接在一起「12月 23 週三 ～ 12月 24 週四」（2026-11-27 Kimi）
// 2026-12-05 Kimi：改成一格「1月／9–10／六・日」，不重複寫兩次月份和「週」
function dt2Html(s) {
  var a = s.date.split('-'), b = s.endDate.split('-'), wk = function (p) { return '日一二三四五六'[new Date(+p[0], +p[1] - 1, +p[2]).getDay()]; };
  var mo = a[1] === b[1] ? (+a[1]) + '月' : (+a[1]) + '–' + (+b[1]) + '月';
  return '<small>' + mo + '</small><b>' + (+a[2]) + '<i class="dsep">–</i>' + (+b[2]) + '</b><span>' + wk(a) + '・' + wk(b) + '</span>';
}
// 早午晚班前面加 emoji：☀️ 早班、🍵 午班、🌙 晚班（2026-11-27 Kimi；不動正式網站 data.js 的 slotName）
function slotEmo(t) { var n = slotName(t); return ({ '早班': '☀️', '午班': '🍵', '晚班': '🌙' }[n] || '') + n; }
// 初階班不含下午茶了（2026-11-27 Kimi；不動正式網站 data.js）
(function () { var b = window.COURSES && COURSES.beginner; if (!b) return;
  if (b.chips) b.chips = b.chips.filter(function (x) { return x.indexOf('下午茶') < 0; });
  b.chips = ['新手友善', '贈送工具大禮包', '10 件作品', '終生問答']; // 2026-11-28 Kimi：初階班標籤改這四個
  if (b.perks) b.perks = b.perks.filter(function (x) { return x.indexOf('含下午茶') < 0; }); })();
// 「三種課程怎麼選？」改成點了才彈出來的頁面（2026-11-27 Kimi：全部課程頁一進來只看到乾淨的課程）
(function () {
  function init() {
    var m = document.getElementById('cmpo'); if (!m) return;
    if (m.parentNode !== document.body) document.body.appendChild(m);
    function close() { m.hidden = true; document.body.style.overflow = ''; }
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-cmpo]')) { m.hidden = false; m.scrollTop = 0; document.body.style.overflow = 'hidden'; return; }
      if (e.target.closest('[data-cmpx]')) { close(); return; }
      if (e.target.closest('#cmpo [data-go]')) close();
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

// 課程頁：分頁籤、展開／收合（2026-11-27 Kimi，參考 Hahow）
(function () {
  function dtOn(id) { document.querySelectorAll('.dtab button').forEach(function (b) { b.classList.toggle('on', b.dataset.dtab === id); }); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-acc]'); if (a) { a.parentElement.classList.toggle('on'); return; }
    var r = ev.target.closest('[data-ir],[data-un]'); if (r) { r.parentElement.classList.toggle('on'); return; }
    var wl = ev.target.closest('[data-wall]'); if (wl) { var wg = wl.previousElementSibling; wg.classList.toggle('all'); wl.textContent = wg.classList.contains('all') ? '收起' : '看更多作品'; if (!wg.classList.contains('all')) wl.parentElement.scrollIntoView({ block: 'start' }); return; }
    var ua = ev.target.closest('[data-uall]'); if (ua) { var us = ua.closest('section').querySelectorAll('.un'), all = [].every.call(us, function (u) { return u.classList.contains('on'); }); us.forEach(function (u) { u.classList.toggle('on', !all); }); ua.textContent = all ? '全部展開' : '全部收起'; return; }
    var m = ev.target.closest('[data-clm]'); if (m) { var c = m.parentElement; c.classList.toggle('open'); m.textContent = c.classList.contains('open') ? '收起' : '查看更多'; if (!c.classList.contains('open')) c.scrollIntoView({ block: 'start' }); return; }
    var t = ev.target.closest('[data-dtab]'); if (t) {
      var sec = document.getElementById(t.dataset.dtab); if (!sec) return;
      if (sec.classList.contains('acc')) sec.classList.add('on');
      var nav = t.parentElement, y = sec.getBoundingClientRect().top + window.scrollY - 64 - nav.offsetHeight - 6;
      window.scrollTo({ top: y, behavior: 'smooth' }); dtOn(t.dataset.dtab);
    }
  });
  var tick = 0;
  window.addEventListener('scroll', function () {
    if (tick) return; tick = 1;
    requestAnimationFrame(function () {
      tick = 0; var nav = document.querySelector('[data-pg="course"]:not([hidden]) .dtab'); if (!nav || !nav.offsetParent) return;
      var lim = 64 + nav.offsetHeight + 20, cur = null;
      nav.querySelectorAll('[data-dtab]').forEach(function (b) { var e = document.getElementById(b.dataset.dtab); if (e && e.getBoundingClientRect().top <= lim) cur = b.dataset.dtab; });
      if (cur) dtOn(cur); else dtOn(nav.querySelector('[data-dtab]').dataset.dtab);
    });
  }, { passive: true });
})();

// 課程頁報名步驟標題（01 選擇地區…）：數字做成深綠圓圈、標題放大加深，主次比較清楚（2026-11-27 Kimi）
(function () {
  function fix(root) {
    root.querySelectorAll('.lbl:not(.stp)').forEach(function (p) {
      var m = p.textContent.match(/^0?(\d+)　(.*)$/); if (!m) return;
      p.classList.add('stp'); p.innerHTML = '<i>' + m[1] + '</i><span>' + p.innerHTML.replace(/^0?\d+　/, '') + '</span>';
    });
  }
  function start() {
    var pg = document.querySelector('[data-pg="course"]'); if (!pg) return;
    fix(pg); new MutationObserver(function () { fix(pg); }).observe(pg, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// 課堂紀錄相簿：點照片放大（2026-11-27 Kimi）
document.addEventListener('click', function (ev) {
  if (!window.ZOOM_ON) return; // 2026-11-27 Kimi：圖片先不要點了放大，要開回來把 ZOOM_ON 設成 true
  var z = ev.target.closest('[data-zoom]');
  var bx = document.getElementById('zbox');
  if (z) { if (!bx) { bx = document.createElement('div'); bx.id = 'zbox'; bx.className = 'zbox'; bx.innerHTML = '<img alt="">'; document.body.appendChild(bx); bx.addEventListener('click', function () { bx.hidden = true; }); } bx.querySelector('img').src = z.src; bx.hidden = false; }
});

// 2026-11-27 Kimi 更正舊評價地區（首頁評價用 data.js 的 REVIEWS；只在新網站這裡改，不動正式網站 data.js）
(function () {
  if (typeof REVIEWS === 'undefined' || !REVIEWS.forEach) return;
  REVIEWS.forEach(function (r) {
    if (/^非常喜歡自己做的成品|^謝謝老師今天的療癒時光/.test(r.text)) r.who = '高雄 初階班同學';
    if (/^美麗的老師/.test(r.text)) r.who = '台中 初階班同學';
    r.who = String(r.who || '').replace('零基礎班', '初階班'); // 2026-11-28 Kimi：全站統一叫初階班
  });
})();

// 2026-12-07 Kimi：常見問題精簡版：只放學員真的常問的，語氣自然，不刻意「破除疑慮」。分 初階班／報名與開班／兩日進階班／開課陪跑。
// 首頁只放 4 題（A.html .hqa），其他都在這頁。課程頁自己的 BEGINNER_QA、TEACHER_QA 另外放。
var FAQ_DOUBTS = {
  course: [
    ['初階班', '初階班有含材料嗎？', '有。上課用的材料和工具都在「工具大禮包」裡：講義、13 支工具筆、9 色顏料、卡紙、收納盒和小畫架。下課後整組帶回家，還能再畫 10 件作品。'],
    ['初階班', '需要帶什麼東西嗎？', '什麼都不用帶，人來就好！怕餓的話歡迎帶點零食飲料。'],
    ['初階班', '完全沒有基礎，3.5 小時真的學得會嗎？', '可以。初階班本來就是為沒有美術基礎的人設計的，不用會畫線稿，也不是照模板描。我會從怎麼點、怎麼排一步一步帶，3.5 小時剛好學會基本功，完成一幅 15cm 的作品帶回家。'],
    ['初階班', '線上課怎麼上？', '材料包會先寄到家，上課時間用 LINE 跟你約。上課時透過視訊跟著我一起畫，有問題當下就可以問。線上課 1 人就開班，每人 $3,333，含材料包和運費。'],
    ['初階班', '上完初階班，還能繼續學嗎？', '可以接著上「兩日進階班」，學大幅構圖、多種材質和進階技法，兩天完成 4 件作品。上完初階班 2 週內報名，原價 $26,800 只要 $25,000。'],
    ['報名與開班', '幾個人才會開班？', '台中班和線上課 1 人就開班。台中以外的縣市滿 3 人開班，每班最多 6 人。人數不足的話，最晚開課前一週會通知你，可以全額退費，也可以延期或轉讓。'],
    ['報名與開班', '外縣市有課嗎？', '有。除了台中，也會在台北、新北、桃園、新竹、高雄開課，各地上課地點寫在「聯繫我」頁。不方便出門的話，也可以選線上課。'],
    ['報名與開班', '找不到適合的時間怎麼辦？', '歡迎<a href="https://lin.ee/5rqtuQw" target="_blank" rel="noopener">私訊官方LINE</a>許願！告訴我你想上的地區和方便的時間，湊到人數就幫你開一班。'],
    ['報名與開班', '兩個人一起報名有優惠嗎？', '初階班兩人同行，每人 $3,333（兩人 $6,666）。'],
    ['報名與開班', '報名後臨時不能來怎麼辦？', '可以延期補課，或轉讓給朋友。因個人因素無法參加的話，恕不退費。'],
    ['兩日進階班', '兩日進階班可以分期嗎？', '可以，用中租零卡分期，不需要信用卡，可以分 3～24 期。結帳時選「分期」就看得到每期金額，送出報名後我會在官方 LINE 傳申請連結給你。'],
    ['兩日進階班', '可以刷卡嗎？', '可以用 LINE Pay 刷卡，但 LINE Pay 要一次付清。想分期的話，可以刷卡後自己跟發卡銀行申請分期。'],
    ['兩日進階班', '沒上過初階班可以報嗎？', '可以。初階班和兩日進階班一起報名，初階班免費送，先上初階班再上兩日進階班。上過其他老師的初階班也可以直接報，我會送一堂「線上初階回訓」。'],
    ['兩日進階班', '材料要另外買嗎？', '不用。4 件作品的材料、專業筆刷和構圖工具都幫你備齊，顏料無限用到飽。只要自備「平頭筆」和「點珠筆」。'],
    ['兩日進階班', '上完會有證書嗎？', '兩日進階班沒有證書。參加「開課陪跑計劃」並結業，才會拿到師資結業證書。'],
    ['開課陪跑', '上完兩日進階班，可以自己開課嗎？', '兩日進階班是讓你把作品畫得更好，不包含教學授權。想開課的話，可以參加「開課陪跑計劃」：教材授權、4 次一對一線上會議、開課懶人工具包，結業後拿到師資結業證書。'],
    ['開課陪跑', '陪跑計劃怎麼報名？', '報兩日進階班時一起加購，只要 $13,000；上完兩日進階班之後再報名，單買是 $16,800。']
  ]
};
// 2026-12-04 Kimi：商品相關 QA 等商店上線再放（放回時把這組搬回 FAQ_DOUBTS.shop）
var FAQ_SHOP_LATER = {
  shop: [
    ['原創畫作', '原創畫作寄送時會不會壓壞？', '原創畫作會特別包裝，付款確認後約 5～7 個工作天出貨。收到時如果有瑕疵，請在 7 天內拍照私訊官方 LINE，我們會負責更換或退款。'],
    ['退換與客製', '收到後不喜歡，可以退嗎？', '可以。商品享有收到後 7 天的鑑賞期，期間內可以申請退貨，不需要說明理由；退回的商品請保持完整，包含配件、贈品和原包裝。依你指定內容客製的商品除外。'],
    ['退換與客製', '想送人，可以客製嗎？', '可以私訊官方 LINE 跟我們聊想要的樣子，製作前會先跟你確認內容。客製商品依法不適用 7 天鑑賞期。'],
    ['聯名合作', '聯名商品為什麼要跳到別的頁面買？', '聯名商品是和「在裡面 beinside」合作的團購，點選後會到團購頁下單，價格比原價優惠，多數商品免運。']
  ]
};
(function () {
  var box = document.querySelector('[data-pg="faq"] .dq'); if (!box) return;
  function list(L) { var g = ''; return L.map(function (x) { var head = x[0] !== g ? '<p class="dqg">' + x[0] + '</p>' : ''; g = x[0]; return head + '<details class="dqc"><summary>' + x[1] + '</summary><p>' + x[2] + '</p></details>'; }).join(''); }
  if (!FAQ_DOUBTS.shop) { box.innerHTML = '<div class="dql">' + list(FAQ_DOUBTS.course) + '</div>'; return; }
  box.innerHTML = '<div class="dqtab"><button class="on" data-dq="course">課程相關</button><button data-dq="shop">商品相關</button></div>' +
    '<div class="dql" data-dql="course">' + list(FAQ_DOUBTS.course) + '</div><div class="dql" data-dql="shop" hidden>' + list(FAQ_DOUBTS.shop) + '</div>';
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dq]'); if (!b) return;
    box.querySelectorAll('[data-dq]').forEach(function (x) { x.classList.toggle('on', x === b); });
    box.querySelectorAll('[data-dql]').forEach(function (x) { x.hidden = x.getAttribute('data-dql') !== b.getAttribute('data-dq'); });
  });
})();
