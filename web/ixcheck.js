/* 꼬북이 웹 — 6 중재 ① 환자·목표 확인 (카드형, 2026-12-10)
   환자의 주요 호소마다: 치료사 판단 → 문제 분석(ICF) → 중재 방향 → 목표 를 한 카드에서 봄.
   - 숫자(측정값·목표)와 중재 이름은 앞 단계·③ 에서 그때그때 읽음 → 앞 단계를 고치면 같이 바뀜
   - 저장: ix.t1.cr.rows[] (기록지와 같은 곳). 아무것도 고치지 않은 환자는 4-1 문제목록으로 자동 정리해서 보여 주기만 함
   - rows[].goals / ivs / m 이 null 이면 '관련 문제(probs)' 로 자동 연결
   - 원래 있던 11칸(#ixT1)은 지우지 않고 아래에 접어 둠 */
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
  function measures() {
    var a = [], add = function (k, label, v, cat) { a.push({ k: k, label: label, val: v, cat: cat }); };
    var lr = function (l, r, u) { return '우 ' + (r === '' ? '-' : r + u) + ' / 좌 ' + (l === '' ? '-' : l + u); };
    var np = val('nowpain'), wp = val('worstpain');
    if (np || wp) add('nrs', '통증 NRS', '현재 ' + (np || '-') + '/10 · 최대 ' + (wp || '-') + '/10', 'pain');
    if (val('cva_mean')) add('cva', '전방머리자세 CVA', val('cva_mean') + '°', 'mobility');
    document.querySelectorAll('#romTable tbody tr').forEach(function (r) {
      var L = r.querySelector('[name="rom_l_arom"]'), R = r.querySelector('[name="rom_r_arom"]'); if (!L || !R) return;
      var l = L.value, rr = R.value, ref = parseFloat((r.cells[2] || {}).textContent); if (l === '' && rr === '') return;
      var mv = squash((r.cells[1] || {}).textContent).replace(/[A-Za-z].*$/, '').trim(), name = squash(r.cells[0].textContent) + ' ' + mv;
      var lim = [l, rr].some(function (x) { return x !== '' && !isNaN(ref) && +x < ref; });
      a.push({ k: 'rom:' + name, label: name, val: lr(l, rr, '°'), cat: 'mobility', off: !lim, diff: l !== '' && rr !== '' ? Math.abs(l - rr) : 0 });
    });
    [['midtrap', '중부 등세모근'], ['lowtrap', '하부 등세모근'], ['serratus', '앞톱니근'], ['er', '어깨 가쪽돌림근']].forEach(function (h) {
      var l = val('hhd_' + h[0] + '_l'), r = val('hhd_' + h[0] + '_r'); if (l || r) add('hhd:' + h[0], h[1], lr(l, r, '') + ' kgf', 'strength');
    });
    document.querySelectorAll('#mmtTable tbody tr').forEach(function (tr) {
      var g = [].map.call(tr.querySelectorAll('select[name="mmt_grade"]'), function (s) { return s.value; });
      if (!g.some(function (x) { return x !== '' && x !== '5' && x !== 'NT'; })) return;
      var c = tr.cells[1], m = c && c.firstChild ? squash(c.firstChild.textContent) : ''; if (m) add('mmt:' + m, m + ' MMT', lr(g[0] || '', g[1] || '', ''), 'strength');
    });
    if (val('ccft_reps')) add('ccft', 'CCFT 유지', val('ccft_reps') + '회', 'motorcontrol');
    if (val('dnf_endurance')) add('dnf', '심부목굽힘근 지구력 DNF', val('dnf_endurance') + '초', 'motorcontrol');
    var base = [].map.call(document.querySelectorAll('[name^="plan_baseline_"]'), function (e) { return e.value || e.textContent; }).join(' ');
    var sb = base.match(/한발서기 좌 ([\d.]+)초 \/ 우 ([\d.]+)초/); if (sb) add('slb', '한발서기', lr(sb[1], sb[2], '초'), 'balance');
    try {
      var g = ptGaitBal();
      if (g.berg != null) add('bbs', 'BBS', g.berg + '/56', 'balance'); if (g.tug != null) add('tug', 'TUG', g.tug + '초', 'balance');
      if (g.speed != null) add('speed', '보행속도', g.speed + ' m/s', 'balance'); if (g.mwt6 != null) add('mwt6', '6MWT', g.mwt6 + ' m', 'balance');
    } catch (e) { }
    if (val('ndi_total')) add('ndi', 'NDI', val('ndi_total').replace(/\s/g, ''), 'activity');
    [['psfs_study', '공부'], ['psfs_phone', '스마트폰'], ['psfs_turn', '우측 후방 확인']].forEach(function (p) { if (val(p[0])) add(p[0], 'PSFS ' + p[1], val(p[0]) + '/10', 'activity'); });
    return a;
  }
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
    return out;
  }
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
  function data() { var S = St() || {}; return { P: probs(), G: goals(), M: measures(), C: S.cards || [] }; }

  /* ---------- 모양 ---------- */
  var CSS = [
    ':host{display:block}*{box-sizing:border-box}#r{font:400 15px/1.6 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1b1b1b;word-break:keep-all;overflow-wrap:anywhere}',
    'h3{font:700 18px/1.4 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1d3a6e;margin:24px 0 9px;display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline}h3 small{font:400 13.5px/1.5 "Noto Sans KR","Malgun Gothic",sans-serif;color:#5d5853}h3:first-child{margin-top:4px}',
    'button{font:inherit;color:inherit;cursor:pointer}button:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid #1d3a6e;outline-offset:2px}',
    '.s{display:inline-block;border:1px solid #cfc9bf;background:#fff;color:#5d5853;font-size:12px;line-height:1.5;padding:0 7px;font-weight:400;white-space:nowrap}',
    'table{width:100%;border-collapse:collapse;background:#fff}td,th{border:1px solid #cfc9bf;padding:9px 14px;text-align:left;vertical-align:top}th{background:#f3f1ec;font-size:13.5px}',
    '.form th{width:275px;background:#fbf9f5;font-size:15px}.form .s{float:right;margin-top:2px}.form p{margin:0}.lk{border:0;background:none;padding:0 0 0 6px;color:#1d3a6e;font-weight:700;font-size:13.5px;white-space:nowrap}.full{white-space:pre-line;margin-top:6px!important;padding-top:6px;border-top:1px dashed #cfc9bf;color:#484440}',
    '.cd{border:1px solid #cfc9bf;margin-bottom:10px;background:#fff}.hd{width:100%;border:0;background:#fff;text-align:left;display:grid;grid-template-columns:30px minmax(0,1fr) auto 16px;gap:12px;align-items:center;padding:12px 18px}.hd:hover{background:#faf8f3}.op>.hd{background:#eef2f9;border-bottom:1px solid #cfc9bf}',
    '.n{background:#1d3a6e;color:#fff;width:28px;height:28px;display:grid;place-items:center;font-weight:700}.hd b{font-size:17px}.hd small{display:block;font-size:14px;color:#5d5853}.kg{font-weight:700;color:#1d3a6e;text-align:right;max-width:300px}.ar{color:#1d3a6e;font-size:12px}',
    '.rv{display:inline-block;background:#fff3da;color:#6b4300;font-weight:700;font-size:13px;padding:0 8px}',
    '.jg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;padding:12px 18px;border-bottom:1px solid #e8e4dc}.jg b{color:#1d3a6e;white-space:nowrap}.jg span{white-space:pre-wrap}.ce{display:flex;justify-content:flex-end;padding:0 18px 14px}',
    'textarea{width:100%;font:400 15px/1.6 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1b1b1b;border:1px solid #9aa3b2;border-radius:0;padding:7px 11px;background:#fff;resize:none;overflow:hidden;display:block}::placeholder{color:#6a6f7a;opacity:1}',
    '.bt{border:1px solid #1d3a6e;background:#fff;color:#1d3a6e;font-weight:700;font-size:13.5px;padding:6px 13px;white-space:nowrap}.bt:hover{background:#eef2f9}.bt.f{background:#1d3a6e;color:#fff}.bt.d{border-color:#b3261e;color:#b3261e}',
    '.c3{display:grid;grid-template-columns:1.25fr 1fr .85fr}.c3>div{padding:14px 18px;border-right:1px solid #e8e4dc;min-width:0}.c3>div:last-child{border:0}h4{margin:0 0 8px;font-size:15px;color:#1d3a6e;display:flex;gap:8px;align-items:center;flex-wrap:wrap}h5{margin:10px 0 1px;font-size:13.5px;color:#5d5853}h4+h5{margin-top:0}ul{margin:0;padding-left:18px}li{margin-bottom:4px}',
    '.up{color:#1d5a37;font-weight:700}.dn{color:#b3261e;font-weight:700}.no{color:#6a6f7a}.g{margin-bottom:11px;font-size:13.5px;color:#5d5853}.g b{display:block;font-size:18px;line-height:1.45;color:#1b1b1b}.g.t b{font-size:16px}',
    '.ed{padding:14px 18px;display:grid;grid-template-columns:1fr 1fr;gap:14px 18px;border-top:1px solid #cfc9bf;background:#fcfbf8}.ed .w{grid-column:1/-1}.ed label,.ed .k{display:block;font-weight:700;font-size:13.5px;color:#484440;margin-bottom:4px}.ed label i,.ed .k i{font-style:normal;font-weight:400;color:#5d5853}',
    '.ch{display:flex;flex-wrap:wrap;gap:6px}.ch button{border:1px solid #cfc9bf;background:#fff;padding:4px 10px;font-size:13.5px;text-align:left}.ch button[aria-pressed=true]{border-color:#1d3a6e;background:#eef2f9;color:#1d3a6e;font-weight:700}.ch button[aria-pressed=true]:before{content:"✓ "}',
    '.ft{display:flex;gap:8px;flex-wrap:wrap}.ft .sp{flex:1}.emptybox{border:1px dashed #cfc9bf;padding:14px 18px;color:#5d5853;background:#fcfbf8;margin-bottom:10px}',
    'details{border:1px solid #cfc9bf;margin-top:10px;background:#fff}summary{cursor:pointer;padding:11px 18px;font-weight:700;color:#1d3a6e}summary small{font-weight:400;font-size:13.5px;color:#5d5853;margin-left:8px}details>div{padding:0 18px 16px;overflow-x:auto}',
    '@media screen and (max-width:820px){.c3,.ed{grid-template-columns:minmax(0,1fr)}.c3>div{border-right:0;border-bottom:1px solid #e8e4dc}.form,.form tbody,.form tr,.form th,.form td{display:block;width:100%}.form th{border-bottom:0}.form tr+tr th{border-top:0}.hd{padding:12px;grid-template-columns:30px minmax(0,1fr) 16px}.hd .kg{grid-column:2;grid-row:2;text-align:left;max-width:none}.hd .kg:empty{display:none}.hd .ar{grid-column:3;grid-row:1}.jg{grid-template-columns:minmax(0,1fr);padding:12px;gap:2px}.c3>div,.ed{padding:12px}}',
    '@media print{.bt,.lk,.ar,.ft,.ed,details:not([open]){display:none!important}.cd{break-inside:avoid}.form th{width:210px;font-size:10.5pt}#r{font-size:10.5pt}.c3{grid-template-columns:1.25fr 1fr .85fr}.g b{font-size:12.5pt}}'
  ].join('\n');

  /* ---------- 그리기 ---------- */
  var host, root, openIds = null, editId = null, fullK = {}, lastPid, delArm = null, printing = false, seeding = false, showAll = {};
  /* [칸, 이름, 어디서 왔는지, 처음에 보여 줄 문장 수] */
  var T1R = [['dx', '질환(의학적 진단)', '1 검진', 2], ['ptdx', '물리치료적 진단', '3 진단', 1], ['symptom', '주요 증상', '1 검진', 3], ['onset', '발병·기간', '1 검진', 1], ['redflag', '위험신호', '1 검진', 1], ['want', '환자가 중요하게 여기는 활동', '1 검진', 3]];
  /* 앞 문장 n개만 (숫자의 소수점에서는 끊지 않음) */
  function firstS(t, n) { var m = String(t).match(/[\s\S]*?[.!?](?=\s|$)/g); return m && m.length > n ? m.slice(0, n).join('').trim() : String(t).trim(); }
  function shortOf(k, t, n) {
    if (k === 'ptdx') { var j = t.match(/치료사 판단:\s*([\s\S]+)/); return firstS(j ? j[1] : t, 1); }
    if (k === 'redflag') return lines(t).map(function (l) { return firstS(l, 1); }).join('\n');
    return firstS(lines(t)[0] || '', n);
  }
  function formHtml(S) {
    return '<h3>환자 확인</h3><table class="form"><tbody>' + T1R.map(function (d) {
      var t = String((S.t1.vals || {})[d[0]] || '').trim(), s = t ? shortOf(d[0], t, d[3]) : '', more = t && squash(s) !== squash(t), on = more && (fullK[d[0]] || printing);
      return '<tr><th scope="row"><span class="s">' + d[2] + '</span>' + d[1] + '</th><td>' + (t ? '<p>' + esc(s).replace(/\n/g, '<br>') + (more ? '<button type="button" class="lk" data-full="' + d[0] + '" aria-expanded="' + !!on + '">' + (on ? '접기 ▲' : '전체 글 ▼') + '</button>' : '') + '</p>' + (on ? '<p class="full">' + esc(t) + '</p>' : '') : '<span class="no">앞 단계에 입력값 없음</span>') + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function li(a) { return a.length ? '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : ''; }
  var NONE = '<span class="no">아직 적지 않음</span>';
  function keyGoal(r, gs) { var g = gs.filter(function (z) { return z.k === r.key; })[0] || gs[0]; return esc(g.label) + ' ' + esc(g.big); }
  function cardHtml(r, i, D) {
    var x = resolve(r, D), op = printing || openIds[r.id];
    var h = '<div class="cd' + (op ? ' op' : '') + '" data-id="' + esc(r.id) + '"><button type="button" class="hd" data-tg aria-expanded="' + !!op + '"><span class="n">' + (i + 1) + '</span><span><b>' + esc(r.title || '새 호소') + '</b>' + (x.issues.length ? ' <span class="rv">검토 필요</span>' : '') + (r.when ? '<small>' + esc(r.when) + '</small>' : '') + '</span><span class="kg">' + (!op && x.goals.length ? keyGoal(r, x.goals) : '') + '</span><span class="ar" aria-hidden="true">' + (op ? '▲' : '▼') + '</span></button>';
    if (!op) return h + '</div>';
    if (String(r.judge || '').trim()) h += '<div class="jg"><b>치료사 판단</b><span>' + esc(r.judge) + '</span></div>'; /* 비어 있으면 숨김 — [고치기]에서 작성 */
    /* NDI·PSFS 는 ICF 에서 '활동·참여' 쪽 */
    var mt = function (act) { return x.m.filter(function (m) { return (m.cat === 'activity') === act; }).map(function (m) { return esc(m.label) + ' ' + esc(m.val); }); };
    var imp = lines(r.imp).map(esc).concat(mt(false)), lim = lines(r.limits).map(esc).concat(mt(true));
    h += '<div class="c3"><div><h4>문제 분석 <span class="s">1 검진</span><span class="s">4-1</span></h4><h5>신체기능·구조 손상</h5>' + (li(imp) || NONE) + '<h5>활동·참여 제한</h5>' + (li(lim) || NONE) + '<h5>개인·환경요인</h5><span class="up">촉진</span> ' + (r.up ? esc(r.up) : NONE) + '<br><span class="dn">방해</span> ' + (r.dn ? esc(r.dn) : NONE) + '</div>';
    h += '<div><h4>중재 방향 <span class="s">③</span><span class="s">④</span></h4>' + li(lines(r.ivx).map(esc).concat(x.ivs.map(function (c) { return esc(c.name); })).concat(x.issues.map(function (t) { return '<span class="rv">검토 필요</span> ' + esc(t); }))) + '</div>';
    h += '<div><h4>목표 <span class="s">4-2</span></h4>' + (x.goals.map(function (g) { return '<div class="g' + (/→/.test(g.big) ? '' : ' t') + '">' + g.head + ' · ' + esc(g.label) + '<b>' + esc(g.big) + '</b></div>'; }).join('') || NONE) + '</div></div>';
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
    return '<div class="ed"><div class="w"><label for="e_judge">치료사 판단 <i>적으면 카드 맨 위에 보이고, 비워 두면 보이지 않습니다</i></label><textarea rows="1" id="e_judge" data-f="judge" placeholder="' + esc(r.ask || '무엇을 보고, 왜 그렇게 정했는지') + '">' + esc(r.judge) + '</textarea></div>' + T('title', '환자의 주요 호소') + T('when', '언제·얼마나') + T('imp', '신체기능·구조 손상', '한 줄에 하나씩') + T('limits', '활동·참여 제한', '한 줄에 하나씩') + T('up', '촉진 요인') + T('dn', '방해 요인') + T('ivx', '생활 조정·교육', '한 줄에 하나씩') + T('review', '검토할 것', '이 칸에서만 보임') +
      C('probs', '관련 문제', '4-1', D.P.map(function (p) { return [p.title, p.title]; }), r.probs) +
      C('m', '보여 줄 측정값', '숫자는 앞 단계에서 자동으로', D.M.map(function (m) { return [m.k, m.label + ' ' + m.val, m.off]; }), ids(x.m, 'k')) +
      C('ivs', '연결할 중재', '③', D.C.map(function (c) { return [c.id, c.name]; }), ids(x.ivs, 'id')) +
      C('goals', '연결할 목표', '4-2', D.G.map(function (g) { return [g.k, g.head + ' · ' + g.label + ' ' + g.big]; }), ids(x.goals, 'k')) +
      '<div class="w ft"><button type="button" class="bt f" data-ed>다 고쳤어요</button><span class="sp"></span><button type="button" class="bt d" data-del>이 호소 지우기</button></div></div>';
  }
  function foldsHtml(D, R) {
    var P = prio(), h = '';
    if (D.P.length) h += '<details data-k="p"' + (fullK._p ? ' open' : '') + '><summary>문제 목록 (4-1)<small>우선순위와 선정 근거</small></summary><div><table><thead><tr><th>문제</th><th>우선순위</th><th>선정 근거</th><th>카드</th></tr></thead><tbody>' + D.P.map(function (p, i) {
      var q = P.filter(function (z) { return z.title === p.title; })[0] || {}, at = R.map(function (r, n) { return r.probs.indexOf(p.title) >= 0 ? n + 1 : 0; }).filter(Boolean);
      return '<tr><td>' + (i + 1) + '. ' + esc(p.title) + '</td><td>' + esc(q.rank || '-') + '</td><td>' + esc(q.why || squash(p.meaning)) + '</td><td>' + (at.length ? at.join(', ') + '번' : '<span class="rv">없음</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div></details>';
    if (D.M.length) h += '<details data-k="m"' + (fullK._m ? ' open' : '') + '><summary>초기 측정값<small>통증 · ROM · 근력 · 균형 · 기능</small></summary><div><table><tbody>' + D.M.map(function (m) { return '<tr><td>' + esc(m.label) + '</td><td>' + esc(m.val) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
    return h;
  }
  function fitOne(t) { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = t.scrollHeight + 2 + 'px'; }
  function fit() { [].forEach.call(root.querySelectorAll('textarea'), fitOne); }
  function bar(R, D) {
    var b = document.getElementById('crMsg'); if (!b) return;
    var is = []; R.forEach(function (r, i) { resolve(r, D).issues.forEach(function (t) { is.push((i + 1) + '번 ' + t); }); });
    D.P.forEach(function (p, i) { if (!R.some(function (r) { return r.probs.indexOf(p.title) >= 0; })) is.push('4-1 문제 ' + (i + 1) + '번이 카드에 없음'); });
    if (R.length && !D.C.length) is.push('③ 중재 프로그램이 아직 없음');
    b.innerHTML = is.length ? '<b>검토 필요 ' + is.length + '개</b> · ' + esc(is.slice(0, 3).join(', ')) + (is.length > 3 ? ' 외 ' + (is.length - 3) + '개' : '') : '';
  }
  function render(force) {
    var S = St(); if (!S || !S.t1) return; ensure(); if (!root) return;
    var a = root.activeElement, pid = curId();
    if (!force && a && a.tagName === 'TEXTAREA') { bar(rows(), data()); return; }
    if (pid !== lastPid) { lastPid = pid; openIds = null; editId = null; fullK = {}; seeding = false; }
    seed(S);
    var D = data(), R = rows();
    if (!openIds || (R.length && !Object.keys(openIds).length)) { openIds = {}; if (R[0]) openIds[R[0].id] = 1; }
    var allOp = R.length && R.every(function (r) { return openIds[r.id]; });
    root.getElementById('r').innerHTML = formHtml(S) + '<h3>문제와 목표의 임상추론 <small>환자의 주요 호소별로 정리 · 제목을 누르면 펼쳐집니다</small></h3>' +
      (R.map(function (r, i) { return cardHtml(r, i, D); }).join('') || '<div class="emptybox">앞 단계(1 검진 ~ 4 치료계획)를 적으면 문제목록에 맞춰 여기에 정리됩니다.</div>') +
      '<div class="ft"><button type="button" class="bt" data-add>+ 호소 추가</button>' + (R.length ? '<button type="button" class="bt" data-all>' + (allOp ? '모두 접기' : '모두 펼치기') + '</button>' : '') + '</div>' + foldsHtml(D, R);
    fit(); bar(R, D);
  }
  /* 제출용 환자: 예전에 열어 본 브라우저에는 카드 내용이 없으므로 완성본 파일에서 한 번 가져옴 */
  /* 환자를 바꾸는 동안에는 환자 번호가 아직 예전 것이므로, 완성본의 ③ 중재가 실제로 들어 있을 때만 채움 (다른 환자에게 섞이지 않게) */
  function isDemo(S) { return curId() === DEMO_ID && !!S && (S.cards || []).some(function (c) { return c.id === DEMO_CARD; }); }
  function seed(S) {
    if (!isDemo(S) || S.t1.cr || seeding || !probs().length) return; seeding = true;
    fetch(DEMO_FILE).then(function (r) { return r.json(); }).then(function (d) {
      var T = St(), c = d.ix && d.ix.t1 && d.ix.t1.cr;
      if (c && isDemo(T) && !T.t1.cr) { T.t1.cr = c; save(); openIds = null; render(true); }
      else seeding = false;
    }).catch(function () { seeding = false; });
  }

  /* ---------- 자리 잡기 ---------- */
  function ensure() {
    if (host && host.isConnected) return;
    var pane = document.querySelector('#ptIx .ix-pane[data-pane="1"]'), t1 = document.getElementById('ixT1'), cf = pane && pane.querySelector('.ix-confirm'); if (!pane || !t1 || !cf) return;
    var st = document.createElement('style');
    st.textContent = 'html body #ptIx .ix-confirm{flex-wrap:wrap}html body #ptIx .ix-confirm #crMsg{flex-basis:100%}html body #ptIx .ix-confirm #crMsg:empty{display:none}#crOrig{border:1px solid #cfc9bf;margin-top:10px;background:#fff}#crOrig>summary{cursor:pointer;padding:11px 18px;font:700 15px/1.6 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1d3a6e}#crOrig>summary small{font-weight:400;font-size:13.5px;color:#5d5853;margin-left:8px}#crOrig>#ixT1{margin:0 18px 16px}@media(max-width:820px){#crOrig>#ixT1{margin:0 10px 12px}}@media print{#crOrig:not([open]),#crMsg{display:none!important}}';
    document.head.appendChild(st);
    cf.style.margin = '0 0 14px'; pane.insertBefore(cf, t1);
    var m = document.createElement('span'); m.id = 'crMsg'; cf.insertBefore(m, cf.firstChild);
    host = document.createElement('div'); host.id = 'crHost'; pane.insertBefore(host, t1);
    root = host.attachShadow({ mode: 'open' }); root.innerHTML = '<style>' + CSS + '</style><div id="r"></div>';
    var o = document.createElement('details'); o.id = 'crOrig'; o.innerHTML = '<summary>앞 단계에서 가져온 원문 11개<small>칸을 눌러 고칠 수 있습니다</small></summary>'; pane.insertBefore(o, t1); o.appendChild(t1);
    o.addEventListener('toggle', function () { if (o.open) [].forEach.call(t1.querySelectorAll('textarea'), function (t) { t.style.height = 'auto'; t.style.height = Math.min(Math.max(t.scrollHeight + 2, 44), 360) + 'px'; }); });
    t1.addEventListener('change', function () { render(true); });
    bind();
  }
  function rowOf(el) { var c = el.closest('.cd'), id = c && c.dataset.id; return own().filter(function (r) { return r.id === id; })[0]; }
  function bind() {
    root.addEventListener('input', function (e) {
      var t = e.target, f = t.dataset.f; if (!f) return; var r = rowOf(t); if (!r) return;
      r[f] = t.value; save(); fitOne(t); bar(rows(), data());
    });
    /* 고치기 칸에서 나가면 위쪽 카드에 반영 (다음에 누른 버튼이 사라지지 않게 잠깐 뒤에) */
    root.addEventListener('change', function (e) { var f = e.target.dataset.f; if (f) setTimeout(function () { render(); }, 250); });
    root.addEventListener('toggle', function (e) { var k = e.target.dataset && e.target.dataset.k; if (k) fullK['_' + k] = e.target.open; }, true);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset, c = b.closest('.cd'), id = c && c.dataset.id, r, R, sel;
      if ('del' in d) {
        if (delArm !== id) { delArm = id; b.textContent = '한 번 더 누르면 지워집니다'; return; }
        R = own(); R.splice(R.findIndex(function (z) { return z.id === id; }), 1); editId = null; save();
      }
      else if (d.full) fullK[d.full] = !fullK[d.full];
      else if ('tg' in d) { openIds[id] = !openIds[id]; if (!openIds[id] && editId === id) editId = null; sel = '[data-tg]'; }
      else if ('ed' in d) { editId = editId === id ? null : id; sel = editId ? '#e_judge' : '[data-ed]'; }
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

  var tm; function soon() { clearTimeout(tm); tm = setTimeout(function () { try { render(); } catch (e) { console.warn('[ixcheck]', e); } }, 120); }
  document.addEventListener('pt-ix-status', soon); document.addEventListener('pt-ix-tab', soon);
  window.addEventListener('resize', function () { if (root) fit(); });
  window.addEventListener('beforeprint', function () { printing = true; try { render(true); } catch (e) { console.warn('[ixcheck]', e); } });
  window.addEventListener('afterprint', function () { printing = false; try { render(true); } catch (e) { console.warn('[ixcheck]', e); } });
  soon();
  window.ggIxCheck = { goals: goals, measures: measures, rows: rows, render: render };
})();
