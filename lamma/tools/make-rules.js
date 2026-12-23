/* يولّد lamma/database.rules.json:  node lamma/tools/make-rules.js
   فكرة السرية: كل لاعب يرمي رقمين عشوائيين في sec/<الجولة>/f و w لا يقرؤهما أحد.
   المزيف = مجموع f باقي القسمة على عدد اللاعبين، والكلمة = مجموع w على طول القائمة.
   القاعدة هي من تجمع: تفتح w لأصحاب السالفة وترفضها للمزيف، ولا تفتح f إلا بعد إغلاق التصويت.
   فلا جهاز المشرف ولا غيره يعرف السر قبل وقته. */
const fs = require('fs'), path = require('path');
const MAX = 10;
const pub = (x) => `root.child('lamma/' + $room + '/pub/${x}')`;
const inRound = (d, x = '') => `root.child('lamma/' + $room + '/pub/${d}/' + $r${x ? ` + '/${x}'` : ''})`;
const rd = (x) => inRound('rd', x);
const sec = (x) => `root.child('lamma/' + $room + '/sec/' + $r + '/${x}')`;
const n = rd('n') + '.val()';
const sum = [...Array(MAX).keys()].map((i) => (i < 3 ? sec('f/' + i) + '.val()' : `(${n} > ${i} ? ${sec('f/' + i)}.val() : 0)`)).join(' + ');
const FAKE = `((${sum}) % ${n})`;
const ROOM = "auth != null && $room.matches(/^[0-9]{5}$/)";
const HOST = `${ROOM} && ${pub('host')}.val() === auth.uid`;
const me = `root.child('lamma/' + $room + '/pub/rd/' + $r + '/u/' + auth.uid)`;
const inR = `${me}.exists()`;
const mine = `${ROOM} && ${inR} && ('' + ${me}.val()) === $i`;
const st = (x) => pub('st/' + x) + '.val()';
const has = (d, x) => inRound(d, x) + '.exists()';
const allVoted = [...Array(MAX).keys()].map((i) => `(${n} <= ${i} || ${has('vd', i)} || ${has('lv', i)})`).join(' && ');
const num = (a, b) => ({ '.validate': `newData.isNumber() && newData.val() >= ${a} && newData.val() <= ${b}` });
const str = (l) => ({ '.validate': `newData.isString() && newData.val().length <= ${l}` });
const NO = { '.validate': false };
// صاحب الخانة رقم $i في الجولة
const holder = `root.child('lamma/' + $room + '/pub/p/' + ${`root.child('lamma/' + $room + '/pub/rd/' + $r + '/i/' + $i)`}.val())`;

const rules = {
  rules: {
    '.read': false, '.write': false,
    lamma: {
      $room: {
        '.write': `${HOST} && !newData.exists()`,
        pub: {
          '.read': ROOM,
          c: { '.write': `${ROOM} && !data.exists()`, '.validate': 'newData.val() === now' },
          // المشرف: أول من أنشأ، ثم ينتقل لغيره إذا انقطع أو طلع
          host: { '.write': `${ROOM} && newData.isString() && ((!data.exists() && newData.val() === auth.uid) || (data.val() === auth.uid && ${`root.child('lamma/' + $room + '/pub/p/' + newData.val())`}.exists()) || (newData.val() === auth.uid && ${`root.child('lamma/' + $room + '/pub/p/' + auth.uid)`}.exists() && ${`root.child('lamma/' + $room + '/pub/p/' + data.val() + '/on')`}.val() !== true))` },
          g: { '.write': HOST, '.validate': "newData.isString() && newData.val().matches(/^(barra|hirba|shakh|kamml)$/)" },
          cw: { '.write': HOST, ...str(1200) },
          set: { '.write': HOST,
            R: num(1, 20), q: num(1, 3), tq: num(0, 120), tv: num(15, 120), cats: str(80),
            lv: { '.validate': 'newData.isString() && newData.val().matches(/^[123]{1,3}$/)' },
            pts: { e: num(0, 9), g: num(0, 9), h: num(0, 9), r: num(0, 9), $x: NO }, $x: NO },
          p: { $uid: {
            '.write': `${ROOM} && ((auth.uid === $uid && ${pub('host')}.exists()) || (${pub('host')}.val() === auth.uid && !newData.exists()))`,
            '.validate': "newData.hasChildren(['n', 'j'])",
            n: { '.validate': 'newData.isString() && newData.val().length > 0 && newData.val().length <= 16' },
            av: { '.validate': 'newData.isString() && newData.val().matches(/^[0-7][0-7][0-6]$/)' },
            j: { '.validate': 'newData.isNumber()' }, at: { '.validate': 'newData.val() === now || newData.val() === data.val()' },
            on: { '.validate': 'newData.isBoolean()' }, left: { '.validate': 'newData.isBoolean()' }, $x: NO } },
          st: { '.write': HOST, '.validate': "newData.hasChildren(['ph', 'r', 'k'])",
            ph: { '.validate': "newData.isString() && newData.val().matches(/^(lobby|deal|look|ask|talk|vote|out|guess|end|podium)$/)" },
            r: { '.validate': 'newData.isString() && newData.val().matches(/^[0-9]{1,3}$/)' },
            k: num(0, 99), k0: num(0, 999), ends: { '.validate': "newData.isNumber() && (newData.parent().child('ph').val() !== 'vote' || newData.val() >= now + 8000)" }, $x: NO },
          rd: { $r: { '.write': `${HOST} && !data.exists()`, '.validate': "$r.matches(/^[0-9]{1,3}$/) && newData.hasChildren(['n', 'u', 'i', 'cat', 'pool'])",
            n: num(3, MAX), g: str(8), cat: str(8), pool: str(200),
            u: { $uid: { '.validate': "newData.isNumber() && newData.parent().parent().child('i/' + newData.val()).val() === $uid" } },
            i: { $i: { '.validate': "newData.isString() && newData.parent().parent().child('u/' + newData.val()).exists() && ('' + newData.parent().parent().child('u/' + newData.val()).val()) === $i" } }, $x: NO } },
          ql: { $r: { '.write': HOST, ...str(400) } },
          qs: { $r: { '.write': `${ROOM} && (${pub('host')}.val() === auth.uid || (${inR} && newData.child('i').val() === data.child('i').val() + 1))`,
            i: num(0, 90), at: { '.validate': 'newData.val() === now' }, $x: NO } },
          dd: { $r: { $i: { '.write': mine, '.validate': 'newData.val() === true' } } },
          sn: { $r: { $i: { '.write': mine, '.validate': 'newData.val() === true' } } },
          vd: { $r: { $i: { '.write': `${mine} && ${st('ph')} === 'vote'`, '.validate': 'newData.val() === true' } } },
          // لاعب طلع وسط الجولة: القاعدة وحدها تقول هل كان المزيف، ولا تُسأل إلا عن منقطع فعلًا
          lv: { $r: { $i: { '.write': `${HOST} && !data.exists() && !${has('op', 'f')} && (!${holder}.exists() || ${holder}.child('left').val() === true || (${holder}.child('on').val() === false && ${holder}.child('at').val() < now - 20000))`,
            '.validate': `newData.val() === (('' + ${FAKE}) === $i ? 'fake' : 'safe')` } } },
          vo: { $r: { '.write': `${HOST} && !data.exists() && !${has('res')}`, '.validate': "newData.isString() && newData.val().matches(/^(deal|fake|few|host)$/)" } },
          op: { $r: {
            f: { '.write': `${HOST} && !data.exists()`, '.validate': `newData.val() === true && (${has('vo')} || (${st('r')} === $r && ${st('ph')} === 'vote' && (now >= ${st('ends')} - 1500 || (${allVoted}))))` },
            w: { '.write': `${HOST} && !data.exists()`, '.validate': `newData.val() === true && (${has('vo')} || (${has('op', 'f')} && (${st('ph')} === 'out' || ${has('gu')} || (${st('ph')} === 'guess' && now >= ${st('ends')} - 1500))))` }, $x: NO } },
          o: { $r: { '.write': `${ROOM} && ${inR} && !data.exists() && ${has('op', 'f')} && ${me}.val() !== ${FAKE}`, '.validate': 'newData.isString() && newData.val().matches(/^[0-9]{1,2}(,[0-9]{1,2}){5}$/)' } },
          gu: { $r: { '.write': `${ROOM} && ${inR} && !data.exists() && ${has('op', 'f')} && !${has('op', 'w')} && ${has('o')} && ${me}.val() === ${FAKE}`, ...num(0, 5) } },
          res: { $r: { '.write': `${HOST} && !data.exists() && ${has('op', 'w')}`, '.validate': "newData.hasChildren(['cat', 'w', 't'])",
            g: str(8), cat: str(8), w: num(0, 60), t: str(30), f: str(128), x: { '.validate': "newData.isString() && newData.val().matches(/^(esc|gok|gno|void)$/)" }, tie: { '.validate': 'newData.isBoolean()' },
            d: { $uid: num(0, 9) }, $x: NO } },
          $x: NO
        },
        sec: { $r: {
          f: { '.read': `${ROOM} && ${has('op', 'f')}`, $i: { '.write': `${mine} && !data.exists() && !${has('vo')}`, ...num(0, 2519999) } },
          w: { '.read': `${ROOM} && (${has('op', 'w')} || (${inR} && ${me}.val() !== ${FAKE}))`, $i: { '.write': `${mine} && !data.exists() && !${has('vo')}`, ...num(0, 2519999) } },
          out: { '.read': `${ROOM} && ${inR} && ${me}.val() === ${FAKE}` },
          v: { '.read': `${ROOM} && ${has('op', 'f')}`, $i: { '.write': `${mine} && !data.exists() && ${st('r')} === $r && ${st('ph')} === 'vote' && !${has('op', 'f')}`, '.validate': `newData.isNumber() && newData.val() >= 0 && newData.val() < ${n} && ('' + newData.val()) !== $i` } }
        } }
      }
    }
  }
};
fs.writeFileSync(path.join(__dirname, '../database.rules.json'), JSON.stringify(rules, null, 1) + '\n');
console.log('database.rules.json', JSON.stringify(rules).length, 'حرفًا');
