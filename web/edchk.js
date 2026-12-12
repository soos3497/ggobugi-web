/* 꼬북이 웹 — 6 중재 ④ 환자 교육 > ③ 교육 확인을 쉬운 질문·큰 버튼으로 (2026-12-13 사용자 요청)
   - 기록지의 선택 상자(edu.understand · edu.redemo · edu.adherence)와 글칸(edu.barriers)은 지우지 않고 숨김.
     버튼을 누르면 그 선택 상자에 같은 값을 넣고 change 를 보내 기록지가 그대로 저장함 (저장 값·백업·인쇄 그대로).
   - 화면에만 쉬운 말로 보여 줌. 새 저장 칸: edu.understandNote · redemoNote · adherenceNote (메모),
     edu.understandAt · redemoAt · adherenceAt (확인한 날), edu.barrierSel (방해 요인 버튼, 여러 개) */
(function () {
  'use strict';
  if (window.__ggEdChk) return; window.__ggEdChk = true;
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function St() { return typeof window.ptIxState === 'function' ? window.ptIxState() : null; }

  /* [저장 키, 아이콘, 쉬운 질문, 도움말, 메모 제목, 메모 예시, [[저장 값, 화면 글자, 색]]] */
  var Q = [
    ['understand', '💬', '설명을 이해했나요?', '환자가 자기 말로 다시 말해 보게 해요 (teach-back)', '환자가 한 말',
      '예: "오래 앉아 화면을 보면 머리가 앞으로 나가서 목이 아파요. 팔이 저리면 운동을 멈출게요."',
      [['이해함', '잘 이해함', 'g'], ['부분적으로 이해함', '일부만 이해함', 'y'], ['이해하지 못함', '이해 못 함', 'r']]],
    ['redemo', '🙌', '운동을 직접 따라 해 봤나요?', '치료사 앞에서 한 번 해 보고 바로잡아요', '고쳐 준 점',
      '예: 턱 당기기 때 목 앞 근육이 불룩 나옴 → 손가락으로 목 앞을 짚고 다시 해서 10초 버팀',
      [['정확하게 수행', '정확하게 함', 'g'], ['부분적으로 수행', '고쳐 주니 해냄', 'y'], ['수행하지 못함', '어려워함', 'r']]],
    ['adherence', '🏠', '집에서 운동을 얼마나 했나요?', '가정통신문의 "했어요 ✓" 체크표를 같이 봐요', '확인한 내용',
      '예: 지난주 턱 당기기 6일, 밴드 당기기 3일',
      [['계획대로 수행(80% 이상)', '거의 매일 (80% 이상)', 'g'], ['일부 수행(50~80%)', '절반쯤 (50~80%)', 'y'], ['거의 하지 않음(50% 미만)', '거의 못 함', 'r'], ['아직 확인 전', '아직 안 봄', 'n']]]
  ];
  var BAR = ['⏰ 시간이 없어요', '😣 아플까 봐 걱정돼요', '🤔 방법이 기억 안 나요', '💤 자꾸 잊어요', '🏠 할 곳·도구가 없어요', '😓 너무 어렵거나 많아요', '🤷 효과를 못 느껴요', '기타'];

  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function md(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? (+m[2]) + '월 ' + (+m[3]) + '일' : ''; }

  function html(e) {
    var bs = Array.isArray(e.barrierSel) ? e.barrierSel : [];
    return Q.map(function (q) {
      var v = e[q[0]] || '', at = e[q[0] + 'At'] || '';
      return '<div class="q"><div class="top"><span class="ic">' + q[1] + '</span><div><b class="t">' + q[2] + '</b><span class="s">' + q[3] + '</span></div>' +
        (v && at ? '<span class="at">확인 ' + md(at) + '</span>' : '') + '</div>' +
        '<div class="ch">' + q[6].map(function (o) { return '<button type="button" class="c ' + o[2] + (v === o[0] ? ' on' : '') + '" data-ec="' + q[0] + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (v === o[0]) + '">' + (v === o[0] ? '✓ ' : '') + esc(o[1]) + '</button>'; }).join('') + '</div>' +
        '<label class="m"><small>' + q[4] + '</small><textarea rows="2" data-b="edu.' + q[0] + 'Note" placeholder="' + esc(q[5]) + '">' + esc(e[q[0] + 'Note'] || '') + '</textarea></label></div>';
    }).join('') +
      '<div class="q"><div class="top"><span class="ic">🧩</span><div><b class="t">운동을 어렵게 하는 게 있나요?</b><span class="s">여러 개 고를 수 있어요 · 해결 방법을 같이 정해요</span></div></div>' +
      '<div class="ch">' + BAR.map(function (b) { var on = bs.indexOf(b) >= 0; return '<label class="c y' + (on ? ' on' : '') + '"><input type="checkbox" data-arr="edu.barrierSel" value="' + esc(b) + '"' + (on ? ' checked' : '') + '>' + esc(b) + '</label>'; }).join('') + '</div>' +
      '<label class="m"><small>자세한 상황과 같이 정한 해결 방법</small><textarea rows="2" data-b="edu.barriers" placeholder="예: 게임 시작할 때 50분 알람 → 알람이 울리면 턱 당기기 5번 · 밴드는 책상 옆에 둠">' + esc(e.barriers || '') + '</textarea></label></div>';
  }

  function ensure(force) {
    var S = St(), P = $('#ptIx .ix-pane[data-pane="4"]'); if (!S || !P) return;
    var card = Array.prototype.filter.call(P.querySelectorAll('.ix-t4card'), function (c) { return /교육 확인/.test((c.querySelector('h3') || {}).textContent || ''); })[0];
    if (!card) return;
    var grid = card.querySelector('.ix-grid2'); if (!grid || !grid.querySelector('[data-b="edu.understand"]')) return;
    grid.classList.add('wa-ec-old');
    var e = S.edu || {}, sig = JSON.stringify([e.understand, e.redemo, e.adherence, e.understandAt, e.redemoAt, e.adherenceAt, e.barrierSel]);
    var box = card.querySelector('#waEdChk');
    if (box && box.getAttribute('data-sig') === sig && !force) return;
    if (box && box.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA' && !force) return;
    var nd = document.createElement('div'); nd.id = 'waEdChk'; nd.setAttribute('data-ix-own', ''); nd.setAttribute('data-sig', sig); nd.innerHTML = html(e);
    if (box) box.replaceWith(nd); else grid.insertAdjacentElement('afterend', nd);
  }

  /* 버튼: 숨긴 기록지 선택 상자에 값 넣기 (한 번 더 누르면 비움) + 확인한 날 */
  function fire(el, type) { el.dispatchEvent(new Event(type, { bubbles: true })); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('#waEdChk [data-ec]'); if (!b) return;
    var k = b.getAttribute('data-ec'), v = b.getAttribute('data-v'), S = St(), sel = $('#ptIx [data-b="edu.' + k + '"]');
    if (!S || !sel) return;
    var nv = sel.value === v ? '' : v;
    if (nv && !Array.prototype.some.call(sel.options, function (o) { return o.value === nv; })) return;
    if (!nv && !Array.prototype.some.call(sel.options, function (o) { return o.value === ''; })) { var o = document.createElement('option'); o.value = ''; o.textContent = '선택'; sel.insertBefore(o, sel.firstChild); }
    sel.value = nv; fire(sel, 'change');
    S.edu = S.edu || {}; S.edu[k + 'At'] = nv ? today() : '';
    if (window.ptIxSave) window.ptIxSave();
    ensure(true);
  });
  document.addEventListener('change', function (ev) { if (ev.target.closest && ev.target.closest('#waEdChk') && ev.target.type === 'checkbox') setTimeout(function () { ensure(true); }, 0); });

  var css = document.createElement('style');
  css.textContent = [
    '#ptIx .ix-grid2.wa-ec-old{display:none!important}',
    'html body #ptIx #waEdChk{display:grid;gap:12px}',
    'html body #ptIx #waEdChk .q{background:#fff;border:1px solid #dfe5ee;border-radius:12px;padding:14px 16px}',
    'html body #ptIx #waEdChk .top{display:flex;align-items:flex-start;gap:10px;margin:0 0 10px}',
    'html body #ptIx #waEdChk .ic{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-size:19px;background:#eeedfe}',
    'html body #ptIx #waEdChk .t{display:block;font-size:16.5px;font-weight:800;line-height:1.35;color:#1d2a44!important;-webkit-text-fill-color:#1d2a44!important}',
    'html body #ptIx #waEdChk .s{display:block;font-size:13px;margin-top:2px;color:#5d6b82!important;-webkit-text-fill-color:#5d6b82!important}',
    'html body #ptIx #waEdChk .at{margin-left:auto;flex:none;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:#e1f5ee;color:#085041!important;-webkit-text-fill-color:#085041!important;white-space:nowrap}',
    'html body #ptIx #waEdChk .ch{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}',
    'html body #ptIx #waEdChk .c{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 15px;border-radius:10px;border:1.5px solid #cdd5e1;background:#fff;font:700 14.5px/1.2 inherit;cursor:pointer;color:#22324d!important;-webkit-text-fill-color:#22324d!important}',
    'html body #ptIx #waEdChk .c:hover{border-color:#5380f0}',
    'html body #ptIx #waEdChk label.c input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}',
    'html body #ptIx #waEdChk .c:focus-visible,html body #ptIx #waEdChk label.c:focus-within{outline:3px solid rgba(83,128,240,.45);outline-offset:1px}',
    'html body #ptIx #waEdChk .c.g.on{background:#eaf3de;border-color:#639922;color:#27500a!important;-webkit-text-fill-color:#27500a!important}',
    'html body #ptIx #waEdChk .c.y.on{background:#faeeda;border-color:#ba7517;color:#633806!important;-webkit-text-fill-color:#633806!important}',
    'html body #ptIx #waEdChk .c.r.on{background:#fcebeb;border-color:#e24b4a;color:#791f1f!important;-webkit-text-fill-color:#791f1f!important}',
    'html body #ptIx #waEdChk .c.n.on{background:#f1efe8;border-color:#888780;color:#444441!important;-webkit-text-fill-color:#444441!important}',
    'html body #ptIx #waEdChk .m{display:block;margin:0}',
    'html body #ptIx #waEdChk .m small{display:block;font-size:12.5px;font-weight:700;margin:0 0 4px;color:#5d6b82!important;-webkit-text-fill-color:#5d6b82!important}',
    'html body #ptIx #waEdChk .m textarea{width:100%;box-sizing:border-box;font-size:14.5px!important;line-height:1.6!important;background:#f6f8fb!important;border-radius:8px!important;resize:vertical}',
    '@media (max-width:640px){html body #ptIx #waEdChk .top{flex-wrap:wrap}html body #ptIx #waEdChk .at{margin-left:46px}html body #ptIx #waEdChk .c{flex:1 1 auto;justify-content:center}}',
    '@media print{html body #ptIx #waEdChk .c:not(.on){display:none}html body #ptIx #waEdChk .q{break-inside:avoid}}'
  ].join('\n');
  document.head.appendChild(css);

  function tick() { try { ensure(false); } catch (e) { console.warn('[edchk]', e); } }
  setInterval(tick, 1000); tick();
})();
