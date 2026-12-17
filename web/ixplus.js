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
    /* 2026-12-13: 가정운동 카드 — 논문 근거 배지·논문 칩·④ 요약 줄 (교수님 근거 강조 요청) */
    'html body #ptIx .wa-hx-pill{flex:none;display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:999px;font-size:12.5px;font-weight:800;white-space:nowrap;background:#eaf3de;border:1px solid #97c459;color:#27500a!important;-webkit-text-fill-color:#27500a!important}',
    'html body #ptIx .wa-hx-pill.no{background:#fff3d6;border-color:#efb84a;color:#7a5200!important;-webkit-text-fill-color:#7a5200!important}',
    'html body #ptIx .wa-hx-chips{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 12px 8px 50px;background:#fbfcf8;border-bottom:1px solid #e3e8f0}',
    'html body #ptIx a.wa-hx-ch,html body #ptIx span.wa-hx-ch{display:inline-flex;align-items:center;gap:6px;padding:3px 9px 3px 4px;border-radius:7px;border:1px solid #d5dbe6;background:#fff;font-size:12px;font-weight:700;text-decoration:none;color:#22324d!important;-webkit-text-fill-color:#22324d!important}',
    'html body #ptIx a.wa-hx-ch:hover{border-color:#5380f0;box-shadow:0 0 0 3px rgba(83,128,240,.15)}',
    'html body #ptIx .wa-hx-ch i{font-style:normal;padding:1px 6px;border-radius:4px;font-size:11px;font-weight:800}',
    'html body #ptIx .wa-hx-ch i.sr{background:#eeedfe;color:#3c3489!important;-webkit-text-fill-color:#3c3489!important}html body #ptIx .wa-hx-ch i.rct{background:#e6f1fb;color:#0c447c!important;-webkit-text-fill-color:#0c447c!important}html body #ptIx .wa-hx-ch i.gl{background:#e1f5ee;color:#085041!important;-webkit-text-fill-color:#085041!important}html body #ptIx .wa-hx-ch i.obs,html body #ptIx .wa-hx-ch i.oth{background:#f1efe8;color:#444441!important;-webkit-text-fill-color:#444441!important}',
    'html body #ptIx .wa-hx-ch em{font-style:normal;font-size:11px;font-weight:700;color:#0f6e56!important;-webkit-text-fill-color:#0f6e56!important}',
    'html body #ptIx .wa-hx-from{font-size:11.5px;color:#6b7a90!important;-webkit-text-fill-color:#6b7a90!important}',
    'html body #ptIx .wa-hx-sum{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;padding:9px 14px;margin:0 0 10px;border-radius:10px;background:#eaf3de;border:1px solid #c0dd97;font-size:13.5px;font-weight:800;color:#27500a!important;-webkit-text-fill-color:#27500a!important}',
    'html body #ptIx .wa-hx-sum.no{background:#fff3d6;border-color:#f5d48a;color:#7a5200!important;-webkit-text-fill-color:#7a5200!important}',
    'html body #ptIx .wa-hx-sum small{font-size:12px;font-weight:600;opacity:.9}',
    'html body #ptIx .wa-hx-h{flex-wrap:wrap}html body #ptIx .wa-hx-h input{flex:1 1 220px!important}',
    '@media (max-width:640px){html body #ptIx .wa-hx-chips{padding-left:12px}}',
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
    ['비복근', '종아리 근육'], ['장딴지근', '종아리 근육'], ['회전근개', '어깨 속 근육'], ['회전근띠', '어깨 속 근육'], ['복횡근', '배 속 근육'], ['배가로근', '배 속 근육'], ['코어', '몸통'], ['보행', '걷기'], ['기능적', '일상에서 쓰는'], ['과제 지향', '일상 동작 연습'], ['RPE', '힘든 정도'], ['NRS', '통증 점수'], ['ADL', '일상생활'], ['일상생활활동', '일상생활'], ['신장', '늘이기'],
    /* 개정판 용어 → 쉬운 말 (2026-12-01 추가) */
    ['돌림근띠', '어깨 속 근육'], ['위등세모근', '목·어깨 뒤 근육'], ['아래등세모근', '등 아래쪽 근육'], ['등세모근', '목·등 뒤 근육'], ['목빗근', '목 앞 옆 근육'], ['깊은목굽힘근', '목 깊은 곳 근육'], ['어깨세모근', '어깨 근육'],
    ['앞톱니근', '겨드랑이 옆 근육'], ['척추세움근', '등을 세우는 근육'], ['엉덩허리근', '엉덩이 앞쪽 근육'], ['큰볼기근', '엉덩이 근육'], ['중간볼기근', '엉덩이 옆 근육'], ['앞정강근', '정강이 앞 근육'], ['배곧은근', '배 앞 근육'],
    ['위팔두갈래근', '팔 앞 근육'], ['위팔세갈래근', '팔 뒤 근육'], ['발바닥근막', '발바닥 힘줄막'], ['엉덩관절', '엉덩이 관절'], ['무릎관절', '무릎'], ['발목관절', '발목'], ['어깨관절', '어깨'], ['팔꿉관절', '팔꿈치'],
    ['머리목굽힘', '턱 당기기'], ['고유수용감각', '몸 위치 감각'], ['위치감각', '몸 위치 감각'], ['감각운동', '감각·움직임'], ['안정화', '흔들리지 않게 잡아 주는'], ['바로 누운 자세', '천장을 보고 누운 자세'], ['엎드린 자세', '배를 대고 누운 자세'],
    ['보상 작용', '다른 근육이 대신 힘쓰는 것'], ['수축', '힘주기'], ['유산소 운동', '숨이 조금 찰 정도의 운동'], ['증상 민감도', '통증이 예민한 정도'], ['자세 정렬', '바른 자세'], ['재평가', '다시 검사'], ['마름근', '어깨뼈 사이 근육'], ['야간통', '밤에 아픈 것'], ['낙상', '넘어짐'],
    /* 문장째 자연스럽게 바꾸는 표현 */
    ['의 보상 작용 없이', '이 대신 힘쓰지 않게 하고'], ['불룩 나오는 보상 작용이 보이면', '불룩 나오면'], ['수축 강도', '힘주는 정도'], ['수축합니다', '힘을 줍니다'], ['근력 저하', '힘 빠짐'], ['부하가 커지고', '무리가 가고'], ['운동 부하', '운동 양'],
    ['버티며 정적 균형을 유지합니다', '버티며 균형을 잡습니다'], ['동적 균형으로 진행합니다', '움직이면서 균형 잡기로 넘어갑니다'], ['걷는 유산소 운동을 합니다', '걷습니다 (숨이 조금 찰 정도로)'], ['(유산소 운동)', '(숨이 조금 찰 정도로)'], ['(머리목굽힘 운동)', '']]
    .sort(function (a, b) { return b[0].length - a[0].length; });
  var TERM_RE = new RegExp(TERMS.map(function (t) { return t[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');
  var TERM_MAP = {}; TERMS.forEach(function (t) { TERM_MAP[t[0]] = t[1]; });
  /* 가정통신문은 개정판 해부학·의학 용어로 보여 줌 (예: 대퇴사두근 → 넙다리네갈래근). [쉬운 말] 버튼을 누르면 화면·인쇄만 쉬운 말로 — 적어 둔 글은 그대로라 언제든 왔다 갔다 가능 */
  var OLDNEW = [['대퇴사두근', '넙다리네갈래근'], ['햄스트링', '뒤넙다리근'], ['슬괵근', '뒤넙다리근'], ['대둔근', '큰볼기근'], ['중둔근', '중간볼기근'], ['둔근', '볼기근'], ['비복근', '장딴지근'], ['전경골근', '앞정강근'], ['장요근', '엉덩허리근'],
    ['상부 승모근', '위등세모근'], ['하부 승모근', '아래등세모근'], ['승모근', '등세모근'], ['흉쇄유돌근', '목빗근'], ['삼각근', '어깨세모근'], ['전거근', '앞톱니근'], ['견갑골', '어깨뼈'], ['쇄골', '빗장뼈'], ['경추', '목뼈'], ['흉추', '등뼈'], ['요추', '허리뼈'], ['천골', '엉치뼈'],
    ['고관절', '엉덩관절'], ['슬관절', '무릎관절'], ['족관절', '발목관절'], ['견관절', '어깨관절'], ['주관절', '팔꿉관절'], ['회전근개', '돌림근띠'], ['회전근띠', '돌림근띠'], ['복횡근', '배가로근'], ['복직근', '배곧은근'], ['척추기립근', '척추세움근'],
    ['심부경부굴곡근', '깊은목굽힘근'], ['심부목굴곡근', '깊은목굽힘근'], ['이두근', '위팔두갈래근'], ['삼두근', '위팔세갈래근'], ['족저근막', '발바닥근막'], ['거북목 자세', '전방머리자세'], ['거북목', '전방머리자세']]
    .sort(function (a, b) { return b[0].length - a[0].length; });
  var OLD_RE = new RegExp(OLDNEW.map(function (t) { return t[0]; }).join('|'), 'g'), OLD_MAP = {}; OLDNEW.forEach(function (t) { OLD_MAP[t[0]] = t[1]; });
  function termMode(e) { return (e && e.termMode) === 'plain' ? 'plain' : 'pro'; }
  /* 바꾼 말 뒤의 조사(을/를·이/가·은/는·으로/로·과/와)를 받침에 맞게 고침 */
  function batchim(w) { var c = String(w).slice(-1).charCodeAt(0); if (c < 0xAC00 || c > 0xD7A3) return { has: false, rieul: false }; var j = (c - 0xAC00) % 28; return { has: j !== 0, rieul: j === 8 }; }
  function josa(w, j) {
    var b = batchim(w);
    if (j === '으로' || j === '로') return b.has && !b.rieul ? '으로' : '로';
    if (j === '을' || j === '를') return b.has ? '을' : '를';
    if (j === '이' || j === '가') return b.has ? '이' : '가';
    if (j === '은' || j === '는') return b.has ? '은' : '는';
    if (j === '과' || j === '와') return b.has ? '과' : '와';
    return j;
  }
  var TERM_RE_J = new RegExp('(' + TERM_RE.source + ')(으로|을|를|은|는|과|와|이|가)?', 'g');
  function conv(s, mode) {
    s = String(s == null ? '' : s).replace(OLD_RE, function (m) { return OLD_MAP[m]; });
    if (mode !== 'plain') return s;
    s = s.replace(TERM_RE_J, function (m, t, j) { var r = TERM_MAP[t]; return j ? r + josa(r, j) : r; });
    return s.replace(/([가-힣A-Za-z]+(?: [가-힣A-Za-z]+)?)\(\1\)(으로|로|을|를|은|는|과|와|이|가)?/g, function (m, w, j) { return j ? w + josa(w, j) : w; }).replace(/([을를]) 힘을 줍니다/g, '에 힘을 줍니다');
  }
  var FIELDS = ['explain', 'daily', 'caution', 'worse'], RFIELDS = ['name', 'method', 'reps', 'freq', 'pos', 'tip'];
  function eachText(e, fn) { FIELDS.forEach(function (k) { fn(e, k); }); (e.rows || []).forEach(function (r) { RFIELDS.forEach(function (k) { fn(r, k); }); }); }
  function foundTerms(e) { var seen = {}, out = []; eachText(e, function (o, k) { conv(o[k] || '', 'pro').replace(TERM_RE, function (m) { if (!seen[m]) { seen[m] = 1; out.push(m); } return m; }); }); return out; }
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
  var FIGMAP = [[/심부\s*목\s*굽힘|깊은\s*목굽힘근|머리목굽힘/, 'cct'], [/어깨뼈\s*안정화|어깨뼈\s*모으/, 'row'], [/감각운동|위치\s*감각|관절\s*위치/, 'nrot'], [/턱\s*당[긴기]\S*\s*채|머리\s*들/, 'cct_lift'], [/턱\s*당기|CCFT|깊은\s*목\s*굽힘|craniocervical|chin.?tuck/i, 'cct'], [/목\s*돌리|neck rot/i, 'nrot'], [/위등세모|상부\s*승모|upper trap/i, 'ut'],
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
    var evP = function (c) { return c ? (c.evid || []).map(function (id) { return (S.ev || []).find(function (p) { return p.id === id; }); }).filter(Boolean).sort(function (a, b) { return DRANK[designOf(a)[0]] - DRANK[designOf(b)[0]] || (+b.year || 0) - (+a.year || 0); }) : []; };
    var cardOf = function (r) { return r.from ? (S.cards || []).find(function (x) { return x.id === r.from; }) : null; };
    /* ④ 맨 위 요약: 가정운동 몇 개가 논문과 연결됐는지 + 연결 논문의 연구 종류 */
    var sumHtml = '';
    if (rows.length) {
      var linked = 0, seen = {}, sr = 0, rct = 0, oth = 0;
      rows.forEach(function (r) { var P = evP(cardOf(r)); if (P.length) linked++; P.forEach(function (p) { if (seen[p.id]) return; seen[p.id] = 1; var k = designOf(p)[1]; if (k === 'sr') sr++; else if (k === 'rct') rct++; else oth++; }); });
      var kinds = [sr ? '메타분석·체계적 고찰 ' + sr + '편' : '', rct ? 'RCT ' + rct + '편' : '', oth ? '기타 ' + oth + '편' : ''].filter(Boolean).join(', ');
      sumHtml = '<div class="wa-hx-sum' + (linked === rows.length ? '' : ' no') + '">' + (linked === rows.length ? '✅ 가정운동 ' + rows.length + '개 모두 논문 근거와 연결됨' : '⚠ 가정운동 ' + rows.length + '개 중 ' + linked + '개만 논문 근거와 연결됨') + (kinds ? '<small>· 연결 논문 ' + Object.keys(seen).length + '편 (' + kinds + ')</small>' : '') + '</div>';
    }
    if (!rows.length) return '<p class="wa-hx-note">아직 운동이 없어요. 위의 <b>+ 운동 추가</b> 또는 <b>③에서 가져오기</b>를 누르세요.</p>';
    return sumHtml + rows.map(function (r, i) {
      var c = r.from ? (S.cards || []).find(function (x) { return x.id === r.from; }) : null, n = c ? (c.evid || []).filter(function (id) { return (S.ev || []).some(function (p) { return p.id === id; }); }).length : 0;
      var auto = figFor(r), cur = r.fig || '';
      var opts = '<option value="">자동' + (auto && !cur ? ' — ' + esc(exName(auto)) : (cur ? '' : ' — 맞는 그림 없음')) + '</option><option value="none"' + (cur === 'none' ? ' selected' : '') + '>그림 넣지 않기</option>' + ids.map(function (id) { return '<option value="' + id + '"' + (cur === id ? ' selected' : '') + '>' + esc(exName(id)) + '</option>'; }).join('');
      var fid = figFor(r);
      return '<div class="wa-hx" data-hx="' + i + '"><div class="wa-hx-h"><span class="wa-hx-n">' + (i + 1) + '</span>' + inp('edu.rows.' + i + '.name', '운동 이름') +
        (n ? '<span class="wa-hx-pill">📚 논문 근거 ' + n + '편 연결 ✓</span>' : '<span class="wa-hx-pill no">⚠ 논문 근거 없음</span>') +
        '<button type="button" class="ix-btn danger sm wa-hx-del" data-a="delRow" data-i="' + i + '">삭제</button></div>' +
        (n ? '<div class="wa-hx-chips">' + evP(c).map(function (p) { var d = designOf(p), pm = String(p.pmcid || '').replace(/^(PMC)?/i, 'PMC'), t = esc((p.titleKo ? p.titleKo + '\n' : '') + (p.title || '')); var inner = '<i class="' + d[1] + '">' + esc(d[0]) + '</i>' + esc(who(p)) + (p.pmcid ? '<em>무료 전문</em>' : ''); return p.pmcid ? '<a class="wa-hx-ch" href="https://pmc.ncbi.nlm.nih.gov/articles/' + pm + '/" target="_blank" rel="noopener" title="' + t + '\n(눌러서 논문 원문 열기)">' + inner + '</a>' : '<span class="wa-hx-ch" title="' + t + '">' + inner + '</span>'; }).join('') + '<span class="wa-hx-from">③ ' + ((S.cards || []).indexOf(c) + 1) + '번 중재 카드에서</span></div>' : (c ? '<div class="wa-hx-chips"><span class="wa-hx-from">③ ' + ((S.cards || []).indexOf(c) + 1) + '번 중재 카드에 연결된 논문이 없어요 — ② 근거 검색에서 논문을 연결하세요</span></div>' : '<div class="wa-hx-chips"><span class="wa-hx-from">' + (r.from ? '③ 카드가 지워졌어요' : '직접 추가한 운동이라 ③ 중재 카드·논문과 연결되지 않았어요') + '</span></div>')) +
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
    var e = S.edu || {}, tm = termMode(e), T = function (s) { var h = esc(conv(s, tm)); return mark && tm === 'pro' ? h.replace(TERM_RE, function (m) { return '<mark class="t">' + m + '</mark>'; }) : h; };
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
    '.tseg{display:inline-flex;background:#efe5bf;border-radius:999px;padding:3px;gap:2px}.tseg button{all:unset;cursor:pointer;font-size:12.5px;font-weight:800;color:#6d5a1c;padding:6px 12px;border-radius:999px}.tseg button.on{background:#27417f;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.15)}',
    '.st{padding:14px 0 18px;overflow:hidden}.zw{transform-origin:top left}',
    '.paper{box-shadow:0 6px 24px rgba(0,0,0,.12)}',
    '.foot{font-size:12px;color:#5b6478;padding:0 16px 14px}.foot mark{background:#ffe680}'
  ].join('\n');
  var hlSig = '', hxSig = '';
  var HLF = { preview: true, list: false }, EDF = {}; /* 2026-12-13: 쉬운 말 용어 목록은 처음부터 펼쳐 둠 */
  function hlHtml(S) {
    var e = S.edu || {}, f = foundTerms(e), fold = HLF.list;
    /* 용어 보기: [전문 용어(개정판)] ↔ [쉬운 말] — 화면·인쇄만 바뀌고 적어 둔 글은 그대로 */
    var tm = termMode(e);
    var seg = '<span class="tseg" role="group" aria-label="가정통신문 용어"><button type="button" data-term="pro" class="' + (tm === 'pro' ? 'on' : '') + '">📘 전문 용어 (개정판)</button><button type="button" data-term="plain" class="' + (tm === 'plain' ? 'on' : '') + '">🔤 쉬운 말</button></span>';
    var pl = '<div class="pl"><div class="pl-h"><b>🔤 용어</b><small>' + (tm === 'plain' ? '지금 쉬운 말로 보여 주는 중 · 인쇄도 쉬운 말로 나와요' : (f.length ? '쉬운 말로 바꿀 수 있는 전문용어 ' + f.length + '종류' : '바꿀 전문용어 없음')) + '</small>' +
      (tm === 'pro' && f.length ? '<button type="button" class="btn g" data-pf style="padding:4px 9px;font-size:12px">' + (fold ? '목록 펼치기 ▾' : '목록 접기 ▴') + '</button>' : '') + '<span class="sp"></span>' +
      (e._plainUndo ? '<button type="button" class="btn g" data-undo>↩ 예전에 바꾼 글 되돌리기</button>' : '') + seg + '</div>' +
      (tm === 'pro' ? (f.length ? (fold ? '' : '<div class="pl-l">' + f.map(function (t) { return '<span>' + esc(t) + ' → <b>' + esc(TERM_MAP[t]) + '</b></span>'; }).join('') + '</div>') + '<div class="pl-n">개정판 용어로 보여 주고 있어요(예: 대퇴사두근 → 넙다리네갈래근). 아래 <mark>노란 표시</mark>는 [🔤 쉬운 말]을 누르면 쉬운 말로 바뀌는 말이에요.</div>' : '<div class="ok">✔ 쉬운 말로 바꿀 전문용어가 없어요.</div>')
        : '<div class="pl-n">[📘 전문 용어 (개정판)]을 누르면 다시 전문 용어로 돌아가요. 문장이 어색하면 ① 교육 내용·② 가정운동 칸에서 직접 다듬어 주세요.</div>') + '</div>';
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
    var esig = JSON.stringify(S.edu.rows.map(function (r) { return [r.from, r.fig]; })) + JSON.stringify((S.cards || []).map(function (c) { return [c.id, c.evid]; })) + (S.ev || []).length + (window.GGQ_FIG ? 1 : 0);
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
    else if (t.closest('[data-term]')) { var S2 = St(); if (S2 && S2.edu) { S2.edu.termMode = t.closest('[data-term]').getAttribute('data-term'); saveS(); ensureT4(true); toast(S2.edu.termMode === 'plain' ? '가정통신문을 쉬운 말로 보여 줘요' : '가정통신문을 개정판 전문 용어로 보여 줘요'); } }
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

  /* ================= 3) 7 결과: 결과 지표 그래프 + 수치 칸 접기 =================
     지표마다 작은 그래프(초기 → 4주 → 8주, 점선 = 단기·장기 목표). 값은 기록지 칸(out.mid/end/tgt)과 초기값 글자를 그대로 읽기만 함.
     수치 입력·해석 칸(#oxTbl)은 처음에 접어 두고 [펼치기]로 엶 (지우지 않음, 인쇄 때는 펼쳐서 나옴). 그래프 카드를 누르면 그 지표 칸을 펼쳐 보여 줌. */
  var OX_CSS = [
    ':host{all:initial;display:block;font-family:"Pretendard Variable","Noto Sans KR","Malgun Gothic",sans-serif;color:#2b3245}', '*{box-sizing:border-box}',
    '.hd{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin:4px 0 10px}.hd b{font-size:15px;font-weight:800}.hd .sp{flex:1}',
    '.sum{display:flex;gap:6px;flex-wrap:wrap}.sum span{font-size:12px;font-weight:700;border-radius:999px;padding:4px 10px;background:#f1f3f7;color:#46566f;border:1px solid #e3e8f0}.sum span.g{background:#e6f5ec;color:#1f6b43;border-color:#a9dbbd}',
    '.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}',
    '.c{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;background:#fff;border:1px solid #e3e8f0;border-radius:14px;padding:10px 12px 9px;transition:border-color .15s,box-shadow .15s}',
    '.c:hover{border-color:#9db4f2;box-shadow:0 4px 14px rgba(39,65,127,.10)}.c:focus-visible{outline:3px solid #5380f0;outline-offset:2px}',
    '.t{font-size:13.5px;font-weight:800;line-height:1.3;color:#1d2a44}.d{font-size:11.5px;color:#6b7a90;margin-top:1px}',
    '.c svg{display:block;width:100%;height:auto;margin:4px 0 2px;overflow:visible}',
    '.f{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;font-size:12px;color:#46566f}.f b{font-weight:800;color:#1d2a44}',
    '.tag{font-size:11px;font-weight:700;border-radius:6px;padding:2px 6px;border:1px solid}.tag.ok{color:#1f6b43;background:#e6f5ec;border-color:#a9dbbd}.tag.no{color:#8a5a00;background:#fff6dd;border-color:#f1d37a}.tag.na{color:#6b7a90;background:#f1f3f7;border-color:#dde2ea}',
    '.empty{font-size:12px;color:#8a94a6;padding:26px 0;text-align:center}',
    '.vseg{display:inline-flex;background:#eef1f6;border-radius:999px;padding:3px;gap:2px}.vseg button{all:unset;cursor:pointer;font-size:12.5px;font-weight:800;color:#5b6478;padding:5px 12px;border-radius:999px}.vseg button.on{background:#fff;color:#27417f;box-shadow:0 1px 4px rgba(29,58,110,.18)}.vseg button:focus-visible{outline:2px solid #5380f0}',
    '.tg{display:flex;align-items:center;gap:6px;font-size:11.5px;color:#46566f;margin:0 0 4px}.tg i{display:inline-block;width:18px;border-top:2px dashed #2b3245}',
    '@media (max-width:1000px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:620px){.grid{grid-template-columns:1fr}}'
  ].join('\n');
  function oxNum(v) { if (v == null) return null; var s = String(v).replace(/,/g, '').trim(); if (s === '') return null; var n = parseFloat(s); return isNaN(n) ? null : n; }
  function oxData() {
    return $$('#oxTbl .ox-ind').map(function (d) {
      var k = d.getAttribute('data-k'), g = function (b) { var e = d.querySelector('[data-b="' + b + '"]'); return e ? oxNum(e.value) : null; };
      var sub = ((d.querySelector('.ox-ih .ix-mini') || {}).textContent || '').trim();
      return {
        k: k, name: ((d.querySelector('.ox-ih b') || {}).textContent || k).trim(), sub: sub, low: /낮을수록/.test(sub), unit: (sub.split('·')[1] || '').trim(),
        v: [oxNum(((d.querySelector('.ox-grid .ox-v') || {}).textContent || '')), g('out.mid.' + k), g('out.end.' + k)],
        same: ['mid', 'end'].map(function (m) { var e = d.querySelector('[data-b="out.' + m + 'Same.' + k + '"]'); return !!(e && e.checked); }),
        ts: g('out.tgt.' + k + '.s'), tl: g('out.tgt.' + k + '.l'),
        chg: ((d.querySelector('[data-chg]') || {}).textContent || '').trim(),
        tags: $$('[data-tags] .ox-tag', d).map(function (t) { return [t.textContent.trim(), t.classList.contains('ok') ? 'ok' : /출처/.test(t.textContent) ? 'na' : 'no']; }),
        r8: (((d.querySelector('[data-r8]') || {}).textContent || '').match(/-?\d+(\.\d+)?%/) || [''])[0]
      };
    });
  }
  function fmtN(n) { return n == null ? '' : (Math.round(n * 10) / 10).toString(); }
  /* 보기 바꾸기: 평소 막대, [📈 선]을 누르면 예전 선 그래프 (페이지를 열 때마다 막대로 시작) */
  var OXVIEW = 'bar';
  function oxSvg(o) { return OXVIEW === 'line' ? oxSvgLine(o) : oxSvgBar(o); }
  function oxSvgLine(o) {
    var W = 280, H = 118, x0 = 40, x1 = 262, y0 = 14, y1 = 88, X = [x0, (x0 + x1) / 2, x1], vals = o.v.concat([o.ts, o.tl]).filter(function (n) { return n != null; });
    if (o.v[0] == null || (o.v[1] == null && o.v[2] == null)) return '<div class="empty">아직 4주·8주 값을 적지 않았어요</div>';
    var lo = Math.min.apply(0, vals), hi = Math.max.apply(0, vals); if (lo === hi) { lo -= 1; hi += 1; } var pad = (hi - lo) * .12; lo -= pad; hi += pad;
    var Y = function (n) { return y1 - (n - lo) / (hi - lo) * (y1 - y0); }, s = '', lab = ['초기', '4주', '8주'], u = o.unit && o.unit.charAt(0) === '/' ? o.unit : o.unit ? ' ' + o.unit : '';
    s += '<line x1="' + x0 + '" y1="' + y1 + '" x2="' + x1 + '" y2="' + y1 + '" stroke="#dfe5ee"/><line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y0 + '" stroke="#f0f3f8"/>';
    s += '<text x="' + (x0 - 6) + '" y="' + (y0 + 4) + '" font-size="10" fill="#8a94a6" text-anchor="end">' + fmtN(hi - pad) + '</text><text x="' + (x0 - 6) + '" y="' + (y1 + 3) + '" font-size="10" fill="#8a94a6" text-anchor="end">' + fmtN(lo + pad) + '</text>';
    lab.forEach(function (l, i) { s += '<text x="' + X[i] + '" y="' + (H - 6) + '" font-size="11" fill="#6b7a90" text-anchor="middle">' + l + '</text>'; });
    [[o.ts, 1, '4주 목표'], [o.tl, 2, '8주 목표']].forEach(function (t) { if (t[0] == null) return; var x = X[t[1]], y = Y(t[0]); s += '<line x1="' + (x - 22) + '" y1="' + y + '" x2="' + (x + 22) + '" y2="' + y + '" stroke="#2b3245" stroke-width="1.5" stroke-dasharray="4 3"><title>' + t[2] + ' ' + fmtN(t[0]) + u + '</title></line>'; });
    var pts = o.v.map(function (n, i) { return n == null ? null : [X[i], Y(n), n, i]; }).filter(Boolean);
    s += '<polyline points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="none" stroke="#3f66cf" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    pts.forEach(function (p, j) {
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#3f66cf" stroke="#fff" stroke-width="2"/>';
      if (j === 0 || j === pts.length - 1) s += '<text x="' + p[0] + '" y="' + (p[1] - 9) + '" font-size="11" font-weight="800" fill="#1d2a44" text-anchor="' + (j === 0 ? 'start' : 'end') + '">' + fmtN(p[2]) + '</text>';
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="transparent"><title>' + lab[p[3]] + ': ' + fmtN(p[2]) + u + '</title></circle>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.name + ': 초기 ' + fmtN(o.v[0]) + ', 4주 ' + fmtN(o.v[1]) + ', 8주 ' + fmtN(o.v[2])) + '">' + s + '</svg>' +
      ((o.ts != null || o.tl != null) ? '<span class="tg"><i></i>목표' + (o.ts != null ? ' · 4주 ' + fmtN(o.ts) : '') + (o.tl != null ? ' · 8주 ' + fmtN(o.tl) : '') + '</span>' : '');
  }
  function oxSvgBar(o) {
    /* 2026-12-02 사용자 요청: 선 그래프 → 막대 그래프. 막대는 0에서 시작(높이 비교가 정직하게), 시점이 지날수록 같은 파랑이 진해짐.
       점선 = 그 시점의 목표(4주 단기 · 8주 장기), 목표 숫자는 그래프 아래 줄에 따로 적음(막대와 겹치지 않게) */
    var W = 280, H = 124, y0 = 18, y1 = 96, X = [72, 140, 208], BW = 46, COL = ['#c3d0ee', '#8aa3e6', '#3f66cf'], lab = ['초기', '4주', '8주'];
    if (o.v[0] == null || (o.v[1] == null && o.v[2] == null)) return '<div class="empty">아직 4주·8주 값을 적지 않았어요</div>';
    var vals = o.v.concat([o.ts, o.tl]).filter(function (n) { return n != null; }), hi = Math.max.apply(0, vals.concat([0])) * 1.12 || 1;
    var Y = function (n) { return y1 - Math.max(0, n) / hi * (y1 - y0); }, s = '', u = o.unit && o.unit.charAt(0) === '/' ? o.unit : o.unit ? ' ' + o.unit : '';
    s += '<text x="' + (X[0] - BW / 2 - 6) + '" y="' + (y1 + 3) + '" font-size="10" fill="#8a94a6" text-anchor="end">0</text>';
    o.v.forEach(function (n, i) {
      var x = X[i] - BW / 2;
      if (n == null) { s += '<text x="' + X[i] + '" y="' + (y1 - 6) + '" font-size="11" fill="#a3adbd" text-anchor="middle">—</text>'; }
      else {
        var y = Y(n), h = Math.max(1.5, y1 - y), r = Math.min(4, h);
        s += '<path d="M' + x + ' ' + y1 + ' V' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' H' + (x + BW - r) + ' Q' + (x + BW) + ' ' + y + ' ' + (x + BW) + ' ' + (y + r) + ' V' + y1 + ' Z" fill="' + COL[i] + '"><title>' + lab[i] + ': ' + fmtN(n) + u + '</title></path>';
        var tg = i === 1 ? o.ts : i === 2 ? o.tl : null, ly = tg != null && Math.abs(Y(tg) - y) < 14 ? Math.min(y, Y(tg)) : y;
        s += '<text x="' + X[i] + '" y="' + (ly - 5) + '" font-size="11.5" font-weight="800" fill="#1d2a44" text-anchor="middle">' + fmtN(n) + '</text>';
      }
      s += '<text x="' + X[i] + '" y="' + (H - 8) + '" font-size="11" fill="#6b7a90" text-anchor="middle">' + lab[i] + '</text>';
    });
    s += '<line x1="' + (X[0] - BW / 2 - 4) + '" y1="' + y1 + '" x2="' + (X[2] + BW / 2 + 4) + '" y2="' + y1 + '" stroke="#cdd5e1" stroke-width="1"/>';
    [[o.ts, 1, '4주 목표'], [o.tl, 2, '8주 목표']].forEach(function (t) { if (t[0] == null) return; var x = X[t[1]], y = Y(t[0]); s += '<line x1="' + (x - BW / 2 - 5) + '" y1="' + y + '" x2="' + (x + BW / 2 + 5) + '" y2="' + y + '" stroke="#2b3245" stroke-width="1.6" stroke-dasharray="4 3"><title>' + t[2] + ' ' + fmtN(t[0]) + u + '</title></line>'; });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.name + ': 초기 ' + fmtN(o.v[0]) + ', 4주 ' + fmtN(o.v[1]) + ', 8주 ' + fmtN(o.v[2]) + (o.ts != null ? ', 4주 목표 ' + fmtN(o.ts) : '') + (o.tl != null ? ', 8주 목표 ' + fmtN(o.tl) : '')) + '">' + s + '</svg>' +
      ((o.ts != null || o.tl != null) ? '<span class="tg"><i></i>목표' + (o.ts != null ? ' · 4주 ' + fmtN(o.ts) : '') + (o.tl != null ? ' · 8주 ' + fmtN(o.tl) : '') + '</span>' : '');
  }
  function oxHtml(D) {
    var done = D.filter(function (o) { return o.v[2] != null; }).length, mc = D.filter(function (o) { return o.tags.some(function (t) { return t[1] === 'ok' && /MCID/.test(t[0]); }); }).length;
    var got = D.filter(function (o) { return /^(\d{3,}|100)/.test(o.r8); }).length;
    /* 2026-12-11: 4주·8주 값 중 '처음과 같은 방법'으로 확인한 개수 */
    var sN = 0, sT = 0; D.forEach(function (o) { [1, 2].forEach(function (i) { if (o.v[i] != null) { sT++; if (o.same[i - 1]) sN++; } }); });
    return '<div class="hd"><b>📈 결과 지표 그래프</b><span class="sum"><span>측정한 지표 ' + done + ' / ' + D.length + '</span><span class="g">✓ MCID 넘음 ' + mc + '</span><span class="g">✓ 8주 목표 도달 ' + got + '</span>' + (sT ? '<span class="' + (sN === sT ? 'g' : '') + '">' + (sN === sT ? '✓ ' : '') + '같은 방법으로 잰 값 ' + sN + ' / ' + sT + '</span>' : '') + '</span><span class="sp"></span>' +
      '<span class="vseg" role="group" aria-label="그래프 모양"><button type="button" data-oxv="bar" class="' + (OXVIEW === 'bar' ? 'on' : '') + '">📊 막대</button><button type="button" data-oxv="line" class="' + (OXVIEW === 'line' ? 'on' : '') + '">📈 선</button></span></div>' +
      '<div class="grid">' + D.map(function (o) {
        var tags = o.tags.slice(0, 2).map(function (t) { return '<span class="tag ' + t[1] + '">' + (t[1] === 'ok' ? '✓ ' : t[1] === 'no' ? '! ' : '') + esc(t[0]) + '</span>'; }).join('');
        return '<button type="button" class="c" data-oxk="' + esc(o.k) + '" title="눌러서 이 지표의 수치·판정·해석을 팝업으로 보기"><span class="t">' + esc(o.name) + '</span><span class="d">' + esc(o.sub) + (o.low ? ' ↓' : ' ↑') + '</span>' + oxSvg(o) +
          '<span class="f">' + (o.chg ? '<b>' + esc(o.chg.replace(/\s*\(초기→8주\)/, '')) + '</b>' : '') + (o.r8 ? '<span>8주 달성률 ' + esc(o.r8) + '</span>' : '') + tags + ([1, 2].some(function (i) { return o.v[i] != null && !o.same[i - 1]; }) ? '<span class="tag na">측정 방법 미확인</span>' : '') + '</span></button>';
      }).join('') + '</div>';
  }
  var oxSig = '', OXOPEN = false;
  function ensureOx() {
    var tbl = $('#oxTbl'); if (!tbl || !tbl.querySelector('.ox-ind')) return;
    var host = $('#waOxChart'), bar = $('#waOxFold');
    if (!host || host.nextElementSibling !== bar || bar.nextElementSibling !== tbl) {
      if (host) host.remove(); if (bar) bar.remove();
      host = document.createElement('div'); host.id = 'waOxChart'; host.setAttribute('data-ix-own', '');
      bar = document.createElement('div'); bar.id = 'waOxFold'; bar.setAttribute('data-ix-own', '');
      tbl.parentNode.insertBefore(host, tbl); tbl.parentNode.insertBefore(bar, tbl);
      var sr = host.attachShadow({ mode: 'open' }); sr.innerHTML = '<style>' + OX_CSS + '</style><div id="r"></div>';
      sr.addEventListener('click', function (e) { var v = e.target.closest('[data-oxv]'); if (v) { OXVIEW = v.getAttribute('data-oxv'); oxSig = ''; ensureOx(); return; } var c = e.target.closest('[data-oxk]'); if (c) oxGo(c.getAttribute('data-oxk')); });
      oxSig = '';
    }
    tbl.classList.toggle('wa-oxfold', !OXOPEN);
    var n = tbl.querySelectorAll('.ox-ind').length;
    var bh = '<button type="button" class="wa-oxbtn" data-oxfold>' + (OXOPEN ? '📋 수치 입력·해석 칸 접기 ▴' : '📋 수치 입력·해석 칸 펼치기 ▾') + '</button><span>지표 ' + n + '개의 초기·4주·8주 값, 목표, MCID 판정, 임상적 해석을 적는 칸이에요' + (OXOPEN ? '' : ' · 그래프 카드를 누르면 그 지표 수치만 팝업으로 떠요') + '</span>';
    if (bar.getAttribute('data-h') !== bh) { bar.innerHTML = bh; bar.setAttribute('data-h', bh); }
    var D = oxData(), sig = JSON.stringify(D) + OXVIEW;
    if (sig !== oxSig) { oxSig = sig; host.shadowRoot.getElementById('r').innerHTML = oxHtml(D); }
    if (OXPOP) oxPopApply();
  }
  /* 그래프 카드를 누르면 그 지표의 수치 칸만 팝업으로 (2026-12-02 사용자 요청).
     기록지 칸을 옮기지 않고 그 자리에서 띄움(position:fixed) → 입력·저장은 기록지 그대로. 수치 칸 전체는 평소 접힌 채로 둠. */
  var OXPOP = '';
  function oxGo(k) {
    var d = $('#oxTbl .ox-ind[data-k="' + k + '"]'); if (!d) return;
    OXPOP = k; oxPopApply();
    var bg = $('#waOxBg');
    if (!bg) { bg = document.createElement('div'); bg.id = 'waOxBg'; document.body.appendChild(bg); }
    var nm = ((d.querySelector('.ox-ih b') || {}).textContent || '').trim();
    bg.innerHTML = '<button type="button" class="wa-oxx" data-oxpopclose aria-label="닫기">✕ 닫기</button><span class="wa-oxt">📊 ' + esc(nm) + ' — 수치·판정·해석</span>';
    document.documentElement.style.overflow = 'hidden';
    var f = d.querySelector('input'); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (x) { } }, 50);
  }
  function oxPopApply() {
    var html = document.documentElement;
    $$('#oxTbl .ox-ind.wa-oxsel').forEach(function (x) { if (x.getAttribute('data-k') !== OXPOP) x.classList.remove('wa-oxsel'); });
    if (!OXPOP) { html.removeAttribute('data-waoxpop'); return; }
    var d = $('#oxTbl .ox-ind[data-k="' + OXPOP + '"]'); if (!d) { oxPopClose(); return; }
    d.classList.add('wa-oxsel'); html.setAttribute('data-waoxpop', OXPOP);
  }
  function oxPopClose() { OXPOP = ''; oxPopApply(); var bg = $('#waOxBg'); if (bg) bg.remove(); document.documentElement.style.overflow = ''; }
  document.addEventListener('click', function (e) { var t = e.target; if (!t.closest) return; if (t.closest('[data-oxpopclose]') || t.id === 'waOxBg') oxPopClose(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && OXPOP) oxPopClose(); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-oxfold]'); if (b) { OXOPEN = !OXOPEN; ensureOx(); } });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('#oxTbl')) { clearTimeout(ensureOx._t); ensureOx._t = setTimeout(function () { try { ensureOx(); } catch (x) { } }, 300); } });
  css.textContent += '\n' + [
    'html body #ptOx #waOxChart{display:block;margin:6px 0 10px}',
    'html body #ptOx #waOxFold{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;margin:4px 0 14px;padding:10px 12px;border:1px dashed #c9d3e2;border-radius:12px;background:#f8fafd}',
    'html body #ptOx #waOxFold span{font-size:12.5px;color:#6b7a90!important;-webkit-text-fill-color:#6b7a90!important}',
    'html body #ptOx #waOxFold .wa-oxbtn{appearance:none;border:1px solid #27417f!important;background:#fff!important;color:#27417f!important;-webkit-text-fill-color:#27417f!important;font:800 13px/1.2 "Noto Sans KR","Malgun Gothic",sans-serif;border-radius:9px;padding:8px 12px;cursor:pointer;box-shadow:none!important;margin:0!important}',
    'html body #ptOx #oxTbl.wa-oxfold{display:none!important}',
    /* 지표 수치 팝업 */
    'html[data-waoxpop] body #ptOx #oxTbl{display:block!important}',
    'html[data-waoxpop] body #ptOx #oxTbl .ox-ind:not(.wa-oxsel){display:none!important}',
    'html[data-waoxpop] body #ptOx #oxTbl .ox-ind.wa-oxsel{position:fixed!important;z-index:2147483002!important;left:50%!important;top:calc(6vh + 52px)!important;transform:translateX(-50%)!important;width:min(900px,calc(100% - 32px))!important;max-height:calc(88vh - 52px)!important;overflow:auto!important;margin:0!important;background:#fff!important;border-radius:0 0 18px 18px!important;box-shadow:0 18px 50px rgba(0,0,0,.28)!important;animation:waXp .18s ease}',
    '#waOxBg{position:fixed;inset:0;z-index:2147483001;background:rgba(15,23,42,.5)}',
    '#waOxBg .wa-oxt{position:fixed;left:50%;top:6vh;transform:translateX(-50%);width:min(900px,calc(100% - 32px));height:52px;display:flex;align-items:center;padding:0 120px 0 18px;background:linear-gradient(115deg,#27417f,#3f66cf);color:#fff;font:800 15px/1.3 "Noto Sans KR","Malgun Gothic",sans-serif;border-radius:18px 18px 0 0;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    'html body #waOxBg .wa-oxx{position:fixed;z-index:1;top:calc(6vh + 10px);right:max(26px,calc(50% - 450px + 12px));appearance:none;border:1px solid rgba(255,255,255,.5)!important;background:rgba(255,255,255,.16)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:800 13px/1 "Noto Sans KR","Malgun Gothic",sans-serif;border-radius:999px;padding:8px 13px;cursor:pointer;box-shadow:none!important;margin:0!important}',
    '@keyframes waXp{from{opacity:0}to{opacity:1}}',
    '@media print{#waOxBg{display:none!important}html[data-waoxpop] body #ptOx #oxTbl .ox-ind{display:block!important;position:static!important;transform:none!important;max-height:none!important;box-shadow:none!important}}',
    '@media print{html body #ptOx #oxTbl.wa-oxfold{display:block!important}#waOxFold{display:none!important}}'
  ].join('\n');

  /* ================= 4) 7 결과: ② 목표 달성 · ③ 활동 상태를 그림으로 =================
     ② 목표 = 단기(4주)·장기(8주) 목표 타일(✓ 달성 · ◐ 부분 달성 · ✕ 미달성 · ? 미판정) + 비율 막대
     ③ 활동 = 활동마다 초기 → 4주 → 8주 단계 막대(제한 있음 · 줄어듦 · 제한 없음)
     표(글·수치)는 평소 접어 두고, 타일·줄을 누르면 그 줄만 팝업으로 (기록지 표를 그 자리에서 띄움 → 고쳐도 그대로 저장). */
  var GV_CSS = [
    ':host{all:initial;display:block;font-family:"Pretendard Variable","Noto Sans KR","Malgun Gothic",sans-serif;color:#2b3245}', '*{box-sizing:border-box}',
    '.hd{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin:2px 0 10px}.hd b{font-size:15px;font-weight:800}.hd .sp{flex:1}',
    '.leg{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:#46566f}.leg span{display:inline-flex;align-items:center;gap:4px}',
    '.ic{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;font-size:11px;font-weight:900;color:#fff;font-style:normal}',
    '.s-ok{background:#2e8b57}.s-mid{background:#d08a10}.s-bad{background:#c0573f}.s-na{background:#a3adbd}',
    '.bar{display:flex;height:12px;border-radius:9px;overflow:hidden;background:#eef1f6;gap:2px;margin:0 0 12px}.bar i{display:block;height:100%}',
    '.grp{margin:0 0 10px}.grp>small{display:block;font-size:12px;font-weight:800;color:#6b7a90;margin:0 0 6px}',
    '.tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}',
    '.tl{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 8px 10px;background:#fff;border:1px solid #e3e8f0;border-radius:14px;text-align:center;transition:border-color .15s,box-shadow .15s}',
    '.tl:hover{border-color:#9db4f2;box-shadow:0 4px 14px rgba(39,65,127,.10)}.tl:focus-visible{outline:3px solid #5380f0;outline-offset:2px}',
    '.big{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;font-size:22px;font-weight:900;color:#fff}',
    '.code{font-size:11px;font-weight:800;color:#6b7a90;letter-spacing:.03em}.nm{font-size:13px;font-weight:800;color:#1d2a44;line-height:1.3}.st{font-size:12px;font-weight:700;color:#46566f}',
    '.acts{display:grid;gap:8px}',
    '.ar{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:minmax(120px,1.1fr) minmax(0,2fr);align-items:center;gap:12px;padding:10px 14px;background:#fff;border:1px solid #e3e8f0;border-radius:14px;transition:border-color .15s,box-shadow .15s}',
    '.ar:hover{border-color:#9db4f2;box-shadow:0 4px 14px rgba(39,65,127,.10)}.ar:focus-visible{outline:3px solid #5380f0;outline-offset:2px}',
    '.an{font-size:13.5px;font-weight:800;color:#1d2a44;line-height:1.35}.an small{display:block;font-size:11.5px;font-weight:600;color:#6b7a90}',
    '.trk{position:relative;display:grid;grid-template-columns:repeat(3,1fr);align-items:start}',
    '.trk:before{content:"";position:absolute;left:16.6%;right:16.6%;top:11px;height:3px;background:#e3e8f0;border-radius:3px}',
    '.stp{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}',
    '.dot{width:24px;height:24px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #dfe5ee;display:grid;place-items:center;font-size:11px;font-weight:900;color:#fff}',
    '.stp b{font-size:11px;color:#6b7a90;font-weight:700}.stp span{font-size:12px;font-weight:800;color:#2b3245}',
'.vseg{display:inline-flex;background:#eef1f6;border-radius:999px;padding:3px;gap:2px}.vseg button{all:unset;cursor:pointer;font-size:12.5px;font-weight:800;color:#5b6478;padding:5px 12px;border-radius:999px}.vseg button.on{background:#fff;color:#27417f;box-shadow:0 1px 4px rgba(29,58,110,.18)}.vseg button:focus-visible{outline:2px solid #5380f0}',
    '.chips{display:flex;flex-wrap:wrap;gap:8px}',
    '.sc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;padding:9px 12px;background:#fff;border:1px solid #e3e8f0;border-radius:14px;min-width:200px;transition:border-color .15s,box-shadow .15s}',
    '.sc:hover{border-color:#9db4f2;box-shadow:0 4px 14px rgba(39,65,127,.10)}.sc b{display:block;font-size:13px;color:#1d2a44}.sc small{display:block;font-size:11px;color:#6b7a90}.sc .pv{margin-left:auto;font-size:13px;font-weight:800;color:#1d2a44;text-align:right}',
    '.itiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}',
    '.it{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 8px 9px;background:#fff;border:1px solid #e3e8f0;border-radius:14px;text-align:center;transition:border-color .15s,box-shadow .15s}',
    '.it:hover{border-color:#9db4f2;box-shadow:0 4px 14px rgba(39,65,127,.10)}.it.off{opacity:.55}',
    '.it .th{display:grid;place-items:center;width:100%;height:64px;border-radius:9px;background:#f6f8fc;overflow:hidden}.it .th svg{width:100%!important;height:100%!important}.it .cic{font-size:30px}',
    '.it .nm{font-size:12.5px;font-weight:800;color:#1d2a44;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.it .st{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;color:#46566f}',
    '@media (max-width:760px){.tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.ar{grid-template-columns:1fr}}'
  ].join('\n');
  var GST = { '달성': ['ok', '✓', '달성'], '부분 달성': ['mid', '◐', '부분 달성'], '미달성': ['bad', '✕', '미달성'], '': ['na', '?', '미판정'] };
  var GRE = /단기·장기 목표 달성|목표 달성 여부/, ARE = /활동 상태/;
  function secTable(re) { var hs = $$('#ptOx > .ix-k2').filter(function (h) { return re.test(h.textContent); })[0]; if (!hs) return null; var n = hs.nextElementSibling; while (n && !n.classList.contains('ix-k2')) { if (n.classList.contains('ix-tw')) return { h: hs, tw: n }; n = n.nextElementSibling; } return null; }
  function sideNotes(sec) { var out = [], n = sec.h.nextElementSibling; while (n && !n.classList.contains('ix-k2')) { if (n.classList.contains('ix-mini')) out.push(n); n = n.nextElementSibling; } return out; }
  function goalData(tw) {
    return $$('tbody tr[data-gk]', tw).map(function (tr) {
      var sel = tr.querySelector('select'), st = sel ? sel.value : '', gst = ((tr.querySelector('[data-gst]') || {}).textContent || '');
      if (!st || !GST[st]) { var m = gst.match(/(부분 달성|미달성|달성)/); st = m ? m[1] : ''; }
      var lab = ((tr.querySelector('td b') || {}).textContent || tr.getAttribute('data-gk')).trim(), mm = lab.match(/^(STG|LTG)\s*(\d+)\s*(.*)$/);
      return { k: tr.getAttribute('data-gk'), code: mm ? mm[1] + mm[2] : '', term: mm ? mm[1] : '', name: mm ? mm[3] : lab, st: GST[st] ? st : '' };
    });
  }
  function lvOf(t) {
    t = String(t || '').trim(); if (!t) return ['na', '·', '미기록'];
    if (/거의|줄어|감소|부분|조금|가벼운|시작|덜/.test(t)) return ['mid', '◐', '줄어듦'];
    if (/제한 없음|없음|가능|복귀|편함|회복|재개/.test(t)) return ['ok', '✓', '제한 없음'];
    if (/있음|어려|불가|심함|못/.test(t)) return ['bad', '!', '제한 있음'];
    return ['na', '·', '기록됨'];
  }
  function actData(tw) {
    return $$('tbody tr', tw).map(function (tr, i) {
      var name = ((tr.querySelector('th') || {}).textContent || '').trim(), tds = tr.querySelectorAll('td'), ins = tr.querySelectorAll('input');
      var init = tds[0] ? tds[0].textContent.trim() : '', want = /A-12|중요하게/.test(name);
      return { i: i, name: want ? '환자가 중요하게 여기는 활동' : name.replace(/^일상활동\s*—\s*/, ''), sub: want ? 'A-12 환자의 목표' : '일상활동', want: want, v: [init, ins[0] ? ins[0].value : '', ins[1] ? ins[1].value : ''] };
    });
  }
  function goalHtml(G) {
    var cnt = { ok: 0, mid: 0, bad: 0, na: 0 }; G.forEach(function (g) { cnt[GST[g.st][0]]++; });
    var seg = function (k) { return cnt[k] ? '<i class="s-' + k + '" style="flex:' + cnt[k] + '"></i>' : ''; };
    var tile = function (g) { var s = GST[g.st]; return '<button type="button" class="tl" data-rk="g|' + esc(g.k) + '" title="눌러서 이 목표의 판단 근거 보기"><span class="big s-' + s[0] + '">' + s[1] + '</span><span class="code">' + esc(g.code) + '</span><span class="nm">' + esc(g.name) + '</span><span class="st">' + s[2] + '</span></button>'; };
    var grp = function (term, lab) { var L = G.filter(function (g) { return g.term === term; }); return L.length ? '<div class="grp"><small>' + lab + '</small><div class="tiles">' + L.map(tile).join('') + '</div></div>' : ''; };
    var other = G.filter(function (g) { return !g.term; });
    return '<div class="hd"><b>🎯 목표 달성</b><span class="leg"><span><i class="ic s-ok">✓</i>달성 ' + cnt.ok + '</span><span><i class="ic s-mid">◐</i>부분 달성 ' + cnt.mid + '</span><span><i class="ic s-bad">✕</i>미달성 ' + cnt.bad + '</span>' + (cnt.na ? '<span><i class="ic s-na">?</i>미판정 ' + cnt.na + '</span>' : '') + '</span><span class="sp"></span>' + segHtml('g') + '</div>' + (VM.g === 'tbl' ? '' :
      '<div class="bar" role="img" aria-label="목표 ' + G.length + '개 중 달성 ' + cnt.ok + '개">' + seg('ok') + seg('mid') + seg('bad') + seg('na') + '</div>' +
      grp('STG', '4주 단기목표') + grp('LTG', '8주 장기목표') + (other.length ? '<div class="grp"><small>기타 목표</small><div class="tiles">' + other.map(tile).join('') + '</div></div>' : ''));
  }
  function actHtml(A) {
    var lab = ['초기', '4주', '8주'];
    return '<div class="hd"><b>🚶 활동 상태</b><span class="leg"><span><i class="ic s-bad">!</i>제한 있음</span><span><i class="ic s-mid">◐</i>줄어듦</span><span><i class="ic s-ok">✓</i>제한 없음</span></span><span class="sp"></span>' + segHtml('a') + '</div>' + (VM.a === 'tbl' ? '' : '<div class="acts">' +
      A.map(function (a) {
        return '<button type="button" class="ar" data-rk="a|' + a.i + '" title="눌러서 기록 내용 보기"><span class="an">' + esc(a.name) + '<small>' + esc(a.sub) + '</small></span><span class="trk">' +
          a.v.map(function (t, j) { var L = a.want && j === 0 ? ['na', '★', '목표 설정'] : lvOf(t); return '<span class="stp"><span class="dot s-' + L[0] + '">' + L[1] + '</span><b>' + lab[j] + '</b><span>' + L[2] + '</span></span>'; }).join('') + '</span></button>';
      }).join('') + '</div>');
  }
  /* ===== 공통: [🖼 그림 | 📋 표] 보기 바꾸기 + 표의 한 줄만 팝업 =====
     평소에는 그림(타일·단계·그래프)만 보이고 글·수치 표는 접힘. [📋 표]를 누르면 표로, 그림의 칸을 누르면 그 줄만 팝업.
     팝업은 기록지 표를 그 자리에서 띄우는 방식(position:fixed)이라 팝업에서 고쳐도 기록지 그대로 저장됨. */
  var VM = {}, RPOP = null;
  function segHtml(id) { var t = VM[id] === 'tbl'; return '<span class="vseg" role="group" aria-label="보기 바꾸기"><button type="button" data-vm="' + id + '" data-v="pic" class="' + (t ? '' : 'on') + '">🖼 그림</button><button type="button" data-vm="' + id + '" data-v="tbl" class="' + (t ? 'on' : '') + '">📋 표</button></span>'; }
  function vHost(id, put, ok) {
    var h = $('#' + id);
    if (!h || !h.isConnected || !ok(h)) {
      if (h) h.remove(); h = document.createElement('div'); h.id = id; h.className = 'wa-gviz'; h.setAttribute('data-ix-own', ''); put(h);
      var sr = h.attachShadow({ mode: 'open' }); sr.innerHTML = '<style>' + GV_CSS + '</style><div id="r"></div>';
      sr.addEventListener('click', vClick); h._sig = '';
    }
    return h;
  }
  function vRender(h, sig, html) { if (h._sig !== sig) { h._sig = sig; h.shadowRoot.getElementById('r').innerHTML = html; } }
  function vFold(els, id) { els.forEach(function (el) { if (el) el.classList.toggle('wa-gfolded', VM[id] !== 'tbl'); }); }
  var POPS = {};   /* id → function(key) : {tw, tr, title} */
  function vClick(e) {
    var t = e.target.closest('[data-vm],[data-rk]'); if (!t) return;
    if (t.hasAttribute('data-vm')) { VM[t.getAttribute('data-vm')] = t.getAttribute('data-v'); vTick(true); return; }
    var p = t.getAttribute('data-rk').split('|'); rowPop(p[0], p.slice(1).join('|'));
  }
  function rowPop(id, key) {
    if (!POPS[id]) return; RPOP = { id: id, key: key }; var r = rowPopApply(); if (!r) return;
    var bg = $('#waOxBg'); if (!bg) { bg = document.createElement('div'); bg.id = 'waOxBg'; document.body.appendChild(bg); }
    bg.innerHTML = '<button type="button" class="wa-oxx" data-rpopclose aria-label="닫기">✕ 닫기</button><span class="wa-oxt">' + esc(r.title) + '</span>';
    document.documentElement.style.overflow = 'hidden';
  }
  function rowPopApply() {
    $$('.wa-rpop').forEach(function (t) { t.classList.remove('wa-rpop'); }); $$('.wa-rsel').forEach(function (t) { t.classList.remove('wa-rsel'); });
    var html = document.documentElement; if (!RPOP) { html.removeAttribute('data-warowpop'); return null; }
    var r = POPS[RPOP.id] && POPS[RPOP.id](RPOP.key); if (!r || !r.tw || !r.tr) { rowPopClose(); return null; }
    r.tw.classList.add('wa-rpop'); r.tr.classList.add('wa-rsel'); html.setAttribute('data-warowpop', RPOP.id);
    return r;
  }
  function rowPopClose() { RPOP = null; rowPopApply(); var bg = $('#waOxBg'); if (bg) bg.remove(); document.documentElement.style.overflow = ''; }
  document.addEventListener('click', function (e) { var t = e.target; if (!t.closest) return; if (t.closest('[data-rpopclose]') || (t.id === 'waOxBg' && RPOP)) rowPopClose(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && RPOP) rowPopClose(); });

  /* --- 7 결과 ② 목표 달성 · ③ 활동 상태 --- */
  POPS.g = function (k) { var s = secTable(GRE); if (!s) return null; var tr = $('tbody tr[data-gk="' + k + '"]', s.tw); return { tw: s.tw, tr: tr, title: '🎯 ' + (((tr && tr.querySelector('td b')) || {}).textContent || '목표') + ' — 달성 여부·판단 근거' }; };
  POPS.a = function (k) { var s = secTable(ARE); if (!s) return null; var tr = $$('tbody tr', s.tw)[+k]; return { tw: s.tw, tr: tr, title: '🚶 ' + (((tr && tr.querySelector('th')) || {}).textContent || '활동').replace(/^일상활동\s*—\s*/, '') + ' — 초기·4주·8주 기록' }; };
  function ensureGoalViz() {
    var g = secTable(GRE), a = secTable(ARE);
    if (g) {
      var h = vHost('waGoalViz', function (el) { g.h.insertAdjacentElement('afterend', el); }, function (el) { return el.previousElementSibling === g.h; });
      vFold([g.tw].concat(sideNotes(g)), 'g');
      var G = goalData(g.tw); vRender(h, JSON.stringify(G) + VM.g, goalHtml(G));
    }
    if (a) {
      var h2 = vHost('waActViz', function (el) { a.h.insertAdjacentElement('afterend', el); }, function (el) { return el.previousElementSibling === a.h; });
      vFold([a.tw].concat(sideNotes(a)), 'a');
      var A = actData(a.tw); vRender(h2, JSON.stringify(A) + VM.a, actHtml(A));
    }
    ['waGoalFold', 'waActFold'].forEach(function (id) { var b = $('#' + id); if (b) b.remove(); });
  }

  /* --- 7 결과: 신경학적 재검사 (감각·반사·근력) --- */
  var NEURO = { '정상 유지': ['ok', '✓', '정상 유지'], '호전': ['ok', '↑', '호전'], '변화 없음(이상 지속)': ['mid', '!', '이상 지속'], '악화': ['bad', '✕', '악화'], '미측정': ['na', '·', '미측정'], '': ['na', '·', '미측정'] };
  POPS.n = function (k) { var w = $('#waNeuro .wa-tw'), tr = w && $$('tbody tr', w)[+k]; return { tw: w, tr: tr, title: '🧠 ' + (((tr && tr.querySelector('td b')) || {}).textContent || '신경학적 재검사') + ' — 초기·4주·8주·메모' }; };
  function ensureNeuroViz() {
    var box = $('#waNeuro'), w = box && box.querySelector('.wa-tw'), h3 = box && box.querySelector('h3'); if (!w || !h3) return;
    var h = vHost('waNeuroViz', function (el) { h3.insertAdjacentElement('afterend', el); }, function (el) { return el.previousElementSibling === h3; });
    vFold([w, box.querySelector('.wa-hint')], 'n');
    var R = $$('tbody tr', w).map(function (tr, i) {
      var name = ((tr.querySelector('td b') || {}).textContent || '').trim(), init = (((tr.children[1] || {}).firstChild || {}).textContent || '').trim();
      var sel = function (nw) { var s = tr.querySelector('select[data-nw="' + nw + '"]'); return s ? s.value : ''; };
      return { i: i, name: name.replace(/\(.*\)/, '').trim(), sub: (name.match(/\((.*)\)/) || ['', ''])[1], init: init, v: [sel('mid'), sel('end')] };
    });
    var html = '<div class="hd"><b>🧠 신경학적 재검사</b><span class="leg"><span><i class="ic s-ok">✓</i>정상·호전</span><span><i class="ic s-mid">!</i>이상 지속</span><span><i class="ic s-bad">✕</i>악화</span><span><i class="ic s-na">·</i>미측정</span></span><span class="sp"></span>' + segHtml('n') + '</div>' +
      (VM.n === 'tbl' ? '' : '<div class="acts">' + R.map(function (r) {
        var I = /정상/.test(r.init) && !/이상|저하|감소|소실|비대칭/.test(r.init) ? ['ok', '✓', '정상'] : r.init ? ['bad', '!', '이상 소견'] : ['na', '·', '미기록'];
        var st = [I].concat(r.v.map(function (v) { return NEURO[v] || ['na', '·', v || '미측정']; }));
        return '<button type="button" class="ar" data-rk="n|' + r.i + '" title="눌러서 재검사 기록 보기"><span class="an">' + esc(r.name) + '<small>' + esc(r.sub) + '</small></span><span class="trk">' +
          st.map(function (L, j) { return '<span class="stp"><span class="dot s-' + L[0] + '">' + L[1] + '</span><b>' + ['초기', '4주', '8주'][j] + '</b><span>' + esc(L[2]) + '</span></span>'; }).join('') + '</span></button>';
      }).join('') + '</div>');
    vRender(h, JSON.stringify(R) + VM.n, html);
  }

  /* --- ⑥ 반응 확인 ① 회기별 반응: 기록지 그래프는 그대로, 회기 칩(누르면 그 회기 줄 팝업) + 표 접기 --- */
  function sesCard() { var P = $('#ptIx .ix-pane[data-pane="6"]'); if (!P) return null; return $$('.ix-t4card', P).filter(function (c) { return /회기별 반응/.test((c.querySelector('h3') || {}).textContent || ''); })[0] || null; }
  POPS.r = function (k) { var c = sesCard(), tw = c && c.querySelector('.ix-t4b > .ix-tw'), tr = tw && $$('tbody tr', tw)[+k]; return { tw: tw, tr: tr, title: '📅 ' + (+k + 1) + '회기 — 통증 전·후 · 변화 · 이상반응 · 시행' }; };
  function ensureSesViz() {
    var c = sesCard(), b = c && c.querySelector('.ix-t4b'), tw = b && b.querySelector(':scope > .ix-tw'); if (!tw) return;
    var chart = b.querySelector(':scope > svg');
    var h = vHost('waSesViz', function (el) { (chart || tw).insertAdjacentElement('beforebegin', el); }, function (el) { return el.nextElementSibling === (chart || tw); });
    vFold([tw].concat($$(':scope > .ix-mini', b)), 'r');
    /* 측정값 칸 수가 환자마다 달라, 이상반응·시행은 뒤에서 2번째·1번째 칸에서 읽음 */
    var R = $$('tbody tr', tw).map(function (tr, i) { var td = tr.children; return { i: i, no: ((td[0] || {}).textContent || '').replace(/\s+/g, ' ').trim(), date: ((td[1] || {}).textContent || '').trim(), pain: ((td[2] || {}).textContent || '').trim(), chg: ((td[3] || {}).textContent || '').trim(), ae: ((td[td.length - 2] || {}).textContent || '').trim(), done: ((td[td.length - 1] || {}).textContent || '').trim() }; });
    var html = '<div class="hd"><b>📅 회기별 반응</b><span class="leg"><span>그래프 아래 회기를 누르면 그 회기 기록이 떠요</span></span><span class="sp"></span>' + segHtml('r') + '</div>' +
      (VM.r === 'tbl' ? '' : '<div class="chips">' + R.map(function (r) {
        var n = parseFloat(r.chg), cls = isNaN(n) ? 'na' : n >= 2 ? 'bad' : n > 0 ? 'mid' : 'ok', ae = r.ae && r.ae !== '없음';
        return '<button type="button" class="sc" data-rk="r|' + r.i + '"><span class="dot s-' + cls + '">' + (cls === 'bad' ? '!' : cls === 'ok' ? '✓' : cls === 'mid' ? '↑' : '·') + '</span><span><b>' + esc(r.no.replace(/재평가/, '').trim()) + '회기' + (/재평가/.test(r.no) ? ' · 재평가' : '') + '</b><small>' + esc(r.date) + '</small></span><span class="pv">통증 ' + esc(r.pain) + '<small>변화 ' + esc(r.chg) + (ae ? ' · ⚠ 이상반응' : '') + '</small></span></button>';
      }).join('') + '</div>');
    vRender(h, JSON.stringify(R) + VM.r, html);
  }

  /* --- ⑤ 회기별 시행 기록: 시행한 중재를 타일(운동 그림)로 + 표 접기 + 누르면 그 중재 줄 팝업 --- */
  var CLS_IC = { '운동치료': '🏃', '기능·과제 훈련': '🎯', '수기치료': '🤲', '신경가동술': '🧵', '물리적 인자': '♨️', '환자 교육': '💬', '환경·인체공학적 조정': '🪑' };
  function itemsTw(card, si) { var inp = card.querySelector('[data-b^="ses.' + si + '.items."]'); return inp ? inp.closest('.ix-tw') : null; }
  POPS.s = function (k) { var p = k.split('.'), card = $('#ptIx .ix-pane[data-pane="5"] details.ix-card[data-si="' + p[0] + '"]'), tw = card && itemsTw(card, p[0]), inp = tw && tw.querySelector('[data-b="ses.' + p[0] + '.items.' + p[1] + '.done"]'), tr = inp && inp.closest('tr'); return { tw: tw, tr: tr, title: '🩺 ' + (+p[0] + 1) + '회기 · ' + (((tr && tr.querySelector('b')) || {}).textContent || '시행한 중재') }; };
  function ensureSesItemsViz() {
    var S = St(), P = $('#ptIx .ix-pane[data-pane="5"]'); if (!S || !P) return;
    $$('details.ix-card[data-si]', P).forEach(function (card) {
      var si = card.getAttribute('data-si'), tw = itemsTw(card, si), ses = (S.ses || [])[+si]; if (!tw || !ses) return;
      var id = 'waSesItems' + si, vk = 's' + si;
      var h = vHost(id, function (el) { tw.insertAdjacentElement('beforebegin', el); }, function (el) { return el.nextElementSibling === tw; });
      vFold([tw], vk);
      var items = (ses.items || []).map(function (it, j) {
        var c = (S.cards || []).find(function (x) { return x.id === it.cardId; }) || {};
        return { j: j, name: it.name || c.name || '', cls: it.cls || c.cls || '', done: !!it.done, dose: it.dose || '', min: it.min || '', fig: figFor({ name: (it.name || c.name || ''), method: c.method || '' }) };
      });
      var n = items.filter(function (x) { return x.done; }).length;
      var html = '<div class="hd"><b>🩺 시행한 중재</b><span class="leg"><span><i class="ic s-ok">✓</i>시행 ' + n + ' / ' + items.length + '</span><span>타일을 누르면 그 중재의 용량·보조·시간 기록이 떠요</span></span><span class="sp"></span>' + segHtml(vk) + '</div>' +
        (VM[vk] === 'tbl' ? '' : '<div class="itiles">' + items.map(function (x) {
          var F = window.GGQ_FIG, th = x.fig && F ? F.still(x.fig, 'person') : '<span class="cic">' + (CLS_IC[x.cls] || '🩺') + '</span>';
          return '<button type="button" class="it' + (x.done ? '' : ' off') + '" data-rk="s|' + si + '.' + x.j + '"><span class="th">' + th + '</span><span class="nm">' + esc(x.name) + '</span><span class="st"><i class="ic s-' + (x.done ? 'ok' : 'na') + '">' + (x.done ? '✓' : '·') + '</i>' + (x.done ? '시행' : '미시행') + (x.min ? ' · ' + esc(x.min) + '분' : '') + '</span></button>';
        }).join('') + '</div>');
      vRender(h, JSON.stringify(items) + VM[vk], html);
    });
  }

  /* --- ③ 중재 카드 제목 줄에 운동 그림 (누르면 8 설문도구 운동 방법 팝업) --- */
  function ensureCardFigs() {
    var S = St(), P = $('#ptIx .ix-pane[data-pane="3"]'); if (!S || !P || !window.GGQ_FIG) return;
    $$('details.ix-card[data-ci] > summary', P).forEach(function (sm) {
      var c = (S.cards || [])[+sm.parentNode.getAttribute('data-ci')]; if (!c) return;
      var fid = c.cls === '운동치료' || c.cls === '기능·과제 훈련' ? figFor({ name: c.name || '', method: c.method || '' }) : '';
      var old = sm.querySelector(':scope > .wa-cfig');
      if (!fid) { if (old) old.remove(); return; }
      if (old && old.getAttribute('data-expop') === fid) return;
      if (old) old.remove();
      var el = document.createElement('span'); el.className = 'wa-cfig'; el.setAttribute('data-expop', fid); el.setAttribute('data-ix-own', ''); el.setAttribute('role', 'button'); el.tabIndex = 0;
      el.title = '눌러서 운동 방법 보기 (8 설문도구)'; el.innerHTML = window.GGQ_FIG.still(fid, 'person');
      sm.insertBefore(el, sm.firstChild);
    });
  }
  /* summary 안의 그림을 눌러도 카드가 접히거나 펼쳐지지 않게 (운동 방법 팝업만) */
  document.addEventListener('click', function (e) { var f = e.target.closest && e.target.closest('summary > .wa-cfig'); if (f) { e.preventDefault(); e.stopPropagation(); openExPop(f.getAttribute('data-expop')); } }, true);

  function vTick(force) {
    if (force) $$('.wa-gviz').forEach(function (h) { h._sig = ''; });
    try { ensureGoalViz(); } catch (e) { console.warn('[ixplus] goal', e); }
    try { ensureNeuroViz(); } catch (e) { console.warn('[ixplus] neuro', e); }
    try { ensureSesViz(); } catch (e) { console.warn('[ixplus] ses', e); }
    try { ensureSesItemsViz(); } catch (e) { console.warn('[ixplus] items', e); }
    try { ensureCardFigs(); } catch (e) { console.warn('[ixplus] cardfig', e); }
    if (RPOP) rowPopApply();
  }
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('#ptOx,#ptIx .ix-pane[data-pane="5"],#waNeuro')) setTimeout(function () { vTick(); }, 200); });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('#ptOx .ix-tw,#ptIx .ix-pane[data-pane="5"],#waNeuro')) { clearTimeout(vTick._t); vTick._t = setTimeout(function () { vTick(); }, 300); } });
  css.textContent += '\n' + [
    'html body .wa-gviz{display:block;margin:4px 0 8px}',
    'html body .wa-gfolded{display:none!important}',
    /* 표의 한 줄만 팝업 */
    'html[data-warowpop] body .wa-rpop{display:block!important;position:fixed!important;z-index:2147483002!important;left:50%!important;top:calc(6vh + 52px)!important;transform:translateX(-50%)!important;width:min(900px,calc(100% - 32px))!important;max-height:calc(88vh - 52px)!important;overflow:auto!important;margin:0!important;background:#fff!important;border-radius:0 0 18px 18px!important;box-shadow:0 18px 50px rgba(0,0,0,.28)!important;padding:8px!important}',
    'html[data-warowpop] body .wa-rpop tbody tr:not(.wa-rsel){display:none!important}',
    /* ③ 카드 제목 줄의 운동 그림 */
    'html body #ptIx summary > .wa-cfig{display:inline-block;vertical-align:middle;width:64px;margin:0 8px 0 0;border:1px solid #e3e8f0;border-radius:8px;background:#fafbfd;line-height:0;cursor:zoom-in;overflow:hidden}',
    'html body #ptIx summary > .wa-cfig svg{width:100%!important;height:auto}',
    'html body #ptIx summary > .wa-cfig:hover{border-color:#5380f0;box-shadow:0 0 0 3px rgba(83,128,240,.2)}',
    '@media print{html body .wa-gfolded{display:block!important}.wa-gviz .vseg{display:none!important}}'
  ].join('\n');

  function tick() { try { ensureBoard(); } catch (e) { console.warn('[ixplus] board', e); } try { ensureT4(); } catch (e) { console.warn('[ixplus] letter', e); } try { ensureOx(); } catch (e) { console.warn('[ixplus] ox', e); } vTick(); }
  (function watch() {
    var ix = document.getElementById('ptIx'); if (!ix) { setTimeout(watch, 800); return; }
    var t = null; new MutationObserver(function (ms) { if (ms.every(function (m) { return m.target.closest && m.target.closest('#waHxEd,#waEvbHost,#waEvbHost3,#waHlHost,#waSrcWrap,.wa-gviz,.wa-cfig'); })) return; clearTimeout(t); t = setTimeout(tick, 140); }).observe(ix, { childList: true, subtree: true });
    tick();
  })();
  setInterval(tick, 1500);
  window.ggIxPlus = { hlLetter: function () { var S = St(); return S ? hlLetter(S, false) : ''; }, printLetter: printLetter, ensureT4: ensureT4, ensureBoard: ensureBoard };
})();
