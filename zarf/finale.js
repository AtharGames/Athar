/* الظرف السري | التتويج: مكتب البريد بالليل. الأبطال ظروف بقبعات سعاة بريد فوق طرود مربوطة، والعدّ مطبوع على ختم الظرف الذهبي يتشقق مع كل رقم حتى ينكسر… وقبل الفائز تنسحب ورقته ببطء، وتطلع باسمه */
(() => {
  'use strict';
  const Z = '../../../zarf/sounds/', RED = '#B3261E', BLUE = '#24557F', CREAM = '#FFFDF6';
  AtharFinale.scene('zarf', {
    ink: '#2A1B14', dark: '#1B1512', go: 'انكسر الختم!', ask: 'وصل الظرف الذهبي…', title: { c: '#FFF6E8', b: '#F2BE45', s: '#2A1B14' }, wipe: 'blink', wc: (n) => (n === 3 ? BLUE : RED), wd: '#1B1512', prize: 'medal', lead: 0, ways: ['drop', 'arc', 'roll'], use: `stamp slide page tap2 ${Z}crack ${Z}slip ${Z}land`, snd: { land: 'stamp', tick: 'tap2', wipe: 'slide' }, cap: { shape: 'paper', tilt: -0.02 }, hit: { shape: 'paper', c: [CREAM, RED, BLUE, '#DDB982'] }, rain: { shape: 'paper', size: 8 }, reelC: { bg: CREAM, bd: '#D9A441', t: '#F2BE45' }, goY: 0.6, headY: 6,
    // جدار بلونين، ورف الخانات خلف المنصة
    sky(k) { const L = k.lit, d = k.dark, top = k.blend(k.blend('#C9BC9C', '#2A231C', d), '#FFF0CC', L), low = k.blend(k.blend('#6F8E76', '#18241D', d), '#9CC2A2', L); k.rect(0, 0, k.W, k.H, top); if (L) k.rays(k.cx, k.H * 0.42, k.H, 14, k.P.W[0].color, 0.2 * L, k.u * 0.1); const y = k.H * 0.6; k.rect(0, y, k.W, k.H, low); k.rect(0, y - 5, k.W, 9, k.blend(k.blend('#4E6B56', '#0F1813', d), '#6F9A78', L)); },
    back(k) {
      const L = k.lit, d = k.dark, w = k.tall ? 372 : 520, x0 = k.cx - w / 2, n = k.tall ? 6 : 9, c = w / n, rows = 4, y0 = k.gy - 372, wood = k.blend(k.blend('#7A4B2C', '#2E1C11', d), '#96613A', L);
      k.rr(x0 - 8, y0 - 8, w + 16, rows * c * 0.82 + 16, 6, wood, k.ink, 5); for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const X = x0 + i * c + 3, Y = y0 + r * c * 0.82 + 3, W = c - 6, H = c * 0.82 - 6, h = k.hash(i * 7 + r * 13); k.rect(X, Y, W, H, k.blend('#2B1A10', '#120B07', d)); if (h > 0.34) k.at(X + W / 2, Y + H * 0.56, (h - 0.6) * 0.3, 1, 1, () => { const col = k.blend(['#DDB982', '#F2E4C6', '#B9C9C6'][k.floor(h * 30) % 3], '#4A3A2A', d * 0.7); k.rr(-W * 0.38, -H * 0.3, W * 0.76, H * 0.62, 2, col, k.ink, 2); k.line([[-W * 0.36, -H * 0.27], [0, H * 0.08], [W * 0.36, -H * 0.27]], k.ink, 1.8); k.circ(0, H * 0.08, W * 0.09, RED); }); }
      k.rect(-320, k.gy, k.W + 640, 700, k.blend(k.blend('#8A5631', '#3A2313', d), '#A66B3E', L)); k.line([[-320, k.gy], [k.W + 320, k.gy]], k.ink, 5); for (let i = 1; i < 6; i++) k.line([[-320, k.gy + i * 26], [k.W + 320, k.gy + i * 26]], 'rgba(42,27,20,.35)', 3);
    },
    pod(k, s) { // طرد بخيط ولاصق ورقة العنوان
      const h = s.h * s.r, y = k.gy - h, w = s.w; k.rr(s.x - w / 2, y, w, h + 2, 5, k.lin(0, y, 0, k.gy, ['#DDB67C', '#C2935A']), k.ink, 4.4); k.rect(s.x - w * 0.17, y + 3, w * 0.34, h, 'rgba(255,246,220,.28)'); if (h > 84) { const q = y + h - 13; k.line([[s.x - w / 2 + 3, q], [s.x + w / 2 - 3, q]], '#F4E7C8', 4); k.line([[s.x - w * 0.36, y + 3], [s.x - w * 0.36, k.gy]], '#F4E7C8', 4); k.line([[s.x + w * 0.36, y + 3], [s.x + w * 0.36, k.gy]], '#F4E7C8', 4); }
      if (h > 66) { k.at(s.x, y + 43, s.i % 2 ? 0.015 : -0.015, 1, 1, () => { k.rr(-w / 2 + 6, -34, w - 12, 68, 3, CREAM, k.ink, 3); k.line([[-w / 2 + 9, 30], [w / 2 - 9, 30]], RED, 4, [9, 9]); k.line([[-w / 2 + 9, 30], [w / 2 - 9, 30]], BLUE, 4, [9, 9], 9); }); k.tag(s, y + 8, w - 18); }
    },
    who(k, o) { k.toon({ ...o, w: 66, h: 54, c: o.p.color, face: 0, body: (w, h, c) => { k.rr(-w / 2, -h, w, h, 6, k.tone(c, 0.28), k.ink, 3.8); k.line([[-w / 2 + 3, -3], [-w * 0.2, -h * 0.34]], k.tone(c, -0.3), 2.6); k.line([[w / 2 - 3, -3], [w * 0.2, -h * 0.34]], k.tone(c, -0.3), 2.6); k.poly([[-w / 2 + 2, -h + 1], [0, -h * 0.68], [w / 2 - 2, -h + 1]], c, k.ink, 3.2);
      k.circ(0, -h * 0.6, 9.5, RED, k.ink, 3); k.star(0, -h * 0.6, 5, CREAM, null, 0);
      // قبعة ساعي البريد
      k.d(`M-23 ${-h + 1}Q-27 ${-h - 21} 0 ${-h - 22}T23 ${-h + 1}Q0 ${-h - 6} -23 ${-h + 1}Z`, '#24405F', k.ink, 3.4); k.d(`M-25 ${-h + 3}Q0 ${-h - 9} 25 ${-h + 3}Q14 ${-h + 8} 0 ${-h + 6}T-25 ${-h + 3}Z`, '#14283D', k.ink, 3); k.circ(0, -h - 12, 4.6, '#F2BE45', k.ink, 2.2); } }); },
    // الظرف الذهبي: f فتح اللسان، p خروج الورقة، c شقوق الختم، z ثوانٍ من انكساره
    gold(k, X, Y, S, o) {
      const { f = 0, p = 0, c = 0, z = -1, name = '', shake = 0 } = o, I = k.ink, pocket = 'M-150 -88L0 22L150 -88V86Q150 95 141 95H-141Q-150 95 -150 86Z', flap = 'M-147 -93H147L8 30Q0 37 -8 30Z';
      k.at(X + (shake ? k.sin(k.u * 74) * shake : 0), Y, shake ? k.sin(k.u * 61) * shake * 0.004 : 0, S, S, () => {
        k.rr(-150, -95, 300, 190, 9, '#A8741A', I, 5); if (f > 0.5) k.at(0, -92, 0, 1, -(f - 0.5) * 2, () => { k.x.translate(0, 92); k.d(flap, '#C08A2A', I, 5); });
        if (p > 0) { k.x.save(); k.x.beginPath(); k.x.rect(-150, -330, 300, 420); k.x.clip(); const y = k.mix(20, -196, p); k.rr(-128, y, 256, 170, 5, CREAM, I, 4.5); k.txt('الفائز…', 0, y + 26, 22, { c: '#6A5748' }); if (name) k.txt(name, 0, y + 78, 52, { c: '#8A1A14', max: 226 }); else for (let i = 0; i < 3; i++) k.rr(-90 + i * 66, y + 58, 48, 12, 6, 'rgba(42,27,20,.16)'); k.x.restore(); }
        k.d(pocket, '#F0C354', I, 5); k.line([[-146, 92], [-34, -2]], 'rgba(42,27,20,.3)', 3.4); k.line([[146, 92], [34, -2]], 'rgba(42,27,20,.3)', 3.4); if (f < 0.5) k.at(0, -92, 0, 1, 1 - f * 2, () => { k.x.translate(0, 92); k.d(flap, '#E0AC3A', I, 5); }); const g = (k.u * 0.45) % 1; if (g < 0.5) k.star(-110 + g * 60, -60 + g * 20, 16 * k.sin(g * 2 * k.PI), '#FFF6D0', null, 0, 4, 0.22);
        const half = (sd) => { k.x.save(); k.x.beginPath(); [[3, -70], [-6, -24], [9, -6], [-8, 12], [6, 30], [-3, 70]].forEach(([a, b], i) => (i ? k.x.lineTo(a, b) : k.x.moveTo(a, b))); k.x.lineTo(sd * 80, 70); k.x.lineTo(sd * 80, -70); k.x.closePath(); k.x.clip(); k.at(-58, -59, 0, 1.88, 1.88, () => k.d(Nawer.BLOB, RED, '#7E1612', 3)); k.circ(0, 0, 40, null, '#7E1612', 4); k.x.restore(); };
        if (z < 0) k.at(0, 20, 0, 1, 1, () => { half(-1); half(1); const cr = [[[3, -58], [-6, -24], [9, -6]], [[9, -6], [-8, 12], [6, 30]], [[6, 30], [-3, 58]]]; for (let i = 0; i < c; i++) { k.line(cr[i], '#FFE2D2', 4); k.line([cr[i][1], [cr[i][1][0] + (i % 2 ? 26 : -28), cr[i][1][1] + 9]], '#FFE2D2', 3); } });
        else if (z < 0.9) [-1, 1].forEach((q) => k.alpha(1 - k.inv(0.55, 0.9, z), () => k.at(q * (10 + z * 190), 20 - k.sin(k.min(1, z * 2.4) * k.PI) * 46 + z * z * 330, q * z * 4.4, 1, 1, () => half(q))));
      });
    },
    over(k) {
      const e = k.u - k.C.sus - 0.12, X = k.cx, S = k.tall ? 0.98 : 0.86, Y = k.H * (k.tall ? 0.36 : 0.5); if (e < 0) return;
      // العدّ: كل رقم يشق الختم
      if (k.z < 1) { const c = k.count(), n = k.C.c.filter((t) => k.u >= t).length, a = k.back(e / 0.4) * (1 - k.inn(k.inv(0.72, 0.98, k.z))), z = k.z; if (k.direct && k.w >= 0) return this.named(k, X, Y, S); if (a > 0) this.gold(k, X, Y + (c ? k.max(0, 0.13 - c.e) * 40 : 0), S * a * (1 + (c ? k.max(0, 0.12 - c.e * 0.5) : 0)), { c: n, z, f: k.cl(z / 0.35), shake: c ? 1 + c.i * 1.6 : 0 }); if (c) k.digit(X, Y + 20 * S, 84 * S, { c: '#FFF1DE', s: '#7E1612', lw: 10, dy: 3 }); if (z >= 0) k.burst(k.C.t, X, Y + 20, { n: 26, c: [RED, '#7E1612', '#D85A4F'], v: 330, g: 560, life: 0.9, size: 8, seed: 4 }); return; }
      // قبل الفائز: الورقة تنسحب ببطء
      const q = k.u - k.F.sus - 0.2; if (!k.direct && q > 0 && k.w < 0) { const T = k.F.t - k.F.sus - 0.3; this.gold(k, X, Y + 34, S * k.back(q / 0.4), { z: 9, f: 1, p: 0.52 * k.io(k.inv(0.5, T, q)), shake: q / T * 1.4 }); } else if (k.w >= 0) this.named(k, X, Y, S);
    },
    // الورقة باسم الفائز ترتفع لأعلى الشاشة وتبقى لحظة
    named(k, X, Y, S) { const w = k.w; if (w > 2.75) return; const nm = k.P.wins.length > 3 ? 'تعادل!' : k.P.W.map((p) => p.name).join(' و'), a = k.out5(w / 0.5), x1 = k.tall ? X : k.W * 0.19, y = k.mix(Y - 60, k.H * (k.tall ? 0.17 : 0.4), a), z = 1 - k.inn(k.inv(2.45, 2.75, w)), sc = (k.tall ? 1 : k.min(0.8, k.W * 0.33 / 340)) * k.mix(0.7, 1, k.back(w / 0.45)) * z; if (w < 0.4) k.alpha(1 - w / 0.4, () => this.gold(k, X, Y + 34 + w * 500, S, { z: 9, f: 1 })); if (sc > 0) k.at(k.mix(X, x1, a), y, -0.025 + k.sin(k.u * 2) * 0.008, sc, sc, () => { k.rr(-166, -56, 332, 112, 5, 'rgba(0,0,0,.28)'); k.rr(-170, -62, 340, 112, 5, CREAM, '#D9A441', 6); k.txt('الظرف الذهبي باسم', 0, -36, 17, { c: '#6A5748' }); k.txt(nm, 0, 10, 54, { c: '#8A1A14', max: 306 }); }); },
    cues(k, cue) { k.C.c.forEach((t, i) => cue(t + 0.02, Z + 'crack', 0.8 + i * 0.15, 1.1 - i * 0.08)); if (!k.direct) { cue(k.C.t, Z + 'crack', 1.3, 0.8); cue(k.F.sus + 0.15, Z + 'land', 1); cue(k.F.sus + 0.6, Z + 'slip', 1); } else cue(k.F.t, Z + 'crack', 1.3, 0.8); cue(k.F.t + 0.05, 'page', 1); cue(k.F.t + 0.45, 'stamp', 0.9, 0.9); }
  });
})();
