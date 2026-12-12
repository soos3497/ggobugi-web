/* 꼬북이 웹 — 환자 서명란 (2026-12-01 사용자 요청)
   병원 설명·동의서에서 흔히 쓰는 서명란 구성을 따름:
   설명·동의 문구 → 작성일 → 환자(성명·생년월일·서명) → 대리인(성명·환자와의 관계·서명) + 대리인 서명 사유 → 설명한 물리치료사(성명·서명)
   서명은 마우스·손가락·펜으로 직접 그림. 환자별로 이 브라우저(localStorage)에 저장되고 인쇄/PDF에 그대로 나옴.
   기록지 파일(index.html)의 표는 바꾸지 않고 '평가 기록 작성 확인' 아래에 덧붙임. */
(function () {
  'use strict';
  if (window.__ggobugiSign) return; window.__ggobugiSign = true;
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fv = function (n) { var e = $('main [name="' + n + '"]'); return e ? String(e.value || '').trim() : ''; };
  function cur() { try { return sessionStorage.getItem('ggobugi_web_cur') || 'none'; } catch (e) { return 'none'; } }
  function key() { return 'ggobugi_web_sign_' + cur(); }
  function load() { try { return JSON.parse(localStorage.getItem(key()) || '{}'); } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(key(), JSON.stringify(o)); } catch (e) { toast('서명을 저장하지 못했습니다(브라우저 저장 공간 확인).'); } }
  function toast(m) { var t = $('#wsToast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  function stamp() { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function todayKo() { var d = new Date(); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }

  var REASONS = [
    ['minor', '환자가 미성년자임'],
    ['incap', '환자의 신체·정신적 장애로 의사결정이 어려움'],
    ['harm', '설명이 환자의 심신에 중대한 나쁜 영향을 줄 것이 명백함'],
    ['deleg', '환자가 대리인에게 위임함(위임 확인서 첨부)']
  ];

  var css = document.createElement('style'); css.id = 'waSignCss';
  css.textContent = [
    '.wa-sg{margin:16px 0 10px;border:1.5px solid #222;background:#fff;color:#1b1b1b;font-family:"Noto Sans KR","Malgun Gothic",sans-serif}',
    '.wa-sg-t{margin:0;padding:8px 12px;border-bottom:1.5px solid #222;background:#efefec;font-size:15px;font-weight:800;letter-spacing:.05em;display:flex;align-items:center;gap:8px}',
    '.wa-sg-t small{font-size:11.5px;font-weight:500;letter-spacing:0;color:#555;margin-left:auto}',
    '.wa-sg-c{padding:10px 14px 4px;font-size:13.5px;line-height:1.7}',
    '.wa-sg-c ul{margin:4px 0 6px;padding-left:20px}',
    '.wa-sg-date{text-align:center;font-size:14px;font-weight:700;margin:6px 0 10px;letter-spacing:.05em}',
    'html body main #signoff .wa-sg-date input{width:150px!important;text-align:center;font-weight:700!important}',
    'html body main #signoff table.wa-sg-tb{width:100%;border-collapse:collapse;margin:0;table-layout:fixed}',
    'html body main #signoff table.wa-sg-tb :is(th,td){border:1px solid #222!important;padding:5px 7px;vertical-align:middle;font-size:13px}',
    'html body main #signoff table.wa-sg-tb th{background:#f4f4f1!important;color:#1b1b1b!important;font-weight:800;text-align:center;white-space:nowrap}',
    'html body main #signoff table.wa-sg-tb th.role{width:13%}',
    'html body main #signoff table.wa-sg-tb th.k{width:10%;font-weight:700}',
    'html body main #signoff table.wa-sg-tb input[type=text]{width:100%;box-sizing:border-box}',
    /* 2026-12-09: 서명 칸을 보통 서명 크기로 (260×80px, 인쇄 약 7×2cm). 예전: 칸 폭 전체 × 86px */
    '.wa-pad{position:relative;width:260px;max-width:100%;height:80px;border:1px dashed #9aa3b2;border-radius:4px;background:#fcfcfa;touch-action:none;cursor:crosshair}',
    '.wa-pad canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}',
    /* 2026-12-13: 서명 전 안내를 은행·병원 태블릿 동의서처럼 흐린 손글씨 "여기에 서명" + ✕ + 서명선으로 */
    '.wa-pad .ph{position:absolute;inset:0;display:block;pointer-events:none;font-size:0}',
    '.wa-pad .ph .ph-w{position:absolute;left:0;right:0;top:50%;margin-top:-24px;text-align:center;font:400 34px/1 "Nanum Pen Script","Gaegu","Segoe Script",cursive!important;color:#c3c9d3!important;-webkit-text-fill-color:#c3c9d3!important;transform:rotate(-4deg);white-space:nowrap;letter-spacing:1px}',
    '.wa-pad .ph .ph-x{position:absolute;left:10px;bottom:8px;font:400 15px/1 sans-serif!important;color:#a9b1be!important;-webkit-text-fill-color:#a9b1be!important}',
    '.wa-pad .ph .ph-l{position:absolute;left:28px;right:12px;bottom:13px;height:0;border-bottom:1px solid #c9ced8}',
    '.wa-pad.done{border-style:solid;border-color:#1d3a6e;background:#fff}.wa-pad.done .ph{display:none}',
    '.wa-pad-f{display:flex;align-items:center;gap:6px;width:260px;max-width:100%;margin-top:3px;font-size:11.5px;color:#5b6478}',
    '.wa-pad-f .st{flex:1}.wa-pad-f .st.ok{color:#1f6b43;font-weight:700}',
    'html body:not(#z1):not(#z2):not(#z3):not(#z4):not(#z5):not(#z6):not(#z7):not(#z8):not(#z9) main #signoff .wa-pad-f button{all:unset;cursor:pointer;font-size:11.5px!important;font-weight:700!important;color:#8a2a22!important;-webkit-text-fill-color:#8a2a22!important;border:1px solid #d8b4b0!important;border-radius:5px!important;padding:2px 8px!important;background:#fff!important;box-shadow:none!important;min-height:0!important;width:auto!important;height:auto!important}',
    '.wa-sg-why{display:flex;flex-wrap:wrap;gap:4px 14px}',
    'html body main #signoff .wa-sg-why label{display:inline-flex!important;align-items:center;gap:5px;font-size:12.5px;font-weight:400!important;margin:0!important;cursor:pointer}',
    '.wa-sg-why input{width:15px;height:15px;accent-color:#1d3a6e}',
    '.wa-sg-n{font-size:11.5px;color:#5b6478;padding:6px 14px 10px;line-height:1.55}',
    '@media (max-width:720px){html body main #signoff table.wa-sg-tb,html body main #signoff table.wa-sg-tb tbody,html body main #signoff table.wa-sg-tb tr,html body main #signoff table.wa-sg-tb :is(th,td){display:block;width:auto!important}}',
    '@media print{.wa-sg{break-inside:avoid;page-break-inside:avoid}.wa-pad{border:0!important;border-bottom:1px solid #222!important;border-radius:0!important;background:#fff!important}.wa-pad .ph,.wa-pad-f button,.wa-sg-n{display:none!important}.wa-pad-f .st{color:#333!important;font-weight:400!important}}'
  ].join('\n');
  document.head.appendChild(css);
  /* 손글씨 글꼴(없으면 컴퓨터의 필기체/기본 글꼴로 흐리게 보임) */
  if (!document.getElementById('wsPenFont')) { var lf = document.createElement('link'); lf.id = 'wsPenFont'; lf.rel = 'stylesheet'; lf.href = 'https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&display=swap'; document.head.appendChild(lf); }

  function pad(id, st) {
    var s = st.sig && st.sig[id];
    return '<div class="wa-pad' + (s ? ' done' : '') + '" data-pad="' + id + '"><canvas></canvas><span class="ph" title="마우스·손가락·펜으로 서명" aria-label="여기에 서명해 주세요"><span class="ph-w">여기에 서명</span><span class="ph-x">✕</span><span class="ph-l"></span></span></div>' +
      '<div class="wa-pad-f"><span class="st' + (s ? ' ok' : '') + '">' + (s ? '✔ 서명 완료 · ' + esc(s.at) : '서명 전') + '</span><button type="button" data-padclr="' + id + '">지우기</button></div>';
  }
  function val(st, k, live) { return st.f && st.f[k] != null ? st.f[k] : (live || ''); }
  /* 기록지에서 가져오는 칸: 직접 고치기 전까지는 기록지 값을 계속 따라감(환자 자료가 늦게 불러와져도 맞게) */
  var LIVE = { pname: 'name', pdob: 'dob', tname: 'sign_pt', tlic: 'sign_lic' };
  function inp(st, k, live, ph) { return '<input type="text" data-sgf="' + k + '" value="' + esc(val(st, k, live)) + '" placeholder="' + esc(ph || '') + '">'; }
  function syncLive(root) {
    var f = load().f || {};
    Object.keys(LIVE).forEach(function (k) {
      var el = root.querySelector('[data-sgf="' + k + '"]'); if (!el || el === document.activeElement || f[k] != null) return;
      var v = fv(LIVE[k]); if (el.value !== v) el.value = v;
    });
  }
  function html() {
    var st = load(), why = (st.f && st.f.why) || [];
    return '<div class="wa-sg" id="waSign" data-ix-own>' +
      '<h3 class="wa-sg-t">물리치료 평가 결과 설명 및 치료 동의 확인<small>환자(대리인) 서명란</small></h3>' +
      '<div class="wa-sg-c">본인(또는 대리인)은 담당 물리치료사로부터 아래 내용에 대하여 충분한 설명을 들었으며, 궁금한 점을 질문하고 답변을 들었습니다. 이를 이해하고 물리치료를 받는 것에 동의합니다.' +
      '<ul><li>물리치료 평가 결과와 물리치료적 진단(기능 문제)</li><li>치료 목표, 중재 방법, 예상 빈도·기간</li><li>예상되는 효과와 불편감, 주의사항 및 운동을 멈춰야 하는 경우</li><li>동의는 언제든지 철회할 수 있으며, 철회하더라도 불이익이 없다는 점</li></ul></div>' +
      '<div class="wa-sg-date">' + inp(st, 'date', todayKo(), '예: 2026년 12월 1일') + '</div>' +
      '<div style="padding:0 14px 6px"><table class="wa-sg-tb"><tbody>' +
      '<tr><th class="role" rowspan="2">환자</th><th class="k">성명</th><td>' + inp(st, 'pname', fv('name'), '환자 성명') + '</td><th class="k">생년월일</th><td>' + inp(st, 'pdob', fv('dob'), 'YYYY-MM-DD') + '</td></tr>' +
      '<tr><th class="k">서명</th><td colspan="3">' + pad('patient', st) + '</td></tr>' +
      '<tr><th class="role" rowspan="3">대리인<br><small style="font-weight:500">(보호자)</small></th><th class="k">성명</th><td>' + inp(st, 'rname', '', '대리인 성명') + '</td><th class="k">환자와의<br>관계</th><td>' + inp(st, 'rrel', '', '예: 부, 모, 배우자') + '</td></tr>' +
      '<tr><th class="k">서명</th><td colspan="3">' + pad('proxy', st) + '</td></tr>' +
      '<tr><th class="k">대리인<br>서명 사유</th><td colspan="3"><div class="wa-sg-why">' + REASONS.map(function (r) { return '<label><input type="checkbox" data-sgwhy="' + r[0] + '"' + (why.indexOf(r[0]) >= 0 ? ' checked' : '') + '>' + esc(r[1]) + '</label>'; }).join('') + '</div></td></tr>' +
      '<tr><th class="role" rowspan="2">설명한<br>물리치료사</th><th class="k">성명</th><td>' + inp(st, 'tname', fv('sign_pt'), '치료사 성명') + '</td><th class="k">면허번호</th><td>' + inp(st, 'tlic', fv('sign_lic'), '면허번호') + '</td></tr>' +
      '<tr><th class="k">서명</th><td colspan="3">' + pad('therapist', st) + '</td></tr>' +
      '</tbody></table></div>' +
      '<div class="wa-sg-n">※ 환자 본인이 서명하는 것이 원칙이며, 대리인 서명은 위 사유가 있을 때만 사유를 표시하고 작성합니다. 서명은 이 브라우저에 환자별로 저장되고 🖨 인쇄 / PDF에 그대로 나옵니다. 교육용 가상 사례에는 실제 환자의 서명을 받지 마세요.</div>' +
      '</div>';
  }

  /* ---------- 서명 패드 ---------- */
  function setupPad(box) {
    var id = box.getAttribute('data-pad'), cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), drawing = false, last = null, dirty = false;
    function size() {
      var r = box.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      if (!r.width) return;
      var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (cv.width === w && cv.height === h) return;
      cv.width = w; cv.height = h; redraw();
    }
    function redraw() {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      var s = (load().sig || {})[id]; if (!s || !s.img) return;
      var im = new Image(); im.onload = function () { ctx.setTransform(1, 0, 0, 1, 0, 0);
        /* 칸 크기가 바뀌어도(예전 넓은 칸에서 한 서명 등) 서명이 눌리지 않게 비율을 지켜 가운데에 맞춤 */
        var k = Math.min(cv.width / im.width, cv.height / im.height), dw = im.width * k, dh = im.height * k;
        ctx.drawImage(im, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh); }; im.src = s.img;
    }
    function pt(e) { var r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, p: e.pressure || 0.5 }; }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); size(); drawing = true; last = pt(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { }
      var dpr = window.devicePixelRatio || 1; ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(last.x, last.y, 1.1 * dpr, 0, Math.PI * 2); ctx.fill(); dirty = true;
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing) return; e.preventDefault();
      var p = pt(e), dpr = window.devicePixelRatio || 1;
      ctx.strokeStyle = '#111'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = (e.pointerType === 'pen' ? 1.2 + 2 * p.p : 2.2) * dpr;
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; dirty = true;
    });
    function end() {
      if (!drawing) return; drawing = false; if (!dirty) return; dirty = false;
      var st = load(); st.sig = st.sig || {}; st.sig[id] = { img: cv.toDataURL('image/png'), at: stamp() }; save(st);
      box.classList.add('done');
      var f = box.nextElementSibling && box.nextElementSibling.querySelector('.st'); if (f) { f.textContent = '✔ 서명 완료 · ' + st.sig[id].at; f.classList.add('ok'); }
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', end);
    box._size = size; box._redraw = redraw;
    size();
  }
  function setupAll(root) { $$('.wa-pad', root).forEach(setupPad); }

  /* ---------- 입력 저장 ---------- */
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t.closest || !t.closest('#waSign')) return;
    var st = load(); st.f = st.f || {};
    if (t.hasAttribute('data-sgf')) { st.f[t.getAttribute('data-sgf')] = t.value; save(st); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t.closest || !t.closest('#waSign') || !t.hasAttribute('data-sgwhy')) return;
    var st = load(); st.f = st.f || {};
    st.f.why = $$('#waSign [data-sgwhy]').filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-sgwhy'); }); save(st);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#waSign [data-padclr]'); if (!b) return;
    var id = b.getAttribute('data-padclr'), st = load();
    if (!(st.sig && st.sig[id])) return;
    if (!confirm('이 서명을 지울까요?')) return;
    delete st.sig[id]; save(st);
    var box = $('#waSign [data-pad="' + id + '"]'); if (box) { box.classList.remove('done'); if (box._redraw) box._redraw(); }
    var f = b.parentNode.querySelector('.st'); if (f) { f.textContent = '서명 전'; f.classList.remove('ok'); }
  });

  /* ---------- 붙이기 · 환자 바뀌면 다시 그림 ---------- */
  var lastCur = null;
  function ensure() {
    var so = $('#signoff'); if (!so) return;
    var tb = so.querySelector(':scope > table'); if (!tb) return;
    var old = $('#waSign'), c = cur();
    if (old && c === lastCur) { $$('.wa-pad', old).forEach(function (b) { if (b._size) b._size(); }); syncLive(old); return; }
    if (old && old.contains(document.activeElement)) return;
    lastCur = c;
    var w = document.createElement('div'); w.innerHTML = html(); var el = w.firstChild;
    if (old) old.replaceWith(el); else tb.insertAdjacentElement('afterend', el);
    setupAll(el);
  }
  window.addEventListener('resize', function () { $$('#waSign .wa-pad').forEach(function (b) { if (b._size) b._size(); }); });
  window.addEventListener('beforeprint', function () { $$('#waSign .wa-pad').forEach(function (b) { if (b._size) b._size(); }); });
  setInterval(ensure, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensure); else ensure();
})();
