/* 꼬북이 웹 — 6 중재 위험신호 막대 (2026-12-11 사용자 요청)
   1) ①~⑥ 어느 탭에 있어도 탭 바로 아래에 위험신호 상태를 보여 줌. 값은 읽기만 함:
      처음 위험신호 = ①의 '위험신호'(ix.t1), 회기 = ⑤의 새 위험징후·이상반응·통증 2점 이상 증가.
   2) 예전에 저장해 둔 김민수(제출용) 기록에 논문 용량 칸이 비어 있으면 완성본의 논문 값으로 한 번만 채움.
      (우리 제안·회기·결정 등 다른 내용은 바꾸지 않음) */
(function () {
  'use strict';
  if (window.__ggIxSafe) return; window.__ggIxSafe = true;
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function St() { return typeof window.ptIxState === 'function' ? window.ptIxState() : null; }
  function num(x) { var m = String(x == null ? '' : x).match(/-?\d+(?:\.\d+)?/); return m ? +m[0] : null; }

  function sesAlert(s) {
    var a = [], x = num(s.prePain), y = num(s.postPain);
    if (/^있음/.test(String(s.redflag || ''))) a.push('새 위험징후 있음 (중재 보류·의뢰 검토)');
    if (x != null && y != null && y - x >= 2) a.push('통증 ' + x + '→' + y + ' (2점 이상 증가)');
    if (String(s.adverse || '').trim()) a.push('이상반응: ' + String(s.adverse).trim());
    return a;
  }
  /* 처음 위험신호 글에서 '예' 개수와 미응답을 읽음 */
  function initFlag(t) {
    t = String(t || '').trim(); if (!t) return { lv: 'q', txt: '처음 위험신호 기록 없음' };
    var lines = t.split('\n'), a3 = (lines.filter(function (l) { return /먼저 확인이 필요한 증상/.test(l); })[0] || '').split(':').slice(1).join(':').trim();
    var ans = t.match(/(\d+)\s*\/\s*(\d+)\s*문항/), yes = (t.match(/예\s*(\d+)\s*개/) || [])[1], uns = (t.match(/잘 모르겠음\s*(\d+)\s*개/) || [])[1], out = [], lv = 'ok';
    if (a3 && !/해당 없음/.test(a3)) { out.push('증상 있음: ' + a3); lv = 'w'; }
    if (+yes > 0) { out.push('레드플래그 ‘예’ ' + yes + '개'); lv = 'w'; }
    if (+uns > 0) { out.push('‘잘 모르겠음’ ' + uns + '개'); lv = 'w'; }
    if (ans && +ans[1] < +ans[2]) { out.push('미응답 ' + (ans[2] - ans[1]) + '문항'); if (lv === 'ok') lv = 'q'; }
    if (!ans && !a3) return { lv: 'q', txt: '처음 위험신호 내용을 직접 확인하세요' };
    return { lv: lv, txt: out.length ? '처음 검진 — ' + out.join(', ') : '처음 검진 — 위험신호 문항 모두 해당 없음' };
  }
  function view(S) {
    var f = initFlag(((S.t1 || {}).vals || {}).redflag), ses = S.ses || [], hit = ses.map(function (s) { return { no: s.no, a: sesAlert(s) }; }).filter(function (x) { return x.a.length; });
    var last = ses[ses.length - 1], lastHit = last && sesAlert(last).length, parts = [], lv = f.lv;
    if (last) {
      if (lastHit) { lv = 'r'; parts.push('<b>' + esc(last.no) + '회기 ' + esc(sesAlert(last).join(' · ')) + '</b>'); }
      else if (!String(last.redflag || '').trim()) { if (lv === 'ok') lv = 'q'; parts.push(esc(last.no) + '회기 — 새 위험징후 확인 전'); }
      else parts.push(esc(last.no) + '회기 — 새 위험징후 없음');
      var old = hit.filter(function (x) { return x.no !== last.no; }); if (old.length) { if (lv === 'ok' || lv === 'q') lv = 'w'; parts.push('지난 경고: ' + old.map(function (x) { return esc(x.no) + '회기'; }).join(', ')); }
    } else parts.push('회기 기록 전');
    parts.push(esc(f.txt));
    return { lv: lv, parts: parts, hit: hit };
  }
  var CSS = ':host{all:initial;display:block;font-family:"Pretendard Variable","Noto Sans KR","Malgun Gothic",sans-serif}*{box-sizing:border-box}' +
    '.b{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;padding:8px 12px;border:1px solid;border-radius:8px;font-size:13.5px;line-height:1.45}' +
    '.b .k{font-weight:800;white-space:nowrap}.b .t{flex:1 1 280px;min-width:0}.b .t span+span:before{content:"|";margin:0 8px;opacity:.4}' +
    '.ok{background:#eef8f1;border-color:#b5dcc3;color:#1d5a37}.q{background:#f4f6fa;border-color:#cfd8e6;color:#3c4a5e}.w{background:#fff7e0;border-color:#ecd28a;color:#6b4a00}.r{background:#fdecea;border-color:#d9534a;color:#8f1a14}' +
    'button{all:unset;cursor:pointer;font-size:12.5px;font-weight:700;padding:5px 10px;border-radius:6px;border:1px solid currentColor;white-space:nowrap}button:focus-visible{outline:3px solid #5380f0;outline-offset:2px}' +
    '.d{margin-top:4px;padding:10px 12px;border:1px solid #dfe5f1;border-radius:8px;background:#fff;color:#2b3245;font-size:13px;line-height:1.6;max-height:46vh;overflow:auto;box-shadow:0 8px 22px rgba(29,58,110,.14)}.d h4{margin:8px 0 2px;font-size:13px;color:#1d3a6e}.d h4:first-child{margin-top:0}.d p{margin:0;white-space:pre-line}' +
    /* 휴대폰: 버튼을 제목 옆에 두고, 초록일 때는 설명을 '자세히'로 접어 화면을 덜 가림 */
    '@media(max-width:600px){.b{padding:6px 10px;font-size:13px}.b .k{flex:1 1 auto}.b .t{order:9;flex:1 1 100%}.b.ok .t{display:none}}';
  var OPEN = false;
  function ensureBar() {
    var S = St(), tabs = $('#ptIx .ix-tabs'); if (!S || !tabs) return;
    var h = $('#waSafe');
    if (!h) {
      h = document.createElement('div'); h.id = 'waSafe'; h.setAttribute('data-ix-own', ''); tabs.insertAdjacentElement('afterend', h);
      var sr = h.attachShadow({ mode: 'open' }); sr.innerHTML = '<style>' + CSS + '</style><div id="r" role="status"></div>';
      sr.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; if (b.getAttribute('data-x') === 'go') { var t = $('#ixTabBtn6'); if (t) t.click(); } else { OPEN = !OPEN; } ensureBar(); });
    } else if (h.previousElementSibling !== tabs) tabs.insertAdjacentElement('afterend', h);
    var bn = $('.pt-banner'), tp = bn && /sticky|fixed/.test(getComputedStyle(bn).position) ? Math.round(bn.offsetHeight) : 0;
    h.style.setProperty('--wa-safe-top', tp + 'px');
    var V = view(S), IC = { ok: '🟢', q: '⚪', w: '🟡', r: '🔴' }, LB = { ok: '표시된 위험신호 없음', q: '위험신호 확인 필요', w: '위험신호 주의', r: '위험신호 — 중재 전에 확인' }, e = S.edu || {};
    var html = '<div class="b ' + V.lv + '"><span class="k">' + IC[V.lv] + ' ' + LB[V.lv] + '</span><span class="t">' + V.parts.map(function (p) { return '<span>' + p + '</span>'; }).join('') + '</span>' +
      (V.lv === 'r' ? '<button type="button" data-x="go">⑥에서 결정하기</button>' : '') + '<button type="button" data-x="more" aria-expanded="' + OPEN + '">' + (OPEN ? '닫기' : '자세히') + '</button></div>' +
      (OPEN ? '<div class="d"><h4>처음 검진의 위험신호·주의사항</h4><p>' + esc(((S.t1 || {}).vals || {}).redflag || '기록 없음') + '</p><h4>회기별 경고</h4><p>' + (V.hit.length ? V.hit.map(function (x) { return esc(x.no) + '회기 — ' + esc(x.a.join(' · ')); }).join('\n') : '없음') + '</p><h4>운동을 멈추고 확인할 때 (④ 주의사항)</h4><p>' + esc(e.caution || '④에서 적으면 여기에 보여요') + '</p><p style="margin-top:8px;color:#5b6478">진단이 아니라, 진행 전에 재검진이나 의뢰가 필요한지 확인하라는 표시입니다.</p></div>' : '');
    if (h._h !== html) { h._h = html; h.shadowRoot.getElementById('r').innerHTML = html; }
  }

  /* 예전 저장본에 논문 용량 채우기 (한 번만) */
  var filling = false;
  async function fillDose() {
    var S = St(), cur = ''; try { cur = sessionStorage.getItem('ggobugi_web_cur') || ''; } catch (e) { }
    if (filling || cur !== 'kmsdemo' || !S || S.doseQ || !(S.cards || []).length || !(S.ev || []).length) return;
    filling = true;
    try {
      var r = await fetch('web/demo/kms-demo.json', { cache: 'no-store' }); if (!r.ok) return;
      var D = (await r.json()).ix; S = St(); try { if ((sessionStorage.getItem('ggobugi_web_cur') || '') !== cur) return; } catch (e) { }
      if (!D || S.doseQ) return; var n = 0, has = function (id) { return S.ev.some(function (x) { return x.id === id; }); };
      D.cards.forEach(function (dc) {
        var c = S.cards.filter(function (x) { return x.id === dc.id && x.cls === dc.cls; })[0]; if (!c) return; c.dose = c.dose || {};
        Object.keys(dc.dose || {}).forEach(function (k) {
          var d = dc.dose[k], o = c.dose[k] || {}; if (!d.q || (c.evid || []).indexOf(d.src) < 0 || !has(d.src) || o.q) return;
          if (String(o.lit || '').trim() && o.lit !== d.lit && has(o.src)) return; /* 직접 적은 논문 값은 그대로 */
          c.dose[k] = Object.assign({}, o, { lit: d.lit, src: d.src, q: d.q }); n++;
        });
      });
      S.doseQ = 1; if (window.ptIxSave) window.ptIxSave();
      if (n) console.info('[ixsafe] 논문 용량 ' + n + '칸을 채움');
    } catch (e) { console.warn('[ixsafe] dose', e); } finally { setTimeout(function () { filling = false; }, 4000); }
  }
  function tick() { try { ensureBar(); } catch (e) { console.warn('[ixsafe] bar', e); } fillDose(); }
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('#ptIx')) { clearTimeout(tick._t); tick._t = setTimeout(tick, 200); } });
  var st = document.createElement('style');
  st.textContent = 'html body #waSafe{display:block;position:sticky;top:var(--wa-safe-top,0px);z-index:30;margin:8px 0}@media print{html body #waSafe{position:static}}';
  document.head.appendChild(st);
  setInterval(tick, 1200); tick();
})();
