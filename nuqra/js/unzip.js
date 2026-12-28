/* =========================================================
   نُقرة | فك ضغط ملفات العوالم (zlib). المتصفح يفكها بنفسه إن استطاع، وإلا فهذا البديل للأجهزة القديمة
   الملف: NZ01 ثم الحجم الأصلي (4 بايت) ثم البيانات
   ========================================================= */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Unzip = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  // جدول هوفمان: عدد الرموز لكل طول، ثم الرموز مرتبة
  function tree(L) { const c = new Uint16Array(16), o = new Uint16Array(16), s = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; L.forEach((l, i) => { if (l) s[o[l]++] = i; }); return { c, s }; }
  function inflate(src, size) {
    const out = new Uint8Array(size); let p = 2, b = 0, n = 0, w = 0, last = 0, fix = null; // أول بايتين ترويسة zlib
    const bits = (k) => { while (n < k) { b |= src[p++] << n; n += 8; } const v = b & ((1 << k) - 1); b >>>= k; n -= k; return v; };
    const sym = (t) => { let code = 0, first = 0, at = 0; for (let l = 1; l < 16; l++) { if (!n) { b = src[p++]; n = 8; } code |= b & 1; b >>>= 1; n--; const c = t.c[l]; if (code - c < first) return t.s[at + code - first]; at += c; first = (first + c) << 1; code <<= 1; } throw new Error('ملف تالف'); };
    while (!last) {
      last = bits(1); const type = bits(2);
      if (type === 0) { b = n = 0; const l = src[p] | (src[p + 1] << 8); p += 4; out.set(src.subarray(p, p + l), w); p += l; w += l; continue; }
      let lt, dt;
      if (type === 1) { if (!fix) { const L = []; for (let i = 0; i < 288; i++) L.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); fix = [tree(L), tree(new Array(30).fill(5))]; } [lt, dt] = fix; } else {
        const a = bits(5) + 257, d = bits(5) + 1, c = bits(4) + 4, C = new Array(19).fill(0); for (let i = 0; i < c; i++) C[ORD[i]] = bits(3); const ct = tree(C), L = []; while (L.length < a + d) { const s = sym(ct); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (k--) L.push(v); } } lt = tree(L.slice(0, a)); dt = tree(L.slice(a));
      }
      for (;;) { const s = sym(lt); if (s < 256) out[w++] = s; else if (s === 256) break; else { const l = LB[s - 257] + bits(LX[s - 257]), e = sym(dt), d = DB[e] + bits(DX[e]); for (let i = 0; i < l; i++, w++) out[w] = out[w - d]; } }
    }
    return out;
  }
  // يعيد ArrayBuffer مفكوكًا. الملف غير المضغوط يرجع كما هو
  async function open(buf) {
    const h = new Uint8Array(buf, 0, 4); if (h[0] !== 78 || h[1] !== 90) return buf; const size = new DataView(buf).getUint32(4, true), src = new Uint8Array(buf, 8);
    if (typeof DecompressionStream === 'function') { try { return await new Response(new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); } catch (e) { /* البديل */ } }
    return inflate(src, size).buffer;
  }
  return { open, inflate };
});
