/* نُقرة | يضغط المجسمات بـ meshoptimizer (رخصة MIT) ويقسمها: base.nq للأرض والمعالم، و h<رقم>.nq لكل حفرة */
const fs = require('fs'), path = require('path'), [tmp, out] = process.argv.slice(2);
(async () => {
  const mo = await import(process.env.MESHOPT || '/tmp/npm/node_modules/meshoptimizer/index.js'), { MeshoptEncoder: E } = mo; await E.ready;
  const H = JSON.parse(fs.readFileSync(path.join(tmp, 'raw.json'))), raw = fs.readFileSync(path.join(tmp, 'raw.bin')), files = {};
  const at = (m) => (m.kind === 'chunk' ? (/^h\d/.test(m.n) ? m.n.split('_')[0] : 'base') : m.kind === 'mover' ? 'h' + (m.hole + 1) : 'base');
  for (const m of H.meshes) {
    let vb = new Uint8Array(raw.subarray(m.v[0], m.v[0] + m.v[1])), ib = new Uint32Array(raw.buffer.slice(raw.byteOffset + m.i[0], raw.byteOffset + m.i[0] + m.i[1]));
    if (H.grain) { // نقش الطين والحجر يحسبه المظلّل من موضع السطح، فلا نحفظ إحداثياته إلا للخشب والسعف والورق (عروقها تتبع شكل القطعة)
      vb = vb.slice(); const c = vb.length / 20, seen = new Map(), re = new Uint32Array(c), keep = []; for (let i = 0; i < c; i++) { const o = i * 20; if (!H.grain[vb[o + 6]]) vb.fill(0, o + 12, o + 16); const k = Buffer.from(vb.buffer, vb.byteOffset + o, 20).toString('latin1'); let q = seen.get(k); if (q === undefined) { q = keep.length; seen.set(k, q); keep.push(i); } re[i] = q; }
      const t = new Uint8Array(keep.length * 20); keep.forEach((i, j) => t.set(vb.subarray(i * 20, i * 20 + 20), j * 20)); vb = t; ib = ib.map((i) => re[i]); }
    if (m.kind === 'chunk') { vb = vb.slice(); const u = new Uint16Array(vb.buffer, vb.byteOffset, vb.length / 2), st = m.ex / 65535, kx = Math.max(1, Math.round(0.006 / st)), kz = Math.max(1, Math.round(0.0015 / st)), R = (i, q) => { u[i] = Math.min(65535, Math.round(u[i] / q) * q); }; for (let i = 0; i < u.length; i += 10) { R(i, kx); R(i + 1, kx); R(i + 2, kz); R(i + 8, 32); R(i + 9, 32); vb[i * 2 + 10] = Math.min(255, Math.round(vb[i * 2 + 10] / 64) * 64); } } // ستة ملّيمترات تكفي للأرض والمباني (والارتفاع أدق حتى لا تتداخل طبقات الأرضية)، ونصف بكسل لصورة الضوء، وخمس درجات لبروز الحافة: ملف أصغر
    const [remap, n] = E.reorderMesh(ib, true, true), nv = new Uint8Array(n * 20); for (let i = 0; i < remap.length; i++) if (remap[i] !== 0xffffffff) nv.set(vb.subarray(i * 20, i * 20 + 20), remap[i] * 20);
    const V = E.encodeVertexBuffer(nv, n, 20), I = E.encodeIndexBuffer(new Uint8Array(ib.buffer), ib.length, 4), f = (files[at(m)] = files[at(m)] || { head: { meshes: [] }, blobs: [], off: 0 }), put = (b) => { const o = f.off; f.blobs.push(b); f.off += b.length; return [o, b.length]; };
    f.head.meshes.push({ n: m.n, kind: m.kind, hole: m.hole, mv: m.mv, sway: m.sway, lo: m.lo.map((v) => +v.toFixed(4)), hi: m.hi.map((v) => +v.toFixed(4)), ex: +m.ex.toFixed(5), vc: n, ic: ib.length, v: put(V), i: put(I) });
  }
  if (files.base) { const f = files.base, b = raw.subarray(H.ins[0], H.ins[0] + H.ins[1]); f.head.ins = [f.off, b.length, H.inst]; f.blobs.push(b); f.off += b.length; Object.assign(f.head, { id: H.id, lmax: H.lmax, sun: H.sun }); }
  let tot = 0; for (const [k, f] of Object.entries(files)) { let h = Buffer.from(JSON.stringify(f.head)); h = Buffer.concat([h, Buffer.alloc((4 - (h.length % 4)) % 4, 32)]); const b = Buffer.concat([Buffer.from('NQ01'), Buffer.from(Uint32Array.of(h.length).buffer), h, ...f.blobs]); const q = require('./zip.js').zip(b); fs.writeFileSync(path.join(out, k + '.nq'), q); tot += q.length; }
  let img = 0; fs.readdirSync(out).forEach((f) => { if (f.endsWith('.webp')) img += fs.statSync(path.join(out, f)).size; }); console.log(`المجسمات ${(tot / 1024).toFixed(0)} ك.ب، والإضاءة ${(img / 1024).toFixed(0)} ك.ب، المجموع ${((tot + img) / 1048576).toFixed(2)} م.ب`);
})();
