/* نُقرة | يضغط ملفات .nq القديمة في مكانها: node studio/zip.js worlds/<عالم> … */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const zip = (b) => (b[0] === 78 && b[1] === 90 ? b : Buffer.concat([Buffer.from('NZ01'), Buffer.from(Uint32Array.of(b.length).buffer), zlib.deflateSync(b, { level: 9, memLevel: 9 })]));
module.exports = { zip };
if (require.main === module) for (const d of process.argv.slice(2)) { let a = 0, z = 0; for (const f of fs.readdirSync(d)) { if (!f.endsWith('.nq')) continue; const p = path.join(d, f), b = fs.readFileSync(p), q = zip(b); a += b.length; z += q.length; fs.writeFileSync(p, q); } console.log(d, (a / 1024).toFixed(0), '←', (z / 1024).toFixed(0), 'ك.ب'); }
