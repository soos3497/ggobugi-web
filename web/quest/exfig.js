/* 꼬북이 설문도구 — 움직이는 운동 그림 (뼈 / 근육 / 사람)
   - 운동마다 시작·끝 자세(관절 위치)를 적어 두고, 같은 관절 위에 뼈·근육·사람을 그려 천천히 오가게 함
   - 옆모습(view 's')이 기본, 옆으로 눕기·목 기울이기/돌리기처럼 옆에서 안 보이는 운동은 앞모습(view 'f')
   - 버튼(뼈/근육/사람)은 그림마다 바꿀 수 있고, '전체'로 한 번에 바꾸면 다음에도 기억함
   - 손 운동(쥐기·힘줄 미끄러지기)은 몸 전체 그림으로 보이지 않아 예전 그림을 그대로 씀 */
(function () {
  'use strict';
  /* ---------- 벡터 ---------- */
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k]; }
  function len(a) { return Math.hypot(a[0], a[1]); }
  function nrm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l]; }
  function D(deg) { var r = deg * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; }
  function at(a, b, t) { return add(a, mul(sub(b, a), t)); }
  function antT(d) { return [-d[1], d[0]]; }
  function antL(d) { return [d[1], -d[0]]; }
  function f(n) { return Math.round(n * 10) / 10; }
  function pt(p) { return f(p[0]) + ' ' + f(p[1]); }
  function ang(v) { return Math.atan2(v[1], v[0]) * 180 / Math.PI; }
  function gauss(t, m, s) { return Math.exp(-Math.pow((t - m) / s, 2)); }
  function ik(P, Q, L1, L2, s) {
    var v = sub(Q, P), d = Math.min(Math.max(len(v), Math.abs(L1 - L2) + .01), L1 + L2 - .001);
    var a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), b = Math.atan2(v[1], v[0]) + s * a;
    return add(P, [L1 * Math.cos(b), L1 * Math.sin(b)]);
  }
  var LT = 50, LN = 9, LUA = 28, LFA = 25, LTH = 40, LSH = 38, LARM = LUA + LFA - .3, FLOOR = 172;

  /* ---------- 포즈 → 관절 ---------- */
  function joints(p) {
    var J = { p: p, S: p.S, H: p.H, view: p.view || 's' };
    J.td = nrm(sub(p.S, p.H)); J.an = antT(J.td); J.po = mul(J.an, -1);
    J.curve = p.curve || 0; J.belly = p.belly || 0; J.yaw = p.yaw || 0;
    J.N = add(p.S, mul(D(p.neck), LN));
    J.cr = D(p.crown); J.fc = D(p.crown + 90);
    J.C = add(add(J.N, mul(J.cr, J.view === 'f' ? 10 : 9)), mul(J.fc, J.view === 'f' ? 0 : 2));
    var fr = J.view === 'f';
    ['N', 'F'].forEach(function (s) {
      var sg = s === 'N' ? 1 : -1;
      var Ss = fr ? add(p.S, mul(J.an, 12 * sg)) : p.S, Hs = fr ? add(p.H, mul(J.an, 8 * sg)) : p.H;
      J['S' + s] = Ss; J['H' + s] = Hs;
      var A = p['A' + s];
      J['A' + s] = A; J['K' + s] = p['K' + s] || ik(Hs, A, LTH, LSH, -1);
      var W = p['W' + s] || add(Ss, mul(D(p['arm' + s] == null ? 90 : p['arm' + s]), p['L' + s] == null ? LARM : p['L' + s]));
      J['W' + s] = W; J['E' + s] = p['E' + s] || ik(Ss, W, LUA, LFA, p['eb' + s] || 1);
      J['f' + s] = p['f' + s] || 0; J['h' + s] = p['h' + s];
    });
    return J;
  }
  function sp(J, t) { return add(at(J.H, J.S, t), mul(J.po, J.curve * Math.sin(Math.PI * Math.min(1, Math.max(0, t))))); }
  function mixPose(a, b, t) {
    var o = {}, k;
    for (k in a) o[k] = a[k];
    for (k in b) {
      if (!(k in a)) { o[k] = b[k]; continue; }
      var x = a[k], y = b[k];
      if (Array.isArray(x)) o[k] = [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t];
      else if (typeof x === 'number') o[k] = x + (y - x) * t;
      else o[k] = t < .5 ? x : y;
    }
    return o;
  }

  /* ---------- 그리기 도구 ---------- */
  function cap(a, b, w, c, extra) { return '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra || '') + '/>'; }
  function circ(c, r, fill, st, sw) { return '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="' + r + '" fill="' + fill + '"' + (st ? ' stroke="' + st + '" stroke-width="' + (sw || 1) + '"' : '') + '/>'; }
  function poly(ps, fill, st, sw) { return '<polygon points="' + ps.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="' + fill + '"' + (st ? ' stroke="' + st + '" stroke-width="' + (sw || 1) + '" stroke-linejoin="round"' : '') + '/>'; }
  function ell(c, rx, ry, rot, fill, st, sw) { return '<ellipse cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + f(rot) + ' ' + f(c[0]) + ' ' + f(c[1]) + ')" fill="' + fill + '"' + (st ? ' stroke="' + st + '" stroke-width="' + (sw || 1) + '"' : '') + '/>'; }
  function smooth(ps) {
    var n = ps.length, mid = function (i) { return mul(add(ps[i % n], ps[(i + 1) % n]), .5); }, d = 'M' + pt(mid(n - 1));
    for (var i = 0; i < n; i++) d += ' Q' + pt(ps[i]) + ' ' + pt(mid(i));
    return d + 'Z';
  }
  function shape(ps, fill, st, sw) { return '<path d="' + smooth(ps) + '" fill="' + fill + '"' + (st ? ' stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round"' : '') + '/>'; }
  function lens(p0, p1, n, w, fill, extra) {
    var m = mul(add(p0, p1), .5), c1 = add(m, mul(n, w)), c2 = add(m, mul(n, -w * .45));
    return '<path d="M' + pt(p0) + ' Q' + pt(c1) + ' ' + pt(p1) + ' Q' + pt(c2) + ' ' + pt(p0) + 'Z" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function local(A, fa, pts) { var u = D(fa), v = D(fa + 90); return pts.map(function (q) { return add(A, add(mul(u, q[0]), mul(v, q[1]))); }); }
  function bodyShape(J, t0, t1, antF, postF) {
    var A = [], P = [], t, c, side = J.view === 'f' ? J.an : J.an;
    for (t = t0; t <= t1 + 1e-6; t += .05) { c = sp(J, t); A.push(add(c, mul(side, antF(t)))); P.unshift(add(c, mul(side, -postF(t)))); }
    return A.concat(P);
  }

  /* ---------- 사람 ---------- */
  var SKIN = '#f4cfae', SKIN2 = '#dfb28e', SKO = '#b8876a', SKH = '#fde4cc', SHIRT = '#ffffff', SHO = '#c3cad5', PANTS = '#4a4e58', PANTS2 = '#3c3f48', PAO = '#2c2e35', HAIR = '#3a2d27', HAIRH = '#6a5348';
  var LIGHT = [-.45, -.89];
  function limb(a, b, w, c, o, hi) {
    var s = cap(a, b, w + 2.4, o) + cap(a, b, w, c);
    if (hi) { var off = mul(LIGHT, w * .22), d = nrm(sub(b, a)); s += cap(add(add(a, off), mul(d, w * .5)), add(add(b, off), mul(d, -w * .5)), w * .22, hi, ' opacity=".55"'); }
    return s;
  }
  var FOOT = [[-2, -3], [-5.5, 1], [-5, 6.4], [8, 6.6], [15.5, 6.4], [15, 3.2], [7, .4], [3, -3]];
  function handPts(J, s) {
    var E = J['E' + s], W = J['W' + s], wd = J['h' + s] != null ? D(J['h' + s]) : nrm(sub(W, E));
    return { c: add(W, mul(wd, 4.2)), d: wd, tip: add(W, mul(wd, 9)) };
  }
  function legS(J, s, far) {
    var K = J['K' + s], A = J['A' + s], H = J['H' + s], sk = far ? SKIN2 : SKIN, o = '';
    o += shape(local(A, J['f' + s], FOOT), sk, SKO, 1.2);
    o += limb(K, A, 10.5, sk, SKO) + limb(H, K, 15, sk, SKO);
    return o;
  }
  function legF(J, s) {
    var K = J['K' + s], A = J['A' + s], H = J['H' + s], o = '', sd = nrm(sub(A, K));
    if (len(sub(A, K)) < 1) sd = nrm(sub(K, H));
    o += ell(add(A, mul(sd, 3.5)), 4.6, 3.6, ang(sd), SKIN, SKO, 1.1);
    o += limb(K, A, 10, SKIN, SKO) + limb(H, K, 13.5, SKIN, SKO);
    return o;
  }
  function shortsLeg(J, s, far, w) {
    var H = J['H' + s], K = J['K' + s], e = at(H, K, .44), c = far ? PANTS2 : PANTS, n = antL(nrm(sub(e, H))), h = add(e, mul(nrm(sub(e, H)), -3));
    return limb(H, e, w || 18, c, PAO) + cap(add(h, mul(n, (w || 18) * .42)), add(h, mul(n, -(w || 18) * .42)), 1.2, '#666a75');
  }
  function armP(J, s, far) {
    var Ss = J['S' + s], E = J['E' + s], W = J['W' + s], sk = far ? SKIN2 : SKIN, o = '', h = handPts(J, s);
    o += limb(Ss, E, 9.6, sk, SKO, far ? null : SKH) + limb(E, W, 8, sk, SKO, far ? null : SKH);
    o += circ(h.c, 4.6, SKO) + circ(h.c, 3.7, sk) + circ(add(h.c, mul(antL(h.d), 2.6)), 1.5, sk, SKO, .7);
    var ud = nrm(sub(E, Ss)), sl = at(Ss, E, .46), n = antL(ud), hm = add(sl, mul(ud, -3));
    if (len(sub(E, Ss)) > 6) { o += limb(Ss, sl, 14, far ? '#eef1f6' : SHIRT, SHO); o += cap(add(hm, mul(n, 5.8)), add(hm, mul(n, -5.8)), 1, '#d5dbe4'); }
    else o += circ(Ss, 7.5, SHIRT, SHO, 1.2);
    return o;
  }
  function headS(J) {
    var C = J.C, fa = ang(J.fc), o = '', a, pts = [];
    o += circ(C, 11.8, SKO) + circ(C, 10.8, SKIN);
    for (a = fa - 40; a >= fa - 225; a -= 9) pts.push(add(C, mul(D(a), 12.6 + Math.sin((a - fa + 40) / -185 * Math.PI) * 1.2)));
    for (a = fa - 225; a <= fa - 40; a += 9) { var r = a < fa - 205 ? 9.5 : (a < fa - 120 ? 4.5 : (a < fa - 75 ? 6.4 : 8.6)); pts.push(add(C, mul(D(a), r))); }
    o += shape(pts, HAIR, '#241b17', .8);
    o += '<path d="M' + pt(add(C, mul(D(fa - 70), 10.8))) + ' Q' + pt(add(C, mul(D(fa - 100), 12.6))) + ' ' + pt(add(C, mul(D(fa - 135), 11.2))) + '" stroke="' + HAIRH + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
    var eye = add(add(C, mul(J.fc, 6.6)), mul(J.cr, 1.4));
    o += circ(eye, 1.45, '#2b2320') + circ(add(eye, [-.4, -.5]), .45, '#fff');
    o += cap(add(add(C, mul(J.fc, 8.4)), mul(J.cr, 4.1)), add(add(C, mul(J.fc, 4.8)), mul(J.cr, 4.3)), 1.2, '#3a2d27');
    var ear = add(add(C, mul(J.fc, -2.6)), mul(J.cr, -.6));
    o += ell(ear, 3.1, 2.1, ang(J.cr), SKIN, SKO, .8);
    o += '<path d="M' + pt(add(ear, mul(J.cr, 1.4))) + ' Q' + pt(add(ear, mul(J.fc, 1.2))) + ' ' + pt(add(ear, mul(J.cr, -1.3))) + '" stroke="' + SKO + '" stroke-width=".6" fill="none"/>';
    o += poly([add(add(C, mul(J.fc, 10.3)), mul(J.cr, .8)), add(add(C, mul(J.fc, 12.8)), mul(J.cr, -1.6)), add(add(C, mul(J.fc, 10.2)), mul(J.cr, -2.8))], SKIN, SKO, .7);
    o += cap(add(add(C, mul(J.fc, 8.6)), mul(J.cr, -5.6)), add(add(C, mul(J.fc, 6)), mul(J.cr, -6.1)), 1.3, '#c06d5f');
    var bl = add(add(C, mul(J.fc, 5.4)), mul(J.cr, -2.6));
    o += '<circle cx="' + f(bl[0]) + '" cy="' + f(bl[1]) + '" r="1.8" fill="#f39c8c" opacity=".45"/>';
    return o;
  }
  function headF(J) {
    var C = J.C, ca = ang(J.cr), lat = J.fc, y = J.yaw, o = '', a, pts = [];
    o += circ(C, 11.6, SKO) + circ(C, 10.6, SKIN);
    var earR = add(C, mul(lat, 10.4)), earL = add(C, mul(lat, -10.4));
    if (y < .55) o += ell(earR, 2.2, 3.2, ca + 90, SKIN, SKO, .8);
    if (y > -.55) o += ell(earL, 2.2, 3.2, ca + 90, SKIN, SKO, .8);
    o += circ(C, 10.6, SKIN);
    for (a = ca - 108; a <= ca + 108; a += 9) pts.push(add(C, mul(D(a), 12.4 - Math.abs(a - ca) / 108 * 1.4)));
    for (a = ca + 108; a >= ca - 108; a -= 9) { var u = (a - ca) / 108; pts.push(add(add(C, mul(D(a), 10.4 - 4.2 * Math.cos(u * Math.PI / 2))), mul(lat, -y * 1.2))); }
    o += shape(pts, HAIR, '#241b17', .8);
    var sh = mul(lat, y * 3.6);
    [-1, 1].forEach(function (s) {
      var e = add(add(add(C, mul(lat, s * 3.8)), mul(J.cr, .2)), sh);
      if (Math.abs(s - y * 1.4) < 2.3) {
        o += circ(e, 1.35, '#2b2320') + circ(add(e, mul(J.cr, .5)), .42, '#fff');
        o += cap(add(add(e, mul(J.cr, 2.8)), mul(lat, -1.6)), add(add(e, mul(J.cr, 3)), mul(lat, 1.6)), 1.1, '#3a2d27');
        var bl = add(add(e, mul(J.cr, -2.6)), mul(lat, s * 1.4));
        o += '<circle cx="' + f(bl[0]) + '" cy="' + f(bl[1]) + '" r="1.6" fill="#f39c8c" opacity=".4"/>';
      }
    });
    var nose = add(add(C, mul(J.cr, -2.2)), mul(sh, 1.25));
    o += '<path d="M' + pt(add(nose, mul(J.cr, 1.6))) + ' Q' + pt(add(add(nose, mul(lat, 1.2 + y)), mul(J.cr, -.6))) + ' ' + pt(add(nose, mul(lat, -.6))) + '" stroke="' + SKO + '" stroke-width=".8" fill="none" stroke-linecap="round"/>';
    var mo = add(add(C, mul(J.cr, -5.6)), sh);
    o += '<path d="M' + pt(add(mo, mul(lat, -2))) + ' Q' + pt(add(mo, mul(J.cr, -1.2))) + ' ' + pt(add(mo, mul(lat, 2))) + '" stroke="#c06d5f" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
    return o;
  }
  function personS(J) {
    var o = '', td = J.td, an = J.an;
    o += armP(J, 'F', 1) + legS(J, 'F', 1) + shortsLeg(J, 'F', 1);
    o += legS(J, 'N', 0);
    o += shape(bodyShape(J, -.24, .26, function () { return 9.6; }, function (t) { return 10.5 + 3 * gauss(t, -.06, .14); }), PANTS, PAO, 1.2);
    o += shortsLeg(J, 'N', 0);
    o += limb(add(J.S, mul(td, -3)), J.N, 9, SKIN, SKO);
    var shirt = bodyShape(J, .12, 1.03, function (t) { return 9 + 3.6 * gauss(t, .74, .2) - 1.4 * gauss(t, 1.03, .06) + J.belly * gauss(t, .3, .16); }, function (t) { return 9.8 + 1.8 * gauss(t, .78, .2) - 1.2 * gauss(t, .36, .14); });
    o += '<path d="' + smooth(shirt) + '" fill="url(#qfShirt)" stroke="' + SHO + '" stroke-width="1.3" stroke-linejoin="round"/>';
    var h0 = sp(J, .15);
    o += '<path d="M' + pt(add(h0, mul(an, 8.6))) + ' L' + pt(add(h0, mul(an, -9.4))) + '" stroke="#dde2ea" stroke-width="1.6"/>';
    o += '<path d="M' + pt(add(sp(J, .5), mul(an, 6))) + ' Q' + pt(add(sp(J, .62), mul(an, 2))) + ' ' + pt(add(sp(J, .58), mul(an, -3))) + '" stroke="#e3e7ee" stroke-width="1.2" fill="none"/>';
    o += headS(J) + armP(J, 'N', 0);
    return o;
  }
  function personF(J) {
    var o = '';
    o += legF(J, 'F') + legF(J, 'N');
    o += shape(bodyShape(J, -.2, .26, function (t) { return 12; }, function (t) { return 12; }), PANTS, PAO, 1.2);
    o += shortsLeg(J, 'F', 0, 15) + shortsLeg(J, 'N', 0, 15);
    var w = function (t) { return 11 + 2.2 * gauss(t, .8, .25) - 1.2 * gauss(t, .35, .15); };
    o += '<path d="' + smooth(bodyShape(J, .1, 1.02, w, w)) + '" fill="url(#qfShirt)" stroke="' + SHO + '" stroke-width="1.3" stroke-linejoin="round"/>';
    var h0 = sp(J, .13);
    o += cap(add(h0, mul(J.an, 10.5)), add(h0, mul(J.an, -10.5)), 1.4, '#dde2ea');
    o += armP(J, 'F', 0);
    o += limb(add(J.S, mul(J.td, -2)), J.N, 8.5, SKIN, SKO);
    o += '<path d="M' + pt(add(J.S, mul(J.an, 4.5))) + ' Q' + pt(add(J.S, mul(J.td, -3.5))) + ' ' + pt(add(J.S, mul(J.an, -4.5))) + '" stroke="' + SHO + '" stroke-width="1.2" fill="none"/>';
    o += headF(J) + armP(J, 'N', 0);
    return o;
  }
  function ghost(J) {
    var o = '', g = '#e1e7ef', fr = J.view === 'f';
    ['F', 'N'].forEach(function (s) {
      var K = J['K' + s], A = J['A' + s], E = J['E' + s], W = J['W' + s], Ss = J['S' + s], Hs = J['H' + s];
      o += cap(Hs, K, fr ? 14 : 16, g) + cap(K, A, 11.5, g) + cap(Ss, E, 10.5, g) + cap(E, W, 8.5, g) + circ(handPts(J, s).c, 5, g);
      o += fr ? circ(A, 5, g) : shape(local(A, J['f' + s], FOOT), g);
    });
    var wf = fr ? function () { return 12.5; } : function (t) { return 10 + 3 * gauss(t, .74, .2); };
    var wb = fr ? wf : function (t) { return 11 + 2 * gauss(t, -.05, .15); };
    o += '<path d="' + smooth(bodyShape(J, -.2, 1.05, wf, wb)) + '" fill="' + g + '"/>';
    o += cap(J.S, J.N, 10, g) + circ(J.C, 12.4, g);
    return '<g opacity=".8">' + o + '</g>';
  }

  /* ---------- 뼈 ---------- */
  var BONE = '#f3ead6', BO = '#8f7f5f';
  function longBone(a, b, w) {
    var d = nrm(sub(b, a)), L = len(sub(b, a)), e = Math.min(2, L / 3), a2 = add(a, mul(d, e)), b2 = add(b, mul(d, -e)), hl = mul(LIGHT, w * .18);
    return cap(a2, b2, w + 2, BO) + cap(a2, b2, w, BONE) + circ(a2, w * .95, BONE, BO, 1) + circ(b2, w * .95, BONE, BO, 1) +
      (L > 10 ? cap(add(at(a2, b2, .15), hl), add(at(a2, b2, .85), hl), w * .3, '#fffaf0', ' opacity=".9"') : '');
  }
  function pairBone(a, b, w1, w2, gap, n) { var o = mul(n, gap); return longBone(add(a, mul(o, -1)), add(b, mul(o, -.6)), w2) + longBone(add(a, mul(o, .4)), add(b, mul(o, .4)), w1); }
  function limbBones(J, s, op) {
    var K = J['K' + s], A = J['A' + s], E = J['E' + s], W = J['W' + s], Hs = J['H' + s], Ss = J['S' + s], o = '<g opacity="' + op + '">', fr = J.view === 'f';
    var thd = nrm(sub(K, Hs)), shd = nrm(sub(A, K)); if (len(sub(A, K)) < 1) shd = thd;
    o += longBone(add(Hs, mul(thd, 3)), K, 3.6) + circ(Hs, 3.8, BONE, BO, 1);
    o += pairBone(K, A, 3.4, 1.6, 2.2, antL(shd));
    if (fr) o += ell(add(A, mul(shd, 3)), 4, 3, ang(shd), BONE, BO, 1);
    else o += poly(local(A, J['f' + s], [[-4, 1], [2, -2], [13, 4.5], [13, 6.5], [-4, 6.5]]), BONE, BO, 1);
    if (!fr) { var pa = antL(thd); o += poly([add(K, mul(pa, 3.4)), add(K, mul(pa, 6)), add(add(K, mul(pa, 4.6)), mul(thd, -3))], BONE, BO, 1); }
    o += longBone(Ss, E, 2.9) + pairBone(E, W, 2.2, 1.6, 1.6, antL(nrm(sub(W, E))));
    var h = handPts(J, s), hn = antL(h.d);
    o += poly([add(W, mul(hn, 2)), add(W, mul(hn, -2)), add(add(W, mul(h.d, 7.5)), mul(hn, -1.5)), add(add(W, mul(h.d, 7.5)), mul(hn, 1.5))], BONE, BO, 1);
    return o + '</g>';
  }
  function skull(J) {
    var C = J.C, o = '';
    if (J.view === 'f') {
      var lat = J.fc, sh = mul(lat, J.yaw * 3);
      var jaw = [add(add(C, mul(lat, 7.5)), mul(J.cr, -3)), add(add(C, mul(lat, 5.5)), mul(J.cr, -9.5)), add(add(C, mul(lat, -5.5)), mul(J.cr, -9.5)), add(add(C, mul(lat, -7.5)), mul(J.cr, -3))].map(function (p) { return add(p, mul(sh, .5)); });
      o += poly(jaw, BO, BO, 2.4) + circ(add(C, mul(J.cr, 1.5)), 10.4, BO) + poly(jaw, BONE) + circ(add(C, mul(J.cr, 1.5)), 9.3, BONE);
      [-1, 1].forEach(function (s) { o += circ(add(add(add(C, mul(lat, s * 3.7)), mul(J.cr, .6)), sh), 2.4, '#cdbd9a'); });
      o += poly([add(add(C, mul(J.cr, -1.5)), sh), add(add(add(C, mul(J.cr, -4)), mul(lat, 1.2)), sh), add(add(add(C, mul(J.cr, -4)), mul(lat, -1.2)), sh)], '#cdbd9a');
      o += cap(add(add(add(C, mul(J.cr, -7)), mul(lat, -4)), sh), add(add(add(C, mul(J.cr, -7)), mul(lat, 4)), sh), .9, BO);
      return o;
    }
    var jw = [add(add(C, mul(J.fc, 8.6)), mul(J.cr, -1)), add(add(C, mul(J.fc, 9.4)), mul(J.cr, -5)), add(add(C, mul(J.fc, 7.4)), mul(J.cr, -9.2)), add(add(C, mul(J.fc, 1.5)), mul(J.cr, -8.6)), add(add(C, mul(J.fc, -1.5)), mul(J.cr, -3))];
    o += poly(jw, BO, BO, 2.4) + circ(add(C, mul(J.cr, 1.2)), 10.6, BO) + poly(jw, BONE) + circ(add(C, mul(J.cr, 1.2)), 9.5, BONE);
    o += '<path d="M' + pt(add(add(C, mul(J.fc, 8.6)), mul(J.cr, -5.2))) + ' L' + pt(add(add(C, mul(J.fc, 4)), mul(J.cr, -5.4))) + '" stroke="' + BO + '" stroke-width=".9"/>';
    o += circ(add(add(C, mul(J.fc, 5.2)), mul(J.cr, 2.2)), 2.3, '#cdbd9a');
    return o;
  }
  function axialS(J) {
    var td = J.td, an = J.an, po = J.po, o = '', i;
    var pc = add(J.H, mul(td, 5));
    o += ell(pc, 10, 6.5, ang(td), BONE, BO, 1.1);
    o += poly([add(add(J.H, mul(td, 3)), mul(po, 8)), add(add(J.H, mul(td, 12)), mul(po, 6.5)), add(add(J.H, mul(td, -3)), mul(po, 4))], '#eadfc6', BO, 1);
    for (i = 0; i < 6; i++) {
      var t = .45 + i * .085, c = add(sp(J, t), mul(an, 1.5)), r = 6 + Math.sin((i + 1) / 7 * Math.PI) * 3.5;
      var p0 = add(c, mul(po, 5)), p1 = add(c, mul(an, r)), p2 = add(add(c, mul(an, r * .4)), mul(td, -4)), d = 'M' + pt(p0) + ' Q' + pt(add(p1, mul(td, 3))) + ' ' + pt(p2);
      o += '<path d="' + d + '" fill="none" stroke="' + BO + '" stroke-width="2.6" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + BONE + '" stroke-width="1.4" stroke-linecap="round"/>';
    }
    for (i = 0; i <= 12; i++) { var u = i / 12, q = add(add(add(sp(J, u * .84 + .16), mul(po, 5)), mul(an, Math.sin(u * Math.PI * 1.1) * 1.6)), [0, 0]); o += circ(q, 2.3, BONE, BO, .9); }
    var nd = nrm(sub(J.N, J.S));
    for (i = 0; i <= 3; i++) o += circ(add(add(J.S, mul(nd, i * 3.2)), mul(antT(nd), -1.5)), 1.9, BONE, BO, .9);
    o += cap(add(J.S, mul(td, -1)), add(add(J.S, mul(an, 8.5)), mul(td, -2.5)), 2.6, BO) + cap(add(J.S, mul(td, -1)), add(add(J.S, mul(an, 8.5)), mul(td, -2.5)), 1.5, BONE);
    o += poly([add(J.S, mul(po, 4)), add(add(J.S, mul(po, 6.5)), mul(td, -13)), add(add(J.S, mul(po, 2)), mul(td, -9))], BONE, BO, 1);
    return o + skull(J);
  }
  function axialF(J) {
    var td = J.td, lat = J.an, o = '', i;
    [-1, 1].forEach(function (s) { o += ell(add(add(J.H, mul(lat, s * 6.5)), mul(td, 5)), 6.5, 8.5, ang(td) + 90 + s * 18, BONE, BO, 1.1); });
    o += poly([add(J.H, mul(td, 9)), add(add(J.H, mul(td, 2)), mul(lat, 3)), add(J.H, mul(td, -3)), add(add(J.H, mul(td, 2)), mul(lat, -3))], '#eadfc6', BO, 1);
    for (i = 0; i < 6; i++) {
      var c = sp(J, .46 + i * .085), w = 7 + Math.sin((i + 1) / 7 * Math.PI) * 4;
      [-1, 1].forEach(function (s) {
        var d = 'M' + pt(c) + ' Q' + pt(add(add(c, mul(lat, s * w * 1.1)), mul(td, 1))) + ' ' + pt(add(add(c, mul(lat, s * w * .9)), mul(td, -5)));
        o += '<path d="' + d + '" fill="none" stroke="' + BO + '" stroke-width="2.6" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + BONE + '" stroke-width="1.4" stroke-linecap="round"/>';
      });
    }
    for (i = 0; i <= 12; i++) o += circ(sp(J, .16 + i / 12 * .84), 2.2, BONE, BO, .9);
    var nd = nrm(sub(J.N, J.S));
    for (i = 0; i <= 3; i++) o += circ(add(J.S, mul(nd, i * 3.2)), 1.9, BONE, BO, .9);
    [-1, 1].forEach(function (s) { var a = add(J.S, mul(td, -1)), b = J[s > 0 ? 'SN' : 'SF']; o += cap(a, b, 2.6, BO) + cap(a, b, 1.5, BONE); });
    return o + skull(J);
  }

  /* ---------- 근육 ---------- */
  var MNAME = { quad: '넙다리네갈래근', ham: '뒤넙다리근', glute: '큰볼기근', calf: '장딴지근', tib: '앞정강근', abs: '배곧은근', erec: '척추세움근', delt: '어깨세모근', bic: '위팔두갈래근', tri: '위팔세갈래근', dnf: '깊은 목굽힘근', scm: '목빗근', ut: '위등세모근', rhom: '마름근·중간등세모근', serr: '앞톱니근', pec: '큰가슴근', lat: '넓은등근', obl: '배빗근', gmed: '중간볼기근', ilio: '엉덩허리근', tva: '배가로근', dia: '가로막', pfm: '골반바닥근', wext: '손목 폄근', wflex: '손목 굽힘근', cuff: '가시아래근(회전근띠)', footin: '발바닥 속근육', pfas: '발바닥근막' };
  function seg(a, b, t0, t1, n, o, w) { return [add(at(a, b, t0), mul(n, o)), add(at(a, b, t1), mul(n, o)), n, w]; }
  function musclesS(J) {
    var K = J.KN, A = J.AN, E = J.EN, W = J.WN, td = J.td, an = J.an, po = J.po;
    var th = nrm(sub(K, J.H)), thA = antL(th), sh = nrm(sub(A, K)), shA = antL(sh), ua = nrm(sub(E, J.S)), uaA = antL(ua), fa = nrm(sub(W, E)), faA = antL(fa), nk = nrm(sub(J.N, J.S)), nkA = antT(nk);
    var u = D(J.fN), v = D(J.fN + 90), T = function (t) { return sp(J, t); };
    var tseg = function (t0, t1, o, w) { return [add(T(t0), mul(an, o)), add(T(t1), mul(an, o)), o >= 0 ? an : po, w]; };
    return {
      quad: seg(J.H, K, .12, .95, thA, 4.2, 6.5), ham: seg(J.H, K, .12, .9, thA, -4.2, 5.5),
      glute: [add(add(J.H, mul(td, 9)), mul(po, 7)), add(at(J.H, K, .32), mul(thA, -5)), nrm(add(po, mul(th, -.6))), 9],
      calf: seg(K, A, .08, .62, shA, -3.6, 5.5), tib: seg(K, A, .12, .8, shA, 2.4, 2.4),
      abs: tseg(.12, .62, 9.5, 3.2), erec: tseg(.05, .92, -8, 3.4),
      delt: seg(J.S, E, -.05, .42, uaA, 0, 5), bic: seg(J.S, E, .25, .9, uaA, 3, 3.4), tri: seg(J.S, E, .2, .9, uaA, -3, 3.6),
      dnf: [add(J.S, mul(nkA, 1.4)), add(add(J.C, mul(J.cr, -6)), mul(J.fc, 1.5)), nkA, 2.4],
      scm: [add(add(J.C, mul(J.fc, -2)), mul(J.cr, -5)), add(add(J.S, mul(an, 7)), mul(td, -2)), nrm(add(nkA, mul(nk, .2))), 2.6],
      ut: [add(add(J.C, mul(J.fc, -3)), mul(J.cr, -6)), add(add(J.S, mul(po, 3)), mul(td, -1)), nrm(mul(nkA, -1)), 2.8],
      rhom: tseg(.7, .95, -8.5, 3.2), serr: tseg(.55, .85, 3, 4), obl: tseg(.1, .6, 1, 5), tva: tseg(.08, .5, 6, 4),
      pec: [add(T(.82), mul(an, 9)), at(J.S, E, .22), an, 3.5],
      lat: [add(T(.35), mul(po, 7)), at(J.S, E, .25), po, 4],
      gmed: [add(add(J.H, mul(td, 12)), mul(po, 2)), add(at(J.H, K, .1), mul(thA, -1)), po, 4.5],
      ilio: [add(T(.35), mul(an, 2)), add(at(J.H, K, .2), mul(thA, 1.5)), an, 3],
      dia: [add(T(.58), mul(an, 9)), add(T(.58), mul(po, 8)), td, 5],
      pfm: [add(add(J.H, mul(td, -1)), mul(an, 5)), add(add(J.H, mul(td, -1)), mul(po, 5)), mul(td, -1), 2.5],
      wext: seg(E, W, .05, .75, faA, -2, 2.6), wflex: seg(E, W, .05, .75, faA, 2, 2.6),
      cuff: [add(T(.8), mul(po, 7)), add(J.S, mul(po, 2)), po, 3],
      footin: [add(A, add(mul(u, 1), mul(v, 5))), add(A, add(mul(u, 12), mul(v, 5.4))), mul(v, -1), 1.8],
      pfas: [add(A, add(mul(u, -3), mul(v, 6))), add(A, add(mul(u, 14), mul(v, 6.2))), mul(v, -1), 1.4]
    };
  }
  function musclesF(J) {
    var M = {}, td = J.td, lat = J.an;
    ['N', 'F'].forEach(function (s) {
      var g = s === 'N' ? 1 : -1, Ss = J['S' + s], Hs = J['H' + s], K = J['K' + s], E = J['E' + s], L = mul(lat, g), th = nrm(sub(K, Hs));
      M['ut' + s] = [add(at(J.S, J.N, .8), mul(L, 2.5)), add(add(Ss, mul(td, 1.5)), mul(L, -2)), td, 3.4];
      M['scm' + s] = [add(add(J.C, mul(J.fc, g * 6.5)), mul(J.cr, -4)), add(add(J.S, mul(td, -1)), mul(L, 1.5)), mul(L, -1), 2];
      M['delt' + s] = seg(Ss, E, -.1, .45, L, 1.5, 4.5);
      M['cuff' + s] = [add(add(J.S, mul(L, 4)), mul(td, -9)), add(Ss, mul(td, -2)), mul(td, -1), 3];
      M['obl' + s] = [add(add(J.H, mul(L, 9)), mul(td, 4)), add(sp(J, .62), mul(L, 11)), L, 3.5];
      M['gmed' + s] = [add(add(J.H, mul(L, 9)), mul(td, 10)), add(add(Hs, mul(L, 3)), mul(th, 4)), L, 4.5];
      M['quad' + s] = [at(Hs, K, .12), at(Hs, K, .92), antL(th), 4.5];
    });
    return M;
  }
  var BASE_S = ['quad', 'ham', 'glute', 'calf', 'tib', 'abs', 'erec', 'delt', 'bic', 'tri', 'scm'];
  var BASE_F = ['deltN', 'deltF', 'quadN', 'quadF', 'utN', 'utF', 'gmedN', 'gmedF'];
  var KIND = { str: { c0: [214, 140, 132], c1: [255, 40, 40], st: '#a3150f', tx: '#b4231c', chip: '쓰는 근육' }, stretch: { c0: [238, 186, 130], c1: [255, 128, 20], st: '#a85406', tx: '#b45309', chip: '늘어나는 근육' }, relax: { c0: [160, 190, 236], c1: [70, 130, 240], st: '#244f9e', tx: '#2456b3', chip: '힘 빼는 근육' } };
  function baseName(k) { return k.replace(/[NF]$/, ''); }
  function muscles(J, ex, k, label) {
    var M = J.view === 'f' ? musclesF(J) : musclesS(J), base = J.view === 'f' ? BASE_F : BASE_S, o = '', lab = '', K = KIND[ex.kind || 'str'];
    base.forEach(function (key) { if (ex.act.indexOf(key) >= 0 || !M[key]) return; var m = M[key]; o += lens(m[0], m[1], m[2], m[3], '#d9a39c', ' opacity=".38"'); });
    var named = {};
    ex.act.forEach(function (key, i) {
      var m = M[key]; if (!m) return;
      var kk = .25 + .75 * k, c = K.c0.map(function (x, j) { return Math.round(x + (K.c1[j] - x) * kk); });
      var w = m[3] * (1 + .12 * k), mm = mul(add(m[0], m[1]), .5);
      o += lens(m[0], m[1], m[2], w, 'rgb(' + c.join(',') + ')', ' opacity=".94" filter="url(#qfGlow)" stroke="' + K.st + '" stroke-width=".6"');
      [.62, .3, 0].forEach(function (q) { o += '<path d="M' + pt(m[0]) + ' Q' + pt(add(mm, mul(m[2], w * q))) + ' ' + pt(m[1]) + '" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width=".55"/>'; });
      var nm = MNAME[baseName(key)];
      if (label && !named[nm]) {
        named[nm] = 1;
        var lp = add(mm, mul(m[2], m[3] + 13 + i * 3)), vb = ex.vbA;
        lp = [Math.min(Math.max(lp[0], vb[0] + 26), vb[0] + vb[2] - 26), Math.min(Math.max(lp[1], vb[1] + 10), vb[1] + vb[3] - 4)];
        lab += '<line x1="' + f(mm[0]) + '" y1="' + f(mm[1]) + '" x2="' + f(lp[0]) + '" y2="' + f(lp[1]) + '" stroke="' + K.tx + '" stroke-width=".8"/>' +
          '<text x="' + f(lp[0]) + '" y="' + f(lp[1] - 2) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="' + K.tx + '" paint-order="stroke" stroke="#fff" stroke-width="2.5">' + nm + '</text>';
      }
    });
    return o + lab;
  }

  /* ---------- 소품 ---------- */
  var PR = '#b9b2a6', PRF = '#efe9df';
  function propsBack(ex, J, k) {
    var o = '';
    (ex.props || []).forEach(function (q) {
      if (q.t === 'chair') o += '<g stroke="' + PR + '" stroke-width="3" stroke-linecap="round" fill="none"><path d="M' + q.x0 + ' ' + q.y + ' H' + q.x1 + '"/><path d="M' + (q.x0 + 2) + ' ' + q.y + ' V' + FLOOR + '"/><path d="M' + (q.x1 - 2) + ' ' + q.y + ' V' + FLOOR + '"/><path d="M' + q.x0 + ' ' + q.y + ' V' + (q.y - 46) + '"/></g>';
      if (q.t === 'chairF') o += '<g stroke="' + PR + '" stroke-width="3" stroke-linecap="round"><rect x="' + q.x0 + '" y="' + q.y + '" width="' + (q.x1 - q.x0) + '" height="6" rx="2" fill="' + PRF + '"/><path d="M' + (q.x0 + 3) + ' ' + (q.y + 6) + ' V' + FLOOR + 'M' + (q.x1 - 3) + ' ' + (q.y + 6) + ' V' + FLOOR + '"/></g>';
      if (q.t === 'table') o += '<g stroke="' + PR + '" stroke-width="3" stroke-linecap="round"><rect x="' + q.x0 + '" y="' + q.y + '" width="' + (q.x1 - q.x0) + '" height="5" rx="2" fill="' + PRF + '"/><path d="M' + (q.x0 + 5) + ' ' + (q.y + 5) + ' V' + FLOOR + 'M' + (q.x1 - 5) + ' ' + (q.y + 5) + ' V' + FLOOR + '"/></g>';
      if (q.t === 'wall') o += '<rect x="' + q.x + '" y="-60" width="80" height="' + (FLOOR + 60) + '" fill="#e9edf3"/><line x1="' + q.x + '" y1="-60" x2="' + q.x + '" y2="' + FLOOR + '" stroke="#c7cfda" stroke-width="2"/>';
      if (q.t === 'box') o += '<rect x="' + q.x0 + '" y="' + q.y + '" width="' + (q.x1 - q.x0) + '" height="' + (FLOOR - q.y) + '" rx="2" fill="' + PRF + '" stroke="' + PR + '" stroke-width="2"/>';
      if (q.t === 'roll') o += circ(q.c, q.r, '#c9e3f2', '#8fb3cc', 1.2) + circ(q.c, q.r * .45, 'none', '#8fb3cc', .8);
      if (q.t === 'anchor') o += '<rect x="' + (q.x - 3) + '" y="' + (q.y - 6) + '" width="6" height="12" rx="2" fill="' + PR + '"/>';
      if (q.t === 'matTop') o += '<rect x="' + q.x + '" y="' + q.y + '" width="' + q.w + '" height="' + q.h + '" rx="8" fill="#d6efe7" stroke="#a9dccd" stroke-width="1.2"/>';
      if (q.t === 'towel') { var x = q.x[0] + (q.x[1] - q.x[0]) * k; o += '<rect x="' + f(x) + '" y="' + (FLOOR - 3) + '" width="' + q.w + '" height="3.5" rx="1.5" fill="#f3c6d6" stroke="#d9a0b5" stroke-width=".7"/>'; }
    });
    return o;
  }
  function propsFront(ex, J) {
    var o = '';
    (ex.props || []).forEach(function (q) {
      if (q.t === 'band') (q.to || ['WN']).forEach(function (w) { o += '<line x1="' + q.from[0] + '" y1="' + q.from[1] + '" x2="' + f(J[w][0]) + '" y2="' + f(J[w][1]) + '" stroke="#5d8cf5" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>'; });
      if (q.t === 'dumb') { var h = handPts(J, 'N'), c = add(h.c, mul(h.d, 2)), n = antL(h.d); o += cap(add(c, mul(n, 6)), add(c, mul(n, -6)), 2.2, '#6b7280') + cap(add(c, mul(n, 6)), add(c, mul(n, 3.6)), 6, '#4b5563') + cap(add(c, mul(n, -6)), add(c, mul(n, -3.6)), 6, '#4b5563'); }
    });
    return o;
  }
  function arrowSvg(ex, k) {
    var p0 = ex.arrA[0], p1 = ex.arrA[1], b = ex.arrA[2] || 0; if (len(sub(p1, p0)) < 2) return '';
    var mv = k > .02 && k < .98, n = antT(nrm(sub(p1, p0))), m = add(mul(add(p0, p1), .5), mul(n, b));
    var d = nrm(sub(p1, m)), h1 = add(p1, add(mul(d, -6), mul(antT(d), 3.5))), h2 = add(p1, add(mul(d, -6), mul(antT(d), -3.5)));
    return '<g stroke="#ee6a3c" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="' + (mv ? .95 : .5) + '"><path d="M' + pt(p0) + ' Q' + pt(m) + ' ' + pt(p1) + '" stroke-dasharray="3 3.5"/><path d="M' + pt(h1) + ' L' + pt(p1) + ' L' + pt(h2) + '"/></g>';
  }
  function scene(ex, mode, k) {
    var J = joints(poseAt(ex, k)), o = '', vb = ex.vbA;
    if (!ex.top) {
      o += '<rect x="' + (vb[0] - 10) + '" y="' + FLOOR + '" width="' + (vb[2] + 20) + '" height="30" fill="url(#qfFloor)"/><line x1="' + (vb[0] - 10) + '" y1="' + FLOOR + '" x2="' + (vb[0] + vb[2] + 10) + '" y2="' + FLOOR + '" stroke="#cdd4de" stroke-width="1.4"/>';
      if (ex.mat) o += '<rect x="' + ex.mat[0] + '" y="' + (FLOOR - 3.5) + '" width="' + ex.mat[1] + '" height="4" rx="2" fill="#a9dccd" stroke="#8cc6b5" stroke-width=".6"/>';
    }
    o += propsBack(ex, J, k);
    if (!ex.top) {
      var xs = [J.H[0], J.S[0], J.AN[0], J.AF[0], J.C[0]], x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs);
      o += '<ellipse cx="' + f((x0 + x1) / 2) + '" cy="' + (FLOOR - .5) + '" rx="' + f((x1 - x0) / 2 + 10) + '" ry="3.2" fill="#1d3a6e" opacity=".12" filter="url(#qfSoft)"/>';
    }
    if (mode === 'person') o += J.view === 'f' ? personF(J) : personS(J);
    else {
      o += ghost(J);
      if (J.view === 'f') o += limbBones(J, 'F', 1) + axialF(J) + limbBones(J, 'N', 1);
      else o += limbBones(J, 'F', .42) + axialS(J) + limbBones(J, 'N', 1);
      if (mode === 'muscle') o += muscles(J, ex, k, true);
    }
    o += propsFront(ex, J) + arrowSvg(ex, k);
    return o;
  }

  /* ---------- 운동 자세 ---------- */
  function P(base, ch) { var o = {}, k; for (k in base) o[k] = base[k]; for (k in ch || {}) o[k] = ch[k]; return o; }
  var STAND = { S: [151, 38], H: [150, 88], neck: -90, crown: -90, AN: [150, 166], AF: [146, 166], armN: 88, armF: 92 };
  var SUP = { S: [120, 160], H: [170, 160], neck: 180, crown: 180, AN: [230, 166], AF: [234, 166], armN: 5, armF: 4 };
  var SIT = { S: [121, 77], H: [120, 127], neck: -90, crown: -90, AN: [159, 166], AF: [155, 166], WN: [146, 122], WF: [142, 123] };
  var CHAIR = { t: 'chair', x0: 98, x1: 140, y: 133 };
  var QUAD = { S: [161, 114], H: [112, 124], neck: -8, crown: -5, AN: [74, 167], AF: [78, 167], fN: 180, fF: 180, WN: [162, 166], WF: [166, 166] };
  var LONG = { S: [118.7, 110.8], H: [110, 160], neck: -82, crown: -86, AN: [187, 162], AF: [190, 163], fN: -90, fF: -90, WN: [104, 162], WF: [108, 162] };
  var FSIT = { view: 'f', S: [150, 74], H: [150, 124], neck: -90, crown: -90, KN: [164, 134], KF: [136, 134], AN: [165, 166], AF: [135, 166], EN: [171, 99], WN: [168, 122], EF: [129, 99], WF: [132, 122] };
  var CHAIRF = { t: 'chairF', x0: 124, x1: 176, y: 131 };
  var FLY = { view: 'f', S: [120, 150], H: [170, 152], neck: 180, crown: 180, EF: [96, 166], WF: [72, 166], EN: [134, 156], WN: [146, 164] };
  var PRONE = { S: [190, 162], H: [140, 162], neck: 0, crown: 0, AN: [64, 164], AF: [60, 165], fN: 180, fF: 180, WN: [184, 167], WF: [188, 167] };
  var bS = [108, 160], bA = [214, 166], best = 0, err = 1e9;
  for (var al = 0; al >= -60; al -= .1) { var Kp = add(bS, mul(D(al), LT + LTH)), e = Math.abs(len(sub(Kp, bA)) - LSH); if (e < err) { err = e; best = al; } }
  var SV = '40 104 230 76';
  var EXM = {
    cct: { act: ['dnf'], note: '목빗근(앞쪽 큰 근육)은 불룩 나오면 안 돼요', mat: [70, 190], vb: SV, a: P(SUP), b: P(SUP, { neck: 183, crown: 200 }), arrow: { k: 'C', o: [0, -16], b: -8 }, ph: ['당기기', '버티기', '풀기', '쉬기'] },
    cct_lift: { act: ['dnf'], mat: [70, 190], vb: '40 96 230 84', a: P(SUP, { neck: 183, crown: 200 }), b: P(SUP, { neck: 196, crown: 214 }), arrow: { k: 'C', o: [0, -16] }, ph: ['들기', '버티기', '내리기', '쉬기'] },
    nrot: { view: 'f', act: ['scmN', 'scmF'], props: [CHAIRF], vb: '70 0 160 180', a: P(FSIT, { yaw: -.9 }), b: P(FSIT, { yaw: .9 }), arrowP: [[136, 12], [164, 12], 7], ph: ['한쪽으로', '잠깐', '반대쪽으로', '쉬기'] },
    ut: { view: 'f', kind: 'stretch', act: ['utF'], props: [CHAIRF], vb: '70 0 160 180', a: P(FSIT, { EF: [126, 102], WF: [128, 137] }), b: P(FSIT, { EF: [126, 102], WF: [128, 137], neck: -80, crown: -56 }), arrow: { k: 'C', o: [2, -15], b: -4 }, ph: ['기울이기', '30초 버티기', '돌아오기', '쉬기'] },
    row: { act: ['rhom'], props: [{ t: 'anchor', x: 252, y: 50 }, { t: 'band', from: [252, 50], to: ['WN', 'WF'] }], vb: '60 0 210 180', a: P(STAND, { WN: [203.2, 45.3], WF: [202.9, 47.2] }), b: P(STAND, { WN: [166, 52], WF: [163, 54] }), arrow: { k: 'EN', o: [0, 12] }, ph: ['당기기', '2초 버티기', '풀기', '쉬기'] },
    wslide: { act: ['serr'], props: [{ t: 'wall', x: 182 }], vb: '70 -30 180 210', a: P(STAND, { AN: [154, 166], AF: [150, 166], WN: [176, 24], WF: [173, 25] }), b: P(STAND, { AN: [154, 166], AF: [150, 166], WN: [178, -12], WF: [175, -11] }), arrow: { k: 'WN', o: [-10, 4] }, ph: ['올리기', '잠깐', '내리기', '쉬기'] },
    text: { act: ['erec'], mat: [70, 190], props: [{ t: 'roll', c: [124, 166], r: 5 }], vb: '40 100 230 80', a: P(SUP, { S: [120, 158], WN: [100, 150], WF: [102, 150] }), b: P(SUP, { S: [121, 163], neck: 176, crown: 170, WN: [101, 156], WF: [103, 156] }), arrow: { k: 'S', o: [0, -16] }, ph: ['펴기', '버티기', '돌아오기', '쉬기'] },
    openbook: {
      top: true, kind: 'stretch', act: ['pec'], props: [{ t: 'matTop', x: 58, y: 58, w: 204, h: 124 }], vb: '50 50 220 140',
      keys: [[0, P({ S: [120, 120], H: [170, 120], neck: 180, crown: 180, AN: [208, 82], AF: [212, 84], fN: -90, fF: -90, armN: -90, armF: -88, LN: 52.7 })], [.45, { armN: -90, LN: 7 }], [.55, { armN: 90, LN: 7 }], [1, { armN: 90, LN: 52.7 }]],
      arrowP: [[136, 70], [136, 170], -38], ph: ['열기', '버티기', '닫기', '쉬기']
    },
    cat: { act: ['abs', 'erec'], mat: [40, 200], vb: '40 60 200 120', a: P(QUAD, { curve: -5, neck: -28, crown: -48 }), b: P(QUAD, { curve: 9, neck: 28, crown: 40 }), arrowP: [[137, 100], [137, 82], 0], ph: ['등 둥글게', '잠깐', '등 오목하게', '쉬기'] },
    tilt: { act: ['abs'], mat: [70, 190], vb: SV, a: P(SUP, { curve: -2 }), b: P(SUP, { curve: 3 }), arrowP: [[146, 138], [146, 150], 0], ph: ['허리 누르기', '10초 버티기', '풀기', '쉬기'] },
    ktc: { kind: 'stretch', act: ['erec', 'glute'], mat: [70, 190], vb: '40 92 230 88', a: P(SUP), b: P(SUP, { AN: [183, 106], AF: [186, 108], WN: [154, 121], WF: [157, 122] }), arrow: { k: 'KN', o: [-4, -8] }, ph: ['당기기', '30초 버티기', '내리기', '쉬기'] },
    press: { kind: 'stretch', act: ['abs'], mat: [40, 200], vb: '40 90 230 90', a: P(PRONE), b: P(PRONE, { S: [168.7, 121], neck: -30, crown: -40 }), arrow: { k: 'S', o: [0, -14] }, ph: ['밀어 올리기', '잠깐', '내려오기', '쉬기'] },
    bird: { act: ['glute', 'erec'], mat: [30, 210], vb: '20 60 230 120', a: P(QUAD), b: P(QUAD, { AN: [34.5, 121.3], fN: 90, WF: [213.6, 110.3] }), arrow: { k: 'AN', o: [0, -12] }, ph: ['뻗기', '5~10초 버티기', '돌아오기', '쉬기'] },
    bridge: { act: ['glute', 'ham'], mat: [60, 200], vb: '40 96 230 84', a: P(SUP, { S: bS, H: [158, 160], AN: bA, AF: [218, 166], armN: 7, armF: 6 }), b: P(SUP, { S: bS, H: add(bS, mul(D(best), LT)), AN: bA, AF: [218, 166], armN: 7, armF: 6 }), arrow: { k: 'H', o: [0, -20] }, ph: ['올리기', '버티기', '내리기', '쉬기'] },
    splank: { view: 'f', act: ['oblF', 'gmedF'], mat: [60, 190], vb: '50 90 220 90', a: P(FLY, { S: [122, 146], H: [170, 157], neck: 182, crown: 182, EF: [118, 166], WF: [126, 169], EN: [146, 140], WN: [164, 140], KN: [208, 153], AN: [213, 155], KF: [208, 162], AF: [213, 165] }), b: { H: [168, 146], EN: [146, 132], WN: [163, 131] }, arrow: { k: 'H', o: [0, -16] }, ph: ['골반 들기', '10~20초 버티기', '내리기', '쉬기'] },
    walk: { loop: true, act: ['glute', 'calf'], vb: '60 0 190 180', a: P(STAND, { H: [150, 91], S: [152, 41], AN: [172, 166], AF: [128, 166], armN: 104, armF: 76 }), b: P(STAND, { H: [150, 91], S: [152, 41], AN: [128, 166], AF: [172, 166], armN: 76, armF: 104 }), arrowP: [[120, 6], [180, 6], 0], ph: ['편한 속도로 걷기'] },
    tva: { act: ['tva'], mat: [70, 190], vb: SV, a: P(SUP), b: P(SUP, { belly: -3 }), arrowP: [[150, 132], [150, 144], 0], ph: ['배꼽 당기기', '10초 버티기', '풀기', '쉬기'] },
    clam: { view: 'f', act: ['gmedN'], mat: [50, 210], vb: '40 96 230 84', a: P(FLY, { KN: [192, 154], AN: [222, 158], KF: [192, 163], AF: [222, 165] }), b: { KN: [196, 126] }, arrow: { k: 'KN', o: [-6, -10] }, ph: ['무릎 벌리기', '잠깐', '모으기', '쉬기'] },
    hipabd: { view: 'f', act: ['gmedN'], mat: [50, 220], vb: '40 76 240 104', a: P(FLY, { KN: [210, 145], AN: [248, 146], KF: [210, 160], AF: [248, 163] }), b: { KN: [204.9, 124], AN: [237.8, 105] }, arrow: { k: 'AN', o: [8, 0], b: -8 }, ph: ['들기', '잠깐', '내리기', '쉬기'] },
    pfmt: { act: ['pfm'], props: [CHAIR], vb: '60 0 190 180', a: P(SIT), b: P(SIT, { S: [121, 75.5] }), arrowP: [[124, 142], [124, 130], 0], ph: ['조이기', '5~10초 버티기', '풀기', '같은 시간 쉬기'] },
    breath: { act: ['dia'], mat: [70, 190], vb: SV, a: P(SUP), b: P(SUP, { belly: 4 }), arrowP: [[150, 142], [150, 128], 0], ph: ['코로 들이쉬기', '잠깐', '입으로 내쉬기', '쉬기'] },
    pend: { loop: true, kind: 'relax', act: ['delt'], props: [{ t: 'table', x0: 206, x1: 262, y: 104 }], vb: '60 0 210 180', a: { S: [167, 71], H: [120, 88], neck: 10, crown: 22, AN: [126, 166], AF: [108, 166], WF: [214, 100], armN: 74 }, b: { armN: 106 }, arrowP: [[150, 140], [186, 140], 10], ph: ['힘 빼고 흔들기'] },
    tslide: { kind: 'stretch', act: ['lat'], props: [{ t: 'table', x0: 150, x1: 240, y: 100 }, CHAIR], vb: '60 0 200 180', a: P(SIT, { WN: [160, 96], WF: [156, 96] }), b: P(SIT, { S: [145, 83.7], WN: [196, 96], WF: [192, 96], neck: -60, crown: -60 }), arrow: { k: 'WN', o: [0, -10] }, ph: ['밀기', '잠깐', '돌아오기', '쉬기'] },
    er: { view: 'f', act: ['cuffN'], props: [{ t: 'anchor', x: 70, y: 72 }, { t: 'band', from: [70, 72], to: ['WN'] }], vb: '60 0 190 180', a: { view: 'f', S: [150, 40], H: [150, 90], neck: -90, crown: -90, KN: [158, 128], AN: [158, 166], KF: [142, 128], AF: [142, 166], EN: [163, 68], WN: [161, 73], EF: [137, 68], WF: [136, 93] }, b: { WN: [187, 70] }, arrow: { k: 'WN', o: [0, -10], b: 4 }, ph: ['바깥으로 돌리기', '잠깐', '돌아오기', '쉬기'] },
    ecc: { act: ['wext'], props: [{ t: 'table', x0: 140, x1: 178, y: 100 }, CHAIR, { t: 'dumb' }], vb: '80 30 160 145', a: P(SIT, { S: [130.4, 78.1], EN: [150, 96], WN: [175, 96], hN: -40, neck: -80, crown: -75 }), b: P(SIT, { S: [130.4, 78.1], EN: [150, 96], WN: [175, 96], hN: 50, neck: -80, crown: -75 }), arrow: { k: 'WN', o: [14, 0], b: -6 }, ph: ['3초 천천히 내리기', '잠깐', '다른 손으로 올리기', '쉬기'] },
    wstr: { kind: 'stretch', act: ['wext'], vb: '70 0 190 180', a: P(STAND, { WN: [203.7, 36.2], hN: 0, WF: [206, 31] }), b: P(STAND, { WN: [203.7, 36.2], hN: 70, WF: [210, 42] }), arrow: { k: 'WN', o: [16, 4], b: -6 }, ph: ['손목 굽히기', '30초 버티기', '풀기', '쉬기'] },
    wrom: { loop: true, act: ['wflex', 'wext'], props: [{ t: 'table', x0: 140, x1: 178, y: 100 }, CHAIR], vb: '80 30 160 145', a: P(SIT, { S: [130.4, 78.1], EN: [150, 96], WN: [175, 96], hN: -50, neck: -80, crown: -75 }), b: { hN: 50 }, arrowP: [[190, 82], [190, 112], -8], ph: ['위아래로 천천히'] },
    quad: { act: ['quad'], mat: [70, 190], props: [{ t: 'roll', c: [150, 166], r: 4 }], vb: '70 80 160 100', a: P(LONG, { AN: [186, 159] }), b: P(LONG, { AN: [188, 163] }), arrow: { k: 'KN', o: [0, -12] }, ph: ['무릎 누르기', '10초 버티기', '풀기', '쉬기'] },
    slr: { act: ['quad', 'ilio'], mat: [70, 200], vb: '40 60 240 120', a: P(SUP, { AN: [247.5, 163], fN: -90 }), b: P(SUP, { AN: [229.4, 110.2], fN: -90 }), arrow: { k: 'AN', o: [10, -6], b: -8 }, ph: ['들기', '잠깐', '내리기', '쉬기'] },
    heel: { act: ['ham'], mat: [70, 200], vb: '40 92 240 88', a: P(SUP, { AN: [247.5, 163], fN: -90, AF: [250, 164], fF: -90 }), b: P(SUP, { AN: [215, 166], fN: 0, AF: [250, 164], fF: -90 }), arrow: { k: 'AN', o: [0, -18] }, ph: ['굽히기', '잠깐', '펴기', '쉬기'] },
    sts: {
      act: ['quad', 'glute'], props: [CHAIR], vb: '60 -8 200 188',
      keys: [[0, P(SIT, { AN: [159, 166], AF: [155, 166], WN: [129, 85], WF: [127, 87] })], [.5, { H: [138, 118], S: [176, 86], WN: [175.5, 97], WF: [173, 99], neck: -50, crown: -60 }], [1, { H: [157, 88], S: [159, 38], WN: [166, 46], WF: [164, 48], neck: -90, crown: -90 }]],
      arrow: { k: 'H', o: [-14, 0], b: 10 }, ph: ['일어서기', '잠깐', '천천히 앉기', '쉬기']
    },
    msquat: { act: ['quad', 'glute'], vb: '60 0 210 180', a: { S: [151, 38], H: [150, 88], neck: -90, crown: -90, AN: [150, 166], AF: [146, 166], armN: 88, armF: 92 }, b: { S: [162, 58], H: [134, 101], neck: -72, crown: -82, AN: [150, 166], AF: [146, 166], armN: 2, armF: 5 }, arrow: { k: 'H', o: [-20, -6], b: 8 }, ph: ['앉기', '버티기', '일어서기', '쉬기'] },
    stepup: { act: ['quad', 'glute'], props: [{ t: 'box', x0: 158, x1: 206, y: 150 }], vb: '50 -18 220 196', a: P(STAND, { H: [139, 88], S: [140, 38], AN: [170, 144], AF: [138, 166] }), b: P(STAND, { H: [168, 66], S: [169, 16], AN: [170, 144], AF: [160, 140] }), arrow: { k: 'H', o: [-16, 0], b: 6 }, ph: ['올라서기', '잠깐', '내려오기', '쉬기'] },
    hfstr: { kind: 'stretch', act: ['ilio'], mat: [50, 190], vb: '50 20 210 160', a: { S: [142, 80], H: [140, 130], neck: -90, crown: -90, KN: [116, 163], AN: [78, 167], fN: 180, AF: [186, 166], WN: [150, 120], WF: [147, 121] }, b: { H: [147, 135], S: [149, 85], WN: [157, 125], WF: [154, 126] }, arrow: { k: 'H', o: [0, -14] }, ph: ['골반 밀기', '30초 버티기', '돌아오기', '쉬기'] },
    alpha: { loop: true, act: ['tib', 'calf'], mat: [70, 190], vb: '70 86 170 94', a: P(LONG, { fN: -125 }), b: P(LONG, { fN: -55 }), arrowP: [[178, 136], [204, 136], -8], ph: ['발끝으로 글자 쓰기'] },
    calf: { act: ['calf'], props: [{ t: 'wall', x: 206 }], vb: '60 -8 200 186', a: P(STAND, { WF: [203, 66] }), b: P(STAND, { H: [150, 78], S: [151, 28], AN: [150, 156], AF: [146, 156], fN: 35, fF: 35, WF: [203, 58] }), arrow: { k: 'H', o: [-18, 0] }, ph: ['뒤꿈치 들기', '잠깐', '내리기', '쉬기'] },
    bal: { act: ['gmed', 'calf'], vb: '60 0 200 180', a: P(STAND, { armN: 80, armF: 100 }), b: P(STAND, { AF: [168, 124], armN: 70, armF: 110 }), arrow: { k: 'AF', o: [12, 0] }, ph: ['한 발 들기', '30초 버티기', '내리기', '쉬기'] },
    cstr: { kind: 'stretch', act: ['calf'], props: [{ t: 'wall', x: 212 }], vb: '60 0 200 180', a: { S: [166, 51], H: [150, 98], neck: -78, crown: -80, AN: [112, 166], AF: [176, 166], WN: [208, 52], WF: [206, 54] }, b: { S: [173, 54], H: [157, 101], WN: [208, 56], WF: [206, 58] }, arrow: { k: 'H', o: [0, -14] }, ph: ['앞무릎 굽히기', '30초 버티기', '돌아오기', '쉬기'] },
    pfstr: { kind: 'stretch', act: ['pfas'], mat: [60, 200], vb: '70 80 170 100', a: P(LONG, { S: [142, 121.7], neck: -40, crown: -50, WN: [194, 146], WF: [140, 164], fN: -90 }), b: P(LONG, { S: [145, 125], neck: -38, crown: -48, WN: [189, 141], WF: [140, 164], fN: -115 }), arrow: { k: 'WN', o: [6, -10], b: 6 }, ph: ['발가락 당기기', '10초 버티기', '풀기', '쉬기'] },
    towel: { act: ['footin'], props: [CHAIR, { t: 'towel', x: [178, 160], w: 34 }], vb: '60 0 200 180', a: P(SIT, { fN: 0 }), b: P(SIT, { fN: -8 }), arrowP: [[214, 160], [190, 160], 0], ph: ['발가락으로 끌어오기', '잠깐', '펴기', '쉬기'] }
  };

  /* ---------- 준비: 키프레임 · 화살표 · 보이는 범위 ---------- */
  Object.keys(EXM).forEach(function (id) {
    var ex = EXM[id];
    if (!ex.keys) ex.keys = [[0, ex.a], [1, ex.b]];
    var acc = {}; ex.keys = ex.keys.map(function (kf) { acc = P(acc, kf[1]); return [kf[0], acc]; });
    if (ex.view === 'f') ex.keys.forEach(function (kf) { kf[1].view = 'f'; });
    ex.vbA = (ex.vb || '0 0 300 186').split(' ').map(Number);
    var j0 = joints(ex.keys[0][1]), j1 = joints(ex.keys[ex.keys.length - 1][1]);
    if (ex.arrowP) ex.arrA = ex.arrowP;
    else if (ex.arrow) ex.arrA = [add(j0[ex.arrow.k], ex.arrow.o), add(j1[ex.arrow.k], ex.arrow.o), ex.arrow.b || 0];
    else ex.arrA = [[0, 0], [0, 0], 0];
  });
  function poseAt(ex, k) {
    var K = ex.keys, i;
    for (i = 1; i < K.length; i++) if (k <= K[i][0] || i === K.length - 1) { var t = (k - K[i - 1][0]) / ((K[i][0] - K[i - 1][0]) || 1); return mixPose(K[i - 1][1], K[i][1], Math.min(1, Math.max(0, t))); }
    return K[0][1];
  }

  /* ---------- 시간 ---------- */
  var T1 = 1.4, T2 = 1.4, T3 = 1.4, T4 = .9, TT = T1 + T2 + T3 + T4;
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function prog(ex, t) {
    if (ex.loop) return .5 - .5 * Math.cos(t / 1.3 * Math.PI);
    t = t % TT; if (t < T1) return ease(t / T1); if (t < T1 + T2) return 1; if (t < T1 + T2 + T3) return 1 - ease((t - T1 - T2) / T3); return 0;
  }
  function phaseIdx(ex, t) { if (ex.loop) return 0; t = t % TT; return t < T1 ? 0 : t < T1 + T2 ? 1 : t < T1 + T2 + T3 ? 2 : 3; }

  /* ---------- 화면 ---------- */
  var VKEY = 'ggobugi_exfig_view', MODES = [['bone', '뼈'], ['muscle', '근육'], ['person', '사람']], perCard = {};
  function gview() { try { var v = localStorage.getItem(VKEY); if (v === 'bone' || v === 'muscle' || v === 'person') return v; } catch (e) { } return 'person'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var DEFS = '<defs><filter id="qfGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="qfSoft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="2"/></filter>' +
    '<linearGradient id="qfShirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8ecf2"/></linearGradient>' +
    '<linearGradient id="qfFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e8ef"/><stop offset="1" stop-color="#f3f5f9" stop-opacity="0"/></linearGradient></defs>';
  function ensureDefs() {
    if (document.getElementById('qfDefs')) return;
    var d = document.createElement('div'); d.id = 'qfDefs'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = '<svg width="0" height="0">' + DEFS + '</svg>'; document.body.appendChild(d);
  }
  function chips(ex) {
    var K = KIND[ex.kind || 'str'], seen = {};
    return ex.act.map(function (k) { var n = MNAME[baseName(k)]; if (seen[n]) return ''; seen[n] = 1; return '<span class="q-figchip ' + (ex.kind || 'str') + '">' + K.chip + ' · ' + n + '</span>'; }).join('') + (ex.note ? '<span class="q-figchip dim">' + esc(ex.note) + '</span>' : '');
  }
  function card(id) {
    var ex = EXM[id]; if (!ex) return '';
    ensureDefs();
    var v = perCard[id] || gview();
    return '<div class="q-fig" data-fig="' + id + '"><div class="q-figseg" role="group" aria-label="그림 바꾸기">' +
      MODES.map(function (m) { return '<button type="button" data-figv="' + m[0] + '" class="' + (m[0] === v ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<svg viewBox="' + ex.vbA.join(' ') + '" role="img" aria-label="' + esc(id) + ' 운동 그림">' + scene(ex, v, 1) + '</svg>' +
      '<div class="q-figph">' + ex.ph.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div><div class="q-figchips">' + chips(ex) + '</div></div>';
  }
  function allSeg() {
    var v = gview();
    return '<div class="q-figseg all" role="group" aria-label="운동 그림 전체 바꾸기"><small>그림 전체</small>' + MODES.map(function (m) { return '<button type="button" data-figall="' + m[0] + '" class="' + (m[0] === v ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>';
  }
  function still(id, mode) {
    var ex = EXM[id]; if (!ex) return '';
    return '<svg viewBox="' + ex.vbA.join(' ') + '" xmlns="http://www.w3.org/2000/svg" style="width:220px;height:auto;flex:none">' + DEFS + scene(ex, mode || gview(), 1) + '</svg>';
  }
  function mark(root, attr, v) { root.querySelectorAll('[' + attr + ']').forEach(function (b) { b.classList.toggle('on', b.getAttribute(attr) === v); }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-figv],[data-figall]'); if (!b) return;
    if (b.hasAttribute('data-figall')) {
      var v = b.getAttribute('data-figall');
      try { localStorage.setItem(VKEY, v); } catch (x) { }
      perCard = {};
      document.querySelectorAll('.q-fig').forEach(function (c) { mark(c, 'data-figv', v); });
      document.querySelectorAll('.q-figseg.all').forEach(function (c) { mark(c, 'data-figall', v); });
    } else {
      var c = b.closest('.q-fig'), id = c.getAttribute('data-fig'); perCard[id] = b.getAttribute('data-figv'); mark(c, 'data-figv', perCard[id]);
    }
  });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
  function frame(now) {
    var t = (now - t0) / 1000, vh = window.innerHeight;
    var figs = document.querySelectorAll('.q-fig');
    for (var i = 0; i < figs.length; i++) {
      var c = figs[i], r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh || !r.width) continue;
      var id = c.getAttribute('data-fig'), ex = EXM[id]; if (!ex) continue;
      var k = reduce ? 1 : prog(ex, t), v = perCard[id] || gview(), ph = phaseIdx(ex, t);
      c.querySelector('svg').innerHTML = scene(ex, v, k);
      var sp2 = c.querySelectorAll('.q-figph span'); for (var j = 0; j < sp2.length; j++) sp2[j].classList.toggle('on', j === ph);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.GGQ_FIG = { has: function (id) { return !!EXM[id]; }, card: card, allSeg: allSeg, still: still, view: gview, ids: function () { return Object.keys(EXM); }, _scene: scene, _ex: EXM };
})();
