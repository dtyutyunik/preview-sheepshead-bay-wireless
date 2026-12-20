/* Open now badge and today's row, in New York time. The hours table reads fine without this script. */
(function () {
  // Minutes from midnight per weekday (0 = Sunday). null = closed.
  var HOURS = { 0: null, 1: [600, 1080], 2: [600, 1080], 3: [600, 1080], 4: [600, 1080], 5: [600, 1080], 6: [660, 900] };
  var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function clock(m) { var h = Math.floor(m / 60), mm = m % 60; var ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (mm ? ':' + String(mm).padStart(2, '0') : '') + ap; }

  function nowInNewYork() {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ''; };
    return { day: DAYS[get('weekday')], minutes: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  }

  function nextOpening(n) {
    var today = HOURS[n.day];
    if (today && n.minutes < today[0]) return 'opens ' + clock(today[0]);
    for (var i = 1; i <= 7; i++) {
      var d = (n.day + i) % 7;
      if (HOURS[d]) return 'opens ' + (i === 1 ? 'tomorrow' : NAMES[d]) + ' ' + clock(HOURS[d][0]);
    }
    return '';
  }

  function update() {
    var n = nowInNewYork();
    var h = HOURS[n.day];
    var open = !!h && n.minutes >= h[0] && n.minutes < h[1];
    var text = open ? 'Open now, until ' + clock(h[1]) : 'Closed now, ' + nextOpening(n);
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.textContent = text;
      el.classList.toggle('tag--in', open);
      el.classList.toggle('tag--out', !open);
      el.hidden = false;
    });
    document.querySelectorAll('tr[data-day]').forEach(function (row) {
      var isToday = Number(row.getAttribute('data-day')) === n.day;
      row.classList.toggle('is-today', isToday);
      if (isToday) row.setAttribute('aria-current', 'date'); else row.removeAttribute('aria-current');
    });
  }

  update();
  setInterval(update, 60000);
})();

/* Signature: a sprite-stacked device (an illustration of a generic phone or tablet).
   The device is drawn as a stack of flat slices, bottom to top, each rotated by the same angle,
   squashed for the camera pitch and lifted one art pixel. Drag or arrow keys turn it.
   Without this script a flat drawing shows instead. */
(function () {
  var root = document.querySelector('.spin');
  if (!root) return;
  var stage = root.querySelector('.spin__stage');
  var canvas = root.querySelector('.spin__canvas');
  var ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var BW = canvas.width, BH = canvas.height;
  var SQUASH = 0.62, SPACING = 1;
  var img = ctx.createImageData(BW, BH);
  var buf = new Uint32Array(img.data.buffer);
  var mask = new Uint8Array(BW * BH);

  // palette from the page tokens, resolved to RGBA through a 1px canvas
  var probe = document.createElement('canvas'); probe.width = probe.height = 1;
  var pctx = probe.getContext('2d', { willReadFrequently: true });
  var css = getComputedStyle(document.documentElement);
  function rgba(token, alpha) {
    pctx.clearRect(0, 0, 1, 1);
    pctx.fillStyle = css.getPropertyValue(token).trim() || '#000';
    pctx.fillRect(0, 0, 1, 1);
    var d = pctx.getImageData(0, 0, 1, 1).data;
    return ((alpha == null ? 255 : alpha) << 24) | (d[2] << 16) | (d[1] << 8) | d[0];
  }
  var P = [0,
    rgba('--color-ink-2'),      // 1 back panel
    rgba('--color-ink'),        // 2 side, dark
    rgba('--color-muted'),      // 3 side, mid
    rgba('--color-rule'),       // 4 side, lit / rim
    rgba('--color-ink'),        // 5 screen
    rgba('--color-ink-2'),      // 6 screen glare
    rgba('--color-ink'),        // 7 port
    rgba('--color-accent'),     // 8 lit part
    rgba('--color-accent-soft'),// 9 lit screen
    rgba('--color-muted'),      // 10 camera dot
    rgba('--color-paper-3')     // 11 rim highlight
  ];
  var OUTLINE = rgba('--color-ink');
  var SHADOW = rgba('--color-rule');
  var SIDE = 20; // marker: side pixel, shaded at draw time from its facing

  var DEVICES = {
    phone: { W: 40, H: 80, R: 8, count: 10, bezel: 2, battery: [9, 30, 22, 40], port: 4 },
    tablet: { W: 58, H: 80, R: 7, count: 8, bezel: 5, battery: [10, 30, 38, 36], port: 4 }
  };
  var dev, slices, normals, part = null, pinned = null;

  function inRound(x, y, W, H, R) {
    var cx = Math.min(Math.max(x + 0.5, R), W - R), cy = Math.min(Math.max(y + 0.5, R), H - R);
    var dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    return dx * dx + dy * dy <= R * R;
  }

  function build() {
    var d = dev, W = d.W, H = d.H, n = d.count;
    var inside = new Uint8Array(W * H), edge = new Uint8Array(W * H);
    normals = new Float32Array(W * H * 2);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) inside[y * W + x] = inRound(x, y, W, H, d.R) ? 1 : 0;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var i = y * W + x;
      if (!inside[i]) continue;
      var e = x === 0 || y === 0 || x === W - 1 || y === H - 1 || !inside[i - 1] || !inside[i + 1] || !inside[i - W] || !inside[i + W];
      edge[i] = e ? 1 : 0;
      if (e) {
        // outward normal of the rounded rectangle at this pixel
        var cx = Math.min(Math.max(x + 0.5, d.R), W - d.R), cy = Math.min(Math.max(y + 0.5, d.R), H - d.R);
        var nx = x + 0.5 - cx, ny = y + 0.5 - cy, l = Math.hypot(nx, ny);
        if (l < 0.01) { nx = x < W / 2 ? -1 : 1; ny = 0; l = 1; if (y === 0 || y === H - 1) { nx = 0; ny = y === 0 ? -1 : 1; } }
        normals[i * 2] = nx / l; normals[i * 2 + 1] = ny / l;
      }
    }
    var b = d.battery, mid = W / 2;
    slices = [];
    for (var z = 0; z < n; z++) {
      var s = new Uint8Array(W * H);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        i = y * W + x;
        if (!inside[i]) continue;
        var v;
        if (z < 2) v = 1;
        else if (z < n - 1) {
          v = edge[i] ? (z === n - 2 ? 11 : SIDE) : 1;
          // charging port: a slot in the bottom edge, middle slices
          if (edge[i] && y === H - 1 && Math.abs(x + 0.5 - mid) <= d.port && z >= 3 && z <= n - 4) v = part === 'port' ? 8 : 7;
          // side buttons
          if (edge[i] && x === 0 && y >= 16 && y <= 26 && z >= 4 && z <= n - 3) v = 4;
        } else {
          var inScreen = x >= d.bezel && x < W - d.bezel && y >= d.bezel + 2 && y < H - d.bezel - 2 && inRound(x - d.bezel, y - d.bezel - 2, W - 2 * d.bezel, H - 2 * d.bezel - 4, Math.max(2, d.R - d.bezel));
          v = edge[i] ? 11 : inScreen ? 5 : 2;
          if (inScreen) {
            var g = (x * 0.9 + y * 0.45) % 26;
            if (g > 4 && g < 8) v = 6;
            if (part === 'screen') v = (g > 4 && g < 8) ? 8 : 9;
            if (part === 'battery') {
              var bx0 = b[0], by0 = b[1], bx1 = b[0] + b[2] - 1, by1 = b[1] + b[3] - 1;
              var onB = x >= bx0 && x <= bx1 && y >= by0 && y <= by1;
              var rim = onB && (x === bx0 || x === bx1 || y === by0 || y === by1);
              var tab = y === by0 - 1 && Math.abs(x + 0.5 - mid) <= 3;
              if (rim || tab) v = 8; else if (onB && (x + y) % 2 === 0) v = 8; else if (onB) v = 5;
            }
          }
          if (!inScreen && !edge[i] && Math.abs(x + 0.5 - mid) <= 1 && y >= 1 && y <= d.bezel + 1) v = 10;
        }
        s[i] = v;
      }
      slices.push(s);
    }
  }

  var turn = -0.55, vel = 0, target = null, dragging = false, scale = 3;
  var anchors = function () {
    var d = dev;
    return {
      screen: [d.W / 2, d.H * 0.17, d.count, 0, 0],
      battery: [d.battery[0] + d.battery[2] / 2, d.battery[1] + d.battery[3] / 2, d.count, 0, 0],
      port: [d.W / 2, d.H - 0.5, d.count / 2, 0, 1]
    };
  };

  function render() {
    var d = dev, W = d.W, H = d.H, n = d.count;
    var cx = (W - 1) * 0.5, cy = (H - 1) * 0.5;
    var gx = BW / 2, gy = BH / 2 + n / 2 + 2;
    var cs = Math.cos(turn), sn = Math.sin(turn);
    var Rm = Math.ceil(Math.hypot(W, H) / 2) + 1;
    // light from the front left; side pixels shade by how they face it
    var Lx = -0.55, Ly = 0.83;
    buf.fill(0); mask.fill(0);
    var x0 = Math.max(0, Math.floor(gx - Rm)), x1 = Math.min(BW - 1, Math.ceil(gx + Rm));
    // ground shadow: the footprint, nudged down and right
    for (var z = -1; z < n; z++) {
      var sl = slices[Math.max(z, 0)];
      var lift = z < 0 ? -2 : z * SPACING;
      var ox = z < 0 ? 2 : 0;
      var y0 = Math.max(0, Math.floor(gy - lift - Rm * SQUASH)), y1 = Math.min(BH - 1, Math.ceil(gy - lift + Rm * SQUASH));
      for (var py = y0; py <= y1; py++) {
        var ly = (py - gy + lift) / SQUASH;
        for (var px = x0; px <= x1; px++) {
          var lx = px - gx - ox;
          var sx = Math.round(cx + lx * cs + ly * sn), sy = Math.round(cy - lx * sn + ly * cs);
          if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
          var v = sl[sy * W + sx];
          if (!v) continue;
          var o = py * BW + px;
          if (z < 0) { buf[o] = SHADOW; continue; }
          if (v === SIDE) {
            var k = (sy * W + sx) * 2, nx = normals[k], ny = normals[k + 1];
            var rx = nx * cs - ny * sn, ry = nx * sn + ny * cs;
            var lit = rx * Lx + ry * Ly;
            v = lit > 0.45 ? 4 : lit > -0.1 ? 3 : 2;
          }
          buf[o] = P[v]; mask[o] = 1;
        }
      }
    }
    // one outline around the finished stack, never per slice
    for (py = 1; py < BH - 1; py++) for (px = 1; px < BW - 1; px++) {
      o = py * BW + px;
      if (mask[o]) continue;
      if (mask[o - 1] || mask[o + 1] || mask[o - BW] || mask[o + BW]) buf[o] = OUTLINE;
    }
    ctx.putImageData(img, 0, 0);
    // hotspot dots follow the turning device
    var A = anchors();
    dots.forEach(function (el) {
      var a = A[el.getAttribute('data-part')];
      var lx = a[0] - cx, ly2 = a[1] - cy;
      var rx = lx * cs - ly2 * sn, ry = lx * sn + ly2 * cs;
      var X = gx + rx, Y = gy + ry * SQUASH - a[2] * SPACING;
      el.style.transform = 'translate(' + (X * scale).toFixed(1) + 'px,' + (Y * scale).toFixed(1) + 'px)' + (el.classList.contains('is-lit') ? ' scale(1.25)' : '');
      // the port faces away from the viewer for half a turn
      el.classList.toggle('is-away', !!a[4] && Math.cos(turn) < 0.05);
    });
  }

  var dots = [].slice.call(root.querySelectorAll('.spin__dot'));
  var dotLayer = document.createElement('span');
  dotLayer.style.cssText = 'position:absolute;left:0;top:0;';

  function fit() {
    var w = stage.clientWidth || 300;
    scale = Math.max(2, Math.min(5, Math.floor(w / BW)));
    canvas.style.width = BW * scale + 'px';
    canvas.style.height = BH * scale + 'px';
    var r = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    dotLayer.style.left = (r.left - sr.left) + 'px';
    dotLayer.style.top = (r.top - sr.top) + 'px';
    render();
  }

  function setDevice(name) {
    dev = DEVICES[name];
    build();
    stage.setAttribute('aria-label', 'Illustration of a generic ' + name + ' that turns slowly. Drag it, or use the left and right arrow keys, to turn it.');
    [].forEach.call(root.querySelectorAll('.seg'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-device') === name)); });
    render();
  }

  function nearest(a) { var t = turn; return a + Math.round((t - a) / (Math.PI * 2)) * Math.PI * 2; }
  function setPart(p) {
    part = p;
    build();
    [].forEach.call(root.querySelectorAll('[data-part]'), function (el) {
      var on = el.getAttribute('data-part') === p;
      el.classList.toggle('is-lit', on);
      if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', String(on && pinned === p));
    });
    target = p === 'port' ? nearest(-0.35) : p ? nearest(-0.55) : null;
    if (reduce.matches && target !== null) { turn = target; target = null; }
    render();
  }

  // drag to turn, with a little momentum
  var lastX = 0, lastT = 0;
  stage.addEventListener('pointerdown', function (e) {
    if (e.target.classList.contains('spin__dot')) return;
    dragging = true; target = null; vel = 0; lastX = e.clientX; lastT = performance.now();
    stage.classList.add('is-dragging');
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var now = performance.now(), dx = e.clientX - lastX;
    turn -= dx * 0.012;
    vel = -dx * 0.012 / Math.max(8, now - lastT) * 16;
    lastX = e.clientX; lastT = now;
    render();
  });
  var endDrag = function () { dragging = false; stage.classList.remove('is-dragging'); };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); target = null; turn += e.key === 'ArrowLeft' ? 0.26 : -0.26; render(); }
  });

  // hotspots: hover previews, click pins
  function bindPart(el) {
    var p = el.getAttribute('data-part');
    el.addEventListener('mouseenter', function () { if (!pinned) setPart(p); });
    el.addEventListener('mouseleave', function () { if (!pinned) setPart(null); });
    el.addEventListener('focus', function () { if (!pinned) setPart(p); });
    el.addEventListener('blur', function () { if (!pinned) setPart(null); });
    el.addEventListener('click', function () { pinned = pinned === p ? null : p; setPart(pinned); });
  }
  [].forEach.call(root.querySelectorAll('.spin__part'), bindPart);
  dots.forEach(bindPart);
  [].forEach.call(root.querySelectorAll('.seg'), function (b) {
    b.addEventListener('click', function () { setDevice(b.getAttribute('data-device')); });
  });

  // slow turntable, paused off screen and while a part is shown
  var visible = true, prev = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
  function tick(ts) {
    var dt = prev ? Math.min(50, ts - prev) / 1000 : 0; prev = ts;
    if (visible && !dragging) {
      var moved = false;
      if (target !== null) {
        turn += (target - turn) * Math.min(1, dt * 6); moved = true;
        if (Math.abs(target - turn) < 0.002) { turn = target; target = null; }
      } else if (Math.abs(vel) > 0.0005) {
        turn += vel; vel *= 0.92; moved = true;
      } else if (!part && !reduce.matches) {
        turn -= dt * 0.35; moved = true;
      }
      if (moved) render();
    }
    requestAnimationFrame(tick);
  }

  canvas.hidden = false;
  stage.appendChild(dotLayer);
  dots.forEach(function (el) { dotLayer.appendChild(el); });
  root.classList.add('is-live');
  setDevice('phone');
  fit();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 120); });
  requestAnimationFrame(tick);
})();

/* Micro: odometer on the rating and review count, and carousel depth on the review cards. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var odos = [].slice.call(document.querySelectorAll('[data-odo]'));
  if (odos.length && !reduce && 'IntersectionObserver' in window) {
    odos.forEach(function (el) {
      var txt = el.textContent.trim();
      var sr = document.createElement('span'); sr.className = 'visually-hidden'; sr.textContent = txt;
      var box = document.createElement('span'); box.className = 'odo'; box.setAttribute('aria-hidden', 'true');
      txt.split('').forEach(function (ch, k) {
        if (!/\d/.test(ch)) { var c = document.createElement('span'); c.className = 'odo__c'; c.textContent = ch; box.appendChild(c); return; }
        var s = document.createElement('span'); s.className = 'odo__s';
        for (var n = 0; n < 20; n++) { var d = document.createElement('span'); d.textContent = n % 10; s.appendChild(d); }
        s.setAttribute('data-to', 10 + Number(ch));
        s.style.transitionDelay = (k * 90) + 'ms';
        box.appendChild(s);
      });
      el.textContent = ''; el.appendChild(sr); el.appendChild(box);
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        [].forEach.call(e.target.querySelectorAll('.odo__s'), function (s) { s.style.transform = 'translateY(-' + (s.getAttribute('data-to') * 1.15) + 'em)'; });
      });
    }, { threshold: 0.6 });
    odos.forEach(function (el) { io.observe(el); });
  }

  var track = document.querySelector('.reviews .cards');
  if (!track) return;
  var cards = [].slice.call(track.children);
  var depth = function () {
    var tr = track.getBoundingClientRect(), mid = tr.left + tr.width / 2;
    cards.forEach(function (c) {
      var r = c.getBoundingClientRect();
      var d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / r.width);
      c.style.setProperty('--d', d.toFixed(3));
    });
  };
  var ticking = false;
  track.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; depth(); }); } }, { passive: true });
  window.addEventListener('resize', depth);
  var offset = function (c) {
    var tr = track.getBoundingClientRect(), r = c.getBoundingClientRect();
    return (r.left + r.width / 2) - (tr.left + tr.width / 2);
  };
  var go = function (i) {
    var c = cards[Math.max(0, Math.min(cards.length - 1, i))];
    track.scrollTo({ left: track.scrollLeft + offset(c), behavior: reduce ? 'auto' : 'smooth' });
  };
  var current = function () {
    var best = 0, bd = 9;
    cards.forEach(function (c, i) { var d = parseFloat(c.style.getPropertyValue('--d')) || 0; if (d < bd) { bd = d; best = i; } });
    return best;
  };
  var nav = document.querySelector('.deck__nav');
  if (nav) {
    nav.hidden = false;
    [].forEach.call(nav.querySelectorAll('.deck__btn'), function (b) {
      b.addEventListener('click', function () { go(current() + Number(b.getAttribute('data-dir'))); });
    });
  }
  // start on the middle card so the depth shows on both sides
  var c1 = cards[1] || cards[0];
  track.scrollLeft += offset(c1);
  depth();
})();
