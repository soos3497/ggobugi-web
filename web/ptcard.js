/* 꼬북이 웹 — 스크롤해도 따라다니는 환자 이름표 + 누르면 열리는 핵심 정보 카드 (2026-12-13 사용자 요청)
   - 기록지 값은 읽기만 함 (name·age·sex·job·ref_medical_dx·ref_dx_code·rf_*·nowpain·worstpain·ndi_total·ndi_interpretation·psfs_*·cva_mean·sens_grade·dtr_grade)
   - 열면 이름·진단·위험신호, "핵심 수치 보기"를 누르면 NRS·NDI·PSFS·CVA·신경학적. 열림 상태는 localStorage 에 기억
   - 기록지 화면(#/s/N)에서만 보이고, 인쇄에는 안 나옴
   - 2026-12-16 사용자 요청: 화면 너비 641px 이상에서는 오른쪽 끝 세로 막대(접힘 52px = 본문 오른쪽 빈 여백 안, 누르면 펼침). 휴대폰은 예전 카드 그대로
   - 수치·위험신호를 누르면 그 검사 칸으로 이동(접힌 칸은 폄, 값은 안 바꿈) → '← 보던 곳으로'로 되돌아옴 */
(function () {
  'use strict';
  if (window.__ggPtCard) return; window.__ggPtCard = true;
  var K_OPEN = 'ggobugi_ptcard_open', K_MORE = 'ggobugi_ptcard_more';
  var get = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v === '1'; } catch (e) { return d; } };
  var put = function (k, v) { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) { } };
  var OPEN = get(K_OPEN, window.innerWidth > 640), MORE = get(K_MORE, false);
  var K_RAIL = 'ggobugi_ptcard_rail', RAIL = get(K_RAIL, false), RET = null;
  var wide = function () { return window.innerWidth > 640; };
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
    /* 접힌 세로 막대용 짧은 말 */
    d.rfS = !ans ? '미확인' : yes ? '있음 ' + yes : unk ? '모름 ' + unk : '없음';
    return d;
  }

  function tile(lb, v, unit, cls, go) { return '<button type="button" class="k' + (cls ? ' ' + cls : '') + '" data-go="' + go + '" title="누르면 이 검사 칸으로 이동"><small>' + lb + '</small>' + (v ? '<b>' + esc(v) + '</b>' + (unit ? '<span> ' + esc(unit) + '</span>' : '') : '<em>미입력</em>') + '</button>'; }
  function tiles(d) {
    return '<div class="g">' +
      tile('통증 NRS (지금)', d.now, d.worst ? '/ 최고 ' + d.worst : '', '', 'now') +
      tile('NDI', d.ndi, d.ndiI.replace(/\s*기능\s*제한$/, ''), '', 'ndi') +
      tile('PSFS 평균', d.psfs, '/10', '', 'psfs') +
      tile('CVA', d.cva ? d.cva + '°' : '', '', '', 'cva') +
      tile('신경학적', d.neuro, d.neuro === '정상' ? '감각·반사' : '', d.neuro === '정상' ? 'ok' : d.neuro ? 'w' : '', 'neuro') +
      '</div>';
  }
  /* 접힌 막대의 수치 칸: 이름 + 값만 */
  function mini(lb, v, cls, go) { return '<button type="button" class="vk' + (cls ? ' ' + cls : '') + '" data-go="' + go + '" aria-label="' + lb + ' ' + esc(v || '미입력') + ', 검사 칸으로 이동" title="누르면 이 검사 칸으로 이동"><small>' + lb + '</small><b' + (v ? '' : ' class="no"') + '>' + (v ? esc(v) : '–') + '</b></button>'; }
  function back(cls) { return RET ? '<button type="button" class="' + cls + '" data-go="back" title="누르기 전에 보던 자리로 돌아가기">← 보던' + (cls === 'vb' ? '<br>' : ' ') + '곳으로</button>' : ''; }
  function minis(d) {
    return mini('통증', d.now, '', 'now') + mini('NDI', d.ndi.split('/')[0].trim(), '', 'ndi') + mini('PSFS', d.psfs, '', 'psfs') + mini('CVA', d.cva ? d.cva + '°' : '', '', 'cva') +
      mini('신경', d.neuro ? (d.neuro === '정상' ? '정상' : '이상') : '', d.neuro === '정상' ? 'ok' : d.neuro ? 'w' : '', 'neuro');
  }
  function railHtml(d) {
    var ini = esc((d.name || '환').charAt(0)), nm = esc(d.name || '이름 미입력');
    if (!RAIL) return '<div class="rail" data-a="ropen" role="region" aria-label="' + nm + ' 환자 핵심 정보">' +
      '<button type="button" class="vt" data-a="ropen" aria-expanded="false" aria-label="' + nm + ' 환자 정보 펼치기. 진단 ' + esc(d.dx || '미입력') + '" title="누르면 펼쳐져요">' +
      '<span class="av2">' + ini + '</span><span class="vn">' + esc((d.name || '이름 미입력').replace(/\s*\(.*\)\s*$/, '')) + '</span>' +
      '<span class="vd">' + esc((d.dx || '진단 미입력').replace(/\s+및\s+/g, ' · ')) + '</span></button>' +
      '<button type="button" class="vr ' + d.rf[0] + '" data-go="rf" aria-label="' + esc(d.rf[1]) + ', 위험신호 문항으로 이동" title="누르면 위험신호 문항으로 이동"><small>위험<br>신호</small><span class="dot ' + d.rf[0] + '"></span><b>' + esc(d.rfS) + '</b></button>' + minis(d) + back('vb') + '<span class="va" aria-hidden="true">◀</span></div>';
    var sub = [d.age ? d.age + '세' : '', d.sex].filter(Boolean).map(esc).join(' · ');
    return '<div class="rail open" role="region" aria-label="' + nm + ' 환자 핵심 정보">' +
      '<div class="hd"><span class="av2">' + ini + '</span><div class="who"><b class="nm">' + nm + '</b><span class="sb">' + (sub || '기본 정보 미입력') + '</span></div><button type="button" class="x" data-a="rclose" aria-expanded="true" aria-label="환자 정보 접기">▶</button></div>' +
      (d.job ? '<div class="jb">' + esc(d.job) + '</div>' : '') +
      '<div class="dx"><small>진단</small>' + (d.dx ? esc(d.dx) + (d.code ? ' <span>(' + esc(d.code) + ')</span>' : '') : '<em>미입력</em>') + '</div>' +
      '<button type="button" class="rf ' + d.rf[0] + '" data-go="rf" title="누르면 위험신호 문항으로 이동"><span class="dot ' + d.rf[0] + '"></span>' + esc(d.rf[1]) + '</button>' +
      '<div class="gt">핵심 수치 <small>누르면 그 칸으로 이동</small></div>' + tiles(d) + back('bk') + '</div>';
  }
  function html(d) {
    if (wide()) return railHtml(d);
    var ini = esc((d.name || '환').charAt(0)), nm = esc(d.name || '이름 미입력');
    if (!OPEN) return back('bk') + '<button type="button" class="pill" data-a="open" aria-expanded="false" aria-label="' + nm + ' 환자 정보 열기"><span class="av">' + ini + '</span><span class="pn">' + nm + '</span><span class="dot ' + d.rf[0] + '" title="' + esc(d.rf[1]) + '"></span><span class="ar">▴</span></button>';
    var sub = [d.age ? d.age + '세' : '', d.sex, d.job].filter(Boolean).map(esc).join(' · ');
    return '<div class="card" role="dialog" aria-label="' + nm + ' 환자 핵심 정보">' +
      '<div class="hd"><span class="av2">' + ini + '</span><div class="who"><b class="nm">' + nm + '</b><span class="sb">' + (sub || '기본 정보 미입력') + '</span></div><button type="button" class="x" data-a="close" aria-label="접기">✕</button></div>' +
      '<div class="dx"><small>진단</small>' + (d.dx ? esc(d.dx) + (d.code ? ' <span>(' + esc(d.code) + ')</span>' : '') : '<em>미입력</em>') + '</div>' +
      '<button type="button" class="rf ' + d.rf[0] + '" data-go="rf" title="누르면 위험신호 문항으로 이동"><span class="dot ' + d.rf[0] + '"></span>' + esc(d.rf[1]) + '</button>' +
      '<button type="button" class="more" data-a="more" aria-expanded="' + MORE + '">' + (MORE ? '핵심 수치 접기 ▴' : '핵심 수치 보기 ▾') + '</button>' +
      (MORE ? tiles(d) : '') + back('bk') + '</div>';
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
    /* 오른쪽 세로 막대 */
    '.rail{position:fixed;right:0;top:var(--rt,40px);bottom:0;width:52px;margin:0;padding:12px 0;border:0;border-left:2px solid #7f77dd;background:#fff;color:#26215c;display:flex;flex-direction:column;align-items:center;gap:12px;cursor:pointer;overflow:hidden;user-select:none;-webkit-user-select:none;caret-color:transparent}' +
    '.rail:not(.open):hover{background:#f6f5fe}.rail:focus-visible{outline:3px solid #7f77dd;outline-offset:-4px}' +
    '.rail:not(.open) .av2{width:34px;height:34px;font-size:15px}' +
    '.vn,.vd{writing-mode:vertical-rl;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vn{font-size:15px;font-weight:800;max-height:120px;flex:none}' +
    '.vd{font-size:14px;font-weight:600;color:#3c3489;background:#eeedfe;border-radius:7px;padding:10px 5px;min-height:0;max-height:260px;flex:0 1 auto}' +
    '.vr{display:flex;flex-direction:column;align-items:center;gap:5px;flex:none;width:42px;padding:7px 0;border-radius:8px;background:#f1efe8;color:#444441}.vr small{font-size:12px;line-height:1.25;font-weight:600}.vr b{font-size:12.5px;font-weight:800;white-space:nowrap}' +
    '.vr.ok{background:#eaf3de;color:#27500a}.vr.w{background:#faeeda;color:#633806}.vr.r{background:#a32d2d;color:#fff}.vr.r .dot{background:#fff}' +
    '.rail:not(.open){gap:8px;padding:10px 0}' +
    '.vk{flex:none;width:42px;padding:4px 0 5px;border-radius:8px;background:#f3f4f8;text-align:center;line-height:1.25}.vk small{display:block;font-size:12px;font-weight:600;color:#4d5a70}.vk b{font-size:14.5px;font-weight:800;color:#26215c;white-space:nowrap}.vk b.no{color:#77756d}' +
    '.vk.ok{background:#eaf3de}.vk.ok small,.vk.ok b{color:#27500a}.vk.w{background:#faeeda}.vk.w small,.vk.w b{color:#633806}' +
    '.vt{flex:0 1 auto;min-height:90px;display:flex;flex-direction:column;align-items:center;gap:inherit;padding:0;border:0;background:none;color:inherit;cursor:pointer;overflow:hidden}.vr,.vk{border:0;cursor:pointer}.vt .av2{flex:none}' +
    'button.k,button.rf{border:0;text-align:left;cursor:pointer;width:100%}button.k{color:#1d2a44}.vr:hover,.vk:hover,button.k:hover,button.rf:hover{box-shadow:inset 0 0 0 2px #7f77dd}' +
    '.vt:focus-visible,.vr:focus-visible,.vk:focus-visible,.vb:focus-visible,.bk:focus-visible,button.k:focus-visible,button.rf:focus-visible{outline:3px solid #7f77dd;outline-offset:-3px}' +
    '.vb,.bk{border:0;background:#26215c;color:#fff;font-weight:700;cursor:pointer;flex:none}.vb:hover,.bk:hover{background:#3c3489}.vb{width:46px;padding:7px 0;border-radius:8px;font-size:12px;line-height:1.35;white-space:nowrap}.bk{display:block;width:100%;margin:10px 0 0;padding:10px;border-radius:9px;font-size:14px}.bk+.pill{margin-top:8px}' +
    '.gt small{font-size:12px;font-weight:500;color:#5d6b82;margin-left:4px}' +
    '@media (max-height:680px){.rail:not(.open){gap:5px;padding:6px 0}.vr{padding:4px 0;gap:3px}.vk{padding:2px 0 3px}.va{display:none}}' +
    '@media (max-height:540px){.vk{display:none}}' +
    '.va{margin-top:auto;font-size:13px;color:#534ab7;flex:none}' +
    '.rail.open{width:248px;padding:14px;display:block;overflow:auto;cursor:default;box-shadow:-8px 0 24px rgba(20,20,60,.16)}.rail.open .hd{margin-bottom:6px}.rail.open .nm{font-size:16px;line-height:1.3}.rail.open .x{font-size:14px;color:#534ab7;padding:6px 8px}' +
    '.jb{font-size:12.5px;color:#5d6b82;line-height:1.45;margin:0 0 10px}.gt{margin:14px 0 0;font-size:13px;font-weight:800;color:#3c3489}.rail.open .g{margin-top:7px}.rail.open .k span{display:inline-block;margin-left:3px;white-space:nowrap}.rail.open .dx,.jb{word-break:keep-all}' +
    '@media (max-width:640px){.wrap{right:10px;bottom:10px}.pn{max-width:110px}}';

  /* ---------- 검사 칸으로 이동 · 보던 곳으로 ---------- */
  var FIELD = { now: 'nowpain', ndi: 'ndi_total', psfs: 'psfs_study', cva: 'cva_mean' }, SECT = { rf: 'officialRedFlagSection', neuro: 'sensory' };
  var mine = 0; /* 이 파일이 주소를 바꾼 때 — 사용자가 직접 옮긴 것과 구분 */
  function top0() { var b = document.querySelector('.pt-banner'); return (b ? Math.max(0, b.getBoundingClientRect().bottom) : 0); }
  function place(el, gap) { window.scrollTo({ top: Math.max(0, window.scrollY + el.getBoundingClientRect().top - top0() - gap), behavior: 'instant' }); }
  function goTo(key) {
    var el, gap = 14;
    if (SECT[key]) el = document.getElementById(SECT[key]);
    else { var f = all(FIELD[key])[0]; el = f && (key === 'now' ? f.closest('.scale') : f.closest('label')) || f; gap = 130; }
    if (!el) return;
    if (!RET) {
      var m = location.hash.match(/^#\/s\/(\d)/), a = document.elementFromPoint(Math.round(window.innerWidth / 2), Math.round(top0() + 160));
      if (a && !a.closest('main')) a = null;
      RET = { n: m ? m[1] : '1', y: window.scrollY, a: a, t: a ? a.getBoundingClientRect().top : 0 };
    }
    try { if (window.ptCfoldOpen) window.ptCfoldOpen(el); } catch (e) { }
    el.scrollIntoView({ block: 'start', behavior: 'instant' }); /* shell.js 가 그 단계로 먼저 바꿔 줌 */
    place(el, gap);
    setTimeout(function () { if (Math.abs(el.getBoundingClientRect().top - top0() - gap) > 8) place(el, gap); try { el.animate([{ outline: '4px solid #7f77dd', outlineOffset: '4px' }, { outline: '4px solid #7f77dd', outlineOffset: '4px', offset: .7 }, { outline: '4px solid transparent', outlineOffset: '4px' }], 2400); } catch (e) { } }, 350);
  }
  function goBack() {
    var r = RET; RET = null; if (!r) return;
    var fix = function () {
      window.scrollTo({ top: r.y, behavior: 'instant' });
      if (r.a && r.a.isConnected && r.a.getClientRects().length) { var dy = r.a.getBoundingClientRect().top - r.t; if (Math.abs(dy) > 4) window.scrollTo({ top: Math.max(0, window.scrollY + dy), behavior: 'instant' }); }
    };
    if (location.hash.indexOf('#/s/' + r.n) !== 0) { mine = Date.now(); location.hash = '#/s/' + r.n; setTimeout(fix, 80); setTimeout(fix, 450); } else fix();
  }

  var host = null, sig = '';
  function onScreen() { return /^#\/s\/\d/.test(location.hash) && !!document.querySelector('.pt-banner'); }
  function ensure(force) {
    if (!onScreen()) { if (host) host.style.display = 'none'; return; }
    if (!host) {
      host = document.createElement('div'); host.id = 'waPtCard';
      var sr = host.attachShadow({ mode: 'open' }); sr.innerHTML = '<style>' + CSS + '</style><div class="wrap" id="r"></div>';
      sr.addEventListener('click', function (e) {
        var g = e.target.closest('[data-go]');
        if (g) { /* 이동하면 펼친 막대·카드는 접어서 본문이 보이게 */
          if (wide()) { RAIL = false; put(K_RAIL, 0); } else { OPEN = false; put(K_OPEN, 0); }
          if (g.getAttribute('data-go') === 'back') goBack(); else goTo(g.getAttribute('data-go'));
          ensure(true); return;
        }
        var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
        if (a === 'ropen' || a === 'rclose') { RAIL = a === 'ropen'; put(K_RAIL, RAIL); ensure(true); var rb = sr.querySelector('button[data-a="' + (RAIL ? 'rclose' : 'ropen') + '"]'); if (rb && !e.detail) rb.focus(); return; }
        if (a === 'open') { OPEN = true; put(K_OPEN, 1); } else if (a === 'close') { OPEN = false; put(K_OPEN, 0); } else if (a === 'more') { MORE = !MORE; put(K_MORE, MORE); }
        ensure(true); var f = sr.querySelector(a === 'close' ? '.pill' : '[data-a="' + (a === 'open' ? 'close' : a) + '"]'); if (f) f.focus();
      });
      document.body.appendChild(host);
    }
    host.style.display = '';
    /* 맨 위 환자 띠 바로 아래에서 시작 */
    var bn = document.querySelector('.pt-banner').getBoundingClientRect().bottom;
    host.shadowRoot.getElementById('r').style.setProperty('--rt', Math.max(0, Math.round(bn)) + 'px');
    var d = data(), s = JSON.stringify(d) + OPEN + MORE + RAIL + wide() + !!RET;
    if (s !== sig || force) { sig = s; host.shadowRoot.getElementById('r').innerHTML = html(d); }
  }
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || !host || host.style.display === 'none') return; if (wide()) { if (RAIL) { RAIL = false; put(K_RAIL, 0); ensure(true); } } else if (OPEN) { OPEN = false; put(K_OPEN, 0); ensure(true); } });
  var st = document.createElement('style'); st.textContent = '@media print{#waPtCard{display:none!important}}@media screen and (min-width:641px) and (max-width:1420px){#ptBackupBar{padding-right:64px!important}}'; document.head.appendChild(st);
  window.addEventListener('hashchange', function () { if (Date.now() - mine > 1000) RET = null; ensure(false); });
  window.addEventListener('resize', function () { if (host) ensure(false); });
  window.addEventListener("scroll", function () { var b = host && document.querySelector(".pt-banner"); if (b) host.shadowRoot.getElementById("r").style.setProperty("--rt", Math.max(0, Math.round(b.getBoundingClientRect().bottom)) + "px"); }, { passive: true });
  setInterval(function () { try { ensure(false); } catch (e) { console.warn('[ptcard]', e); } }, 1500);
})();
