/* 꼬북이 웹 — ⑥ 중재 덧붙임 기능 (기록지 내용은 바꾸지 않고 화면에 얹음)
   1) ② 중재 근거 검색: 📊 근거 현황판 — 근거 목록 × ③ 중재 프로그램 연결 현황 (숫자 칸 · 중재별 막대 · 연결 매트릭스)
      + 업그레이드: 연구설계 색(메타분석·RCT·지침…), 무료 전문(PMC) 표시, 상태 배지 → 그 문제의 PICO 로 이동, 휴대폰은 카드 보기
   2) ④ 환자 교육·가정운동: 가정운동 표 → 운동별 카드 입력, 환자용 안내문을 '가정통신문' 형식으로(미리보기 = 인쇄물)
      + 쉬운 말 점검(바꾸기/되돌리기), 동영상 QR(파일 안에서 생성), 어르신용 큰 글씨, 운동 그림(설문도구 운동 그림 사람 보기)
   저장은 기록지와 같은 곳(ptIxState → ptIxSave). 새로 생긴 칸: edu.rows[].pos·tip·video·fig, edu.bigFont, edu._plainUndo */
(function () {
  'use strict';
  if (window.__ggobugiIxPlus) return; window.__ggobugiIxPlus = true;
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function St() { try { return window.ptIxState && window.ptIxState(); } catch (e) { return null; } }
  function saveS() { try { window.ptIxSave(); } catch (e) { } }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function probList() { try { return (typeof ptLastProblems !== 'undefined' && ptLastProblems) || []; } catch (e) { return []; } }
  function toast(m) { var t = $('#wsToast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  function flash(el) { if (!el) return; el.classList.remove('wa-flash'); void el.offsetWidth; el.classList.add('wa-flash'); setTimeout(function () { el.classList.remove('wa-flash'); }, 2200); }
  function hm() { var d = new Date(); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

  /* 바깥(일반 화면) 스타일: 입력 카드·숨김·깜빡임 */
  var css = document.createElement('style'); css.id = 'waIxPlusCss';
  css.textContent = [
    '#ptIx .wa-hide{display:none!important}',
    '@keyframes waFlash{0%,100%{box-shadow:0 0 0 0 rgba(83,128,240,0)}20%,60%{box-shadow:0 0 0 4px rgba(83,128,240,.55)}40%,80%{box-shadow:0 0 0 2px rgba(83,128,240,.2)}}',
    '.wa-flash{animation:waFlash 2s ease;border-radius:12px}',
    '#waHlHost{display:block;margin:14px 0}',
    'html body #ptIx #waSrcWrap{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:16px;align-items:stretch;margin-top:16px}',
    'html body #ptIx #waSrcWrap>.wa-srcl{min-width:0}html body #ptIx #waSrcWrap>.wa-srcl>.ix-k2{margin-top:0!important}',
    'html body #ptIx #waEvbHost{display:block;margin:0}',
    'html body #ptIx #waEvbHost3{display:block;margin:14px 0 16px}',
    '@media (max-width:900px){html body #ptIx #waSrcWrap{grid-template-columns:1fr}}',
    '@media print{#waSrcWrap{display:block!important}}',
    '@media print{#waEvbHost,#waEvbHost3,#waHxEd .wa-hx-del,#waHlHost{display:none!important}}',
    'html body #ptIx #waHxEd{display:grid;gap:12px;margin-top:4px}',
    'html body #ptIx .wa-hx{border:1px solid #dfe5ee;border-radius:14px;background:#fff;overflow:hidden}',
    'html body #ptIx .wa-hx-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#f4f6fa;border-bottom:1px solid #e3e8f0}',
    'html body #ptIx .wa-hx-n{flex:none;width:28px;height:28px;border-radius:8px;border:2px solid #27417f;display:grid;place-items:center;font-weight:800;color:#27417f!important;-webkit-text-fill-color:#27417f!important;background:#fff}',
    'html body #ptIx .wa-hx-h input{flex:1;min-width:0;font-size:15.5px!important;font-weight:800!important}',
    'html body #ptIx .wa-hx-ev{font-size:11.5px;color:#6b7a90!important;-webkit-text-fill-color:#6b7a90!important;white-space:nowrap}',
    'html body #ptIx .wa-hx-b{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:10px 12px;padding:12px}',
    'html body #ptIx .wa-hx-b label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:800;color:#46566f!important;-webkit-text-fill-color:#46566f!important;margin:0}',
    'html body #ptIx .wa-hx-b label.full{grid-column:1/-1}',
    'html body #ptIx .wa-hx-b textarea,html body #ptIx .wa-hx-b input,html body #ptIx .wa-hx-b select{font-weight:400!important;font-size:14px!important;width:100%;box-sizing:border-box}',
    'html body #ptIx .wa-hx-side{display:grid;gap:10px;align-content:start}',
    'html body #ptIx .wa-hx-fig{display:flex;align-items:center;gap:10px}',
    'html body #ptIx .wa-hx-fig .wa-hx-th{flex:none;width:118px;border:1px solid #e3e8f0;border-radius:8px;background:#fafbfd;line-height:0}',
    'html body #ptIx .wa-hx-fig .wa-hx-th svg{width:100%!important;height:auto}',
    'html body #ptIx .wa-hx-fig select{flex:1}',
    'html body #ptIx .wa-hx-note{font-size:12px;color:#6b7a90!important;-webkit-text-fill-color:#6b7a90!important;margin:2px 0 0}',
    '@media (max-width:720px){html body #ptIx .wa-hx-b{grid-template-columns:1fr}}',
    'html body #ptIx .wa-hx-fig .wa-hx-th.go{cursor:zoom-in;position:relative;transition:box-shadow .15s,border-color .15s}',
    'html body #ptIx .wa-hx-fig .wa-hx-th.go:hover{border-color:#5380f0;box-shadow:0 0 0 3px rgba(83,128,240,.2)}',
    'html body #ptIx .wa-hx-fig .wa-hx-th.go:after{content:"🔍 운동 방법";position:absolute;right:4px;bottom:4px;font:800 10px/1 "Noto Sans KR","Malgun Gothic",sans-serif;color:#fff;background:rgba(39,65,127,.85);border-radius:6px;padding:3px 5px}',
    /* 운동 방법 팝업 (8 설문도구의 운동 카드와 같은 모양) */
    '#waExPop{position:fixed;inset:0;z-index:2147483001;background:rgba(15,23,42,.5);display:flex;align-items:flex-start;justify-content:center;padding:5vh 16px;overflow:auto;font-family:"Noto Sans KR","Malgun Gothic",sans-serif;color:#363b4f}',
    '#waExPop .xp{width:min(440px,100%);background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.25);animation:waXp .18s ease}@keyframes waXp{from{transform:translateY(10px);opacity:0}to{transform:none;opacity:1}}',
    '#waExPop .xp-h{display:flex;align-items:center;gap:8px;padding:12px 14px 10px 18px;border-bottom:1px solid #dde4ee}#waExPop .xp-h b{font-size:15.5px;font-weight:800;color:#27417f;flex:1}#waExPop .xp-h small{font-size:12px;color:#6b7a90;font-weight:600}',
    'html body #waExPop .xp-x{appearance:none;border:0!important;background:#eef1f6!important;color:#27417f!important;-webkit-text-fill-color:#27417f!important;width:32px;height:32px;border-radius:50%;font:900 15px/1 sans-serif;cursor:pointer;box-shadow:none!important;margin:0!important;padding:0!important}',
    '#waExPop .xp-f{background:#fbfaf7;border-bottom:1px solid #dde4ee;padding:10px 12px 8px}',
    '#waExPop .q-fig{max-width:380px;margin:0 auto}#waExPop .q-fig svg{display:block;width:100%;height:auto;max-height:230px;border-radius:10px;background:linear-gradient(#fbfcfe,#f1f4f9)}',
    '#waExPop .q-figseg{display:inline-flex;background:#eef1f6;border-radius:999px;padding:3px;gap:2px;margin-bottom:6px}',
    'html body #waExPop .q-figseg button{appearance:none;border:0!important;background:transparent!important;color:#5b6478!important;-webkit-text-fill-color:#5b6478!important;font:700 12.5px/1 "Noto Sans KR","Malgun Gothic",sans-serif;padding:6px 14px;border-radius:999px;cursor:pointer;box-shadow:none!important;margin:0!important;min-height:0!important}',
    'html body #waExPop .q-figseg button.on{background:#fff!important;color:#27417f!important;-webkit-text-fill-color:#27417f!important;box-shadow:0 1px 4px rgba(29,58,110,.18)!important}',
    'html body #waExPop .q-figseg button[data-figv="muscle"].on{color:#b4231c!important;-webkit-text-fill-color:#b4231c!important}',
    '#waExPop .q-figph{display:flex;gap:3px;margin-top:6px}#waExPop .q-figph span{flex:1;text-align:center;font-size:11px;font-weight:700;color:#6b7a90;padding:4px 2px;border-radius:7px;background:#f1f3f7;line-height:1.2}#waExPop .q-figph span.on{background:#27417f;color:#fff}',
    'html body #waExPop .q-figph span{color:#6b7a90!important;-webkit-text-fill-color:#6b7a90!important}html body #waExPop .q-figph span.on{background:#27417f!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    '#waExPop .q-figchips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#waExPop .q-figchip{font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:999px;background:#ffe9e6;color:#b4231c;border:1px solid #f6c3bc}',
    '#waExPop .q-figchip.stretch{background:#fff1e3;color:#b45309;border-color:#f6d2ad}#waExPop .q-figchip.relax{background:#e8f0ff;color:#2456b3;border-color:#c5d6f6}#waExPop .q-figchip.dim{background:#f1f3f7;color:#5b6478;border-color:#dde2ea;font-weight:600}',
    '#waExPop .xp-b{padding:14px 18px 18px}#waExPop .xp-b h5{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:800;margin:0 0 3px;color:#2b3245}',
    '#waExPop .xp-b small{display:block;font-size:12.5px;color:#6b7a90}#waExPop .xp-b p{font-size:14px;line-height:1.7;margin:8px 0}#waExPop .xp-b em{display:inline-block;font-style:normal;font-size:13.5px;font-weight:800;color:#27417f;background:#eaf0fe;border-radius:8px;padding:6px 10px}',
    '#waExPop .xp-note{margin-top:10px;font-size:12px;color:#6b7a90}'
  ].join('\n');
  document.head.appendChild(css);

  /* ================= 1) 근거 현황판 ================= */
  var FOLD_KEY = 'ggobugi_web_evb_fold';
  function designOf(e) {
    var s = [e.design, (e.f || {}).design, e.title, e.titleKo].join(' ');
    if (/meta-?analy|메타/i.test(s)) return ['메타분석', 'sr'];
    if (/systematic|체계적/i.test(s)) return ['체계적 고찰', 'sr'];
    if (/guideline|지침|consensus|권고/i.test(s)) return ['진료지침', 'gl'];
    if (/random|RCT|무작위/i.test(s)) return ['RCT', 'rct'];
    if (/cohort|코호트|longitudinal/i.test(s)) return ['코호트', 'obs'];
    if (/case|증례|cross-sectional|단면/i.test(s)) return ['관찰 연구', 'obs'];
    if (/review|고찰/i.test(s)) return ['문헌 고찰', 'oth'];
    return ['설계 미확인', 'oth'];
  }
  /* 근거 세기 순서 (왼쪽일수록 센 근거): 메타분석 > 체계적 고찰 > 진료지침 > RCT > 코호트 > 관찰 > 문헌 고찰 > 미확인, 같으면 최신 먼저 */
  var DRANK = { '메타분석': 0, '체계적 고찰': 1, '진료지침': 2, 'RCT': 3, '코호트': 4, '관찰 연구': 5, '문헌 고찰': 6, '설계 미확인': 7 };
  function evOrder(ev) { return ev.map(function (e, j) { return j; }).sort(function (a, b) { var x = DRANK[designOf(ev[a])[0]], y = DRANK[designOf(ev[b])[0]]; return x - y || (+ev[b].year || 0) - (+ev[a].year || 0) || a - b; }); }
  /* 논문 칸 아래 한국어 한 줄 주제 (제목·중재군 칸의 단서어로 자동 · 없으면 한국어 제목 앞부분) */
  var TOPIC = [[/pain (neuro)?science education|pain education|education.{0,40}exercise|exercise.{0,30}education/i, '통증 교육 + 운동'], [/manual therapy versus|manual therapy vs|versus.{0,30}exercise.{0,20}manual/i, '도수치료 vs 운동'],
    [/manual|mobili[sz]ation|manipulation/i, '도수치료·가동술'], [/deep (cervical )?(neck )?flexor|craniocervical|DNF/i, '깊은목굽힘근 운동'], [/scapula|shoulder girdle|scapulothoracic/i, '어깨뼈 안정화 운동'],
    [/propriocept|sensorimotor|joint position|kinesthe/i, '감각운동·위치감각 훈련'], [/balance|postural (control|stability)|posturograph/i, '균형·자세조절 훈련'], [/gait|walking/i, '걷기·보행'],
    [/motor control|stabili[sz]ation exercise/i, '운동조절·안정화 운동'], [/strength|resistance|endurance training/i, '근력·지구력 운동'], [/types? of exercise|exercise types|different exercise/i, '운동 종류별 효과'],
    [/ergonom|workplace|office|work-?station/i, '작업환경 조정'], [/return to (work|activity)|graded (activity|exposure)|activity pacing/i, '단계적 활동 복귀'], [/digital|telehealth|app-based|online/i, '디지털·원격 운동'],
    [/micro-?exercise|exercise breaks?/i, '짧은 운동(미세운동)'], [/home exercise|home-based/i, '가정운동 프로그램'], [/tactile|oculomotor|eye movement/i, '감각·눈 운동 훈련'], [/thoracic (flexibility|mobility)|thoracic spine/i, '등뼈 유연성 운동'],
    [/stretch/i, '스트레칭'], [/posture|forward head/i, '자세 교정'], [/exercise|training/i, '운동 치료']];
  function topicOf(e) { var s = [e.title, (e.f || {}).ig].join(' '); for (var i = 0; i < TOPIC.length; i++) if (TOPIC[i][0].test(s)) return TOPIC[i][1]; var k = String(e.titleKo || '').trim(); return k ? (k.length > 14 ? k.slice(0, 14) + '…' : k) : ''; }
  function who(e) { var a = String(e.authors || '').split(/[,;]/)[0].trim(); a = a.replace(/\s+[A-Z]{1,3}$/, ''); return (a || '저자 미상') + (/[,;]/.test(e.authors || '') || /외/.test(e.authors || '') ? ' 외' : '') + (e.year ? ' ' + e.year : ''); }
  function boardData(S) {
    var ev = S.ev || [], cards = S.cards || [], ids = {};
    ev.forEach(function (e) { ids[e.id] = 1; });
    var P = probList();
    var rows = cards.map(function (c, i) {
      var link = (c.evid || []).filter(function (id) { return ids[id]; });
      var pt = (c.probs || [])[0] || '', pi = -1;
      P.forEach(function (p, k) { if (pi < 0 && p && p.title === pt) pi = k; });
      return { c: c, i: i, link: link, n: link.length, prob: pt, pi: pi };
    });
    var linkedPapers = ev.filter(function (e) { return cards.some(function (c) { return (c.evid || []).indexOf(e.id) >= 0; }); }).length;
    return { ev: ev, rows: rows, linkedPapers: linkedPapers, covered: rows.filter(function (r) { return r.n > 0; }).length };
  }
  var EVB_CSS = [
    ':host{all:initial;display:block;font-family:"Pretendard Variable","Noto Sans KR","Malgun Gothic",sans-serif;color:#2b3245}',
    '*{box-sizing:border-box}',
    '.b{border:1px solid #dfe5ee;border-radius:16px;background:#f6f8fc;overflow:hidden;box-shadow:0 1px 2px rgba(10,42,92,.05),0 6px 18px rgba(10,42,92,.05)}',
    '.h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;background:linear-gradient(115deg,#27417f,#3f66cf);color:#fff;cursor:pointer;user-select:none}',
    '.h b{font-size:16px;font-weight:800}.h small{font-size:12.5px;opacity:.85}.h .sp{flex:1}.h .t{font-size:12px;opacity:.85}',
    '.h button{all:unset;cursor:pointer;font-size:12.5px;font-weight:700;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.4);border-radius:8px;padding:5px 10px}',
    '.in{padding:14px}',
    '.kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}',
    '.k{background:#fff;border:1px solid #e3e8f0;border-radius:12px;padding:11px 12px 10px;border-top:4px solid var(--c)}',
    '.k span{display:block;font-size:12.5px;font-weight:700;color:#46566f}.k strong{font-size:26px;font-weight:900;color:#1d2a44;letter-spacing:-.5px}.k strong em{font-style:normal;font-size:13px;font-weight:700;color:#6b7a90;margin-left:3px}',
    '.k .r{display:flex;align-items:flex-end;justify-content:space-between}.k .p{font-size:12px;font-weight:800;color:#46566f}',
    '.bar{height:6px;border-radius:9px;background:#e9edf4;margin-top:6px;overflow:hidden}.bar i{display:block;height:100%;background:var(--c);border-radius:9px}',
    '.lv{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0;align-items:center;font-size:12px;color:#46566f}.lv b{font-weight:800;margin-right:2px}',
    '.chip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;background:#fff;border:1px solid #dfe5ee;color:#46566f}',
    '.dot{width:9px;height:9px;border-radius:3px;background:var(--c);display:inline-block}',
    '.sec{background:#fff;border:1px solid #e3e8f0;border-radius:12px;padding:12px;margin-top:10px}',
    '.sec-h{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:13px;font-weight:800;color:#2b3245;margin-bottom:8px}.sec-h .sp{flex:1}.sec-h small{font-weight:500;color:#6b7a90;font-size:12px}',
    '.stack{display:flex;height:24px;border-radius:7px;overflow:hidden;background:#eef1f6}.stack div{display:grid;place-items:center;color:#fff;font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;min-width:0}',
    '.ok{--c:#2e8b57}.mid{--c:#4f6fd8}.no{--c:#d6a019}',
    '.leg{display:flex;gap:12px;font-size:12px;color:#46566f;font-weight:600}',
    '.tw{overflow-x:auto;border:1px solid #e3e8f0;border-radius:10px}',
    'table{border-collapse:collapse;width:100%;min-width:560px;font-size:13px}',
    'th,td{border-bottom:1px solid #edf0f5;padding:8px 10px;text-align:center;vertical-align:middle}',
    'th{background:#f6f8fc;font-weight:800;color:#2b3245}th:first-child,td:first-child{text-align:left;position:sticky;left:0;background:#fff;z-index:1;min-width:210px}th:first-child{background:#f6f8fc}',
    'td:first-child a{color:#1d2a44;font-weight:800;text-decoration:none;border-bottom:1px dashed #9aa7bd;cursor:pointer}td:first-child a:hover{color:#3f66cf}',
    'td:first-child small{display:block;font-size:11.5px;color:#6b7a90;margin-top:3px;line-height:1.4}',
    '.ph{cursor:pointer;min-width:104px}.ph b{display:block;font-size:12.5px;color:#1d2a44;border-bottom:1px dashed #9aa7bd;display:inline-block}.ph:hover b{color:#3f66cf}',
    '.tp{display:block;margin:3px auto 0;font-size:11px;font-weight:700;color:#46566f;line-height:1.3;max-width:120px;word-break:keep-all}',
    '.ordnote{font-size:11.5px;color:#6b7a90;margin:-2px 0 8px}.ordnote b{color:#2b3245}',
    '.ds{display:inline-block;margin-top:4px;font-size:10.5px;font-weight:800;color:#fff;background:var(--c);border-radius:5px;padding:1px 6px}',
    '.pmc{display:inline-block;margin:4px 0 0 3px;font-size:10px;font-weight:900;color:#1f7a4d;background:#e5f6ec;border:1px solid #9fd8b6;border-radius:5px;padding:0 5px}',
    '.zero{display:block;font-size:10.5px;color:#b45309;margin-top:2px}',
    '.sr{--c:#2e8b57}.rct{--c:#3f66cf}.gl{--c:#7a4fd0}.obs{--c:#c88a12}.oth{--c:#8a94a6}',
    'td.cell{cursor:pointer}td.cell:hover{background:#f1f5ff}',
    '.sq{display:inline-block;width:15px;height:15px;border-radius:4px;background:var(--c);box-shadow:0 0 0 2px #fff,0 0 0 3px var(--c)}.dt{color:#b8c0cc;font-size:16px;line-height:1}',
    '.st{all:unset;cursor:pointer;display:inline-flex;gap:4px;align-items:center;font-size:12px;font-weight:800;border-radius:8px;padding:5px 10px;white-space:nowrap}',
    '.st.no{background:#fff6dd;color:#8a5a00;border:1px solid #f1d37a}.st.mid{background:#ecf1ff;color:#2a49a8;border:1px solid #c4d2fa}.st.ok{background:#e6f5ec;color:#1f6b43;border:1px solid #a9dbbd}.st:hover{filter:brightness(.96)}',
    'tfoot td{font-weight:800;background:#f6f8fc;border-top:2px solid #dfe5ee}tfoot td:first-child{background:#f6f8fc}',
    '.empty{background:#fff;border:1px dashed #c9d3e2;border-radius:12px;padding:16px;font-size:14px;line-height:1.7;color:#46566f}.empty b{color:#1d2a44}',
    '.cards{display:none}',
    '.mc{border:1px solid #e3e8f0;border-radius:12px;padding:10px;margin-top:8px;background:#fff}.mc-h{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.mc-h a{font-weight:800;color:#1d2a44;font-size:13.5px;text-decoration:none;border-bottom:1px dashed #9aa7bd}',
    '.mc small{display:block;color:#6b7a90;font-size:11.5px;margin:3px 0 6px}.mc .pp{display:flex;flex-wrap:wrap;gap:5px}',
    '.pc{all:unset;cursor:pointer;font-size:11.5px;font-weight:700;border-radius:999px;padding:4px 9px;border:1px solid #dfe5ee;color:#6b7a90;background:#fff}.pc.on{background:var(--c);border-color:var(--c);color:#fff}',
    '@media (max-width:720px){.kpi{grid-template-columns:repeat(2,minmax(0,1fr))}.tw{display:none}.cards{display:block}.h small{display:none}}',
    '.open{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:14px;width:100%;padding:16px 20px;border-radius:16px;background:linear-gradient(115deg,#27417f,#3f66cf);color:#fff;box-shadow:0 6px 18px rgba(39,65,127,.25)}',
    '.open:hover{filter:brightness(1.07)}.open .ic{font-size:30px;line-height:1}.open b{display:block;font-size:19px;font-weight:900}.open small{display:block;font-size:13px;opacity:.9;margin-top:3px}.open .sp{flex:1}',
    '.open .nums{display:flex;gap:8px;flex-wrap:wrap}.open .nums span{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:6px 10px;font-size:13px;font-weight:800;white-space:nowrap}.open .go{font-size:15px;font-weight:900;background:#fff;color:#27417f;border-radius:10px;padding:9px 14px;white-space:nowrap}',
    '.ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.5);display:none;align-items:flex-start;justify-content:center;padding:4vh 16px;overflow:auto}.ov.on{display:flex}',
    '.md{width:min(1120px,100%);animation:pop .18s ease}@keyframes pop{from{transform:translateY(10px) scale(.98);opacity:0}to{transform:none;opacity:1}}',
    '.x{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.45);font-size:17px;font-weight:900}.x:hover{background:rgba(255,255,255,.3)}',
    '@media (max-width:720px){.ov{padding:2vh 8px}}',
    '.fold .in{display:none}',
    ':host(#waEvbHost){height:100%}#btn{height:100%}',
    '.sqb{all:unset;box-sizing:border-box;cursor:pointer;width:100%;height:100%;min-height:150px;display:flex;flex-direction:column;gap:9px;padding:13px 14px;border-radius:20px;background:radial-gradient(120% 90% at 100% 0%,#4b74e0 0%,#27417f 55%,#1c2f5e 100%);color:#fff;box-shadow:0 8px 22px rgba(39,65,127,.28),inset 0 1px 0 rgba(255,255,255,.18);transition:transform .15s,box-shadow .15s}',
    '.sqb:hover{transform:translateY(-2px);box-shadow:0 12px 28px rgba(39,65,127,.36),inset 0 1px 0 rgba(255,255,255,.18)}.sqb:focus-visible{outline:3px solid #f4de57;outline-offset:2px}',
    '.sq-h{display:flex;align-items:center;gap:7px}.sq-ic{font-size:20px;line-height:1}.sq-h b{font-size:16px;font-weight:900;flex:1}.sq-go{font-size:12px;font-weight:900;background:#fff;color:#27417f;border-radius:8px;padding:4px 8px}',
    '.sq-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.sq-k>span{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:11px;padding:6px 7px}',
    '.sq-k em{display:block;font-style:normal;font-size:22px;font-weight:900;line-height:1.1;letter-spacing:-.5px}.sq-k em s{text-decoration:none;font-size:13px;opacity:.75;font-weight:800}.sq-k small{display:block;font-size:10.5px;opacity:.85;font-weight:700;white-space:nowrap}.sq-k .warn em{color:#ffd166}',
    '.sq-bar{display:flex;height:9px;border-radius:9px;overflow:hidden;background:rgba(255,255,255,.15)}.sq-bar i{display:block}',
    '.sq-dots{display:flex;flex-wrap:wrap;gap:4px}.sq-dots i{width:11px;height:11px;border-radius:3px;display:block}',
    '.sq-empty{font-size:12px;opacity:.85}'
  ].join('\n');
  /* mode: 'modal' = ② 팝업(닫기 ✕) · 'inline' = ③ 위에 늘 펼쳐 둠(접기 없음) */
  function boardHtml(S, mode) {
    var D = boardData(S), ev = D.ev, R = D.rows, M = R.length, N = ev.length, fold = false;
    var head = '<div class="h" style="cursor:default"><b>📊 근거 현황판</b><small>근거 목록 × ③ 중재 프로그램 연결 현황</small><span class="sp"></span><span class="t">업데이트 ' + hm() + '</span>' + (mode === 'modal' ? '<button type="button" class="x" data-close aria-label="닫기">✕</button>' : '') + '</div>';
    if (!N && !M) return '<div class="b' + (fold ? ' fold' : '') + '">' + head + '<div class="in"><div class="empty">📂 <b>근거 목록 논문과 ③ 중재 카드가 아직 없어요.</b><br>위에서 논문을 찾아 <b>[근거 목록에 추가]</b>하고 ③에서 중재 프로그램을 설계하세요. 저장해 둔 기록이 있으면 기록지 위쪽의 <b>💾 JSON 복원</b>을 먼저 하세요.</div></div></div>';
    var pct = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
    var ok = R.filter(function (r) { return r.n >= 2; }).length, mid = R.filter(function (r) { return r.n === 1; }).length, no = M - ok - mid;
    var tile = function (cls, lab, big, unit, p, color) { return '<div class="k" style="--c:' + color + '"><span>' + lab + '</span><div class="r"><strong>' + big + '<em>' + unit + '</em></strong>' + (p == null ? '' : '<span class="p">' + p + '%</span>') + '</div><div class="bar"><i style="width:' + (p == null ? 100 : p) + '%"></i></div></div>'; };
    var lvCount = {}; ev.forEach(function (e) { var d = designOf(e); lvCount[d[1]] = (lvCount[d[1]] || 0) + 1; });
    var pmcN = ev.filter(function (e) { return e.pmcid; }).length;
    var LV = [['sr', '메타분석·체계적 고찰'], ['rct', 'RCT'], ['gl', '진료지침'], ['obs', '관찰 연구'], ['oth', '기타·미확인']];
    var o = '<div class="b' + (fold ? ' fold' : '') + '">' + head + '<div class="in">';
    o += '<div class="kpi">' + tile('', '근거 목록', N, '편', null, '#3f66cf') + tile('', '중재에 연결된 논문', D.linkedPapers + ' / ' + N, '편', pct(D.linkedPapers, N), '#d6a019') +
      tile('', '근거 확보 중재', D.covered + ' / ' + M, '개', pct(D.covered, M), '#2e8b57') + tile('', '근거 없는 중재', M - D.covered, '개', pct(M - D.covered, M), '#c0573f') + '</div>';
    o += '<div class="lv"><b>근거 수준</b>' + LV.filter(function (l) { return lvCount[l[0]]; }).map(function (l) { return '<span class="chip ' + l[0] + '"><i class="dot"></i>' + l[1] + ' ' + lvCount[l[0]] + '</span>'; }).join('') +
      (pmcN ? '<span class="chip" style="color:#1f7a4d;border-color:#9fd8b6;background:#e5f6ec">FULL TEXT 무료 전문 ' + pmcN + '편</span>' : '') + (N ? '' : '<span class="chip">논문 없음</span>') + '</div>';
    if (M) {
      var seg = function (n, cls, lab) { return n ? '<div class="' + cls + '" style="flex:' + n + ';background:var(--c)">' + lab + ' ' + n + '</div>' : ''; };
      o += '<div class="sec"><div class="sec-h">중재별 근거 확보 현황<span class="sp"></span><span class="leg"><span class="ok"><i class="dot"></i> 충분 (2편 이상)</span><span class="mid"><i class="dot"></i> 보강 필요 (1편)</span><span class="no"><i class="dot"></i> 근거 없음</span></span></div>' +
        '<div class="stack">' + seg(ok, 'ok', '충분') + seg(mid, 'mid', '보강') + seg(no, 'no', '없음') + '</div></div>';
      var badge = function (r) { return r.n >= 2 ? '<button type="button" class="st ok" data-st="' + r.i + '">✔ 충분 · ' + r.n + '편</button>' : r.n === 1 ? '<button type="button" class="st mid" data-st="' + r.i + '">보강 필요 · 1편 ＋찾기</button>' : '<button type="button" class="st no" data-st="' + r.i + '">🔍 근거 찾기</button>'; };
      var sub = function (r) { return esc(r.c.cls || '') + (r.prob ? ' · 문제 ' + (r.pi >= 0 ? (r.pi + 1) + '. ' : '') + esc(r.prob) : ''); };
      var colN = ev.map(function (e) { return R.filter(function (r) { return r.link.indexOf(e.id) >= 0; }).length; });
      var ORD = evOrder(ev), EVS = ORD.map(function (j) { return ev[j]; });
      o += '<div class="sec"><div class="sec-h">연결 매트릭스 <small><b>중재 이름</b> → ③ 카드로 이동 · <b>상태 배지</b> → ② 그 중재의 문제로 근거 더 찾기 · <b>논문 이름</b> → 근거 목록의 논문 · <b>칸</b> → 연결 ■ / 해제</small></div>';
      o += '<div class="ordnote">논문은 <b>근거가 센 순서</b>로 놓였어요 — 왼쪽부터 메타분석 → 체계적 고찰 → 진료지침 → RCT → 관찰 연구 (같으면 최신 먼저) · 논문 이름에 마우스를 올리면 한국어 제목</div>';
      o += '<div class="tw"><table><thead><tr><th>중재 프로그램</th><th>근거 상태</th>' + ORD.map(function (j) { var e = ev[j], d = designOf(e), tp = topicOf(e); return '<th class="ph ' + d[1] + '" data-pv="' + j + '" title="' + esc((e.titleKo ? e.titleKo + '\n' : '') + (e.title || '')) + '"><b>' + esc(who(e)) + '</b>' + (tp ? '<span class="tp">' + esc(tp) + '</span>' : '') + '<span class="ds">' + d[0] + '</span>' + (e.pmcid ? '<span class="pmc">FULL TEXT</span>' : '') + (colN[j] ? '' : '<span class="zero">미연결</span>') + '</th>'; }).join('') + '</tr></thead><tbody>';
      o += R.map(function (r) { return '<tr><td><a data-go="' + r.i + '">' + (r.i + 1) + '. ' + esc(r.c.name || '(이름 없는 중재)') + '</a><small>' + sub(r) + '</small></td><td>' + badge(r) + '</td>' + ORD.map(function (j) { var e = ev[j], on = r.link.indexOf(e.id) >= 0; return '<td class="cell ' + designOf(e)[1] + '" data-c="' + r.i + '" data-p="' + j + '" title="' + (on ? '연결 해제' : '연결하기') + '">' + (on ? '<i class="sq"></i>' : '<span class="dt">·</span>') + '</td>'; }).join('') + '</tr>'; }).join('');
      o += '</tbody><tfoot><tr><td>논문별 연결 중재 수</td><td>' + R.reduce(function (a, r) { return a + r.n; }, 0) + '건</td>' + ORD.map(function (j) { return '<td>' + colN[j] + '</td>'; }).join('') + '</tr></tfoot></table></div>';
      o += '<div class="cards">' + R.map(function (r) { return '<div class="mc"><div class="mc-h"><a data-go="' + r.i + '">' + (r.i + 1) + '. ' + esc(r.c.name || '(이름 없는 중재)') + '</a>' + badge(r) + '</div><small>' + sub(r) + '</small><div class="pp">' + ORD.map(function (j) { var e = ev[j], on = r.link.indexOf(e.id) >= 0, tp = topicOf(e); return '<button type="button" class="pc ' + designOf(e)[1] + (on ? ' on' : '') + '" data-c="' + r.i + '" data-p="' + j + '" title="' + esc(e.titleKo || e.title || '') + '">' + (on ? '■ ' : '＋ ') + esc(who(e)) + (tp ? ' · ' + esc(tp) : '') + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div></div>';
    } else o += '<div class="sec"><div class="empty">③ 중재 카드가 아직 없어요. ③ 환자 맞춤 중재 프로그램에서 카드를 만들면 여기에 연결 현황이 나와요.</div></div>';
    return o + '</div></div>';
  }
  /* 검색 버튼 오른쪽의 둥근 정사각형 버튼 — 버튼 자체가 작은 현황판 */
  function openBtnHtml(S) {
    var D = boardData(S), R = D.rows, M = R.length, N = D.ev.length;
    var ok = R.filter(function (r) { return r.n >= 2; }).length, mid = R.filter(function (r) { return r.n === 1; }).length, no = M - ok - mid;
    var seg = function (n, c) { return n ? '<i style="flex:' + n + ';background:' + c + '"></i>' : ''; };
    var dots = R.slice(0, 24).map(function (r) { return '<i style="background:' + (r.n >= 2 ? '#5fd39a' : r.n === 1 ? '#8fb0ff' : '#f2c14e') + '"></i>'; }).join('');
    return '<button type="button" class="sqb" data-open aria-label="근거 현황판 열기"><span class="sq-h"><span class="sq-ic">📊</span><b>근거 현황판</b><span class="sq-go">열기 ↗</span></span>' +
      '<span class="sq-k"><span><em>' + N + '</em><small>근거 논문</small></span><span><em>' + D.covered + '<s>/' + M + '</s></em><small>근거 확보 중재</small></span><span class="warn"><em>' + (M - D.covered) + '</em><small>근거 없음</small></span></span>' +
      (M ? '<span class="sq-bar">' + seg(ok, '#5fd39a') + seg(mid, '#8fb0ff') + seg(no, '#f2c14e') + '</span><span class="sq-dots">' + dots + '</span>' : '<span class="sq-empty">③ 중재 카드가 생기면 연결 현황이 보여요</span>') + '</button>';
  }
  var evbSig = '', evbOpen = false;
  function setOpen(v) {
    evbOpen = v; var h = $('#waEvbModal'); if (!h) return;
    h.shadowRoot.getElementById('ov').classList.toggle('on', v);
    document.documentElement.style.overflow = v ? 'hidden' : '';
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && evbOpen) setOpen(false); });
  /* 논문 검색 줄 바로 아래에 검색 결과가 오도록: 국내 논문(KCI)·근거 직접 추가 칸은 검색 결과 아래(근거 목록 위)로 옮김 */
  function moveBlocks() {
    var res = $('#ixResults'), evb = $('#ixEvBox'); if (!res || !evb) return;
    var want = [$('#ixKci'), $('#waEvAdd')].filter(function (el) { return el && el.parentNode === evb.parentNode; }), n = evb, ok = true;
    for (var i = want.length - 1; i >= 0; i--) { n = n && n.previousElementSibling; if (n !== want[i]) ok = false; }
    if (!ok) want.forEach(function (el) { evb.parentNode.insertBefore(el, evb); });
  }
  function ensureBoard(force) {
    var S = St(), bar = $('#ixSrcBar'); if (!S || !bar) return;
    moveBlocks();
    /* 2026-12-01 사용자 결정: ② = 검색 버튼 오른쪽의 둥근 정사각형 버튼 → 팝업 / ③ = 중재 카드 위에 늘 펼쳐 둠(접기 없음) */
    var wrap = $('#waSrcWrap');
    if (!wrap) {
      var title = bar.previousElementSibling, links = $('#ixSrcLinks'), hasT = title && title.classList.contains('ix-k2');
      wrap = document.createElement('div'); wrap.id = 'waSrcWrap'; wrap.setAttribute('data-ix-own', '');
      var left = document.createElement('div'); left.className = 'wa-srcl'; wrap.appendChild(left);
      bar.parentNode.insertBefore(wrap, hasT ? title : bar);
      [hasT ? title : null, bar, links].forEach(function (el) { if (el) left.appendChild(el); });
    }
    var host = $('#waEvbHost');
    if (!host || host.parentNode !== wrap) {
      if (host) host.remove();
      host = document.createElement('div'); host.id = 'waEvbHost'; host.setAttribute('data-ix-own', '');
      wrap.appendChild(host);
      var sr = host.attachShadow({ mode: 'open' }); sr.innerHTML = '<style>' + EVB_CSS + '</style><div id="btn"></div>';
      sr.addEventListener('click', boardClick); evbSig = '';
    }
    /* 팝업 판은 기록지 바깥(body 맨 끝)에 둠 — 기록지 안에 두면 위쪽 요소에 가려짐 */
    var mh = $('#waEvbModal');
    if (!mh) {
      mh = document.createElement('div'); mh.id = 'waEvbModal'; document.body.appendChild(mh);
      var ms = mh.attachShadow({ mode: 'open' }); ms.innerHTML = '<style>' + EVB_CSS + '</style><div class="ov" id="ov"><div class="md" id="r"></div></div>';
      ms.addEventListener('click', boardClick); evbSig = '';
      if (evbOpen) ms.getElementById('ov').classList.add('on');
    }
    /* ③ 중재 프로그램: 카드 위에 펼쳐 둔 현황판 (③ 화면이 다시 그려지면 다시 붙임) */
    var P3 = $('#ptIx .ix-pane[data-pane="3"]'), h3 = $('#waEvbHost3'), fresh3 = false;
    if (P3 && (!h3 || h3.parentNode !== P3)) {
      if (h3) h3.remove();
      h3 = document.createElement('div'); h3.id = 'waEvbHost3'; h3.setAttribute('data-ix-own', '');
      var ab = P3.querySelector(':scope > .ix-autobar'), help = P3.querySelector(':scope > .ix-help');
      var after = ab || help;
      if (after) after.insertAdjacentElement('afterend', h3); else P3.insertBefore(h3, P3.firstChild);
      var s3 = h3.attachShadow({ mode: 'open' }); s3.innerHTML = '<style>' + EVB_CSS + '</style><div id="r"></div>';
      s3.addEventListener('click', boardClick); fresh3 = true;
    }
    var sig = JSON.stringify([(S.ev || []).map(function (e) { return [e.id, e.design, e.pmcid, e.authors, e.year]; }), (S.cards || []).map(function (c) { return [c.name, c.cls, c.evid, c.probs]; }), probList().length]);
    if (sig !== evbSig || force) {
      evbSig = sig; mh.shadowRoot.getElementById('r').innerHTML = boardHtml(S, 'modal'); host.shadowRoot.getElementById('btn').innerHTML = openBtnHtml(S);
      if (h3) h3.shadowRoot.getElementById('r').innerHTML = boardHtml(S, 'inline');
    } else if (fresh3 && h3) h3.shadowRoot.getElementById('r').innerHTML = boardHtml(S, 'inline');
  }
  function boardClick(e) {
    var t = e.target, S = St(); if (!S) return;
    if (t.closest('[data-open]')) { ensureBoard(true); setOpen(true); return; }
    if (t.closest('[data-close]') || t.id === 'ov') { setOpen(false); return; }
    var go = t.closest('[data-go]');
    if (go || t.closest('[data-st]') || t.closest('[data-pv]')) setOpen(false);
    /* ③에서 상태 배지·논문 이름을 누르면 ② 화면으로 넘어가서 찾음 */
    if ((t.closest('[data-st]') || t.closest('[data-pv]')) && (S.tab || 1) != 2) { try { window.ptIxShowTab(2); } catch (x) { } }
    if (go) {
      var i = +go.getAttribute('data-go'); try { window.ptIxShowTab(3); } catch (x) { }
      setTimeout(function () { var d = $('#ptIx .ix-pane[data-pane="3"] details.ix-card[data-ci="' + i + '"]'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(d); } }, 120);
      return;
    }
    var st = t.closest('[data-st]');
    if (st) {
      var r = boardData(S).rows[+st.getAttribute('data-st')]; if (!r) return;
      var chip = r.pi >= 0 ? $('#ixProbChips [data-p="' + r.pi + '"]') : null;
      if (chip && !chip.classList.contains('on')) chip.click();
      setTimeout(function () { var a = $('#ixProbChips') || $('#ixPico'); if (a) { a.scrollIntoView({ behavior: 'smooth', block: 'start' }); flash($('#ixPico')); } }, 100);
      toast(r.pi >= 0 ? '문제 ' + (r.pi + 1) + '번으로 PICO·검색어를 바꿨어요 — [전체 한 번에 검색]을 눌러 보세요' : '이 중재에 연결된 4-1 문제가 없어요 — 문제를 직접 골라 검색하세요');
      return;
    }
    var ph = t.closest('[data-pv]');
    if (ph) { var ev = $$('#ixEvidence .ix-ev')[+ph.getAttribute('data-pv')]; if (ev) { ev.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(ev); } return; }
    var cell = t.closest('[data-c]');
    if (cell) {
      var c = (S.cards || [])[+cell.getAttribute('data-c')], p = (S.ev || [])[+cell.getAttribute('data-p')]; if (!c || !p) return;
      c.evid = c.evid || []; var k = c.evid.indexOf(p.id), name = c.name || '이 중재';
      if (!confirm(k >= 0 ? '「' + name + '」에서 「' + who(p) + '」 연결을 해제할까요?' : '「' + who(p) + '」 논문을 「' + name + '」의 근거로 연결할까요?\n(연결 이유는 ③ 카드의 ④ 근거·선정 이유에 적어 주세요)')) return;
      if (k >= 0) c.evid.splice(k, 1); else c.evid.push(p.id);
      c.updated = new Date().toLocaleString('ko-KR'); saveS();
      try { var tb = S.tab || 1; if (tb == 2 || tb == 3) window.ptIxShowTab(tb); window.ptIxStatus(); } catch (x) { }
      ensureBoard(true); toast(k >= 0 ? '연결을 해제했어요' : '근거로 연결했어요');
    }
  }

  /* ================= 2) 가정통신문 ================= */
  var TERMS = [['정적·동적 균형훈련', '서 있을 때와 움직일 때 균형 잡기 운동'], ['정적·동적 균형', '서 있을 때와 움직일 때 균형'], ['동적 균형', '움직이며 균형 잡기'], ['정적 균형', '가만히 서서 균형 잡기'],
    ['전방머리자세', '거북목 자세'], ['근수행력', '근육을 쓰는 능력'], ['근지구력', '근육이 오래 버티는 힘'], ['지구력', '오래 버티는 힘'], ['근력', '근육 힘'], ['관절가동범위', '관절이 움직이는 범위'], ['관절가동성', '관절이 움직이는 정도'], ['가동범위', '움직이는 범위'],
    ['AROM', '스스로 움직이는 범위'], ['PROM', '도움 받아 움직이는 범위'], ['ROM', '움직이는 범위'], ['CCFT', '턱 당기기 운동'], ['관절가동술', '관절을 부드럽게 움직이는 치료'], ['가동술', '관절을 부드럽게 움직이는 치료'], ['도수치료', '손으로 하는 치료'],
    ['신경학적', '신경과 관련된'], ['중재', '치료'], ['회당', '한 번에'], ['배정', '정함'], ['평가자', '치료사'], ['빈도:', '얼마나 자주:'], ['부하', '운동 강도'], ['등척성', '움직이지 않고 힘주는'], ['편심성', '천천히 내리며 버티는'], ['원심성', '천천히 내리며 버티는'],
    ['자세조절', '자세 잡기'], ['견갑골', '어깨뼈'], ['경추', '목뼈'], ['요추', '허리뼈'], ['흉추', '등뼈'], ['대퇴사두근', '허벅지 앞 근육'], ['넙다리네갈래근', '허벅지 앞 근육'], ['둔근', '엉덩이 근육'], ['볼기근', '엉덩이 근육'], ['햄스트링', '허벅지 뒤 근육'], ['뒤넙다리근', '허벅지 뒤 근육'],
    ['비복근', '종아리 근육'], ['장딴지근', '종아리 근육'], ['회전근개', '어깨 속 근육'], ['회전근띠', '어깨 속 근육'], ['복횡근', '배 속 근육'], ['배가로근', '배 속 근육'], ['코어', '몸통'], ['보행', '걷기'], ['기능적', '일상에서 쓰는'], ['과제 지향', '일상 동작 연습'], ['RPE', '힘든 정도'], ['NRS', '통증 점수'], ['ADL', '일상생활'], ['일상생활활동', '일상생활'], ['신장', '늘이기']]
    .sort(function (a, b) { return b[0].length - a[0].length; });
  var TERM_RE = new RegExp(TERMS.map(function (t) { return t[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');
  var TERM_MAP = {}; TERMS.forEach(function (t) { TERM_MAP[t[0]] = t[1]; });
  var FIELDS = ['explain', 'daily', 'caution', 'worse'], RFIELDS = ['name', 'method', 'reps', 'freq', 'pos', 'tip'];
  function eachText(e, fn) { FIELDS.forEach(function (k) { fn(e, k); }); (e.rows || []).forEach(function (r) { RFIELDS.forEach(function (k) { fn(r, k); }); }); }
  function foundTerms(e) { var seen = {}, out = []; eachText(e, function (o, k) { String(o[k] || '').replace(TERM_RE, function (m) { if (!seen[m]) { seen[m] = 1; out.push(m); } return m; }); }); return out; }
  function plainAll() {
    var S = St(); if (!S || !S.edu) return; var e = S.edu, snap = { f: {}, r: [] };
    FIELDS.forEach(function (k) { snap.f[k] = e[k]; }); (e.rows || []).forEach(function (r) { var o = {}; RFIELDS.forEach(function (k) { o[k] = r[k]; }); snap.r.push(o); });
    var n = 0; eachText(e, function (o, k) { if (o[k] == null) return; o[k] = String(o[k]).replace(TERM_RE, function (m) { n++; return TERM_MAP[m]; }); });
    if (!n) { toast('바꿀 전문용어가 없어요'); return; }
    e._plainUndo = JSON.stringify(snap); saveS(); refreshT4(); toast('전문용어 ' + n + '곳을 쉬운 말로 바꿨어요');
  }
  function plainUndo() {
    var S = St(); if (!S || !S.edu || !S.edu._plainUndo) return; var e = S.edu, snap;
    try { snap = JSON.parse(e._plainUndo); } catch (x) { return; }
    FIELDS.forEach(function (k) { e[k] = snap.f[k]; }); (e.rows || []).forEach(function (r, i) { var o = snap.r[i]; if (o) RFIELDS.forEach(function (k) { r[k] = o[k]; }); });
    delete e._plainUndo; saveS(); refreshT4(); toast('바꾸기 전으로 되돌렸어요');
  }
  function refreshT4() { try { window.ptIxEduRefresh(); } catch (x) { } hxSig = ''; ensureT4(true); }

  /* 운동 이름 → 설문도구 운동 그림 */
  var FIGMAP = [[/턱\s*당[긴기]\S*\s*채|머리\s*들/, 'cct_lift'], [/턱\s*당기|CCFT|깊은\s*목\s*굽힘|craniocervical|chin.?tuck/i, 'cct'], [/목\s*돌리|neck rot/i, 'nrot'], [/위등세모|상부\s*승모|upper trap/i, 'ut'],
    [/벽\s*미끄|wall slide/i, 'wslide'], [/수건\s*위\s*등|등\s*펴|흉추\s*신전|thoracic ext/i, 'text'], [/책\s*펴|open.?book|흉추\s*회전/i, 'openbook'], [/고양이|낙타|cat.?camel/i, 'cat'], [/골반\s*기울|pelvic tilt/i, 'tilt'],
    [/무릎.{0,4}가슴|knee.?to.?chest/i, 'ktc'], [/엎드려|press.?up|맥켄지|mckenzie/i, 'press'], [/버드\s*독|bird.?dog/i, 'bird'], [/브리지|bridge|엉덩이\s*들기/i, 'bridge'], [/옆\s*플랭크|side plank/i, 'splank'],
    [/배꼽\s*당기|복횡근|배가로근|drawing.?in/i, 'tva'], [/조개|clam/i, 'clam'], [/옆으로\s*누워\s*다리|엉덩관절\s*벌림|외전|hip abd/i, 'hipabd'], [/골반\s*바닥|케겔|pelvic floor/i, 'pfmt'], [/가로막|복식\s*호흡|호흡|diaphragm/i, 'breath'],
    [/진자|pendul/i, 'pend'], [/탁자.{0,6}미끄|table slide/i, 'tslide'], [/바깥\s*돌림|외회전|external rot/i, 'er'], [/편심|eccentric/i, 'ecc'], [/손목.{0,4}스트레칭|wrist.*stretch/i, 'wstr'], [/손목/, 'wrom'],
    [/다리\s*펴고\s*들|SLR|straight leg/i, 'slr'], [/뒤꿈치\s*미끄|heel slide/i, 'heel'], [/넙다리네갈래근\s*힘|대퇴사두근\s*힘|quad.?set/i, 'quad'], [/의자.{0,6}일어|sit.?to.?stand|STS/i, 'sts'], [/스쿼트|squat/i, 'msquat'],
    [/스텝|계단|step/i, 'stepup'], [/굽힘근\s*스트레칭|hip flexor|런지/i, 'hfstr'], [/글자\s*쓰|alphabet/i, 'alpha'], [/뒤꿈치\s*들|calf raise|heel raise/i, 'calf'], [/종아리\s*스트레칭|calf stretch/i, 'cstr'],
    [/발바닥\s*근막|plantar/i, 'pfstr'], [/수건\s*끌|towel/i, 'towel'], [/로우|row|밴드\s*당기|어깨뼈\s*모으|견갑\s*후인/i, 'row'], [/균형|한\s*발\s*서기|balance/i, 'bal'], [/걷기|보행|walk|gait/i, 'walk'],
    [/스쿼트|하지\s*근력|다리\s*근력/i, 'msquat']];
  function figFor(r) {
    var F = window.GGQ_FIG; if (!F || r.fig === 'none') return '';
    if (r.fig && F.has(r.fig)) return r.fig;
    var s = (r.name || '') + ' ' + (r.method || '');
    for (var i = 0; i < FIGMAP.length; i++) if (FIGMAP[i][0].test(s) && F.has(FIGMAP[i][1])) return FIGMAP[i][1];
    return '';
  }
  function exName(id) { var G = window.GGQ; return G && G.EX && G.EX[id] ? G.EX[id][0] : id; }
  function videoUrl(r) { var v = String(r.video || '').trim(); if (v) return { u: /^https?:/i.test(v) ? v : 'https://' + v, ex: false }; return { u: 'https://www.youtube.com/results?search_query=' + encodeURIComponent((r.name || '물리치료 가정운동') + ' 운동 방법'), ex: true }; }

  /* ④ 가정운동 입력 카드 */
  function edCardsHtml(S) {
    var e = S.edu, rows = e.rows || [], F = window.GGQ_FIG, ids = F ? F.ids() : [];
    var ta = function (p, ph, rows_) { return '<textarea data-b="' + p + '" rows="' + rows_ + '" placeholder="' + esc(ph) + '">' + esc(getP(S, p)) + '</textarea>'; };
    var inp = function (p, ph) { return '<input type="text" data-b="' + p + '" value="' + esc(getP(S, p)) + '" placeholder="' + esc(ph) + '">'; };
    if (!rows.length) return '<p class="wa-hx-note">아직 운동이 없어요. 위의 <b>+ 운동 추가</b> 또는 <b>③에서 가져오기</b>를 누르세요.</p>';
    return rows.map(function (r, i) {
      var c = r.from ? (S.cards || []).find(function (x) { return x.id === r.from; }) : null, n = c ? (c.evid || []).filter(function (id) { return (S.ev || []).some(function (p) { return p.id === id; }); }).length : 0;
      var auto = figFor(r), cur = r.fig || '';
      var opts = '<option value="">자동' + (auto && !cur ? ' — ' + esc(exName(auto)) : (cur ? '' : ' — 맞는 그림 없음')) + '</option><option value="none"' + (cur === 'none' ? ' selected' : '') + '>그림 넣지 않기</option>' + ids.map(function (id) { return '<option value="' + id + '"' + (cur === id ? ' selected' : '') + '>' + esc(exName(id)) + '</option>'; }).join('');
      var fid = figFor(r);
      return '<div class="wa-hx" data-hx="' + i + '"><div class="wa-hx-h"><span class="wa-hx-n">' + (i + 1) + '</span>' + inp('edu.rows.' + i + '.name', '운동 이름') +
        '<span class="wa-hx-ev">' + (c ? '근거: ③ ' + ((S.cards || []).indexOf(c) + 1) + '번 카드 · ' + (n ? n + '편' : '연결 없음') : (r.from ? '③ 카드 없음' : '직접 추가')) + '</span>' +
        '<button type="button" class="ix-btn danger sm wa-hx-del" data-a="delRow" data-i="' + i + '">삭제</button></div>' +
        '<div class="wa-hx-b"><label>👐 이렇게 하세요 <small style="font-weight:500">(줄마다 번호가 붙어요)</small>' + ta('edu.rows.' + i + '.method', '예: 바로 누워 무릎을 세워요\n뒤통수를 바닥에 댄 채 턱을 살짝 당겨요', 4) + '</label>' +
        '<div class="wa-hx-side"><label>🔢 몇 번' + inp('edu.rows.' + i + '.reps', '예: 10회 × 2세트') + '</label><label>📅 얼마나 자주' + inp('edu.rows.' + i + '.freq', '예: 하루 2번') + '</label></div>' +
        '<label>🪑 자세·준비물' + inp('edu.rows.' + i + '.pos', '예: 바닥에 누워서 · 수건 1장') + '</label><label>⚠ 주의할 점' + inp('edu.rows.' + i + '.tip', '예: 목 앞 근육이 불룩 나오지 않게') + '</label>' +
        '<label>🎬 운동 동영상 주소 <small style="font-weight:500">(비우면 운동 이름으로 유튜브 검색 예시 QR)</small>' + inp('edu.rows.' + i + '.video', 'https://…') + '</label>' +
        '<label>🖼 운동 그림 (설문도구 운동 그림)<div class="wa-hx-fig"><div class="wa-hx-th' + (fid ? ' go" data-expop="' + fid + '" role="button" tabindex="0" title="눌러서 8 설문도구의 운동 방법 크게 보기' : '') + '">' + (fid && window.GGQ_FIG ? window.GGQ_FIG.still(fid, 'person') : '<div style="padding:22px 6px;text-align:center;font-size:11px;color:#8a94a6;line-height:1.3">그림 없음</div>') + '</div><select data-b="edu.rows.' + i + '.fig">' + opts + '</select></div></label></div></div>';
    }).join('');
  }
  function getP(S, p) { var o = S; p.split('.').forEach(function (k) { o = o == null ? o : o[k]; }); return o == null ? '' : o; }

  /* 가정통신문 (미리보기·인쇄 공용) */
  var HL_CSS = [
    '.paper{width:210mm;min-height:297mm;background:#fff;color:#1b1b1b;padding:12mm 10mm;margin:0 auto;font-family:"Pretendard Variable","Noto Sans KR","Malgun Gothic",sans-serif;font-size:10.5pt;line-height:1.65;box-sizing:border-box;word-break:keep-all;overflow-wrap:break-word}',
    '.paper *{box-sizing:border-box}',
    '.paper.big{font-size:13pt}.paper.big .ex-n{font-size:17pt}.paper.big .ex-big{font-size:17pt}.paper.big .sec-t{font-size:16pt}',
    '.mast{border-top:3px double #111;border-bottom:3px double #111;padding:10px 4px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;border-width:4px 0;border-style:double}',
    '.mast .l b{display:block;font-size:11pt}.mast .l span{font-size:9pt;color:#444}.mast .c{text-align:center}.mast .c b{display:block;font-family:"Batang","Noto Serif KR",serif;font-size:26pt;letter-spacing:.35em;font-weight:900;margin-right:-.35em;line-height:1.15}.mast .c span{font-size:9pt;letter-spacing:.3em;color:#333}.mast .r{text-align:right;font-size:10pt}',
    '.to{margin:18px 0 6px;font-size:13pt}.to u{text-decoration:none;border-bottom:1.5px solid #111;padding:0 10px;font-weight:800}',
    '.greet{margin:0 0 14px}',
    '.sec-t{display:flex;align-items:center;gap:8px;font-size:13.5pt;font-weight:800;border-bottom:2px solid #111;padding-bottom:5px;margin:18px 0 8px}.sec-t i{font-style:normal;background:#111;color:#fff;width:22px;height:22px;display:grid;place-items:center;font-size:10.5pt;border-radius:2px}.sec-t small{margin-left:auto;font-size:9pt;font-weight:500;color:#444}',
    '.ex{border:1.5px solid #222;margin:0 0 12px;page-break-inside:avoid;break-inside:avoid}',
    '.ex-h{display:flex;align-items:center;gap:10px;background:#efefec;border-bottom:1.5px solid #222;padding:7px 12px}.ex-h i{font-style:normal;border:2px solid #111;width:24px;height:24px;display:grid;place-items:center;font-weight:800;background:#fff;flex:none}.ex-n{font-size:14pt;font-weight:800}',
    '.ex-b{display:grid;grid-template-columns:1fr 50mm}.ex-l{padding:9px 12px;border-right:1.5px dashed #888;display:flex;gap:10px}.ex-fig{flex:none;width:34mm}.ex-fig svg{width:100%!important;height:auto;border:1px solid #ddd;border-radius:6px}',
    '.ex-l .k{font-weight:800;margin-bottom:3px}.ex-l ol{margin:0;padding-left:18px}.ex-l li{margin:1px 0}.ex-l .x{margin-top:6px;font-size:.95em}.ex-l .x b{font-weight:800}',
    '.ex-r{display:grid;grid-template-rows:1fr 1fr}.ex-r div{padding:8px 8px;text-align:center;display:flex;flex-direction:column;justify-content:center}.ex-r div+div{border-top:1.5px dashed #888}.ex-r .k{font-weight:800;font-size:.95em}.ex-big{font-size:13.5pt;font-weight:800;line-height:1.35}',
    '.ex-f{display:flex;align-items:center;border-top:1.5px solid #222}.ex-q{display:flex;gap:8px;align-items:center;padding:6px 10px;border-right:1.5px dashed #888;font-size:8.5pt;line-height:1.4;width:66mm;flex:none}.ex-q svg{flex:none}.ex-q b{display:block;font-size:9pt}.ex-q em{display:inline-block;font-style:normal;font-weight:800;background:#fff3c4;padding:1px 6px;border-radius:3px;margin-top:3px}',
    '.ex-d{display:flex;align-items:center;gap:6px;padding:6px 10px;flex:1;flex-wrap:wrap}.ex-d b{margin-right:4px}.ex-d span{width:10.5mm;height:9.5mm;border:1.5px solid #222;border-radius:3px;display:flex;justify-content:center;padding-top:1px;font-weight:800;font-size:9.5pt}',
    '.life{margin:0;padding-left:18px}',
    '.stop{border:2px solid #b3261e;border-radius:3px;padding:10px 14px;margin:16px 0;page-break-inside:avoid}.stop .k{font-weight:800;font-size:12pt}.stop .k2{font-weight:800;margin-top:8px}',
    '.sign{text-align:right;margin-top:18px}.sign u{display:inline-block;width:42mm;border-bottom:1px solid #111;margin:0 6px}.sign .hosp{font-family:"Batang","Noto Serif KR",serif;font-weight:900;font-size:15pt;letter-spacing:.06em;margin-top:10px}',
    '.cut{display:flex;align-items:center;gap:8px;margin:18px 0 10px;font-size:9pt;color:#444}.cut:before,.cut:after{content:"";flex:1;border-top:1.5px dashed #666}',
    '.reply{border:1.5px solid #222;padding:12px 16px;page-break-inside:avoid}.reply h4{margin:0;text-align:center;font-size:12.5pt;letter-spacing:.5em}.reply .s{text-align:center;font-size:9pt;color:#444;margin-bottom:8px}.reply .ln{display:flex;gap:10px;align-items:flex-end;margin:12px 0 0}.reply .ln u{flex:1;border-bottom:1px solid #111;height:1.2em}.reply .full{border-bottom:1px solid #111;height:1.5em;margin-top:10px}',
    '.none{color:#777;font-style:italic}',
    'mark.t{background:#ffe680;color:inherit;padding:0 1px;border-radius:2px}'
  ].join('\n');
  function lines(t) { return String(t || '').split('\n').map(function (s) { return s.trim(); }).filter(function (s) { return s && !/^📚/.test(s); }); }
  function steps(t) { var L = lines(t); if (L.length === 1) { var s = L[0].split(/(?<=[.다요])\s+(?=\S)/).filter(Boolean); if (s.length > 1) return s; } return L; }
  function hlLetter(S, mark) {
    var e = S.edu || {}, T = function (s) { var h = esc(s); return mark ? h.replace(TERM_RE, function (m) { return '<mark class="t">' + m + '</mark>'; }) : h; };
    var nameEl = document.querySelector('main [name="name"]'), pname = nameEl ? String(nameEl.value || '').trim() : '';
    var d = new Date(), date = d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    var o = '<div class="paper' + (e.bigFont ? ' big' : '') + '">';
    o += '<div class="mast"><div class="l"><b>청암대학교병원</b><span>재활의학과 · 물리치료실</span></div><div class="c"><b>가정통신문</b><span>집에서 하는 운동 안내</span></div><div class="r">' + date + '</div></div>';
    o += '<div class="to"><u>' + esc(pname || '　　　　') + '</u> 님께</div>';
    o += '<p class="greet">안녕하세요. 치료 받으시느라 수고 많으셨습니다. 집에서도 꾸준히 운동하시면 회복에 큰 도움이 됩니다. 아래 운동을 치료 시간에 함께 연습한 방법대로 해 주세요. 잘 기억나지 않거나 궁금한 점은 다음 치료 시간에 언제든지 물어보세요.</p>';
    o += '<div class="sec-t"><i>1</i>지금 내 몸 상태와 회복</div><p>' + (lines(e.explain).map(T).join('<br>') || '<span class="none">① 교육 내용의 「질환·회복 과정 설명」을 채워 주세요.</span>') + '</p>';
    o += '<div class="sec-t"><i>2</i>집에서 할 운동<small>운동한 날에는 아래 칸에 ✓ 표시해 주세요</small></div>';
    var rows = e.rows || [];
    o += rows.length ? rows.map(function (r, i) {
      var fid = figFor(r), v = videoUrl(r), st = steps(r.method);
      return '<div class="ex"><div class="ex-h"><i>' + (i + 1) + '</i><span class="ex-n">' + T(r.name || '운동') + '</span></div><div class="ex-b"><div class="ex-l">' +
        (fid && window.GGQ_FIG ? '<div class="ex-fig">' + window.GGQ_FIG.still(fid, 'person') + '</div>' : '') +
        '<div><div class="k">👐 이렇게 하세요</div>' + (st.length ? '<ol>' + st.map(function (s) { return '<li>' + T(s) + '</li>'; }).join('') + '</ol>' : '<span class="none">방법을 적어 주세요</span>') +
        (r.pos ? '<div class="x"><b>🪑 자세·준비물</b> ' + T(r.pos) + '</div>' : '') + (r.tip ? '<div class="x"><b>⚠ 주의할 점</b> ' + T(r.tip) + '</div>' : '') + '</div></div>' +
        '<div class="ex-r"><div><span class="k">🔢 몇 번</span><span class="ex-big">' + (T(r.reps) || '—') + '</span></div><div><span class="k">📅 얼마나 자주</span><span class="ex-big" style="font-size:11pt">' + (T(r.freq) || '—') + '</span></div></div></div>' +
        '<div class="ex-f"><div class="ex-q">' + (window.ggQRsvg ? window.ggQRsvg(v.u, 76) : '') + '<span><b>📱 휴대폰 카메라로 찍어 보세요</b>운동 방법 영상을 찾아볼 수 있어요' + (v.ex ? '<br><em>예시 QR</em>' : '') + '</span></div>' +
        '<div class="ex-d"><b>했어요 ✓</b>' + ['월', '화', '수', '목', '금', '토', '일'].map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div></div></div>';
    }).join('') : '<p class="none">아직 가정운동이 없어요 — 위 ② 가정운동에서 운동을 추가하세요.</p>';
    var life = lines(e.daily);
    o += '<div class="sec-t"><i>3</i>생활 속에서 이렇게 해 보세요</div>' + (life.length ? '<ul class="life">' + life.map(function (s) { return '<li>' + T(s) + '</li>'; }).join('') + '</ul>' : '<p class="none">① 교육 내용의 「일상·업무 조절」을 채워 주세요.</p>');
    o += '<div class="stop"><div class="k">⛔ 이럴 땐 운동을 멈추세요</div>' + (lines(e.caution).map(T).join('<br>') || '—') + '<div class="k2">아픈 게 심해지면</div>' + (lines(e.worse).map(T).join('<br>') || '—') + '</div>';
    o += '<div class="sign">담당 물리치료사<u></u>(서명)<div class="hosp">청암대학교병원 재활의학과 · 물리치료실</div></div>';
    o += '<div class="cut">✂ 자르는 선</div><div class="reply"><h4>회신란</h4><div class="s">다음 치료 때 이 부분을 잘라서 가져와 주세요</div><div>가정운동 안내를 받고 설명을 들었습니다.</div>' +
      '<div class="ln">환자 이름<u></u>서명<u></u>날짜<u></u></div><div class="ln">운동하면서 어렵거나 아팠던 점<u></u></div><div class="full"></div></div>';
    return o + '</div>';
  }
  var HLW_CSS = [
    ':host{all:initial;display:block;font-family:"Pretendard Variable","Noto Sans KR","Malgun Gothic",sans-serif;color:#2b3245}',
    '*{box-sizing:border-box}',
    '.w{border:1px solid #dfe5ee;border-radius:16px;background:#eceae5;overflow:hidden}',
    '.h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;background:#f6f5f1;border-bottom:1px solid #dedad2}.h b{font-size:16px;font-weight:800;color:#1d2a44}.h small{font-size:12px;color:#6b7a90}.h .sp{flex:1}',
    '.h label{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:800;color:#2b3245;cursor:pointer}.h input{width:17px;height:17px;accent-color:#27417f}',
    '.btn{all:unset;cursor:pointer;background:#27417f;color:#fff;font-weight:800;font-size:13.5px;padding:9px 14px;border-radius:9px}.btn:hover{background:#1f3570}.btn.g{background:#fff;color:#27417f;border:1px solid #c9d3e2}',
    '.pl{margin:14px auto 0;max-width:210mm;width:calc(100% - 28px);background:#fff8dc;border:1px solid #f0d98a;border-radius:10px;padding:10px 12px}',
    '.pl-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.pl-h b{font-size:14px;font-weight:800;color:#5a4300}.pl-h small{font-size:12px;color:#7a6520}.pl-h .sp{flex:1}',
    '.pl-l{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.pl-l span{font-size:12px;background:#fff;border:1px solid #e9d38a;border-radius:6px;padding:3px 8px;color:#3d3420}.pl-l span b{font-weight:800}',
    '.pl-n{font-size:12px;color:#6d5a1c;margin-top:6px}.pl-n mark{background:#ffe680}',
    '.ok{font-size:12.5px;color:#1f6b43;font-weight:700}',
    '.st{padding:14px 0 18px;overflow:hidden}.zw{transform-origin:top left}',
    '.paper{box-shadow:0 6px 24px rgba(0,0,0,.12)}',
    '.foot{font-size:12px;color:#5b6478;padding:0 16px 14px}.foot mark{background:#ffe680}'
  ].join('\n');
  var hlSig = '', hxSig = '';
  var HLF = { preview: true, list: true }, EDF = {};
  function hlHtml(S) {
    var e = S.edu || {}, f = foundTerms(e), fold = HLF.list;
    var pl = '<div class="pl"><div class="pl-h"><b>🔤 쉬운 말 점검</b><small>' + (f.length ? '전문용어 ' + f.length + '종류' : '') + '</small>' + (f.length ? '<button type="button" class="btn g" data-pf style="padding:4px 9px;font-size:12px">' + (fold ? '목록 펼치기 ▾' : '목록 접기 ▴') + '</button>' : '') + '<span class="sp"></span>' +
      (e._plainUndo ? '<button type="button" class="btn g" data-undo>↩ 바꾸기 전으로 되돌리기</button>' : '') + (f.length ? '<button type="button" class="btn" data-plain>모두 쉬운 말로 바꾸기</button>' : '') + '</div>' +
      (f.length ? (fold ? '' : '<div class="pl-l">' + f.map(function (t) { return '<span>' + esc(t) + ' → <b>' + esc(TERM_MAP[t]) + '</b></span>'; }).join('') + '</div>') + '<div class="pl-n">아래 미리보기의 <mark>노란 표시</mark>가 이 말들이에요. 바꾼 뒤 문장이 어색하면 ① 교육 내용·② 가정운동 칸에서 직접 다듬어 주세요.</div>' : '<div class="ok">✔ 남은 전문용어가 없어요. 환자가 읽기 쉬운 말이에요.</div>') + '</div>';
    /* 2026-12-01 사용자 요청: 가정통신문 미리보기는 접지 않고 늘 펼쳐 둠 (쉬운 말 목록만 처음에 접힘) */
    var pv = false;
    return '<div class="w"><div class="h"><b>환자용 안내문 미리보기</b><small>가정통신문 형식 · 인쇄하면 이 모양 그대로 나와요' + (pv ? ' · 운동 ' + (e.rows || []).length + '개' + (f.length ? ' · 전문용어 ' + f.length + '종류 남음' : ' · 쉬운 말 점검 통과') : ' · 위에서 고치면 바로 바뀌어요') + '</small><span class="sp"></span>' +
      '<label><input type="checkbox" data-big' + (e.bigFont ? ' checked' : '') + '>👓 어르신용 큰 글씨</label><button type="button" class="btn" data-print>🖨 안내문 인쇄 (환자용)</button></div>' +
      (pv ? '' : pl + '<div class="st"><div class="zw">' + hlLetter(S, true) + '</div></div><div class="foot"><mark>노란 표시</mark> = 아직 남아 있는 전문용어 (화면에서만 보이고 인쇄되지 않아요)</div>') + '</div>';
  }
  function fitPaper(host) {
    var sr = host.shadowRoot, zw = sr && sr.querySelector('.zw'), st = sr && sr.querySelector('.st'); if (!zw || !st) return;
    var W = 210 * 96 / 25.4, avail = st.clientWidth - 16, s = Math.min(1, avail / W);
    zw.style.transform = 'scale(' + s + ')'; zw.style.width = W + 'px'; zw.style.marginLeft = Math.max(0, (st.clientWidth - W * s) / 2) + 'px';
    st.style.height = (zw.scrollHeight * s + 32) + 'px';
  }
  function printLetter() {
    var S = St(); if (!S) return; var w = window.open('', '_blank');
    if (!w) { alert('팝업이 막혀 인쇄 창을 열지 못했습니다. 팝업 허용 후 다시 눌러 주세요.'); return; }
    w.document.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>가정통신문</title><style>@page{size:A4;margin:12mm 10mm}html,body{margin:0;background:#fff}' + HL_CSS + '.paper{width:auto;min-height:0;padding:0;box-shadow:none}@media screen{body{background:#eee}.paper{width:190mm;margin:10mm auto;background:#fff;padding:0}}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>' + hlLetter(S, false) + '<script>setTimeout(function(){print()},400)<\/script></body></html>');
    w.document.close();
  }
  function ensureT4(force) {
    var S = St(), P = $('#ptIx .ix-pane[data-pane="4"]'); if (!S || !P) return;
    var cards = $$('.ix-t4card', P); if (cards.length < 2) return;
    S.edu = S.edu || {}; S.edu.rows = S.edu.rows || [];
    /* ② 가정운동: 표 → 카드 */
    var exCard = cards.filter(function (c) { return /가정운동/.test((c.querySelector('h3') || {}).textContent || ''); })[0] || cards[1];
    var tw = exCard.querySelector('.ix-tw'); if (tw) tw.classList.add('wa-hide');
    var ed = $('#waHxEd', P);
    var esig = JSON.stringify(S.edu.rows.map(function (r) { return [r.from, r.fig]; })) + (window.GGQ_FIG ? 1 : 0);
    if (!ed || ed.getAttribute('data-sig') !== esig || force) {
      if (!(ed && ed.contains(document.activeElement)) || force) {
        var nd = document.createElement('div'); nd.id = 'waHxEd'; nd.setAttribute('data-ix-own', ''); nd.setAttribute('data-sig', esig); nd.innerHTML = edCardsHtml(S);
        if (ed) ed.replaceWith(nd); else if (tw) tw.insertAdjacentElement('afterend', nd); else (exCard.querySelector('.ix-t4b') || exCard).appendChild(nd);
      }
    }
    var foot = $('.ix-t4foot', P); if (foot) foot.classList.add('wa-hide');
    /* ① 교육 내용의 '근거 N편 ▾' 논문 상자도 처음엔 접어 둠 (페이지를 열 때 주제마다 한 번만) */
    var edBtns = P.querySelectorAll('[data-edtg]');
    for (var bi = 0; bi < edBtns.length; bi++) { var eb = edBtns[bi], ek = eb.getAttribute('data-edtg'); if (EDF[ek]) continue; EDF[ek] = 1; if (/▾/.test(eb.textContent)) { eb.click(); break; } }
    /* 미리보기 */
    var host = $('#waHlHost', P), last = cards[cards.length - 1];
    if (!host) {
      host = document.createElement('div'); host.id = 'waHlHost'; host.setAttribute('data-ix-own', '');
      last.insertAdjacentElement('afterend', host);
      var sr = host.attachShadow({ mode: 'open' }); sr.innerHTML = '<style>' + HLW_CSS + HL_CSS + '</style><div id="r"></div>';
      sr.addEventListener('click', hlClick); sr.addEventListener('change', hlClick); hlSig = '';
      if (window.ResizeObserver) new ResizeObserver(function () { fitPaper(host); }).observe(host);
    }
    var nm = document.querySelector('main [name="name"]');
    var sig = JSON.stringify(S.edu) + (nm ? nm.value : '') + JSON.stringify(HLF) + (window.GGQ_FIG ? 1 : 0) + (window.ggQRsvg ? 1 : 0);
    if (sig !== hlSig || force) { hlSig = sig; host.shadowRoot.getElementById('r').innerHTML = hlHtml(S); fitPaper(host); }
  }
  function hlClick(e) {
    var t = e.target;
    if (e.type === 'change' && t.hasAttribute && t.hasAttribute('data-big')) { var S = St(); S.edu.bigFont = !!t.checked; saveS(); ensureT4(true); return; }
    if (e.type !== 'click') return;
    if (t.closest('[data-print]')) printLetter();
    else if (t.closest('[data-plain]')) plainAll();
    else if (t.closest('[data-undo]')) plainUndo();
    else if (t.closest('[data-pf]')) { HLF.list = !HLF.list; ensureT4(true); }
  }
  /* ④ 운동 그림을 누르면 8 설문도구의 운동 방법 카드(움직이는 그림 + 뼈/근육/사람 + 방법·양)를 팝업으로 */
  function openExPop(id) {
    var F = window.GGQ_FIG, G = window.GGQ, e = G && G.EX && G.EX[id]; if (!F || !F.has(id) || !e) return;
    closeExPop();
    var d = document.createElement('div'); d.id = 'waExPop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', e[0] + ' 운동 방법');
    d.innerHTML = '<div class="xp"><div class="xp-h"><b>🏃 운동 방법</b><small>8 설문도구 운동 안내문</small><button type="button" class="xp-x" data-xpclose aria-label="닫기">✕</button></div>' +
      '<div class="xp-f">' + F.card(id) + '</div>' +
      '<div class="xp-b"><h5>' + esc(e[0]) + '</h5><small>목적: ' + esc(e[1]) + '</small><p>' + esc(e[2]) + '</p><em>' + esc(e[3]) + '</em>' +
      '<div class="xp-note">그림 위 [뼈 / 근육 / 사람] 버튼으로 바꿔 볼 수 있어요 · 실제 용량은 위 카드의 몇 번·얼마나 자주를 따라요</div></div></div>';
    document.body.appendChild(d); document.documentElement.style.overflow = 'hidden';
    var x = d.querySelector('[data-xpclose]'); if (x) x.focus();
  }
  function closeExPop() { var d = $('#waExPop'); if (d) { d.remove(); document.documentElement.style.overflow = ''; } }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var th = t.closest('#ptIx [data-expop]');
    if (th) { e.preventDefault(); openExPop(th.getAttribute('data-expop')); return; }
    if (t.closest('#waExPop [data-xpclose]') || t.id === 'waExPop') closeExPop();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('#waExPop')) { closeExPop(); return; }
    var th = e.target && e.target.closest && e.target.closest('#ptIx [data-expop]');
    if (th && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openExPop(th.getAttribute('data-expop')); }
  });
  /* 입력하는 동안 미리보기를 바로 고침 (기록지가 먼저 저장한 뒤) */
  var inT = null;
  document.addEventListener('input', function (e) { if (!e.target.closest || !e.target.closest('#ptIx .ix-pane[data-pane="4"]')) return; clearTimeout(inT); inT = setTimeout(function () { try { ensureT4(); } catch (x) { } }, 160); }, true);
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t.matches || !t.matches('#waHxEd select[data-b$=".fig"]')) return;
    setTimeout(function () { try { ensureT4(true); } catch (x) { } }, 30);
  });

  function tick() { try { ensureBoard(); } catch (e) { console.warn('[ixplus] board', e); } try { ensureT4(); } catch (e) { console.warn('[ixplus] letter', e); } }
  (function watch() {
    var ix = document.getElementById('ptIx'); if (!ix) { setTimeout(watch, 800); return; }
    var t = null; new MutationObserver(function (ms) { if (ms.every(function (m) { return m.target.closest && m.target.closest('#waHxEd,#waEvbHost,#waEvbHost3,#waHlHost,#waSrcWrap'); })) return; clearTimeout(t); t = setTimeout(tick, 140); }).observe(ix, { childList: true, subtree: true });
    tick();
  })();
  setInterval(tick, 1500);
  window.ggIxPlus = { hlLetter: function () { var S = St(); return S ? hlLetter(S, false) : ''; }, printLetter: printLetter, ensureT4: ensureT4, ensureBoard: ensureBoard };
})();
