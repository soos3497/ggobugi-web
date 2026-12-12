/* 꼬북이 웹 — 6 중재 ④ 환자 교육 > ③ 교육 확인 (2026-12-13 사용자 요청: 환자가 직접 체크하기 편하게)
   - 기록지의 선택 상자(edu.understand · edu.redemo · edu.adherence)와 글칸(edu.barriers)은 지우지 않고 숨김.
     환자 버튼을 누르면 그 선택 상자에 원래 값을 넣고 change 를 보내 기록지가 그대로 저장함 (저장 값·백업·인쇄 그대로).
   - 위: 👤 환자가 직접 체크하는 질문 5개 / 아래: 🩺 치료사 확인 칸(접어 둠: 저장 값, 확인한 날, 메모)
   - 새 저장 칸: edu.days (지난주 운동한 날 0~7 → 6~7일 80% 이상, 4~5일 50~80%, 0~3일 50% 미만),
     edu.exPain (운동할 때 아프거나 저림: 아니요/조금/많이), edu.barrierSel (어려웠던 이유, 여러 개, "없어요"는 혼자만),
     edu.understandNote · redemoNote · adherenceNote (메모), edu.understandAt · redemoAt · adherenceAt (확인한 날) */
(function () {
  'use strict';
  if (window.__ggEdChk) return; window.__ggEdChk = true;
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function St() { return typeof window.ptIxState === 'function' ? window.ptIxState() : null; }
  function save() { if (window.ptIxSave) window.ptIxSave(); }

  /* [저장 키, 환자 질문, [[저장 값, 이모지, 환자 말, 색]], 치료사 칸 이름, 메모 제목, 메모 예시] */
  var Q = [
    ['understand', '운동하는 이유를 알겠나요?', [['이해함', '😊', '네, 알겠어요', 'g'], ['부분적으로 이해함', '🤔', '조금 헷갈려요', 'y'], ['이해하지 못함', '😥', '잘 모르겠어요', 'r']],
      '이해 (teach-back)', '환자가 자기 말로 설명한 내용', '예: "오래 앉아 화면을 보면 머리가 앞으로 나가서 목이 아파요. 팔이 저리면 운동을 멈출게요."'],
    ['redemo', '혼자서도 운동할 수 있을 것 같나요?', [['정확하게 수행', '💪', '네, 할 수 있어요', 'g'], ['부분적으로 수행', '✋', '한 번 더 보고 싶어요', 'y'], ['수행하지 못함', '😓', '어려워요', 'r']],
      '재시범', '고쳐 준 점', '예: 턱 당기기 때 목 앞 근육이 불룩 나옴 → 손가락으로 목 앞을 짚고 다시 해서 10초 버팀']
  ];
  var PAIN = [['아니요', '🙂', 'g'], ['조금', '😐', 'y'], ['많이', '😣', 'r']];
  var NONE = '✅ 없어요';
  var BAR = ['⏰ 시간이 없어요', '💤 자꾸 잊어요', '🤔 방법이 기억 안 나요', '😣 아플까 봐 걱정돼요', '🏠 할 곳·도구가 없어요', '😓 너무 어렵거나 많아요', '🤷 효과를 못 느껴요', '기타', NONE];
  function adhOf(d) { return d >= 6 ? '계획대로 수행(80% 이상)' : d >= 4 ? '일부 수행(50~80%)' : '거의 하지 않음(50% 미만)'; }
  var THOPEN = false;

  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function md(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? (+m[2]) + '월 ' + (+m[3]) + '일' : ''; }
  function chip(attr, on, cls, emo, txt) { return '<button type="button" class="c ' + cls + (on ? ' on' : '') + '" ' + attr + ' aria-pressed="' + on + '">' + (emo ? '<span class="e">' + emo + '</span>' : '') + esc(txt) + '</button>'; }
  function note(k, title, ph, e) { return '<label class="m"><small>' + title + '</small><textarea rows="2" data-b="edu.' + k + '" placeholder="' + esc(ph) + '">' + esc(e[k] || '') + '</textarea></label>'; }

  function html(e) {
    var bs = Array.isArray(e.barrierSel) ? e.barrierSel : [], days = e.days === '' || e.days == null ? null : +e.days, n = 0;
    var h = '<span class="tag pt">👤 환자가 직접 체크해요</span>';
    Q.forEach(function (q) {
      h += '<div class="q"><p class="t"><span class="n">' + (++n) + '</span>' + q[1] + '</p><div class="ch">' +
        q[2].map(function (o) { return chip('data-ec="' + q[0] + '" data-v="' + esc(o[0]) + '"', e[q[0]] === o[0], o[3], o[1], o[2]); }).join('') + '</div></div>';
    });
    h += '<div class="q"><p class="t"><span class="n">' + (++n) + '</span>지난주에 며칠 운동했나요?</p><div class="ch days">' +
      [0, 1, 2, 3, 4, 5, 6, 7].map(function (d) { return chip('data-day="' + d + '"', days === d, d >= 6 ? 'g' : d >= 4 ? 'y' : 'r', '', d + '일'); }).join('') + '</div>' +
      '<p class="s">가정통신문의 "했어요 ✓" 체크표를 보고 골라요' + (days == null && e.adherence ? ' · 지금 기록: ' + esc(e.adherence) : '') + '</p></div>';
    h += '<div class="q"><p class="t"><span class="n">' + (++n) + '</span>운동할 때 아프거나 저렸나요?</p><div class="ch">' +
      PAIN.map(function (o) { return chip('data-pain="' + o[0] + '"', e.exPain === o[0], o[2], o[1], o[0]); }).join('') + '</div>' +
      (e.exPain === '많이' ? '<p class="s warn">⚠ 다음 방문 때 치료사에게 꼭 말해 주세요. 치료사는 운동 양과 방법을 다시 확인해요.</p>' : '<p class="s">"많이"를 고르면 다음 방문 때 치료사에게 꼭 말해 주세요</p>') + '</div>';
    h += '<div class="q"><p class="t"><span class="n">' + (++n) + '</span>운동이 어려웠던 이유가 있나요? <small>여러 개 고를 수 있어요</small></p><div class="ch bar">' +
      BAR.map(function (b) { var on = bs.indexOf(b) >= 0; return '<label class="c sm ' + (b === NONE ? 'g' : 'y') + (on ? ' on' : '') + '"><input type="checkbox" data-arr="edu.barrierSel" value="' + esc(b) + '"' + (on ? ' checked' : '') + '>' + esc(b) + '</label>'; }).join('') + '</div></div>';

    /* 치료사 확인 칸 */
    var row = function (lb, v, at) { return '<div class="r"><span>' + lb + '</span><span>' + (v ? esc(v) : '<em>미선택</em>') + (v && at ? ' <i>확인 ' + md(at) + '</i>' : '') + '</span></div>'; };
    h += '<details class="th"' + (THOPEN ? ' open' : '') + '><summary><span class="tag thg">🩺 치료사가 확인해요</span><span class="sm2">저장되는 값 · 메모 ' + (THOPEN ? '▴' : '▾') + '</span></summary><div class="thb">' +
      row(Q[0][3], e.understand, e.understandAt) + row(Q[1][3], e.redemo, e.redemoAt) +
      row('수행 정도' + (days != null ? ' (' + days + '/7일)' : ''), e.adherence, e.adherenceAt) +
      row('운동 중 통증·저림', e.exPain, '') +
      note('understandNote', Q[0][4], Q[0][5], e) + note('redemoNote', Q[1][4], Q[1][5], e) +
      note('adherenceNote', '수행 확인 내용', '예: 지난주 턱 당기기 6일, 밴드 당기기 3일', e) +
      note('barriers', '어려웠던 이유와 같이 정한 해결 방법', '예: 게임 시작할 때 50분 알람 → 알람이 울리면 턱 당기기 5번 · 밴드는 책상 옆에 둠', e) +
      '</div></details>';
    return h;
  }

  function ensure(force) {
    var S = St(), P = $('#ptIx .ix-pane[data-pane="4"]'); if (!S || !P) return;
    var card = Array.prototype.filter.call(P.querySelectorAll('.ix-t4card'), function (c) { return /교육 확인/.test((c.querySelector('h3') || {}).textContent || ''); })[0];
    if (!card) return;
    var grid = card.querySelector('.ix-grid2'); if (!grid || !grid.querySelector('[data-b="edu.understand"]')) return;
    grid.classList.add('wa-ec-old');
    var e = S.edu || {}, sig = JSON.stringify([e.understand, e.redemo, e.adherence, e.understandAt, e.redemoAt, e.adherenceAt, e.barrierSel, e.days, e.exPain, THOPEN]);
    var box = card.querySelector('#waEdChk');
    if (box && box.getAttribute('data-sig') === sig && !force) return;
    if (box && box.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA' && !force) return;
    var nd = document.createElement('div'); nd.id = 'waEdChk'; nd.setAttribute('data-ix-own', ''); nd.setAttribute('data-sig', sig); nd.innerHTML = html(e);
    if (box) box.replaceWith(nd); else grid.insertAdjacentElement('afterend', nd);
  }

  /* 숨긴 기록지 선택 상자에 값 넣기 (''이면 비움) */
  function setSel(k, v) {
    var sel = $('#ptIx [data-b="edu.' + k + '"]'); if (!sel) return false;
    if (v && !Array.prototype.some.call(sel.options, function (o) { return o.value === v; })) return false;
    if (!v && !Array.prototype.some.call(sel.options, function (o) { return o.value === ''; })) { var o = document.createElement('option'); o.value = ''; o.textContent = '선택'; sel.insertBefore(o, sel.firstChild); }
    sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true }));
    var S = St(); S.edu = S.edu || {}; S.edu[k + 'At'] = v ? today() : ''; return true;
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('#waEdChk [data-ec],#waEdChk [data-day],#waEdChk [data-pain]'); if (!t) return;
    var S = St(); if (!S) return; S.edu = S.edu || {}; var e = S.edu;
    if (t.hasAttribute('data-ec')) { var k = t.getAttribute('data-ec'), v = t.getAttribute('data-v'); setSel(k, e[k] === v ? '' : v); }
    else if (t.hasAttribute('data-day')) { var d = +t.getAttribute('data-day'); if (String(e.days) === String(d)) { e.days = ''; setSel('adherence', ''); } else { e.days = d; setSel('adherence', adhOf(d)); } }
    else { var p = t.getAttribute('data-pain'); e.exPain = e.exPain === p ? '' : p; }
    save(); ensure(true);
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!(t.closest && t.closest('#waEdChk') && t.type === 'checkbox')) return;
    setTimeout(function () { /* index.html 이 barrierSel 을 먼저 고친 뒤: "없어요"는 혼자만 */
      var S = St(), a = (S.edu && S.edu.barrierSel) || [];
      if (t.checked && t.value === NONE) S.edu.barrierSel = [NONE];
      else if (t.checked && a.indexOf(NONE) >= 0) S.edu.barrierSel = a.filter(function (x) { return x !== NONE; });
      save(); ensure(true);
    }, 0);
  });
  document.addEventListener('toggle', function (ev) { if (ev.target.matches && ev.target.matches('#waEdChk details.th')) { THOPEN = ev.target.open; var s = ev.target.querySelector('.sm2'); if (s) s.textContent = '저장되는 값 · 메모 ' + (THOPEN ? '▴' : '▾'); } }, true);

  var P = 'html body #ptIx #waEdChk ';
  var css = document.createElement('style');
  css.textContent = [
    '#ptIx .ix-grid2.wa-ec-old{display:none!important}',
    'html body #ptIx #waEdChk{display:grid;gap:12px}',
    P + '.tag{display:inline-block;justify-self:start;font-size:12.5px;font-weight:800;padding:4px 11px;border-radius:999px}',
    P + '.tag.pt{background:#eeedfe;color:#3c3489!important;-webkit-text-fill-color:#3c3489!important}',
    P + '.tag.thg{background:#f1efe8;color:#444441!important;-webkit-text-fill-color:#444441!important}',
    P + '.q{background:#fff;border:1px solid #dfe5ee;border-radius:12px;padding:14px 16px}',
    P + '.t{display:flex;align-items:center;flex-wrap:wrap;gap:4px;margin:0 0 10px;font-size:17px;font-weight:800;line-height:1.35;color:#1d2a44!important;-webkit-text-fill-color:#1d2a44!important}',
    P + '.t small{font-size:13px;font-weight:500;margin-left:6px;color:#5d6b82!important;-webkit-text-fill-color:#5d6b82!important}',
    P + '.n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#534ab7;font-size:13.5px;margin-right:6px;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    P + '.ch{display:flex;flex-wrap:wrap;gap:8px}',
    P + '.c{flex:1 1 0;min-width:96px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;min-height:48px;padding:10px 8px;border-radius:12px;border:1.5px solid #cdd5e1;background:#fff;font:700 15px/1.25 inherit;cursor:pointer;color:#22324d!important;-webkit-text-fill-color:#22324d!important}',
    P + '.c .e{font-size:22px;line-height:1}',
    P + '.ch.days{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}',
    P + '.days .c{min-width:0;padding:10px 0}',
    P + '.days .c,' + P + '.c.sm{justify-content:center}',
    P + '.c.sm{flex:0 1 auto;flex-direction:row;min-height:40px;padding:8px 13px;font-size:14px}',
    P + '.c:hover{border-color:#5380f0}',
    P + 'label.c input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}',
    P + '.c:focus-visible,' + P + 'label.c:focus-within{outline:3px solid rgba(83,128,240,.45);outline-offset:1px}',
    P + '.c.g.on{background:#eaf3de;border-color:#639922;color:#27500a!important;-webkit-text-fill-color:#27500a!important}',
    P + '.c.y.on{background:#faeeda;border-color:#ba7517;color:#633806!important;-webkit-text-fill-color:#633806!important}',
    P + '.c.r.on{background:#fcebeb;border-color:#e24b4a;color:#791f1f!important;-webkit-text-fill-color:#791f1f!important}',
    P + '.s{margin:8px 0 0;font-size:13px;color:#5d6b82!important;-webkit-text-fill-color:#5d6b82!important}',
    P + '.s.warn{font-weight:700;padding:7px 10px;border-radius:8px;background:#fcebeb;color:#791f1f!important;-webkit-text-fill-color:#791f1f!important}',
    P + 'details.th{margin-top:4px;border:1px dashed #cdd5e1;border-radius:12px;background:#f8f9fb}',
    P + 'details.th summary{display:flex;align-items:center;gap:10px;padding:10px 14px;cursor:pointer;list-style:none}',
    P + 'details.th summary::-webkit-details-marker{display:none}',
    P + '.sm2{font-size:13px;font-weight:700;color:#5d6b82!important;-webkit-text-fill-color:#5d6b82!important}',
    P + '.thb{padding:0 14px 14px;display:grid;gap:8px}',
    P + '.r{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;padding:6px 0;border-bottom:1px solid #e5e9f0;font-size:14px;color:#22324d!important;-webkit-text-fill-color:#22324d!important}',
    P + '.r em{font-style:normal;color:#888780!important;-webkit-text-fill-color:#888780!important}',
    P + '.r i{font-style:normal;font-size:12px;font-weight:700;margin-left:6px;padding:2px 8px;border-radius:999px;background:#e1f5ee;color:#085041!important;-webkit-text-fill-color:#085041!important}',
    P + '.m{display:block;margin:4px 0 0}',
    P + '.m small{display:block;font-size:12.5px;font-weight:700;margin:0 0 4px;color:#5d6b82!important;-webkit-text-fill-color:#5d6b82!important}',
    P + '.m textarea{width:100%;box-sizing:border-box;font-size:14.5px!important;line-height:1.6!important;background:#fff!important;border-radius:8px!important;resize:vertical}',
    '@media (max-width:640px){' + P + '.c{min-width:84px;font-size:14px}' + P + '.ch.days{grid-template-columns:repeat(4,minmax(0,1fr))}}',
    '@media print{' + P + '.c:not(.on){display:none}' + P + '.q{break-inside:avoid}' + P + 'details.th{display:block}}'
  ].join('\n');
  document.head.appendChild(css);

  function tick() { try { ensure(false); } catch (e) { console.warn('[edchk]', e); } }
  setInterval(tick, 1000); tick();
})();
