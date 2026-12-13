/* Contrail hero film: a scroll-scrubbed canvas sequence.
   Scroll position inside #film-track drives one continuous shot:
   loading the freighter, door closing, takeoff, then the route map. */
(function () {
  'use strict';
  const S = { stat: false, ps: 0 };
    S.film = (() => {
      const INK = [10, 26, 38], PAPER = [241, 243, 244], PAPER2 = [227, 232, 234], SIG = [201, 60, 10], SIGL = [255, 138, 87];
      const cl = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v));
      const ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
      const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const lerp = (a, b, t) => a + (b - a) * t;
      const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      const rgb = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')';
      const PLANE = new Path2D('M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z');

      const MASK = 'c0007ff8ffffffffffff0003f7effffffffffff0001f3fffffffffffffc001f8ffffffffffffff0007f23ffffffffffffc041b87fffffffffffff018167fffffffffffffc020f1ffffffffffffff0641bffffffffffffffc1b9ffffffffffffffff00fffffffffffffffffc00fffffffffffffffff00fffffffffffffffffc01ffff6ffffffffffff007fffcbfffffffffffc09f27e07fffffffffff07f0cf80fffffffffffc1f00f9ffffffffffff707c006ffffffffffff841e0109ffffffffffff8003f0007ffffffffffc007fc001fffffffffff007ff0007ffffffffffe01fff1cbfffffffffff807fffffff7ffffffffe03fffffffdfffffffff81ffffff7f9ffffffffc0ffffffeff0ffffffff03ffffffbff83ffffffa1ffffffe7ff07fffff887ffffffdff807f1fe001fffffff3fe01fc3fa003ffffffeff007e0fe021fffffff9f001f03fc087fffffff78003803f021ffffffff8000e007c007fffffff800038107000ffffffffe00060008041ffffffff80010000000', MC = 78, MR = 39, LON0 = -18, LAT0 = 66, DLON = 1.875, DLAT = 1.5;
      const land = [];
      for (let i = 0; i < MASK.length; i++) { const v = parseInt(MASK[i], 16); for (let b = 3; b >= 0; b--) land.push((v >> b) & 1); }

      const gc = (() => {
        const toV = (la, lo) => { la *= Math.PI / 180; lo *= Math.PI / 180; return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; };
        const a = toV(50.03, 8.57), b = toV(22.31, 113.91);
        const om = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]); const pts = [];
        for (let i = 0; i <= 80; i++) {
          const t = i / 80, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
          const v = [a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2];
          pts.push([Math.atan2(v[2], Math.hypot(v[0], v[1])) * 180 / Math.PI, Math.atan2(v[1], v[0]) * 180 / Math.PI]);
        }
        return pts;
      })();

      const pose = (p) => {
        const u = Math.max(0, (p - 0.46) / 0.28);
        const X = 1400 * u * u;
        const v = Math.max(0, (p - 0.585) / 0.155);
        const Y = 420 * Math.pow(v, 1.55);
        const th = (11 * ss(0.55, 0.6, p) - 2 * ss(0.68, 0.74, p)) * Math.PI / 180;
        return { X, Y, th };
      };

      const clouds = [[620, 170, 26], [900, 330, 40], [1180, 140, 22], [1450, 470, 46], [1700, 260, 34], [2050, 560, 42], [2300, 380, 30], [2650, 700, 48]];
      const far = [[-160, 86, 20, 0], [-40, 70, 16, 0], [120, 92, 22, 0], [280, 8, 48, 1], [360, 80, 18, 0], [560, 96, 22, 0], [760, 74, 17, 0], [930, 8, 40, 1], [1010, 90, 21, 0]];

      function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }

      function bodyPath(c) {
        c.beginPath();
        c.moveTo(-36.5, 9.0);
        c.bezierCurveTo(-31, 6.4, -25, 3.6, -18, 3.0);
        c.lineTo(24, 3.0);
        c.bezierCurveTo(29.5, 3.0, 33.6, 4.6, 34.2, 7.0);
        c.bezierCurveTo(34.6, 8.6, 33.4, 10.2, 31.0, 11.2);
        c.bezierCurveTo(28.0, 12.4, 22, 12.9, 14, 12.6);
        c.bezierCurveTo(9, 12.4, 6, 9.6, 1, 9.3);
        c.lineTo(-22, 9.3);
        c.bezierCurveTo(-28, 9.3, -33, 9.4, -36.5, 9.0);
        c.closePath();
      }

      function paintBody(c, s) {
        const g = c.createLinearGradient(0, 13, 0, 3);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.55, '#F4F6F7'); g.addColorStop(1, '#CFD8DD');
        bodyPath(c); c.fillStyle = g; c.fill();
        c.save(); bodyPath(c); c.clip();
        c.fillStyle = rgb(SIG); c.fillRect(-40, 7.35, 80, 0.32);
        c.fillStyle = rgb(INK); c.fillRect(-40, 6.95, 80, 0.16);
        c.fillStyle = rgb(INK, 0.06); c.fillRect(-40, 3, 80, 1.3);
        c.restore();
        bodyPath(c); c.lineWidth = 1.2 / s; c.strokeStyle = rgb(INK, 0.55); c.stroke();
        c.fillStyle = rgb(INK);
        for (let i = 0; i < 6; i++) { rr(c, 15.5 + i * 1.75, 11.0, 0.62, 0.72, 0.18); c.fill(); }
        c.beginPath(); c.moveTo(29.6, 10.8); c.lineTo(32.2, 10.45); c.lineTo(31.6, 11.35); c.lineTo(29.7, 11.7); c.closePath(); c.fill();
        c.save(); c.translate(-15, 7.95); c.scale(1, -1);
        c.font = '800 1.25px Archivo, sans-serif'; c.fillStyle = rgb(INK); c.fillText('contrail', 0, 0);
        c.font = '500 0.5px "IBM Plex Mono", monospace'; c.fillStyle = rgb(INK, 0.6); c.fillText('CARGO', 7.9, 0);
        c.restore();
      }

      function paintTail(c, s) {
        c.beginPath(); c.moveTo(-23.5, 9.3); c.lineTo(-33.2, 21.6); c.lineTo(-37.6, 21.6); c.lineTo(-37.0, 9.0); c.closePath();
        c.fillStyle = rgb(INK); c.fill();
        c.lineCap = 'round'; c.lineWidth = 0.75;
        c.strokeStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-35.7, 13.2); c.lineTo(-30.9, 17.7); c.stroke();
        c.strokeStyle = rgb(SIGL); c.beginPath(); c.moveTo(-35.9, 15.9); c.lineTo(-33.0, 18.6); c.stroke();
        c.beginPath(); c.moveTo(-29, 8.6); c.lineTo(-38.6, 9.6); c.lineTo(-38.6, 10.1); c.lineTo(-30.4, 9.4); c.closePath();
        c.fillStyle = rgb(INK); c.fill();
      }

      function engine(c, x0, x1, yc, r, s) {
        c.beginPath(); c.moveTo(x1, yc - r); c.lineTo(x0 + 1.2, yc - r * 0.82); c.quadraticCurveTo(x0, yc, x0 + 1.2, yc + r * 0.82); c.lineTo(x1, yc + r); c.quadraticCurveTo(x1 + 0.35, yc, x1, yc - r); c.closePath();
        const g = c.createLinearGradient(0, yc + r, 0, yc - r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#C3CDD3');
        c.fillStyle = g; c.fill(); c.lineWidth = 1 / s; c.strokeStyle = rgb(INK, 0.5); c.stroke();
        c.fillStyle = rgb(SIG); c.fillRect(x1 - 1.4, yc - r * 0.97, 0.35, r * 1.94);
        c.beginPath(); c.ellipse(x1 + 0.08, yc, 0.28, r * 0.92, 0, 0, Math.PI * 2); c.fillStyle = rgb(INK); c.fill();
        c.beginPath(); c.moveTo(x0 + 0.6, yc - r * 0.4); c.lineTo(x0 - 0.9, yc); c.lineTo(x0 + 0.6, yc + r * 0.4); c.closePath(); c.fillStyle = rgb(INK, 0.75); c.fill();
      }

      function gear(c, g) {
        if (g <= 0.01) return;
        c.save(); c.globalAlpha *= g;
        const k = lerp(0.35, 1, g);
        c.fillStyle = rgb(INK); c.strokeStyle = rgb(INK);
        const leg = (x, wheels) => {
          c.lineWidth = 0.28; c.beginPath(); c.moveTo(x, 3.1); c.lineTo(x, 3.1 - 2.1 * k); c.stroke();
          wheels.forEach((dx) => { c.beginPath(); c.arc(x + dx, 3.1 - 2.45 * k, 0.62 * k, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(x + dx, 3.1 - 2.45 * k, 0.24 * k, 0, Math.PI * 2); c.fillStyle = '#8A99A3'; c.fill(); c.fillStyle = rgb(INK); });
        };
        leg(27.4, [0]); leg(0.8, [-0.7, 0.7]); leg(-3.4, [-0.7, 0.7]);
        c.restore();
      }

      function container(c, x, y, orange, s) {
        const w = 3.0, h = 2.4;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - 0.5); c.lineTo(x + w - 0.5, y + h); c.lineTo(x, y + h); c.closePath();
        c.fillStyle = orange ? rgb(SIG) : '#B7C3CA'; c.fill();
        c.lineWidth = 1 / s; c.strokeStyle = rgb(INK, 0.6); c.stroke();
        c.strokeStyle = orange ? 'rgba(0,0,0,.18)' : 'rgba(10,26,38,.18)';
        for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x + i * 0.5, y + 0.12); c.lineTo(x + i * 0.5, y + h - 0.12 - (i * 0.5 > w - 0.5 ? (i * 0.5 - (w - 0.5)) : 0)); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x + 0.25, y + 0.95, 1.0, 0.5);
      }

      function loader(c, x, deckY, s) {
        c.fillStyle = rgb(INK);
        c.fillRect(x + 0.5, 0.45, 14, 0.9);
        c.beginPath(); c.arc(x + 2.2, 0.48, 0.48, 0, Math.PI * 2); c.arc(x + 12.6, 0.48, 0.48, 0, Math.PI * 2); c.fill();
        c.strokeStyle = rgb(INK, 0.85); c.lineWidth = 0.16;
        const top = deckY - 0.35;
        [[1.5, 6.5], [8, 13]].forEach(([a, b]) => { c.beginPath(); c.moveTo(x + a, 1.35); c.lineTo(x + b, top); c.moveTo(x + a, top); c.lineTo(x + b, 1.35); c.stroke(); });
        c.fillStyle = '#E3E8EA'; c.fillRect(x, top, 14.4, 0.35);
        c.fillStyle = rgb(SIG); c.fillRect(x, deckY - 0.06, 14.4, 0.06);
        c.fillStyle = rgb(INK); c.fillRect(x + 14.6, 0.45, 2.6, 2.9);
        c.fillStyle = '#9FB0BA'; c.fillRect(x + 15.0, 2.1, 1.8, 0.9);
      }

      function draw(cv, W, H, dpr, p, t) {
        const c = cv.getContext('2d');
        const mob = W < 760;
        const kd = ss(0.74, 0.82, p);
        
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        const sg = c.createLinearGradient(0, 0, 0, H);
        const DT = [98, 128, 152], DB = [236, 172, 140];
        const skyT = kd < 0.5 ? mix(PAPER, DT, kd * 2) : mix(DT, INK, (kd - 0.5) * 2);
        const skyB = kd < 0.5 ? mix(PAPER2, DB, kd * 2) : mix(DB, [22, 44, 60], (kd - 0.5) * 2);
        sg.addColorStop(0, rgb(skyT)); sg.addColorStop(0.7, rgb(mix(skyT, skyB, 0.45))); sg.addColorStop(1, rgb(skyB));
        c.fillStyle = sg; c.fillRect(0, 0, W, H);

        const P = pose(p);
        const sky = mix(skyT, skyB, 0.3);
        const KF = [[0, 54, 33, 8], [0.18, 48, 32, 8.5], [0.3, 56, 22, 9], [0.44, 135, -1.5, 10], [0.56, 150, -1, 14], [0.7, 190, 4, 24], [0.8, 420, 0, 40], [0.9, 900, 0, 60], [1, 900, 0, 60]];
        let ki = 0; while (ki < KF.length - 2 && p > KF[ki + 1][0]) ki++;
        const k0 = KF[Math.max(0, ki - 1)], k1 = KF[ki], k2 = KF[ki + 1], k3 = KF[Math.min(KF.length - 1, ki + 2)];
        const tt = cl((p - k1[0]) / (k2[0] - k1[0])), t2 = tt * tt, t3 = t2 * tt;
        const cr = (j) => 0.5 * (2 * k1[j] + (-k0[j] + k2[j]) * tt + (2 * k0[j] - 5 * k1[j] + 4 * k2[j] - k3[j]) * t2 + (-k0[j] + 3 * k1[j] - 3 * k2[j] + k3[j]) * t3);
        const vw = Math.max(30, cr(1)), cx = P.X + cr(2), cy = P.Y + cr(3);
        const base = mob ? W * 1.15 : Math.min(W, H * 1.7);
        const s = base / vw;
        const ax = mob ? W * 0.5 : W * 0.66, ay = mob ? H * 0.75 : H * 0.57;
        const sx = (x) => ax + (x - cx) * s, sy = (y) => ay + (cy - y) * s;
        const sideA = 1 - ss(0.78, 0.86, p);

        if (sideA > 0) {
          c.save(); c.globalAlpha = sideA;
          const gy = sy(0);
          if (gy < H + 40) {
            const sF = Math.min(s * 0.45, 4.5);
            const farC = mix([216, 222, 226], [30, 52, 70], kd);
            far.forEach(([bx, w, h, tower]) => {
              const x = ax + (bx - cx * 0.3) * sF;
              if (x > W + 400 || x + w * sF < -400) return;
              c.fillStyle = rgb(farC);
              if (tower) {
                c.fillRect(x, gy - h * sF, 2.2 * sF, h * sF);
                rr(c, x - 2.2 * sF, gy - (h + 5) * sF, 6.6 * sF, 5 * sF, sF); c.fill();
                const on = t ? (Math.sin(t * 3 + bx) > 0.2 ? 1 : 0.25) : 1;
                c.beginPath(); c.arc(x + 1.1 * sF, gy - (h + 6.2) * sF, Math.max(2, 0.8 * sF), 0, Math.PI * 2); c.fillStyle = rgb(SIGL, on); c.fill();
              } else {
                c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - h * 0.7 * sF); c.quadraticCurveTo(x + w * sF / 2, gy - h * 1.15 * sF, x + w * sF, gy - h * 0.7 * sF); c.lineTo(x + w * sF, gy); c.closePath(); c.fill();
              }
            });
            c.fillStyle = rgb(mix(PAPER2, [16, 34, 48], kd)); c.fillRect(0, gy, W, H - gy + 2);
            c.fillStyle = rgb(mix([190, 200, 206], [40, 62, 80], kd)); c.fillRect(0, gy, W, Math.max(1, 0.25 * s));
            const step = 30, x0 = Math.floor((cx - W / s) / step) * step;
            for (let x = x0; x < cx + W / s; x += step) {
              const px = sx(x); if (px < -10 || px > W + 10) continue;
              c.fillStyle = rgb(SIGL, lerp(0.35, 0.95, kd)); c.beginPath(); c.arc(px, gy - Math.max(1.5, 0.25 * s), Math.max(1.5, 0.22 * s), 0, Math.PI * 2); c.fill();
            }
            const sh = 1 - cl(P.Y / 80);
            if (sh > 0) { c.fillStyle = rgb(INK, 0.13 * sh); c.beginPath(); c.ellipse(sx(P.X - 1), gy + 0.2 * s, 38 * s * (1 + P.Y / 60), 1.2 * s, 0, 0, Math.PI * 2); c.fill(); }
          }

          const trailA = ss(0.6, 0.66, p);
          if (trailA > 0) {
            const tc = mix(INK, [255, 255, 255], kd);
            const ps0 = 0.6, N = 48;
            [[2.0, 3.3], [-6.5, 4.3]].forEach(([ex, ey], k) => {
              let prev = null;
              for (let i = 0; i <= N; i++) {
                const q = lerp(ps0, p, i / N); const Q = pose(q);
                const cs = Math.cos(Q.th), sn = Math.sin(Q.th);
                const wx = Q.X + ex * cs - ey * sn, wy = Q.Y + ex * sn + ey * cs;
                const pt = [sx(wx), sy(wy)];
                if (prev) { const f = i / N; c.strokeStyle = rgb(tc, trailA * f * (kd > 0.5 ? 0.7 : 0.28)); c.lineWidth = Math.max(1, (1.4 - f * 0.8) * s * 0.9) * (k ? 0.85 : 1); c.lineCap = 'round'; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(pt[0], pt[1]); c.stroke(); }
                prev = pt;
              }
            });
          }

          c.save();
          c.setTransform(dpr * s, 0, 0, -dpr * s, dpr * sx(P.X), dpr * sy(P.Y));
          c.rotate(P.th);
          const doorOpen = 1 - ss(0.27, 0.36, p);
          const ang = 95 * Math.PI / 180 * doorOpen;
          if (p < 0.48) {
            const deckY = lerp(3.4, 1.6, ss(0.33, 0.4, p));
            const lx = 29.0 + 46 * ss(0.37, 0.47, p);
            if (doorOpen > 0.01) { c.fillStyle = rgb(INK); c.fillRect(27.8, 3.2, 1.3, 6.8); c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) c.fillRect(27.8, 3.3 + i * 1.1, 1.3, 0.06); }
            loader(c, lx, deckY, s);
            for (let i = 2; i >= 0; i--) {
              const d = 17 * ss(0.02 + 0.07 * i, 0.14 + 0.07 * i, p);
              const x = 29.3 + i * 3.25 - d;
              if (x + 3 > 27.8) container(c, x, 3.4, i === 0, s);
            }
          }
          c.save(); c.beginPath(); c.rect(-60, 10.0, 120, 30); c.rect(-60, -10, (doorOpen > 0.01 ? 27.8 : 29.0) + 60, 20.01); c.clip();
          paintBody(c, s); c.restore();
          paintTail(c, s);
          c.beginPath(); c.moveTo(7, 5.3); c.lineTo(-8, 4.6); c.lineTo(-19, 6.3); c.lineTo(-15.5, 6.7); c.closePath(); c.fillStyle = rgb(INK, 0.9); c.fill();
          c.fillStyle = rgb(INK, 0.85); c.fillRect(4.2, 4.2, 1.4, 1.0);
          engine(c, 2.0, 9.6, 3.35, 1.35, s);
          engine(c, -6.6, 0.6, 4.3, 1.2, s);
          gear(c, 1 - ss(0.6, 0.64, p));
          c.save(); c.translate(31.2, 10.3); c.rotate(ang); c.translate(-31.2, -10.3);
          c.beginPath(); c.rect(29.0, -10, 20, 20.3); c.clip(); paintBody(c, s);
          c.restore();
          if (doorOpen > 0.01) { c.strokeStyle = rgb(INK, 0.6); c.lineWidth = 1.2 / s; c.beginPath(); c.moveTo(29.0, 3.0); c.lineTo(29.0, 10.3); c.stroke(); }
          c.restore();

          clouds.forEach(([x, y, r], i) => {
            const X = x + (t ? t * 1.6 : 0), pxx = sx(X), pyy = sy(y), R = r * s;
            if (pxx < -R * 3 || pxx > W + R * 3 || pyy < -R * 2 || pyy > H + R * 2) return;
            c.fillStyle = rgb(mix([255, 255, 255], [70, 92, 110], kd), 0.38);
            [[0, 0, 1], [-0.9, -0.15, 0.7], [0.9, -0.1, 0.75], [-0.4, 0.35, 0.65], [0.45, 0.3, 0.6]].forEach(([dx, dy, k]) => { c.beginPath(); c.ellipse(pxx + dx * R, pyy + dy * R, R * k, R * k * 0.55, 0, 0, Math.PI * 2); c.fill(); });
          });
          c.restore();
        }

        const mA = ss(0.8, 0.88, p);
        if (mA > 0) {
          c.save(); c.globalAlpha = mA;
          const rx0 = mob ? W * 0.16 : W * 0.38, rx1 = mob ? W * 0.8 : W * 0.93;
          const ry0 = mob ? H * 0.5 : H * 0.16, ry1 = mob ? H * 0.94 : H * 0.88;
          const cos0 = Math.cos(37 * Math.PI / 180);
          const m = Math.min((rx1 - rx0) / (146 * cos0), (ry1 - ry0) / 58);
          const mcx = (rx0 + rx1) / 2, mcy = (ry0 + ry1) / 2;
          const pr = (la, lo) => [mcx + (lo - 55) * cos0 * m, mcy - (la - 37) * m];
          const zoom = 1 + 0.06 * (1 - ss(0.8, 0.92, p));
          c.translate(mcx, mcy); c.scale(zoom, zoom); c.translate(-mcx, -mcy);
          const dr = Math.max(1, m * 0.38);
          c.fillStyle = 'rgba(255,255,255,.2)';
          for (let r = 0; r < MR; r++) for (let q = 0; q < MC; q++) {
            if (!land[r * MC + q]) continue;
            const pt = pr(LAT0 - r * DLAT, LON0 + q * DLON);
            c.beginPath(); c.arc(pt[0], pt[1], dr, 0, Math.PI * 2); c.fill();
          }
          const pts = gc.map(([la, lo]) => pr(la, lo));
          c.setLineDash([2, 6]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5;
          c.beginPath(); pts.forEach((pt, i) => (i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1]))); c.stroke(); c.setLineDash([]);
          const qv = eio(cl((p - 0.85) / 0.14)), n = qv * (pts.length - 1), ni = Math.floor(n), nf = n - ni;
          const head = ni >= pts.length - 1 ? pts[pts.length - 1] : [lerp(pts[ni][0], pts[ni + 1][0], nf), lerp(pts[ni][1], pts[ni + 1][1], nf)];
          c.strokeStyle = rgb(SIGL); c.lineWidth = 3; c.lineCap = 'round';
          c.beginPath(); for (let i = 0; i <= ni; i++) (i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1])); c.lineTo(head[0], head[1]); c.stroke();
          [[pts[0], 'FRA', 'DEP 22:40', -1], [pts[pts.length - 1], 'HKG', 'ETA 16:55 +1', 1]].forEach(([pt, code, sub, side], k) => {
            c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(pt[0], pt[1], 5, 0, Math.PI * 2); c.fill();
            if (t && k === 1) { const ph = (t % 2) / 2; c.strokeStyle = rgb(SIGL, 1 - ph); c.lineWidth = 2; c.beginPath(); c.arc(pt[0], pt[1], 5 + ph * 18, 0, Math.PI * 2); c.stroke(); }
            c.font = '500 14px "IBM Plex Mono", monospace'; c.fillStyle = '#FFFFFF'; c.textAlign = side < 0 ? 'right' : 'left';
            c.fillText(code, pt[0] + side * 14, pt[1] + 5);
            c.font = '400 12px "IBM Plex Mono", monospace'; c.fillStyle = '#9FB0BA'; c.fillText(sub, pt[0] + side * 14, pt[1] + 22);
          });
          c.textAlign = 'left';
          const nb = pts[Math.min(pts.length - 1, ni + 1)], pa = pts[Math.max(0, ni - (ni >= pts.length - 1 ? 1 : 0))];
          const an = Math.atan2(nb[1] - pa[1], nb[0] - pa[0]);
          if (qv > 0.002 && qv < 0.998) { c.save(); c.translate(head[0], head[1]); c.rotate(an + Math.PI / 2); c.scale(1.3, 1.3); c.translate(-12, -12); c.fillStyle = '#FFFFFF'; c.fill(PLANE); c.restore(); }
          c.restore();
        }

        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (mob) { const g = c.createLinearGradient(0, 0, 0, H * 0.55); g.addColorStop(0, rgb(sky, 0.92)); g.addColorStop(0.75, rgb(sky, 0.7)); g.addColorStop(1, rgb(sky, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.55); }
        else { const g = c.createLinearGradient(0, 0, W * 0.6, 0); g.addColorStop(0, rgb(sky, 0.96)); g.addColorStop(0.62, rgb(sky, 0.86)); g.addColorStop(1, rgb(sky, 0)); c.fillStyle = g; c.fillRect(0, 0, W * 0.6, H); }
      }
      return { draw };
    })();

    const WIN = [[-1, 0, 0.22, 0.27], [0.29, 0.33, 0.44, 0.48], [0.5, 0.54, 0.68, 0.72], [0.8, 0.85, 2, 3]];
    const BEATS = [0, 0.28, 0.48, 0.76, 1];
    const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    S.ui = (p) => {
      const kd = sm(0.74, 0.82, p);
      WIN.forEach((w, i) => {
        const el = document.getElementById('film-p' + i); if (!el) return;
        const out = sm(w[2], w[3], p);
        el.style.visibility = (sm(w[0], w[1], p) * (1 - out) < 0.01) ? 'hidden' : 'visible';
        el.style.pointerEvents = (sm(w[0], w[1], p) * (1 - out) > 0.6) ? 'auto' : 'none';
        const kids = el.firstElementChild ? el.firstElementChild.children : [];
        for (let j = 0; j < kids.length; j++) {
          const sh = j * 0.012, inn = sm(w[0] + sh, w[1] + sh, p), o2 = sm(w[2] + sh * 0.4, w[3] + sh * 0.4, p);
          kids[j].style.opacity = (inn * (1 - o2)).toFixed(3);
          kids[j].style.transform = 'translateY(' + ((1 - inn) * 36 - o2 * 36).toFixed(1) + 'px)';
        }
      });
      const beat = p < 0.28 ? 0 : p < 0.48 ? 1 : p < 0.76 ? 2 : 3;
      for (let i = 0; i < 4; i++) {
        const f = document.getElementById('film-bf' + i), n = document.getElementById('film-n' + i), tr = document.getElementById('film-bt' + i);
        if (f) f.style.transform = 'scaleX(' + Math.min(1, Math.max(0, (p - BEATS[i]) / (BEATS[i + 1] - BEATS[i]))).toFixed(3) + ')';
        if (tr) tr.style.background = kd > 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(10,26,38,.16)';
        if (n) n.style.display = i === beat ? 'inline' : 'none';
      }
      const bar = document.getElementById('film-ui'); if (bar) bar.style.color = kd > 0.5 ? '#C9D3D9' : '#475862';
      const h = document.getElementById('film-hint'); if (h) h.style.opacity = (1 - sm(0.01, 0.05, p)).toFixed(2);
    };
    S.ps = 0;
    S.tick = (ts) => {
      S.raf = requestAnimationFrame(S.tick);
      const tr = document.getElementById('film-track'), st = document.getElementById('film-stage');
      const cv = document.getElementById('film-cv');
      if (!tr || !st || !cv) return;
      const isStatic = window.innerHeight > 2200;
      if (isStatic !== S.stat) { S.stat = isStatic; const top = document.getElementById('top'); if (top) top.classList.toggle('static', isStatic); }
      const r = tr.getBoundingClientRect();
      const dt = S.lastTs ? Math.min(100, ts - S.lastTs) : 16; S.lastTs = ts;
      if (!isStatic && (r.bottom < -40 || r.top > window.innerHeight + 40)) return;
      const range = Math.max(1, tr.offsetHeight - st.offsetHeight);
      let target = isStatic ? 0 : Math.min(1, Math.max(0, -r.top / range));
      if (S.reduce) { const b = target < 0.28 ? 0 : target < 0.48 ? 1 : target < 0.76 ? 2 : 3; target = [0.12, 0.4, 0.64, 0.97][b]; S.ps = target; }
      else { S.ps += (target - S.ps) * (1 - Math.exp(-dt / 110)); if (Math.abs(target - S.ps) < 0.00005) S.ps = target; }
      const p = S.ps;
      const W = st.clientWidth, H = st.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      const sizeChanged = cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr);
      if (sizeChanged) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      if ((S.reduce || isStatic) && !sizeChanged && p === S.lastP) return;
      S.lastP = p;
      S.film.draw(cv, W, H, dpr, p, (S.reduce || isStatic) ? 0 : ts / 1000);
      S.ui(p);
    };

  try { S.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { S.reduce = false; }
  S.raf = requestAnimationFrame(S.tick);
})();
