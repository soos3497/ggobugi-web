/* 꼬북이 웹 — 스크롤해도 따라다니는 환자 이름표 + 누르면 열리는 핵심 정보 카드 (2026-12-13 사용자 요청)
   - 기록지 값은 읽기만 함 (name·age·sex·job·ref_medical_dx·ref_dx_code·rf_*·nowpain·worstpain·ndi_total·ndi_interpretation·psfs_*·cva_mean·sens_grade·dtr_grade)
   - 열면 이름·진단·위험신호, "핵심 수치 보기"를 누르면 NRS·NDI·PSFS·CVA·신경학적. 열림 상태는 localStorage 에 기억
   - 기록지 화면(#/s/N)에서만 보이고, 인쇄에는 안 나옴 */
(function () {
  'use strict';
  if (window.__ggPtCard) return; window.__ggPtCard = true;
  var K_OPEN = 'ggobugi_ptcard_open', K_MORE = 'ggobugi_ptcard_more';
  var get = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v === '1'; } catch (e) { return d; } };
  var put = function (k, v) { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) { } };
  var OPEN = get(K_OPEN, window.innerWidth > 640), MORE = get(K_MORE, false);
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var all = function (n) { return Array.prototype.slice.call(document.querySelectorAll('main [name="' + n + '"]')); };
  function val(n) { var a = all(n); for (var i = 0; i < a.length; i++) { var e = a[i]; if (e.type === 'radio' || e.type === 'checkbox') { if (e.checked) return e.value; } else if (String(e.value || '').trim()) return String(e.value).trim(); } return ''; }

  function data() {
    var d = { name: val('name'), age: val('age'), sex: val('sex'), job: val('job'), dx: val('ref_medical_dx'), code: val('ref_dx_code') };
    /* 위험신호: rf_* 문항의 예 / 잘 모르겠음 개수 */
    var yes = 0, unk = 0, ans = 0;
    Array.prototype.forEach.call(document.querySelectorAll('main input[type=radio][name^="rf_"]:checked'), function (e) { ans++; if (/^예/.test(e.value)) yes++; else if (/모르/.test(e.value)) unk++; });
    d.rf = !ans ? ['q', '위험신호 미확인'] : yes ? ['r', '위험신호 ' + yes + '개 — 확인 필요'] : unk ? ['w', '잘 모르겠음 ' + unk + '개'] : ['ok', '위험신호 없음'];
    d.now = val('nowpain'); d.worst = val('worstpain');
    d.ndi = val('ndi_total'); d.ndiI = val('ndi_interpretation');
    var ps = ['psfs_study', 'psfs_phone', 'psfs_turn'].map(val).filter(function (x) { return x !== '' && !isNaN(+x); }).map(Number);
    d.psfs = ps.length ? (ps.reduce(function (a, b) { return a + b; }, 0) / ps.length).toFixed(1) : '';
    d.cva = val('cva_mean');
    var sg = all('sens_grade').map(function (e) { return e.value; }).filter(Boolean), dg = all('dtr_grade').map(function (e) { return e.value; }).filter(Boolean);
    d.neuro = !sg.length && !dg.length ? '' : (sg.every(function (x) { return x === '2'; }) && dg.every(function (x) { return x === '2+'; })) ? '정상' : '이상 소견 있음';
    return d;
  }

  function tile(lb, v, unit, cls) { return '<div class="k' + (cls ? ' ' + cls : '') + '"><small>' + lb + '</small>' + (v ? '<b>' + esc(v) + '</b>' + (unit ? '<span> ' + esc(unit) + '</span>' : '') : '<em>미입력</em>') + '</div>'; }
  function html(d) {
    var ini = esc((d.name || '환').charAt(0)), nm = esc(d.name || '이름 미입력');
    if (!OPEN) return '<button type="button" class="pill" data-a="open" aria-expanded="false" aria-label="' + nm + ' 환자 정보 열기"><span class="av">' + ini + '</span><span class="pn">' + nm + '</span><span class="dot ' + d.rf[0] + '" title="' + esc(d.rf[1]) + '"></span><span class="ar">▴</span></button>';
    var sub = [d.age ? d.age + '세' : '', d.sex, d.job].filter(Boolean).map(esc).join(' · ');
    return '<div class="card" role="dialog" aria-label="' + nm + ' 환자 핵심 정보">' +
      '<div class="hd"><span class="av2">' + ini + '</span><div class="who"><b class="nm">' + nm + '</b><span class="sb">' + (sub || '기본 정보 미입력') + '</span></div><button type="button" class="x" data-a="close" aria-label="접기">✕</button></div>' +
      '<div class="dx"><small>진단</small>' + (d.dx ? esc(d.dx) + (d.code ? ' <span>(' + esc(d.code) + ')</span>' : '') : '<em>미입력</em>') + '</div>' +
      '<div class="rf ' + d.rf[0] + '"><span class="dot ' + d.rf[0] + '"></span>' + esc(d.rf[1]) + '</div>' +
      '<button type="button" class="more" data-a="more" aria-expanded="' + MORE + '">' + (MORE ? '핵심 수치 접기 ▴' : '핵심 수치 보기 ▾') + '</button>' +
      (MORE ? '<div class="g">' +
        tile('통증 NRS (지금)', d.now, d.worst ? '/ 최고 ' + d.worst : '') +
        tile('NDI', d.ndi, d.ndiI.replace(/\s*기능\s*제한$/, '')) +
        tile('PSFS 평균', d.psfs, '/10') +
        tile('CVA', d.cva ? d.cva + '°' : '', '') +
        tile('신경학적', d.neuro, d.neuro === '정상' ? '감각·반사' : '', d.neuro === '정상' ? 'ok' : d.neuro ? 'w' : '') +
        '</div>' : '') + '</div>';
  }

  var CSS = ':host{all:initial;font-family:"Pretendard","Noto Sans KR",system-ui,sans-serif}' +
    '*{box-sizing:border-box;font-family:inherit}' +
    '.wrap{position:fixed;right:18px;bottom:18px;z-index:60}' +
    '.pill{display:flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border:0;border-radius:999px;background:#26215c;color:#fff;font-size:14.5px;font-weight:700;cursor:pointer;box-shadow:0 6px 20px rgba(20,20,60,.28)}' +
    '.pill:hover{background:#3c3489}.pill:focus-visible,.x:focus-visible,.more:focus-visible{outline:3px solid #afa9ec;outline-offset:2px}' +
    '.av{width:28px;height:28px;border-radius:50%;background:#eeedfe;color:#26215c;display:grid;place-items:center;font-size:13px;font-weight:800}' +
    '.pn{max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ar{font-size:11px;opacity:.8}' +
    '.dot{display:inline-block;width:10px;height:10px;border-radius:50%;flex:none;background:#b4b2a9}.dot.ok{background:#97c459}.dot.w{background:#ef9f27}.dot.r{background:#e24b4a}' +
    '.card{width:300px;max-width:calc(100vw - 24px);background:#fff;border:1.5px solid #7f77dd;border-radius:16px;padding:14px 16px;color:#1d2a44;box-shadow:0 10px 30px rgba(20,20,60,.22)}' +
    '.hd{display:flex;align-items:center;gap:10px;margin:0 0 10px}' +
    '.av2{width:42px;height:42px;border-radius:50%;background:#26215c;color:#fff;display:grid;place-items:center;font-size:16px;font-weight:800;flex:none}' +
    '.who{min-width:0}.nm{display:block;font-size:17px;font-weight:800}.sb{display:block;font-size:12.5px;color:#5d6b82;line-height:1.4}' +
    '.x{margin-left:auto;align-self:flex-start;border:0;background:none;font-size:18px;color:#888780;cursor:pointer;padding:2px 4px;border-radius:6px}.x:hover{background:#f1efe8}' +
    '.dx{font-size:14px;line-height:1.5;padding:8px 10px;border-radius:9px;background:#eeedfe;color:#26215c;font-weight:700}.dx small{display:block;font-size:11px;font-weight:600;color:#534ab7}.dx span{font-weight:500;color:#534ab7}' +
    '.rf{display:flex;align-items:center;gap:7px;margin:8px 0 0;font-size:13px;font-weight:700;padding:6px 10px;border-radius:9px;background:#f1efe8;color:#444441}' +
    '.rf.ok{background:#eaf3de;color:#27500a}.rf.w{background:#faeeda;color:#633806}.rf.r{background:#fcebeb;color:#791f1f}' +
    '.more{display:block;width:100%;margin:8px 0 0;padding:8px;border:1px solid #cecbf6;border-radius:9px;background:#fff;color:#3c3489;font-size:13.5px;font-weight:700;cursor:pointer}.more:hover{background:#f6f5fe}' +
    '.g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 0}' +
    '.k{padding:8px 10px;border-radius:9px;background:#f6f8fb}.k small{display:block;font-size:11px;color:#5d6b82}.k b{font-size:17px;font-weight:800}.k span{font-size:12px;color:#5d6b82}.k em{font-size:13px;font-style:normal;color:#888780}' +
    '.k.ok{background:#eaf3de}.k.ok b,.k.ok small{color:#27500a}.k.w{background:#faeeda}.k.w b{color:#633806}' +
    '@media (max-width:640px){.wrap{right:10px;bottom:10px}.pn{max-width:110px}}';

  var host = null, sig = '';
  function onScreen() { return /^#\/s\/\d/.test(location.hash) && !!document.querySelector('.pt-banner'); }
  function ensure(force) {
    if (!onScreen()) { if (host) host.style.display = 'none'; return; }
    if (!host) {
      host = document.createElement('div'); host.id = 'waPtCard';
      var sr = host.attachShadow({ mode: 'open' }); sr.innerHTML = '<style>' + CSS + '</style><div class="wrap" id="r"></div>';
      sr.addEventListener('click', function (e) {
        var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
        if (a === 'open') { OPEN = true; put(K_OPEN, 1); } else if (a === 'close') { OPEN = false; put(K_OPEN, 0); } else if (a === 'more') { MORE = !MORE; put(K_MORE, MORE); }
        ensure(true); var f = sr.querySelector(a === 'close' ? '.pill' : '[data-a="' + (a === 'open' ? 'close' : a) + '"]'); if (f) f.focus();
      });
      document.body.appendChild(host);
    }
    host.style.display = '';
    var d = data(), s = JSON.stringify(d) + OPEN + MORE;
    if (s !== sig || force) { sig = s; host.shadowRoot.getElementById('r').innerHTML = html(d); }
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && OPEN && host && host.style.display !== 'none') { OPEN = false; put(K_OPEN, 0); ensure(true); } });
  var st = document.createElement('style'); st.textContent = '@media print{#waPtCard{display:none!important}}'; document.head.appendChild(st);
  window.addEventListener('hashchange', function () { ensure(false); });
  setInterval(function () { try { ensure(false); } catch (e) { console.warn('[ptcard]', e); } }, 1500);
})();
