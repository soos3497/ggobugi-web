/* 꼬북이 웹 — 6 중재 ① 환자·목표 확인 (2026-12-10)
   위: 앞 단계 내용 확인(진단·증상·문제 목록·제한·위험신호·중요한 활동 → 목표 → 초기 측정값). 보이는 글자를 눌러 바로 고치고 되돌림.
   아래: 문제와 목표의 임상추론 카드 — 환자의 주요 호소마다 치료사 판단 → 문제 분석(ICF) → 중재 방향 → 목표.
   - 앞 단계 원본은 바꾸지 않음. 글 7칸은 원래 자리(ix.t1.vals·edited)에, 문제·목표·측정값 칸은 ix.t1.ov[칸] = {v 고친 값, b 고칠 때의 앞 단계 값} 에 저장
   - 위에서 고친 값은 카드에도 바로 바뀜(data-m 이 data-e 를 따라감)
   - [확인 완료] 때의 내용을 ix.t1.crSnap 에 적어 두고, 달라진 곳을 '이전 → 지금' 으로 보여 줌(카드에서 고친 것 포함)
   - 카드 저장: ix.t1.cr.rows[]. 아무것도 고치지 않은 환자는 4-1 문제목록으로 자동 정리해서 보여 주기만 함
   - rows[].goals / ivs / m 이 null 이면 '관련 문제(probs)' 로 자동 연결
   - 원래 있던 11칸(#ixT1)은 지우지 않고 숨겨 둠(예전에 고친 목표·측정값 글이 있을 때만 아래에 보임) */
(function () {
  'use strict';
  if (window.__ggobugiIxCheck) return; window.__ggobugiIxCheck = true;
  var DEMO_ID = 'kmsdemo', DEMO_FILE = 'web/demo/kms-demo.json', DEMO_CARD = '6ulud7k';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var lines = function (t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
  var squash = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  function St() { try { return window.ptIxState(); } catch (e) { return null; } }
  function save() { try { window.ptIxSave(); } catch (e) { } }
  function val(n) { try { return String(qOne(n) || '').trim(); } catch (e) { return ''; } }
  function probs() { try { return (typeof ptLastProblems !== 'undefined' && ptLastProblems) || []; } catch (e) { return []; } }
  function curId() { var v = null; try { v = sessionStorage.getItem('ggobugi_web_cur'); return JSON.parse(v); } catch (e) { return v; } }

  /* ---------- 앞 단계에서 읽기 ---------- */
  /* cells: [[칸 이름, 앞에 붙는 말, 앞 단계 값]] — 칸마다 따로 고칠 수 있음 */
  function measures() {
    var a = [], u = function (v, x) { return v === '' || v == null ? '' : v + x; };
    var one = function (k, label, v, cat) { a.push({ k: k, label: label, cat: cat, cells: [['v', '', v]] }); };
    var two = function (k, label, l, r, x, cat) { var m = { k: k, label: label, cat: cat, cells: [['r', '우', u(r, x)], ['l', '좌', u(l, x)]] }; a.push(m); return m; };
    var np = val('nowpain'), wp = val('worstpain');
    if (np || wp) a.push({ k: 'nrs', label: '통증 NRS', cat: 'pain', cells: [['now', '현재', u(np, '/10')], ['max', '최대', u(wp, '/10')]] });
    if (val('cva_mean')) one('cva', '전방머리자세 CVA', val('cva_mean') + '°', 'mobility');
    document.querySelectorAll('#romTable tbody tr').forEach(function (r) {
      var L = r.querySelector('[name="rom_l_arom"]'), R = r.querySelector('[name="rom_r_arom"]'); if (!L || !R) return;
      var l = L.value, rr = R.value, ref = parseFloat((r.cells[2] || {}).textContent); if (l === '' && rr === '') return;
      var mv = squash((r.cells[1] || {}).textContent).replace(/[A-Za-z].*$/, '').trim(), name = squash(r.cells[0].textContent) + ' ' + mv;
      var m = two('rom:' + name, name, l, rr, '°', 'mobility');
      m.off = ![l, rr].some(function (x) { return x !== '' && !isNaN(ref) && +x < ref; }); m.diff = l !== '' && rr !== '' ? Math.abs(l - rr) : 0; m.ref = ref;
      m.lack = isNaN(ref) || !ref ? 0 : Math.max(0, ref - Math.min(l === '' ? ref : +l, rr === '' ? ref : +rr)) / ref;
    });
    [['midtrap', '중부 등세모근'], ['lowtrap', '하부 등세모근'], ['serratus', '앞톱니근'], ['er', '어깨 가쪽돌림근']].forEach(function (h) {
      var l = val('hhd_' + h[0] + '_l'), r = val('hhd_' + h[0] + '_r'); if (l || r) two('hhd:' + h[0], h[1], l, r, ' kgf', 'strength');
    });
    document.querySelectorAll('#mmtTable tbody tr').forEach(function (tr) {
      var g = [].map.call(tr.querySelectorAll('select[name="mmt_grade"]'), function (s) { return s.value; });
      if (!g.some(function (x) { return x !== '' && x !== '5' && x !== 'NT'; })) return;
      var c = tr.cells[1], m = c && c.firstChild ? squash(c.firstChild.textContent) : ''; if (m) two('mmt:' + m, m + ' MMT', g[0] || '', g[1] || '', '', 'strength');
    });
    if (val('ccft_reps')) one('ccft', 'CCFT 유지', val('ccft_reps') + '회', 'motorcontrol');
    if (val('dnf_endurance')) one('dnf', '심부목굽힘근 지구력 DNF', val('dnf_endurance') + '초', 'motorcontrol');
    var base = [].map.call(document.querySelectorAll('[name^="plan_baseline_"]'), function (e) { return e.value || e.textContent; }).join(' ');
    var sb = base.match(/한발서기 좌 ([\d.]+)초 \/ 우 ([\d.]+)초/); if (sb) two('slb', '한발서기', sb[1], sb[2], '초', 'balance');
    try {
      var g = ptGaitBal();
      if (g.berg != null) one('bbs', 'BBS', g.berg + '/56', 'balance'); if (g.tug != null) one('tug', 'TUG', g.tug + '초', 'balance');
      if (g.speed != null) one('speed', '보행속도', g.speed + ' m/s', 'balance'); if (g.mwt6 != null) one('mwt6', '6MWT', g.mwt6 + ' m', 'balance');
    } catch (e) { }
    if (val('ndi_total')) one('ndi', 'NDI', val('ndi_total').replace(/\s/g, ''), 'activity');
    [['psfs_study', '공부'], ['psfs_phone', '스마트폰'], ['psfs_turn', '우측 후방 확인']].forEach(function (p) { if (val(p[0])) one(p[0], 'PSFS ' + p[1], val(p[0]) + '/10', 'activity'); });
    var seen = {}; /* 이름이 같은 행이 둘이면 칸이 섞이지 않게 */
    a.forEach(function (m) {
      seen[m.k] = (seen[m.k] || 0) + 1; if (seen[m.k] > 1) m.k += '#' + seen[m.k];
      m.cells = m.cells.map(function (c) { var key = 'm:' + m.k + ':' + c[0]; reg(key, m.label + (c[1] ? ' ' + c[1] : ''), c[2]); return { key: key, pre: c[1], v: now(key) }; });
      m.val = m.cells.map(function (c) { return (c.pre ? c.pre + ' ' : '') + (c.v || '-'); }).join(m.k === 'nrs' ? ' · ' : ' / ');
    });
    return a;
  }

  /* ---------- 이 화면에서 고친 값 ---------- */
  var SRC = {}, NAME = {};
  function reg(key, name, src) { SRC[key] = String(src == null ? '' : src); NAME[key] = name; }
  function ovs() { var S = St(); return (S && S.t1 && S.t1.ov) || {}; }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function t1k(key) { return key.indexOf('t:') === 0 ? key.slice(2) : ''; }
  function edited(key) { var S = St(), k = t1k(key); return k ? !!(S.t1.edited || {})[k] : has(ovs(), key); }
  function now(key) { var S = St(), k = t1k(key), o; if (k) return String((S.t1.vals || {})[k] || ''); o = ovs(); return has(o, key) ? o[key].v : SRC[key] || ''; }
  function t1box(k) { return document.querySelector('#ixT1 [data-t1="' + k + '"]'); }
  function setNow(key, v) {
    var S = St(), k = t1k(key), r;
    if (key.indexOf('j:') === 0) { r = own().filter(function (z) { return 'j:' + z.id === key; })[0]; if (r) r.judge = v; save(); return; }
    if (k) { var t = t1box(k); if (!t) return; t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); return; } /* 저장·② PICO 반영은 기록지가 함 */
    if (!S.t1.ov) S.t1.ov = {};
    if (v === SRC[key]) delete S.t1.ov[key]; else S.t1.ov[key] = { v: v, b: has(S.t1.ov, key) ? S.t1.ov[key].b : SRC[key] };
    save();
  }
  /* 글 7칸의 앞 단계 값: 기록지에는 [앞 단계에서 다시 가져오기]밖에 없으므로, 잠깐 다시 가져와 읽고 고친 글은 제자리에 돌려놓음 */
  var pulling = false, pulled = {};
  function sources() {
    var S = St(), b = document.getElementById('ixReimport'), id = curId() + '|' + (window.ptIxSourceHash ? window.ptIxSourceHash() : Date.now());
    if (pulled.id === id) return pulled.v; if (!b) return {};
    var V = Object.assign({}, S.t1.vals), E0 = Object.assign({}, S.t1.edited); pulling = true;
    try { b.click(); pulled = { id: id, v: Object.assign({}, S.t1.vals) }; }
    finally {
      pulling = false;
      Object.keys(E0).forEach(function (k) { if (!E0[k]) return; S.t1.vals[k] = V[k]; S.t1.edited[k] = true; var t = t1box(k); if (t) t.value = V[k]; });
      save();
    }
    return pulled.v;
  }
  function undo(key) {
    var S = St(), k = t1k(key);
    if (k) { var v = sources()[k] || '', t = t1box(k); S.t1.edited[k] = false; S.t1.vals[k] = v; if (t) t.value = v; }
    else if (S.t1.ov) delete S.t1.ov[key];
    save();
  }
  /* 누르면 고치는 글자 */
  function E(key, name, src, blk, ph) {
    var j = key.indexOf('j:') === 0; if (j || t1k(key)) NAME[key] = name; else reg(key, name, src);
    var v = j ? src : now(key), on = !j && edited(key);
    if (printing) return blk ? '<div class="pv">' + (esc(v) || '-') + '</div>' : esc(v) || '-';
    return '<span class="e' + (blk ? ' blk' : '') + (on ? ' on' : '') + '" data-e="' + esc(key) + '" contenteditable="plaintext-only" spellcheck="false" role="textbox"' + (blk ? ' aria-multiline="true"' : '') + ' aria-label="' + esc(name) + '" data-ph="' + esc(ph || (blk ? '앞 단계에 입력값 없음' : '-')) + '">' + esc(v) + '</span>' +
      (j ? '' : '<button type="button" class="rs" data-undo="' + esc(key) + '" aria-label="' + esc(name) + ' 되돌리기"' + (on ? '' : ' hidden') + '>↺ 되돌리기</button>');
  }
  /* 그 칸을 따라가는 글자. d: 고치지 않았을 때 보일 글 (없으면 앞 단계 값) */
  function M(key, d) { return '<span data-m="' + esc(key) + '"' + (d != null ? ' data-d="' + esc(d) + '"' : '') + '>' + esc(mText(key, d)) + '</span>'; }
  function mText(key, d) { return d != null && !edited(key) ? d : now(key) || '-'; }
  function mHtml(m) { return m.cells.map(function (c) { return (c.pre ? c.pre + ' ' : '') + M(c.key); }).join(m.k === 'nrs' ? ' · ' : ' / '); }
  function pname(t) { reg('p:' + t, '문제 이름 「' + t + '」', t); return now('p:' + t); }

  /* 4-2 목표 문장의 '정도(D)' 를 "처음값 → 목표값" 으로 나눔. 나눌 수 없으면 문장 그대로 */
  function goals() {
    var out = [], P = probs();
    document.querySelectorAll('#ptPlanGoals tbody.pt-icf-phase').forEach(function (tb) {
      var kind = tb.classList.contains('ltg') ? 'ltg' : 'stg', tx = function (s) { var e = tb.querySelector(s); return e ? squash(e.value || e.textContent) : ''; };
      var num = (tx('.pt-goal-num').match(/\d+/) || [''])[0], title = tx('.pt-gt-title'), D = tx('.pt-abc-part[data-k="D"] .pt-abc-text'); if (!D) return;
      var all = tb.textContent + ' ' + [].map.call(tb.querySelectorAll('textarea,input'), function (e) { return e.value; }).join(' ');
      var ns = {}; (all.match(/문제\s*\d+\.[^]*?에 연결/g) || []).forEach(function (s) { (s.match(/문제\s*\d+\./g) || []).forEach(function (x) { ns[+x.match(/\d+/)[0]] = 1; }); });
      var names = Object.keys(ns).map(function (n) { return (P[n - 1] || {}).title; }).filter(Boolean);
      var put = function (label, big) { out.push({ k: kind + num + '|' + label, kind: kind, head: (kind === 'stg' ? '단기 ' : '장기 ') + num, label: label || title, big: big, probs: names }); };
      var parts = D.split(/,\s*(?![^()]*\))/).map(function (p) { return p.trim().match(/^(.*?)\s*([\d.]+[^\s\d]*(?:\/\d+[^\s\d]*)?)에서\s*([\d.]+\S*?)\s*(이상|이하)으?로/); });
      if (parts.length && parts.every(Boolean)) parts.forEach(function (m) { put(m[1].replace(/\(오른쪽\)|오른쪽/, '(우)').replace(/\(왼쪽\)|왼쪽/, '(좌)').replace(/\s+\((우|좌)\)/, '($1)').replace(' AROM', ''), m[2] + ' → ' + m[3] + ' ' + m[4]); });
      else put('', D.replace(/(이상|이하)으?로$/, '$1'));
    });
    var seen = {};
    out.forEach(function (g) {
      seen[g.k] = (seen[g.k] || 0) + 1; var m = g.big.split(' → ');
      g.key = 'g:' + g.k + (seen[g.k] > 1 ? '#' + seen[g.k] : ''); g.from = m.length > 1 ? m[0] : '';
      reg(g.key, g.head + ' ' + g.label + ' 목표', m.length > 1 ? m.slice(1).join(' → ') : g.big); g.to = now(g.key);
    });
    return out;
  }
  /* 목표의 '처음' 값에 해당하는 측정값 칸 (측정값을 고치면 목표의 처음 값도 따라감) */
  var GM = { 'NRS': 'nrs', '스마트폰 사용 PSFS': 'psfs_phone', '공부 활동 PSFS': 'psfs_study' };
  function link(G, Ms) {
    G.forEach(function (g) {
      if (!g.from) return; var sd = (g.label.match(/\((우|좌)\)/) || [])[1], n = squash(g.label.replace(/\((우|좌)\)/, '')).replace(/ HHD$/, '');
      var m = Ms.filter(function (z) { return z.k === GM[n] || (z.label === n && (/ HHD/.test(g.label) ? z.k.indexOf('hhd:') === 0 : true)); })[0]; if (!m) return;
      var c = sd ? m.cells.filter(function (z) { return z.pre === sd; })[0] : m.k === 'nrs' || m.cells.length === 1 ? m.cells[0] : null; if (c) g.mk = c.key;
    });
    return G;
  }
  function fromHtml(g) { return g.from ? (g.mk ? M(g.mk, g.from) : esc(g.from)) + ' → ' : ''; }
  function bigText(g) { return (g.from ? (g.mk ? mText(g.mk, g.from) : g.from) + ' → ' : '') + g.to; }
  function prio() {
    return [].map.call(document.querySelectorAll('#ptPlanProblems .pt-priority-item'), function (tr) {
      var r = tr.querySelector('.pt-priority-reason'), s = tr.querySelector('select');
      return { title: squash(tr.querySelector('.pt-priority-problem').textContent).replace(/^\d+\.\s*/, ''), why: r && r.firstChild ? squash(r.firstChild.textContent) : '', rank: s ? s.value : '' };
    });
  }

  /* ---------- 카드 ---------- */
  function autoRows() {
    var P = prio();
    return probs().map(function (p, i) {
      var q = P.filter(function (x) { return x.title === p.title; })[0] || P[i] || {};
      return { id: 'p' + i, title: p.title, when: q.why || '', probs: [p.title], imp: '', limits: /activity|participation/.test(p.cat) ? squash(p.meaning) : '', up: '', dn: '', ivx: '', review: '', judge: '', goals: null, ivs: null, m: null, rank: +q.rank || i + 1 };
    }).sort(function (a, b) { return a.rank - b.rank; });
  }
  function rows() { var S = St(); return S && S.t1 && S.t1.cr && S.t1.cr.rows ? S.t1.cr.rows : autoRows(); }
  /* 처음 고칠 때 자동 정리를 저장본으로 바꿈 */
  function own() { var S = St(); if (!S.t1.cr) S.t1.cr = { rows: autoRows() }; return S.t1.cr.rows; }

  function resolve(r, D) {
    var has = function (arr) { return (arr || []).some(function (t) { return r.probs.indexOf(t) >= 0; }); };
    var cats = D.P.filter(function (p) { return r.probs.indexOf(p.title) >= 0; }).map(function (p) { return p.cat; });
    var x = {};
    x.goals = r.goals ? D.G.filter(function (g) { return r.goals.indexOf(g.k) >= 0; }) : D.G.filter(function (g) { return has(g.probs); });
    x.ivs = r.ivs ? D.C.filter(function (c) { return r.ivs.indexOf(c.id) >= 0; }) : D.C.filter(function (c) { return has(c.probs); });
    x.m = r.m ? D.M.filter(function (m) { return r.m.indexOf(m.k) >= 0; }) : D.M.filter(function (m) { return !m.off && cats.indexOf(m.cat) >= 0; }).sort(function (a, b) { return (b.diff || 0) - (a.diff || 0); }).slice(0, 6); /* 자동: 좌우 차이가 큰 것부터 */
    x.issues = []; /* 치료사가 적은 '검토할 것'(review)은 [고치기] 안에서만 보임. 여기는 자동으로 찾은 빈틈만 */
    if (!x.goals.length) x.issues.push('연결된 목표 없음'); else if (r.goals && x.goals.length < r.goals.length) x.issues.push('4-2 목표가 바뀜, 다시 연결');
    if (!D.C.length) { /* ③ 을 아직 안 만든 환자: 카드마다 되풀이하지 않고 위 막대에 한 번만 */ } else if (!x.ivs.length && !lines(r.ivx).length) x.issues.push('연결된 중재 없음'); else if (r.ivs && x.ivs.length < r.ivs.length) x.issues.push('③ 중재가 바뀜, 다시 연결');
    return x;
  }
  function data() { var S = St() || {}, Ms = measures(); return { P: probs(), G: link(goals(), Ms), M: Ms, C: S.cards || [] }; }

  /* ---------- 모양 ---------- */
  var CSS = [
    ':host{display:block}*{box-sizing:border-box}#r{font:400 15px/1.6 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1b1b1b;word-break:keep-all;overflow-wrap:anywhere}',
    'h3{font:700 18px/1.4 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1d3a6e;margin:24px 0 9px;display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline}h3 small{font:400 13.5px/1.5 "Noto Sans KR","Malgun Gothic",sans-serif;color:#5d5853}h3:first-child{margin-top:4px}',
    'button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid #1d3a6e;outline-offset:2px}',
    '.s{display:inline-block;border:1px solid #cfc9bf;background:#fff;color:#5d5853;font-size:12px;line-height:1.5;padding:0 7px;font-weight:400;white-space:nowrap}',
    'table{width:100%;border-collapse:collapse;background:#fff}td,th{border:1px solid #cfc9bf;padding:9px 14px;text-align:left;vertical-align:top}th{background:#f3f1ec;font-size:13.5px}',
    '.form>tbody>tr>th{width:190px;background:#fbf9f5;font-size:15px}.form th small{display:block;font-weight:400;font-size:12.5px;color:#5d5853}.form h5{margin:9px 0 1px}.form h5:first-child{margin-top:0}.wrap{overflow-x:auto}.pl td:first-child{white-space:nowrap;width:76px}.pl td:nth-child(2){width:33%}',
    '.e{display:inline-block;min-width:26px;white-space:pre-wrap;border-bottom:1px dashed #9aa3b2;cursor:text}.e.blk{display:block}.e:hover{background:#eef2f9}.e.on{background:#fff3da}.e:focus{outline:2px solid #1d3a6e;outline-offset:1px;background:#fff}.e:empty:before{content:attr(data-ph);color:#6a6f7a}.pv{white-space:pre-wrap}[hidden]{display:none!important}',
    '.rs{border:0;background:none;color:#8a5a00;font-size:12.5px;font-weight:700;padding:0 4px;white-space:nowrap}.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 16px}.sub{margin:14px 0 5px;font-size:15px;color:#1d3a6e;display:block;font-weight:700}.sub small{font-weight:400;font-size:13.5px;color:#5d5853;margin-left:8px}.me td,.me th,.nw{white-space:nowrap}.me details{margin-top:6px}.me details>div{padding:0 12px 12px}',
    '.cd{border:1px solid #cfc9bf;margin-bottom:10px;background:#fff}.hd{width:100%;border:0;background:#fff;text-align:left;display:grid;grid-template-columns:30px minmax(0,1fr) auto 16px;gap:12px;align-items:center;padding:12px 18px}.hd:hover{background:#faf8f3}.op>.hd{background:#eef2f9;border-bottom:1px solid #cfc9bf}',
    '.n{background:#1d3a6e;color:#fff;width:28px;height:28px;display:grid;place-items:center;font-weight:700}.hd b{font-size:17px}.hd small{display:block;font-size:14px;color:#5d5853}.kg{font-weight:700;color:#1d3a6e;text-align:right;max-width:300px}.ar{color:#1d3a6e;font-size:12px}',
    '.rv{display:inline-block;background:#fff3da;color:#6b4300;font-weight:700;font-size:13px;padding:0 8px}',
    '.jg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;padding:12px 18px;border-bottom:1px solid #e8e4dc;background:#fbf9f5}.jg b{color:#1d3a6e;white-space:nowrap}.jg span{white-space:pre-wrap}.ce{display:flex;justify-content:flex-end;padding:0 18px 14px}',
    'textarea{width:100%;font:400 15px/1.6 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1b1b1b;border:1px solid #9aa3b2;border-radius:0;padding:7px 11px;background:#fff;resize:none;overflow:hidden;display:block}::placeholder{color:#6a6f7a;opacity:1}',
    '.bt{border:1px solid #1d3a6e;background:#fff;color:#1d3a6e;font-weight:700;font-size:13.5px;padding:6px 13px;white-space:nowrap}.bt:hover{background:#eef2f9}.bt.f{background:#1d3a6e;color:#fff}.bt.d{border-color:#b3261e;color:#b3261e}',
    '.c3{display:grid;grid-template-columns:1.25fr 1fr .85fr}.c3>div{padding:14px 18px;border-right:1px solid #e8e4dc;min-width:0}.c3>div:last-child{border:0}h4{margin:0 0 8px;font-size:15px;color:#1d3a6e;display:flex;gap:8px;align-items:center;flex-wrap:wrap}h5{margin:10px 0 1px;font-size:13.5px;color:#5d5853}h4+h5{margin-top:0}ul{margin:0;padding-left:18px}li{margin-bottom:4px}',
    '.up{color:#1d5a37;font-weight:700}.dn{color:#b3261e;font-weight:700}.no{color:#6a6f7a}.g{margin-bottom:11px;font-size:13.5px;color:#5d5853}.g b{display:block;font-size:18px;line-height:1.45;color:#1b1b1b}.g.t b{font-size:16px}',
    '.ed{padding:14px 18px;display:grid;grid-template-columns:1fr 1fr;gap:14px 18px;border-top:1px solid #cfc9bf;background:#fcfbf8}.ed .w{grid-column:1/-1}.ed label,.ed .k{display:block;font-weight:700;font-size:13.5px;color:#484440;margin-bottom:4px}.ed label i,.ed .k i{font-style:normal;font-weight:400;color:#5d5853}',
    '.ch{display:flex;flex-wrap:wrap;gap:6px}.ch button{border:1px solid #cfc9bf;background:#fff;padding:4px 10px;font-size:13.5px;text-align:left}.ch button[aria-pressed=true]{border-color:#1d3a6e;background:#eef2f9;color:#1d3a6e;font-weight:700}.ch button[aria-pressed=true]:before{content:"✓ "}',
    '.ft{display:flex;gap:8px;flex-wrap:wrap}.ft .sp{flex:1}.emptybox{border:1px dashed #cfc9bf;padding:14px 18px;color:#5d5853;background:#fcfbf8;margin-bottom:10px}',
    'details{border:1px solid #cfc9bf;margin-top:10px;background:#fff}summary{cursor:pointer;padding:11px 18px;font-weight:700;color:#1d3a6e}summary small{font-weight:400;font-size:13.5px;color:#5d5853;margin-left:8px}details>div{padding:0 18px 16px;overflow-x:auto}',
    '@media screen and (max-width:820px){.c3,.ed,.two{grid-template-columns:minmax(0,1fr)}.c3>div{border-right:0;border-bottom:1px solid #e8e4dc}td,th{padding:8px 10px}.pl thead{display:none}.pl,.pl tbody{display:block}.pl tr{display:grid;grid-template-columns:auto minmax(0,1fr);border-bottom:1px solid #cfc9bf}.pl tr:last-child{border-bottom:0}.pl td,.pl td:first-child,.pl td:nth-child(2){width:auto;border:0}.pl td:nth-child(3){grid-column:1/-1;padding-top:0}.form,.form>tbody,.form>tbody>tr,.form>tbody>tr>th,.form>tbody>tr>td{display:block;width:100%}.form>tbody>tr>th{border-bottom:0}.form>tbody>tr+tr>th{border-top:0}.hd{padding:12px;grid-template-columns:30px minmax(0,1fr) 16px}.hd .kg{grid-column:2;grid-row:2;text-align:left;max-width:none}.hd .kg:empty{display:none}.hd .ar{grid-column:3;grid-row:1}.jg{grid-template-columns:minmax(0,1fr);padding:12px;gap:2px}.c3>div,.ed{padding:12px}}',
    '@media print{.bt,.rs,.ar,.ft,.ed,details:not([open]){display:none!important}.cd{break-inside:avoid}td,th{padding:5px 8px}.form>tbody>tr>th{width:150px;font-size:10.5pt}#r{font-size:10.5pt}.c3{grid-template-columns:1.25fr 1fr .85fr}.g b{font-size:12.5pt}}'
  ].join('\n');

  /* ---------- 그리기 ---------- */
  var host, root, openIds = null, editId = null, fullK = {}, lastPid, delArm = null, printing = false, seeding = false, showAll = {};
  function T(heads, rows, cls) { return '<div class="wrap"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  var EMPTY = '<span class="no">앞 단계에 입력값 없음</span>';
  function ranked(D) {
    var P = prio();
    return D.P.map(function (p, i) { var q = P.filter(function (z) { return z.title === p.title; })[0] || P[i] || {}; return { n: i + 1, t: p.title, r: q.rank || '', w: q.why || squash(p.meaning) }; })
      .sort(function (a, b) { return (+a.r || 99) - (+b.r || 99) || a.n - b.n; });
  }
  function formHtml(D) {
    var row = function (t, s, h) { return '<tr><th scope="row">' + t + '<small>' + s + '</small></th><td>' + h + '</td></tr>'; };
    var t = function (k, name, sub) { return (sub ? '<h5>' + name + '</h5>' : '') + E('t:' + k, name, '', 1); };
    var pl = ranked(D).map(function (p) { return [p.r ? esc(p.r) + '순위' : '-', p.n + '. ' + E('p:' + p.t, '문제 이름 「' + p.t + '」', p.t), E('w:' + p.t, '문제 근거 「' + p.t + '」', p.w, 1)]; });
    return '<h3>앞 단계 내용 확인 <small>' + (printing ? '' : '밑줄 글자를 누르면 고칠 수 있습니다 · 앞 단계 원본은 바뀌지 않습니다') + '</small></h3><table class="form"><tbody>' +
      row('질환과 물리치료적 진단', '1 검진 · 3 진단', t('dx', '의학적 진단', 1) + t('ptdx', '물리치료적 진단', 1)) +
      row('주요 증상과 발병 기간', '1 검진', t('symptom', '주요 증상', 1) + t('onset', '발병·기간', 1)) +
      row('문제 목록', '4-1 · 우선순위 순', pl.length ? T(['순위', '문제', '이 순위로 정한 근거'], pl, 'pl') : EMPTY) +
      row('활동 제한·참여 제한', '1 검진 · 4-1', t('limits', '활동 제한·참여 제한')) + row('위험신호', '1 검진', t('redflag', '위험신호')) + row('환자가 중요하게 여기는 활동', '1 검진', t('want', '환자가 중요하게 여기는 활동')) + '</tbody></table>';
  }
  function goalsHtml(D) {
    var no = {}; D.P.forEach(function (p, i) { no[p.title] = i + 1; });
    var one = function (kind, h) {
      var a = D.G.filter(function (g) { return g.kind === kind; });
      return '<div><b class="sub">' + h + '</b>' + (a.length ? T(['목표', '지표', '처음 → 목표', '문제'], a.map(function (g) {
        var n = g.probs.map(function (t) { return no[t]; }).filter(Boolean).join(', ');
        return ['<span class="nw">' + g.head + '</span>', esc(g.label), fromHtml(g) + '<b>' + E(g.key, NAME[g.key], SRC[g.key]) + '</b>', '<span class="nw">' + (n ? n + '번' : '-') + '</span>'];
      })) : '<span class="no">4-2 목표가 아직 없습니다</span>') + '</div>';
    };
    return '<h3>단기·장기 목표 <small>4-2</small></h3><div class="two">' + one('stg', '단기목표 (4주)') + one('ltg', '장기목표 (8주)') + '</div>';
  }
  function diff(n) { return isNaN(n[0]) || isNaN(n[1]) ? '-' : Math.round(Math.abs(n[0] - n[1]) * 10) / 10 + '°'; }
  function measHtml(D) {
    if (!D.M.length) return '<h3>초기 측정값 <small>1 검진</small></h3>' + EMPTY;
    var ce = function (c) { return E(c.key, NAME[c.key], SRC[c.key]); }, pick = function (re) { return D.M.filter(function (m) { return re.test(m.k); }); };
    var sub = function (t, s) { return '<b class="sub">' + t + (s ? '<small>' + s + '</small>' : '') + '</b>'; };
    var fold = function (k, t, h) { return printing && !fullK['_' + k] ? '' : '<details data-k="' + k + '"' + (fullK['_' + k] ? ' open' : '') + '><summary>' + t + '</summary><div>' + h + '</div></details>'; };
    /* 한 줄 표: 측정값 이름이 머리칸 */
    var line = function (a) { var H = [], C = []; a.forEach(function (m) { m.cells.forEach(function (c) { H.push(esc(m.k === 'nrs' ? { '현재': '현재', '최대': '가장 심할 때' }[c.pre] : m.label + (c.pre ? ' ' + c.pre : ''))); C.push(ce(c)); }); }); return T(H, [C]); };
    var side = function (a) { return T(['근육', '우', '좌'], a.map(function (m) { return [esc(m.label), ce(m.cells[0]), ce(m.cells[1])]; })); };
    var romT = function (a) { return T(['동작', '참고 정상', '우', '좌', '좌우 차이'], a.map(function (m) { return [esc(m.label), isNaN(m.ref) ? '-' : m.ref + '°', ce(m.cells[0]), ce(m.cells[1]), '<span data-diff="' + esc(m.cells[0].key + '|' + m.cells[1].key) + '">' + diff(m.cells.map(function (c) { return parseFloat(c.v); })) + '</span>']; })); };
    var pain = pick(/^nrs/), fn = pick(/^(ndi|psfs_)/), rom = pick(/^rom:/), hhd = pick(/^hhd:/), mmt = pick(/^mmt:/), etc = pick(/^(cva|ccft|dnf|slb|bbs|tug|speed|mwt6)/), h = '';
    if (pain.length || fn.length) h += '<div class="' + (pain.length && fn.length ? 'two' : '') + '">' + (pain.length ? '<div>' + sub('통증 (NRS 0–10)') + line(pain) + '</div>' : '') + (fn.length ? '<div>' + sub('기능점수') + line(fn) + '</div>' : '') + '</div>';
    if (rom.length) {
      var top = rom.length <= 6 ? rom : rom.slice().sort(function (a, b) { return b.diff - a.diff || b.lack - a.lack; }).slice(0, 4), rest = rom.filter(function (m) { return top.indexOf(m) < 0; });
      h += sub('관절가동범위 (ROM)', rest.length ? '좌우 차이가 큰 동작부터' : '') + romT(rom.filter(function (m) { return top.indexOf(m) >= 0; })) + (rest.length ? fold('rom', '나머지 ROM ' + rest.length + '개', romT(rest)) : '');
    }
    if (hhd.length) h += sub('근력', '근력계(kgf)') + side(hhd);
    if (mmt.length) h += hhd.length ? fold('mmt', '도수근력검사(MMT) 저하 ' + mmt.length + '개', side(mmt)) : sub('근력', '도수근력검사(MMT) 저하') + side(mmt);
    if (etc.length) h += sub('자세·운동조절·균형') + line(etc);
    return '<h3>초기 측정값 <small>1 검진</small></h3><div class="me">' + h + '</div>';
  }
  function li(a) { return a.length ? '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : ''; }
  var NONE = '<span class="no">아직 적지 않음</span>';
  function keyGoal(r, gs) { var g = gs.filter(function (z) { return z.k === r.key; })[0] || gs[0]; return esc(g.label) + ' ' + fromHtml(g) + M(g.key); }
  function titleOf(r) { return probs().some(function (p) { return p.title === r.title; }) ? pname(r.title) : r.title; }
  function cardHtml(r, i, D) {
    var x = resolve(r, D), op = printing || openIds[r.id];
    var h = '<div class="cd' + (op ? ' op' : '') + '" data-id="' + esc(r.id) + '"><button type="button" class="hd" data-tg aria-expanded="' + !!op + '"><span class="n">' + (i + 1) + '</span><span><b>' + esc(titleOf(r) || '새 호소') + '</b>' + (x.issues.length ? ' <span class="rv">검토 필요</span>' : '') + (r.when ? '<small>' + esc(r.when) + '</small>' : '') + '</span><span class="kg">' + (!op && x.goals.length ? keyGoal(r, x.goals) : '') + '</span><span class="ar" aria-hidden="true">' + (op ? '▲' : '▼') + '</span></button>';
    if (!op) return h + '</div>';
    /* 인쇄할 때만 비어 있으면 숨김 */
    if (!printing || String(r.judge || '').trim()) h += '<div class="jg"><b>치료사 판단</b><div>' + E('j:' + r.id, (i + 1) + '번 카드 치료사 판단', r.judge || '', 1, '아직 적지 않음 · ' + (r.ask || '무엇을 보고, 왜 그렇게 정했는지')) + '</div></div>';
    var no = {}; D.P.forEach(function (p, n) { no[p.title] = n + 1; });
    var rel = (r.probs || []).filter(function (t) { return no[t]; }).map(function (t) { pname(t); return no[t] + '. ' + M('p:' + t); });
    /* NDI·PSFS 는 ICF 에서 '활동·참여' 쪽 */
    var mt = function (act) { return x.m.filter(function (m) { return (m.cat === 'activity') === act; }).map(function (m) { return esc(m.label) + ' ' + mHtml(m); }); };
    var imp = lines(r.imp).map(esc).concat(mt(false)), lim = lines(r.limits).map(esc).concat(mt(true));
    h += '<div class="c3"><div><h4>문제 분석 <span class="s">1 검진</span><span class="s">4-1</span></h4><h5>관련 문제</h5>' + (li(rel) || NONE) + '<h5>신체기능·구조 손상</h5>' + (li(imp) || NONE) + '<h5>활동·참여 제한</h5>' + (li(lim) || NONE) + '<h5>개인·환경요인</h5><span class="up">촉진</span> ' + (r.up ? esc(r.up) : NONE) + '<br><span class="dn">방해</span> ' + (r.dn ? esc(r.dn) : NONE) + '</div>';
    h += '<div><h4>중재 방향 <span class="s">③</span><span class="s">④</span></h4>' + li(lines(r.ivx).map(esc).concat(x.ivs.map(function (c) { return esc(c.name); })).concat(x.issues.map(function (t) { return '<span class="rv">검토 필요</span> ' + esc(t); }))) + '</div>';
    h += '<div><h4>목표 <span class="s">4-2</span></h4>' + (x.goals.map(function (g) { return '<div class="g' + (g.from ? '' : ' t') + '">' + g.head + ' · ' + esc(g.label) + '<b>' + fromHtml(g) + M(g.key) + '</b></div>'; }).join('') || NONE) + '</div></div>';
    if (!printing) h += editId === r.id ? editHtml(r, x, D) : '<div class="ce"><button type="button" class="bt" data-ed>고치기</button></div>';
    return h + '</div>';
  }
  function editHtml(r, x, D) {
    var T = function (f, l, hint) { return '<div><label for="e_' + f + '">' + l + (hint ? ' <i>' + hint + '</i>' : '') + '</label><textarea rows="1" id="e_' + f + '" data-f="' + f + '">' + esc(r[f]) + '</textarea></div>'; };
    var ids = function (a, k) { return a.map(function (z) { return z[k]; }); };
    var C = function (f, l, hint, all, on) {
      var sh = showAll[f], hid = sh ? 0 : all.filter(function (a) { return a[2] && on.indexOf(a[0]) < 0; }).length;
      return '<div class="w"><div class="k">' + l + ' <i>' + hint + '</i></div><div class="ch" data-c="' + f + '">' + (all.map(function (a) { var p = on.indexOf(a[0]) >= 0; return a[2] && !p && !sh ? '' : '<button type="button" data-v="' + esc(a[0]) + '" aria-pressed="' + p + '">' + esc(a[1]) + '</button>'; }).join('') || NONE) + (hid ? '<button type="button" data-more="' + f + '">정상 범위 ' + hid + '개 더 보기</button>' : '') + '</div></div>';
    };
    return '<div class="ed">' + T('title', '환자의 주요 호소') + T('when', '언제·얼마나') + T('imp', '신체기능·구조 손상', '한 줄에 하나씩') + T('limits', '활동·참여 제한', '한 줄에 하나씩') + T('up', '촉진 요인') + T('dn', '방해 요인') + T('ivx', '생활 조정·교육', '한 줄에 하나씩') + T('review', '검토할 것', '이 칸에서만 보임') +
      C('probs', '관련 문제', '4-1', D.P.map(function (p) { return [p.title, pname(p.title)]; }), r.probs) +
      C('m', '보여 줄 측정값', '숫자는 앞 단계에서 자동으로', D.M.map(function (m) { return [m.k, m.label + ' ' + m.val, m.off]; }), ids(x.m, 'k')) +
      C('ivs', '연결할 중재', '③', D.C.map(function (c) { return [c.id, c.name]; }), ids(x.ivs, 'id')) +
      C('goals', '연결할 목표', '4-2', D.G.map(function (g) { return [g.k, g.head + ' · ' + g.label + ' ' + bigText(g)]; }), ids(x.goals, 'k')) +
      '<div class="w ft"><button type="button" class="bt f" data-ed>다 고쳤어요</button><span class="sp"></span><button type="button" class="bt d" data-del>이 호소 지우기</button></div></div>';
  }
  /* ---------- 확인 완료 · 재검토 ---------- */
  /* 지금 화면에 보이는 내용 전부: {칸: [이름, 값]} */
  function flat(D, R) {
    var o = {}, put = function (k, n, v) { o[k] = [n, String(v == null ? '' : v)]; }, fresh = {};
    [['dx', '의학적 진단'], ['ptdx', '물리치료적 진단'], ['symptom', '주요 증상'], ['onset', '발병·기간'], ['limits', '활동·참여 제한'], ['redflag', '위험신호'], ['want', '중요하게 여기는 활동']].forEach(function (d) { put('t:' + d[0], d[1], now('t:' + d[0])); });
    ranked(D).forEach(function (p) { put('p:' + p.t, '문제 ' + p.n, pname(p.t)); reg('w:' + p.t, '문제 근거 「' + p.t + '」', p.w); put('w:' + p.t, '문제 ' + p.n + ' 근거', now('w:' + p.t)); put('r:' + p.t, '문제 ' + p.n + ' 순위', p.r); });
    D.G.forEach(function (g) { put(g.key, NAME[g.key], g.to); if (g.from && !g.mk) put(g.key + '|from', g.head + ' ' + g.label + ' 처음 값', g.from); });
    D.M.forEach(function (m) { m.cells.forEach(function (c) { put(c.key, NAME[c.key], c.v); }); });
    autoRows().forEach(function (r) { fresh[r.id] = r; });
    R.forEach(function (r, i) {
      [['title', '제목'], ['when', '언제·얼마나'], ['judge', '치료사 판단'], ['imp', '신체기능·구조 손상'], ['limits', '활동·참여 제한'], ['up', '촉진 요인'], ['dn', '방해 요인'], ['ivx', '생활 조정·교육']].forEach(function (f) {
        var v = r[f[0]] || ''; if (fresh[r.id] && fresh[r.id][f[0]] === v) v = ''; /* 자동으로 정리된 글은 위쪽 칸과 겹치므로 세지 않음 */
        put('c:' + r.id + ':' + f[0], (i + 1) + '번 카드 ' + f[1], v);
      });
      put('c:' + r.id + ':probs', (i + 1) + '번 카드 관련 문제', (r.probs || []).join(', '));
      if (r.goals) put('c:' + r.id + ':goals', (i + 1) + '번 카드 연결한 목표', D.G.filter(function (g) { return r.goals.indexOf(g.k) >= 0; }).map(function (g) { return g.head + ' ' + g.label; }).join(', '));
      if (r.m) put('c:' + r.id + ':m', (i + 1) + '번 카드 보여 줄 측정값', D.M.filter(function (m) { return r.m.indexOf(m.k) >= 0; }).map(function (m) { return m.label; }).join(', '));
    });
    return o;
  }
  function changes(D, R) {
    var a = St().t1.crSnap, b = flat(D, R), out = [];
    if (a) Object.keys(Object.assign({}, a, b)).forEach(function (k) { var x = a[k] ? a[k][1] : '', y = b[k] ? b[k][1] : ''; if (x !== y) out.push({ n: (b[k] || a[k])[0], x: x, y: y }); });
    return out;
  }
  /* 고쳐 둔 칸의 앞 단계 값이 그 뒤에 바뀐 것 */
  function stale() {
    var S = St(), out = [], o = ovs(), E1 = Object.keys(S.t1.edited || {}).filter(function (k) { return S.t1.edited[k] && NAME['t:' + k]; });
    Object.keys(o).forEach(function (k) { if (has(SRC, k) && o[k].b !== SRC[k]) out.push({ n: NAME[k], x: o[k].b, y: SRC[k] }); });
    if (E1.length && S.t1.base) { var s = sources(); E1.forEach(function (k) { if (has(S.t1.base, k) && S.t1.base[k] !== (s[k] || '')) out.push({ n: NAME['t:' + k], x: S.t1.base[k], y: s[k] }); }); }
    return out;
  }
  function confirmed() {
    if (pulling) return; var S = St(), o = ovs(), e = Object.keys(S.t1.edited || {}).filter(function (k) { return S.t1.edited[k]; });
    S.t1.crSnap = flat(data(), rows());
    Object.keys(o).forEach(function (k) { if (has(SRC, k)) o[k].b = SRC[k]; });
    var s = e.length ? sources() : {}; S.t1.base = {}; e.forEach(function (k) { S.t1.base[k] = s[k] || ''; });
    save(); render(true);
  }
  function cutS(t) { return t.length > 45 ? t.slice(0, 45) + '…' : t || '비어 있음'; }
  /* 긴 글은 달라진 자리부터 */
  function around(x, y) {
    x = squash(x); y = squash(y); if (x.length <= 45 && y.length <= 45) return [cutS(x), cutS(y)];
    var i = 0; while (i < x.length && i < y.length && x[i] === y[i]) i++; i = Math.max(0, i - 12);
    return [x, y].map(function (t) { var z = t.slice(i); return (i && z ? '…' : '') + cutS(z); });
  }
  function bar(R, D) {
    var b = document.getElementById('crMsg'), S = St(), $ = function (i) { return document.getElementById(i); }; if (!b || !S || !S.t1) return;
    var is = []; R.forEach(function (r, i) { resolve(r, D).issues.forEach(function (t) { is.push((i + 1) + '번 ' + t); }); });
    D.P.forEach(function (p, i) { if (!R.some(function (r) { return r.probs.indexOf(p.title) >= 0; })) is.push('4-1 문제 ' + (i + 1) + '번이 카드에 없음'); });
    if (R.length && !D.C.length) is.push('③ 중재 프로그램이 아직 없음');
    var h = '';
    if (S.t1.confirmHash && window.ptIxSourceHash) {
      var same = S.t1.confirmHash === window.ptIxSourceHash();
      /* 이 기능이 생기기 전에 확인한 환자: 앞 단계가 그대로일 때의 내용을 '확인한 내용'으로 삼음 */
      if (same && !S.t1.crSnap && R.length && !(isDemo(S) && !S.t1.cr)) { S.t1.crSnap = flat(D, R); save(); }
      var ch = changes(D, R), st = stale(), n = ch.length + st.length, ok = same && !n, w = '재검토 필요 · 확인 완료(' + S.t1.confirmAt + ') 뒤 ';
      $('ixStatus1').className = 'ix-badge ' + (ok ? 'ok' : 'warn'); $('ixStatus1').textContent = ok ? '환자 정보 확인 완료' : '재검토 필요';
      document.querySelector('#ptIx .ix-confirm').className = 'ix-confirm ' + (ok ? 'ok' : 'warn'); $('ixDot1').classList.toggle('show', !ok);
      $('ixConfirmMsg').textContent = ok ? '확인 완료 (' + S.t1.confirmAt + ')' : w + (n ? n + '곳이' : '앞 단계 내용이') + ' 바뀌었습니다. 살펴본 뒤 [확인 완료]를 다시 눌러 주세요.';
      var L = ch.map(function (c) { var z = around(c.x, c.y); return '<li>' + esc(c.n) + ': <del>' + esc(z[0]) + '</del> → <b>' + esc(z[1]) + '</b></li>'; })
        .concat(st.map(function (c) { var z = around(c.x, c.y); return '<li>' + esc(c.n) + ': 여기서 고친 값은 그대로, 앞 단계 값이 <del>' + esc(z[0]) + '</del> → <b>' + esc(z[1]) + '</b></li>'; }));
      if (n) h = '<ul>' + L.slice(0, 6).join('') + (L.length > 6 ? '<li>외 ' + (L.length - 6) + '곳</li>' : '') + '</ul>';
    }
    b.innerHTML = h + (is.length ? '<div><b>검토 필요 ' + is.length + '개</b> · ' + esc(is.slice(0, 3).join(', ')) + (is.length > 3 ? ' 외 ' + (is.length - 3) + '개' : '') + '</div>' : '');
  }
  /* 고치는 동안: 따라가는 글자·되돌리기 버튼만 바꾸고 전체는 다시 그리지 않음 */
  function live(key) {
    var on = key.indexOf('j:') !== 0 && edited(key), all = function (q, fn) { [].forEach.call(root.querySelectorAll(q), fn); };
    all('[data-m]', function (e) { if (e.dataset.m === key) e.textContent = mText(key, e.dataset.d); });
    all('[data-e]', function (e) { if (e.dataset.e !== key) return; e.classList.toggle('on', on); var b = e.nextElementSibling; if (b && b.dataset.undo) b.hidden = !on; });
    all('[data-diff]', function (e) { e.textContent = diff(e.dataset.diff.split('|').map(function (k) { return parseFloat(now(k)); })); });
  }
  function fitOne(t) { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = t.scrollHeight + 2 + 'px'; }
  function fit() { [].forEach.call(root.querySelectorAll('textarea'), fitOne); }
  function render(force) {
    var S = St(); if (!S || !S.t1) return; ensure(); if (!root) return;
    var a = root.activeElement, pid = curId();
    if (!force && a && (a.tagName === 'TEXTAREA' || a.dataset.e)) { bar(rows(), data()); return; }
    if (pid !== lastPid) { lastPid = pid; openIds = null; editId = null; fullK = {}; seeding = false; }
    seed(S);
    var D = data(), R = rows();
    if (!openIds || (R.length && !Object.keys(openIds).length)) { openIds = {}; if (R[0]) openIds[R[0].id] = 1; }
    var allOp = R.length && R.every(function (r) { return openIds[r.id]; });
    root.getElementById('r').innerHTML = formHtml(D) + goalsHtml(D) + measHtml(D) + '<h3>문제와 목표의 임상추론 <small>환자의 주요 호소별로 정리 · 위에서 고친 값이 카드에도 바뀝니다</small></h3>' +
      (R.map(function (r, i) { return cardHtml(r, i, D); }).join('') || '<div class="emptybox">앞 단계(1 검진 ~ 4 치료계획)를 적으면 문제목록에 맞춰 여기에 정리됩니다.</div>') +
      '<div class="ft"><button type="button" class="bt" data-add>+ 호소 추가</button>' + (R.length ? '<button type="button" class="bt" data-all>' + (allOp ? '모두 접기' : '모두 펼치기') + '</button>' : '') + '</div>';
    fit(); bar(R, D); old(S);
  }
  /* 예전 화면에서 고쳐 둔 문제·목표·측정값 '글'은 새 칸에 나눠 넣을 수 없으므로, 있을 때만 그대로 보여 줌 */
  function old(S) {
    var o = document.getElementById('crOrig'), n = 0; if (!o) return;
    [].forEach.call(o.querySelectorAll('[data-t1]'), function (t) { var k = t.dataset.t1, on = /^(problems|stg|ltg|measure)$/.test(k) && !!(S.t1.edited || {})[k], w = t.closest('.ix-row'); if (w) w.style.display = on ? '' : 'none'; if (on) n++; });
    o.style.display = n ? '' : 'none';
  }
  /* 제출용 환자: 예전에 열어 본 브라우저에는 카드 내용이 없으므로 완성본 파일에서 한 번 가져옴 */
  /* 환자를 바꾸는 동안에는 환자 번호가 아직 예전 것이므로, 완성본의 ③ 중재가 실제로 들어 있을 때만 채움 (다른 환자에게 섞이지 않게) */
  function isDemo(S) { return curId() === DEMO_ID && !!S && (S.cards || []).some(function (c) { return c.id === DEMO_CARD; }); }
  function seed(S) {
    if (!isDemo(S) || S.t1.cr || seeding || !probs().length) return; seeding = true;
    fetch(DEMO_FILE).then(function (r) { return r.json(); }).then(function (d) {
      var T = St(), c = d.ix && d.ix.t1 && d.ix.t1.cr;
      if (c && isDemo(T) && !T.t1.cr) { T.t1.cr = c; delete T.t1.crSnap; save(); openIds = null; render(true); }
      else seeding = false;
    }).catch(function () { seeding = false; });
  }

  /* ---------- 자리 잡기 ---------- */
  function ensure() {
    if (host && host.isConnected) return;
    var pane = document.querySelector('#ptIx .ix-pane[data-pane="1"]'), t1 = document.getElementById('ixT1'), cf = pane && pane.querySelector('.ix-confirm'); if (!pane || !t1 || !cf) return;
    var st = document.createElement('style');
    st.textContent = 'html body #ptIx .ix-confirm{flex-wrap:wrap}html body #ptIx .ix-confirm #crMsg{flex-basis:100%}html body #ptIx .ix-confirm #crMsg{order:9}html body #ptIx .ix-confirm #crMsg:empty{display:none}#crMsg ul{margin:0;padding-left:20px}#crMsg li{margin:2px 0}#crMsg del{color:#6a6f7a}#crOrig{border:1px solid #cfc9bf;margin-top:10px;background:#fff}#crOrig>summary{cursor:pointer;padding:11px 18px;font:700 15px/1.6 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1d3a6e}#crOrig>summary small{font-weight:400;font-size:13.5px;color:#5d5853;margin-left:8px}#crOrig>#ixT1{margin:0 18px 16px}@media(max-width:820px){#crOrig>#ixT1{margin:0 10px 12px}}@media print{#crOrig:not([open]),#crMsg{display:none!important}}';
    document.head.appendChild(st);
    cf.style.margin = '0 0 14px'; pane.insertBefore(cf, t1);
    var m = document.createElement('span'); m.id = 'crMsg'; cf.insertBefore(m, cf.firstChild);
    host = document.createElement('div'); host.id = 'crHost'; pane.insertBefore(host, t1);
    root = host.attachShadow({ mode: 'open' }); root.innerHTML = '<style>' + CSS + '</style><div id="r"></div>';
    var o = document.createElement('details'); o.id = 'crOrig'; o.innerHTML = '<summary>예전 화면에서 고친 글<small>위 표와 카드에는 반영되지 않습니다 · 필요한 내용은 위 칸에 옮겨 적으세요</small></summary>'; pane.insertBefore(o, t1); o.appendChild(t1);
    o.addEventListener('toggle', function () { if (o.open) [].forEach.call(t1.querySelectorAll('textarea'), function (t) { t.style.height = 'auto'; t.style.height = Math.min(Math.max(t.scrollHeight + 2, 44), 360) + 'px'; }); });
    t1.addEventListener('change', function () { render(true); });
    document.getElementById('ixConfirm').addEventListener('click', confirmed);
    /* [앞 단계에서 다시 가져오기]: 고친 곳이 있으면 한 번 더 확인하고, 문제·목표·측정값 칸도 함께 되돌림 */
    var ri = document.getElementById('ixReimport'), arm = 0, txt = ri.textContent;
    ri.addEventListener('click', function (e) {
      if (pulling) return; var S = St(), n = Object.keys(ovs()).length + Object.keys(S.t1.edited || {}).filter(function (k) { return S.t1.edited[k]; }).length;
      if (n && Date.now() - arm > 5000) { e.stopImmediatePropagation(); arm = Date.now(); ri.textContent = '고친 ' + n + '곳이 사라집니다. 한 번 더 누르기'; setTimeout(function () { ri.textContent = txt; }, 5000); return; }
      arm = 0; ri.textContent = txt; delete S.t1.ov; delete S.t1.base; save(); setTimeout(function () { render(true); }, 0);
    }, true);
    /* 이 화면은 shadow DOM 안이라 기록지가 '글자 입력 중'인지 모름 → 숫자 1~4·Tab 이 조작키로 먹히지 않게 알려 줌 */
    var typing = window.ptIsTyping;
    if (typeof typing === 'function') window.ptIsTyping = function (t) { return typing(t === host && root.activeElement ? root.activeElement : t); };
    bind();
  }
  function rowOf(el) { var c = el.closest('.cd'), id = c && c.dataset.id; return own().filter(function (r) { return r.id === id; })[0]; }
  function bind() {
    root.addEventListener('input', function (e) {
      var t = e.target, f = t.dataset.f, k = t.dataset.e;
      if (k) {
        var v = t.innerText.replace(/\u00a0/g, ' ').replace(/\n$/, ''), tk = t1k(k), S = St(); if (!v && t.firstChild) t.textContent = '';
        if (tk && !edited(k)) { if (!S.t1.base) S.t1.base = {}; S.t1.base[tk] = now(k); }
        setNow(k, v); if (tk && S.t1.base && S.t1.base[tk] === v) { S.t1.edited[tk] = false; save(); }
        live(k); bar(rows(), data()); return;
      }
      if (!f) return; var r = rowOf(t); if (!r) return;
      r[f] = t.value; save(); fitOne(t); bar(rows(), data());
    });
    /* 고치기 칸에서 나가면 위쪽 카드에 반영 (다음에 누른 버튼이 사라지지 않게 잠깐 뒤에) */
    root.addEventListener('change', function (e) { var f = e.target.dataset.f; if (f) setTimeout(function () { render(); }, 250); });
    root.addEventListener('focusout', function (e) { if (e.target.dataset.e) setTimeout(function () { if (!root.activeElement) render(); }, 250); }); /* Tab 으로 옆 칸·버튼에 간 동안은 커서를 지킴 */
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && e.target.dataset.e && !e.target.classList.contains('blk')) { e.preventDefault(); e.target.blur(); } });
    root.addEventListener('toggle', function (e) { var k = e.target.dataset && e.target.dataset.k; if (k) fullK['_' + k] = e.target.open; }, true);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset, c = b.closest('.cd'), id = c && c.dataset.id, r, R, sel;
      if (d.undo) { undo(d.undo); render(true); var ue = [].filter.call(root.querySelectorAll('[data-e]'), function (z) { return z.dataset.e === d.undo; })[0]; if (ue) ue.focus({ preventScroll: true }); return; }
      if ('del' in d) {
        if (delArm !== id) { delArm = id; b.textContent = '한 번 더 누르면 지워집니다'; return; }
        R = own(); R.splice(R.findIndex(function (z) { return z.id === id; }), 1); editId = null; save();
      }
      else if ('tg' in d) { openIds[id] = !openIds[id]; if (!openIds[id] && editId === id) editId = null; sel = '[data-tg]'; }
      else if ('ed' in d) { editId = editId === id ? null : id; sel = editId ? '#e_title' : '[data-ed]'; }
      else if ('all' in d) { R = rows(); var al = R.every(function (z) { return openIds[z.id]; }); R.forEach(function (z) { openIds[z.id] = !al; }); if (al) editId = null; }
      else if ('add' in d) {
        R = own(); id = 'n' + Date.now().toString(36);
        R.push({ id: id, title: '', when: '', probs: [], imp: '', limits: '', up: '', dn: '', ivx: '', review: '', judge: '', goals: [], ivs: [], m: [] });
        openIds[id] = 1; editId = id; save(); sel = '#e_title';
      }
      else if (d.more) showAll[d.more] = 1;
      else if (d.v != null) {
        var f = b.parentNode.dataset.c, x; r = rowOf(b); x = resolve(r, data());
        /* 지금 보이는 연결을 저장본으로 바꾼 뒤 넣고 빼기 (앞 단계에서 사라진 연결도 이때 정리) */
        if (f === 'm') r.m = x.m.map(function (z) { return z.k; });
        if (f === 'ivs') r.ivs = x.ivs.map(function (z) { return z.id; });
        if (f === 'goals') r.goals = x.goals.map(function (z) { return z.k; });
        var k = r[f].indexOf(d.v); if (k >= 0) r[f].splice(k, 1); else r[f].push(d.v);
        save(); sel = '[data-c="' + f + '"] [data-v="' + String(d.v).replace(/["\\]/g, '\\$&') + '"]';
      } else return;
      delArm = null; render(true);
      var nc = id && [].filter.call(root.querySelectorAll('.cd'), function (z) { return z.dataset.id === id; })[0], fo = sel && nc && nc.querySelector(sel); if (fo) fo.focus({ preventScroll: sel.charAt(0) !== '#' });
    });
  }

  var tm; function soon() { if (pulling) return; clearTimeout(tm); tm = setTimeout(function () { try { render(); } catch (e) { console.warn('[ixcheck]', e); } }, 120); }
  document.addEventListener('pt-ix-status', soon); document.addEventListener('pt-ix-tab', soon);
  window.addEventListener('resize', function () { if (root) fit(); });
  window.addEventListener('beforeprint', function () { printing = true; try { render(true); } catch (e) { console.warn('[ixcheck]', e); } });
  window.addEventListener('afterprint', function () { printing = false; try { render(true); } catch (e) { console.warn('[ixcheck]', e); } });
  soon();
  window.ggIxCheck = { goals: goals, measures: measures, rows: rows, render: render };
})();
