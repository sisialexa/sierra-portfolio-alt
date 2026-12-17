// Plumbob Catch: a tiny retro arcade game that lives on the arcade cabinet in the hero.
// The 3D side (site.js) shows this canvas on the cabinet's screen and opens it full-size when clicked.
(function () {
  var W = 132, H = 114, GROUND = 103;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d'); g.imageSmoothingEnabled = false;

  // ---------- palette ----------
  var C = { bg: '#0B0F1A', bg2: '#101729', grid: '#162038', star: '#33405F', txt: '#F4F1EA', dim: '#7C88A6', o: '#FF6A13',
    g1: '#A6F04A', g2: '#4CC92E', g3: '#2A9A22', g4: '#17631A', y1: '#FFF1A0', y2: '#FFD23F', y3: '#E0A100', y4: '#9C6400',
    r1: '#FF5C5C', r2: '#C81E3A', k: '#14141A', w: '#F4F1EA', w2: '#C9C6BE', gr: '#B8B4AA', br: '#6B3E1F', st: '#9AA4BC',
    h: '#1A1113', h2: '#3A2A2E', s: '#8B5A3C', s2: '#6E432B', e: '#111111', m: '#B5504F', p: '#2A2A34', f: '#0A0A0C' };

  // ---------- 3x5 pixel font ----------
  var F = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    '!': '010010010000010', ':': '000010000010000', '-': '000000111000000', '+': '000010111010000', '.': '000000000000010', '/': '001001010100100', '<': '001010100010001', '>': '100010001010100', "'": '010010000000000', '?': '110001010000010', '=': '000111000111000', ',': '000000000010100' };
  function tw(s, sc) { return s.length * 4 * (sc || 1) - (sc || 1); }
  function txt(s, x, y, col, sc, al) { s = String(s).toUpperCase(); sc = sc || 1; if (al === 'c') x = Math.round(x - tw(s, sc) / 2); else if (al === 'r') x = Math.round(x - tw(s, sc)); g.fillStyle = col;
    for (var i = 0; i < s.length; i++) { var gl = F[s[i]]; if (gl) for (var k = 0; k < 15; k++) if (gl[k] === '1') g.fillRect(x + (k % 3) * sc, y + ((k / 3) | 0) * sc, sc, sc); x += 4 * sc; } }
  function txtS(s, x, y, col, sc, al) { txt(s, x + (sc || 1), y + (sc || 1), C.k, sc, al); txt(s, x, y, col, sc, al); }

  // ---------- sprites ----------
  function spr(rows, pal) { var c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; var x = c.getContext('2d');
    rows.forEach(function (r, y) { for (var i = 0; i < r.length; i++) { var k = r[i]; if (k !== '.' && pal[k]) { x.fillStyle = pal[k]; x.fillRect(i, y, 1, 1); } } }); return c; }
  var BOB = ['...a...', '..aab..', '..aab..', '.aaabb.', '.aaabb.', 'aaaabbb', '.cccdd.', '.cccdd.', '..ccd..', '..ccd..', '...c...'];
  var SP = {
    green: spr(BOB, { a: C.g1, b: C.g2, c: C.g3, d: C.g4 }),
    gold: spr(BOB, { a: C.y1, b: C.y2, c: C.y3, d: C.y4 }),
    bug: spr(['..k...k..', '...kkk...', '.rrrkrrr.', 'krwrkrwrk', '.rrrkrrr.', 'krrrkrrrk', '..rrkrr..'], { k: C.k, r: C.r1, w: C.w }),
    note: spr(['wwwwww..', 'wwwwwgg.', 'wrrrrwgg', 'wwwwwwww', 'wrrrwrrw', 'wwwwwwww', 'wrrrrrww', 'wwwwwwww', 'wwwwwwww'], { w: C.w, r: C.r1, g: C.gr }),
    coffee: spr(['.s..s...', '..s..s..', '........', 'wwwwww..', 'wbbbbwww', 'oooooo.w', 'wwwwwwww', '.wwwwww.', '..wwww..'], { s: C.st, w: C.w, b: C.br, o: C.o }),
    mini: spr(['.a.', 'abb', '.c.'], { a: C.g1, b: C.g2, c: C.g3 }),
    time: spr(['yyyyyyy', '.wsssw.', '..wsw..', '...s...', '..w.w..', '.w.s.w.', '.wsssw.', 'yyyyyyy'], { y: '#C47A2C', w: '#9AD7FF', s: C.y2 })
  };
  var SIER = ['...hhhhhh...', '..hhhHhhhh..', '.hhhhhhhhhh.', '.hhssssssshh', 'hhsessssesh.', 'hhsssmmssshh', '.hhssssssshh', 'hh.wwwwww.hh', 'h.swwwwwws.h', '..swwWWwws..', '..s.wwww.s..', '....pppp....', '....pppp....'];
  var SPAL = { h: C.h, H: C.h2, s: C.s, S: C.s2, e: C.e, m: C.m, w: C.w, W: C.w2, p: C.p, f: C.f };
  var PL = [spr(SIER.concat(['....p..p....', '....p..p....', '...ff..ff...']), SPAL), spr(SIER.concat(['...p....p...', '...p.....p..', '..ff.....ff.']), SPAL), spr(SIER.concat(['....p..p....', '.....p.p....', '....ff.ff...']), SPAL)];
  var CATCH = spr(['s..hhhhhh..s', 's.hhhHhhhh.s', 'shhhhhhhhhhs', 'shhssssssshs', 'hhsessssesh.', 'hhsssmmssshh', '.hhssssssshh', 'hh.wwwwww.hh', 'h..wwwwww..h', '...wwWWww...', '....wwww....', '....pppp....', '....pppp....', '....p..p....', '....p..p....', '...ff..ff...'], SPAL);

  // ---------- sound (tiny bleeps; muted until the player opens the game) ----------
  var AC = null, muted = false; try { muted = localStorage.getItem('sm-arcade-mute') === '1'; } catch (e) {}
  function beep(f, d, type, v, f2) { if (muted || !AC) return; try { var o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime; o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime((v || 0.05), t); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) {} }
  var SFX = { catch: function (n) { beep(660 + Math.min(n, 12) * 40, 0.08, 'square', 0.04); }, gold: function () { beep(880, 0.07); setTimeout(function () { beep(1320, 0.12); }, 70); }, bug: function () { beep(180, 0.25, 'sawtooth', 0.05, 70); },
    slow: function () { beep(400, 0.35, 'triangle', 0.06, 120); }, fast: function () { beep(300, 0.25, 'triangle', 0.06, 900); }, miss: function () { beep(140, 0.1, 'square', 0.03); }, tick: function () { beep(520, 0.06, 'square', 0.035); }, time: function () { [660, 880, 1100].forEach(function (f, i) { setTimeout(function () { beep(f, 0.08, 'triangle', 0.05); }, i * 60); }); }, go: function () { beep(1040, 0.2, 'square', 0.045); }, end: function () { [784, 659, 523, 392].forEach(function (f, i) { setTimeout(function () { beep(f, 0.14, 'square', 0.045); }, i * 120); }); } };

  // ---------- game state ----------
  var ROUND = 30, best = 0; try { best = +localStorage.getItem('sm-arcade-best') || 0; } catch (e) {}
  var S = { mode: 'attract', t: 0, px: W / 2, vx: 0, dir: 0, frame: 0, ft: 0, items: [], pops: [], spawnT: 0, score: 0, streak: 0, bestStreak: 0, left: ROUND, slowT: 0, fastT: 0, shake: 0, flash: 0, catchT: 0, cd: 0, newBest: false, open: false, aiT: 0, target: null, keys: {}, stars: [] };
  for (var i = 0; i < 28; i++) S.stars.push([Math.random() * W, Math.random() * (GROUND - 20) + 14, Math.random()]);
  function reset() { S.items = []; S.pops = []; S.score = 0; S.streak = 0; S.bestStreak = 0; S.left = ROUND; S.slowT = 0; S.fastT = 0; S.spawnT = 0.4; S.px = W / 2; S.newBest = false; S.target = null; }
  function start() { reset(); S.mode = 'count'; S.cd = 3.2; S.lastCd = 4; }
  function pick(play) { var r = Math.random(); if (!play) return r < 0.8 ? 'green' : r < 0.9 ? 'gold' : 'bug'; return r < 0.58 ? 'green' : r < 0.64 ? 'gold' : r < 0.8 ? 'bug' : r < 0.87 ? 'note' : r < 0.94 ? 'coffee' : 'time'; }
  function spawn(play) { var k = pick(play), sp = SP[k], prog = play ? 1 - S.left / ROUND : 0.2; S.items.push({ k: k, x: 6 + Math.random() * (W - 12 - sp.width), y: 12 - sp.height, vy: (26 + prog * 35 + Math.random() * 13) * (k === 'gold' ? 1.25 : 1), w: sp.width, h: sp.height, wob: Math.random() * 6 }); }
  function pop(s, x, y, col) { S.pops.push({ s: s, x: x, y: y, col: col, t: 0 }); }
  function mult() { return S.streak >= 10 ? 3 : S.streak >= 5 ? 2 : 1; }

  function update(dt) {
    S.t += dt; S.shake = Math.max(0, S.shake - dt); S.flash = Math.max(0, S.flash - dt); S.catchT = Math.max(0, S.catchT - dt);
    S.stars.forEach(function (s) { s[2] = (s[2] + dt * 0.4) % 1; });
    var playing = S.mode === 'play', demo = S.mode === 'attract' || S.mode === 'over' || S.mode === 'count';
    if (S.mode === 'count') { S.cd -= dt; var n = Math.ceil(S.cd - 0.2); if (n !== S.lastCd && n > 0) { S.lastCd = n; SFX.tick(); } if (S.cd <= 0.2 && S.lastCd !== 0) { S.lastCd = 0; SFX.go(); } if (S.cd <= 0) { S.mode = 'play'; S.items = []; } }
    if (playing) { S.left -= dt; S.slowT = Math.max(0, S.slowT - dt); S.fastT = Math.max(0, S.fastT - dt); if (S.left <= 0) { S.left = 0; S.mode = 'over'; S.overT = 0; S.items = []; if (S.score > best) { best = S.score; S.newBest = true; try { localStorage.setItem('sm-arcade-best', best); } catch (e) {} } SFX.end(); } }
    if (S.mode === 'over') S.overT += dt;
    // movement
    var sp = 72 * (S.slowT > 0 ? 0.45 : 1) * (S.fastT > 0 ? 1.65 : 1), want = 0;
    if (playing) { var kd = (S.keys.r ? 1 : 0) - (S.keys.l ? 1 : 0); if (kd) { want = kd; S.target = null; } else if (S.target != null) { var d = S.target - S.px; want = Math.abs(d) < 1.5 ? 0 : d > 0 ? 1 : -1; if (Math.abs(d) < sp * dt) { S.px = S.target; want = 0; } } }
    else if (S.mode === 'attract') { S.aiT -= dt; var tgt = null, by = -1; S.items.forEach(function (it) { if (it.k !== 'bug' && it.y > by && it.y < GROUND - 10) { by = it.y; tgt = it.x + it.w / 2; } }); if (tgt != null) { var d2 = tgt - S.px; want = Math.abs(d2) < 2 ? 0 : d2 > 0 ? 1 : -1; } sp = 54; }
    S.px = Math.max(8, Math.min(W - 8, S.px + want * sp * dt)); S.dir = want;
    if (want) { S.ft += dt; if (S.ft > 0.12) { S.ft = 0; S.frame = S.frame === 1 ? 2 : 1; } } else S.frame = 0;
    // spawning
    if (playing || S.mode === 'attract') { S.spawnT -= dt; if (S.spawnT <= 0) { spawn(playing); var prog = playing ? 1 - S.left / ROUND : 0; S.spawnT = playing ? 0.62 - prog * 0.32 + Math.random() * 0.18 : 0.8 + Math.random() * 0.6; } }
    // items
    var top = GROUND - 16, L = S.px - 6, R = S.px + 6;
    for (var i = S.items.length - 1; i >= 0; i--) { var it = S.items[i]; it.y += it.vy * dt * (S.mode === 'over' ? 0 : 1);
      if (it.y + it.h >= top + 2 && it.y < GROUND - 4 && it.x + it.w > L && it.x < R) { S.items.splice(i, 1); if (playing) hit(it); else S.catchT = 0.18; continue; }
      if (it.y > GROUND) { S.items.splice(i, 1); if (playing && it.k === 'green') { S.streak = 0; pop('MISS', it.x + 3, GROUND - 8, C.dim); SFX.miss(); } } }
    for (var j = S.pops.length - 1; j >= 0; j--) { S.pops[j].t += dt; S.pops[j].y -= dt * 14; if (S.pops[j].t > 0.9) S.pops.splice(j, 1); }
  }
  function hit(it) { var x = it.x + it.w / 2, y = it.y;
    if (it.k === 'green') { S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); var m = mult(); S.score += m; S.catchT = 0.18; pop('+' + m, x, y, C.g1); SFX.catch(S.streak); if (S.streak === 5 || S.streak === 10) pop('COMBO X' + mult() + '!', S.px, GROUND - 30, C.o); }
    else if (it.k === 'gold') { S.streak++; S.score += 5; S.catchT = 0.25; S.flash = 0.15; pop('+5!', x, y, C.y2); SFX.gold(); }
    else if (it.k === 'bug') { S.score = Math.max(0, S.score - 1); S.streak = 0; S.shake = 0.3; pop('BUG! -1', x, y, C.r1); SFX.bug(); }
    else if (it.k === 'note') { S.slowT = 2; S.fastT = 0; pop('REVISIONS...', S.px, GROUND - 30, C.w); SFX.slow(); }
    else if (it.k === 'coffee') { S.fastT = 3; S.slowT = 0; pop('CAFFEINATED!', S.px, GROUND - 30, C.o); SFX.fast(); }
    else if (it.k === 'time') { S.left = Math.min(S.left + 5, ROUND + 15); S.flash = 0.1; pop('+5 SEC!', x, y, '#9AD7FF'); SFX.time(); } }

  function rank(s) { return s >= 30 ? 'PLUMBOB LEGEND' : s >= 20 ? 'PRO DESIGNER' : s >= 10 ? 'RISING STAR' : 'NEWBIE SIM'; }

  function draw() {
    var sx = S.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0; g.save(); g.translate(sx, 0);
    g.fillStyle = C.bg; g.fillRect(-4, 0, W + 8, H);
    // stars + horizon grid
    S.stars.forEach(function (s) { g.fillStyle = s[2] < 0.5 ? C.star : C.grid; g.fillRect(s[0] | 0, s[1] | 0, 1, 1); });
    g.fillStyle = C.bg2; g.fillRect(-4, GROUND, W + 8, H - GROUND);
    g.fillStyle = C.g4; g.fillRect(-4, GROUND, W + 8, 1); g.fillStyle = C.grid; for (var x = -4 + ((S.t * 10) % 8); x < W + 4; x += 8) g.fillRect(x | 0, GROUND + 3, 4, 1);
    // items
    S.items.forEach(function (it) { var yy = Math.round(it.y), xx = Math.round(it.x + (it.k === 'note' ? Math.sin(S.t * 6 + it.wob) * 1.5 : 0)); if (it.k === 'gold' && ((S.t * 8) | 0) % 2) { g.fillStyle = C.y1; g.fillRect(xx - 1, yy + 5, 1, 1); g.fillRect(xx + it.w, yy + 3, 1, 1); } g.drawImage(SP[it.k], xx, yy); });
    // player
    var pimg = S.catchT > 0 ? CATCH : PL[S.frame], px = Math.round(S.px - 6), py = GROUND - 16, flick = S.slowT > 0 && ((S.t * 10) | 0) % 2;
    g.globalAlpha = flick ? 0.6 : 1; g.save(); if (S.dir < 0) { g.translate(px + 12, py); g.scale(-1, 1); g.drawImage(pimg, 0, 0); } else g.drawImage(pimg, px, py); g.restore(); g.globalAlpha = 1;
    g.drawImage(SP.mini, Math.round(S.px - 1.5), py - 6 + Math.round(Math.sin(S.t * 4))); // her own plumbob
    if (S.fastT > 0) { g.fillStyle = C.o; for (var k = 0; k < 3; k++) g.fillRect(Math.round(S.px - (S.dir || 1) * (9 + k * 3)), py + 6 + k * 3, 2, 1); }
    // pops
    S.pops.forEach(function (p) { if (p.t < 0.75 || ((p.t * 20) | 0) % 2) txtS(p.s, p.x, Math.round(p.y), p.col, 1, 'c'); });
    g.restore();
    if (S.flash > 0) { g.fillStyle = 'rgba(255,230,140,' + (S.flash * 2) + ')'; g.fillRect(0, 0, W, H); }
    // HUD / screens
    if (S.mode === 'attract') {
      g.fillStyle = 'rgba(11,15,26,.6)'; g.fillRect(0, 15, W, 41);
      txtS('PLUMBOB', W / 2, 19, C.g1, 3, 'c'); txtS('CATCH', W / 2, 38, C.w, 3, 'c');
      if (((S.t * 2) | 0) % 2 === 0) txtS(S.open ? 'PRESS SPACE OR TAP' : 'CLICK TO PLAY', W / 2, 63, C.o, 1, 'c');
      txt(best ? 'BEST ' + best : 'BY SIERRA MCRAY', W / 2, 5, C.dim, 1, 'c');
    } else if (S.mode === 'count') { var n = Math.ceil(S.cd - 0.2); txtS(n > 0 ? String(n) : 'GO!', W / 2, 34, n > 0 ? C.w : C.g1, 4, 'c'); txtS('CATCH THE PLUMBOBS!', W / 2, 62, C.g1, 1, 'c'); txt('AVOID BUGS', W / 2, 71, C.r1, 1, 'c'); txt('HOURGLASS +5 SEC', W / 2, 80, '#9AD7FF', 1, 'c'); }
    if (S.mode === 'play' || S.mode === 'count') {
      txtS('SCORE ' + S.score, 5, 5, C.w, 1); var secs = Math.ceil(S.left); txtS(String(secs), W - 5, 5, secs <= 5 && ((S.t * 4) | 0) % 2 ? C.r1 : C.w, 1, 'r');
      g.fillStyle = C.grid; g.fillRect(5, 12, W - 10, 2); g.fillStyle = S.left <= 5 ? C.r1 : C.g2; g.fillRect(5, 12, Math.round((W - 10) * Math.min(1, S.left / ROUND)), 2);
      if (mult() > 1) txtS('X' + mult(), W / 2, 5, C.o, 1, 'c');
      if (S.slowT > 0) txt('SLOW', 5, 18, C.dim, 1); if (S.fastT > 0) txt('FAST', 5, 18, C.o, 1);
    }
    if (S.mode === 'over') {
      g.fillStyle = 'rgba(11,15,26,.82)'; g.fillRect(8, 7, W - 16, 98); g.fillStyle = C.g2; g.fillRect(8, 7, W - 16, 1); g.fillRect(8, 104, W - 16, 1);
      txtS("TIME'S UP!", W / 2, 12, C.w, 2, 'c'); txtS(String(S.score), W / 2, 27, C.g1, 4, 'c'); txt('PLUMBOBS', W / 2, 49, C.dim, 1, 'c');
      txtS(rank(S.score), W / 2, 59, C.o, 1, 'c');
      if (S.newBest) { if (((S.t * 3) | 0) % 2 === 0) txtS('NEW BEST!', W / 2, 69, C.y2, 1, 'c'); } else txt('BEST ' + best, W / 2, 69, C.dim, 1, 'c');
      txt('BEST STREAK ' + S.bestStreak, W / 2, 78, C.dim, 1, 'c');
      if (S.overT > 1 && ((S.t * 2) | 0) % 2 === 0) txtS('SPACE OR TAP: AGAIN', W / 2, 93, C.w, 1, 'c');
    }
    // scanlines
    g.fillStyle = 'rgba(0,0,0,.14)'; for (var y = 1; y < H; y += 2) g.fillRect(0, y, W, 1);
  }

  var last = 0;
  function tick(now) { now = now || performance.now(); var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; update(dt); draw(); return cv; }

  // ---------- input (only while open) ----------
  function key(e, down) { if (!S.open) return; var k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { S.keys.l = down; e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { S.keys.r = down; e.preventDefault(); }
    else if (down && (k === ' ' || k === 'Enter')) { e.preventDefault(); act(); }
    else if (down && k === 'Escape') { e.preventDefault(); if (API.onExit) API.onExit(); }
    else if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'PageDown' || k === 'PageUp') e.preventDefault(); }
  window.addEventListener('keydown', function (e) { key(e, true); }); window.addEventListener('keyup', function (e) { key(e, false); });
  function act() { if (S.mode === 'attract' || (S.mode === 'over' && S.overT > 0.8)) start(); }
  function pointer(e, el) { var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; return x; }
  function bindCanvas(el) { var down = false;
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); down = true; try { el.setPointerCapture(e.pointerId); } catch (er) {} if (S.mode !== 'play') { act(); return; } S.target = Math.max(8, Math.min(W - 8, pointer(e, el))); });
    el.addEventListener('pointermove', function (e) { if (S.mode !== 'play') return; if (down || e.pointerType === 'mouse') S.target = Math.max(8, Math.min(W - 8, pointer(e, el))); });
    el.addEventListener('pointerup', function () { down = false; }); el.addEventListener('pointercancel', function () { down = false; }); }

  var API = window.smArcade = { canvas: cv, W: W, H: H, tick: tick, bindCanvas: bindCanvas, onExit: null,
    open: function () { S.open = true; S.keys = {}; if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } else if (AC.state === 'suspended') try { AC.resume(); } catch (e) {} if (S.mode === 'over') S.mode = 'attract'; },
    close: function () { S.open = false; S.keys = {}; S.target = null; if (S.mode !== 'attract') { S.mode = 'attract'; reset(); } },
    start: start, isOpen: function () { return S.open; },
    muted: function () { return muted; }, setMuted: function (v) { muted = !!v; try { localStorage.setItem('sm-arcade-mute', muted ? '1' : '0'); } catch (e) {} } };
})();
