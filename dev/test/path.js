// The bent and twisted halls, checked without a browser (a second or two): plans worlds of many sizes with the real
// dev/src/world/20-path.js and 30-plan.js and checks that
//   - wherever a painting hangs, the hall is straight and level along its whole panel and name plaque (the panel reaches
//     .28 m past one side of the painting and .84 m past the other), so the curved or twisted wall never cuts into them;
//   - the Hall of Doors never bends tighter than 4 m across, and still winds;
//   - the Twisting Hall still makes its one whole turn.
// usage: node dev/test/path.js
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '..', 'src', 'world') + '/';
const src = fs.readFileSync(D + '20-path.js', 'utf8') + '\n' + fs.readFileSync(D + '30-plan.js', 'utf8');
function sm(e0, e1, x) { var t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t) }
let fails = 0;
function check(name, ok, extra) { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || !extra ? '' : ' | ' + extra)); if (!ok) fails++ }
function plan(n, w, reduce) {
  const ART = []; for (let i = 0; i < 2 * n + 1; i++) ART.push({ t: 'P' + i, w: w, h: w * 1.3 });
  const range = (a, b) => [...Array(b - a).keys()].map(i => i + a);
  // the first collection hangs in the Twisting Hall, the third in the Hall of Doors
  const COLLECTIONS = [{ t: 'a', d: '', works: range(0, n), soon: 0 }, { t: 'b', d: '', works: [n], soon: 0 }, { t: 'c', d: '', works: range(n + 1, 2 * n + 1), soon: 0 }];
  const f = new Function('ART', 'COLLECTIONS', 'sm', 'reduce', 'siteT', 'esc', 'innerWidth', 'innerHeight',
    src + ';planWorld();return{SECS:SECS,headAt:headAt,twistAt:twistAt,PH:PH,PT:PT}');
  return f(ART, COLLECTIONS, sm, reduce, () => '', s => s, 1280, 800);
}
function along(S, h, fn) {   // how much fn changes along the painting's panel and plaque (with 3 cm to spare)
  const s = -h.z, a = s - (h.ow / 2 + .84 + .03), b = s + (h.ow / 2 + .84 + .03); let mn = 1e9, mx = -1e9;
  for (let t = a; t <= b; t += .01) { const v = fn(t); mn = Math.min(mn, v); mx = Math.max(mx, v) }
  return mx - mn;
}
const sizes = [.5, 1, 1.5, 2.6];   // catalogue widths in metres (they hang at 1.7 x)
for (const n of [1, 2, 3, 4, 6, 9, 14]) for (const w of sizes) {
  const r = plan(n, w, false), tag = `${n} painting${n > 1 ? 's' : ''}, ${w} m wide: `;
  const doors = r.SECS.find(s => s.kind === 'doors'), twist = r.SECS.find(s => s.kind === 'twist');
  let turn = 0, roll = 0, kap = 0, most = 0;
  doors.hangs.forEach(h => { turn = Math.max(turn, along(doors, h, r.headAt)) });
  twist.hangs.forEach(h => { roll = Math.max(roll, along(twist, h, r.twistAt)) });
  for (let t = -doors.z0; t < -doors.z1; t += .05) { kap = Math.max(kap, Math.abs(r.headAt(t + .05) - r.headAt(t)) / .05); most = Math.max(most, Math.abs(r.headAt(t))) }
  check(tag + 'the Hall of Doors is straight along every painting, panel and plaque', turn < 1e-9, turn);
  check(tag + 'the Twisting Hall is level along every painting, panel and plaque', roll < 1e-9, roll);
  check(tag + 'the Hall of Doors bends no tighter than 4 m across', kap <= .2501, (1 / kap).toFixed(2) + ' m');
  if (w <= 1) check(tag + 'the Hall of Doors still winds (at least 20 degrees)', most > 20 * Math.PI / 180, (most * 180 / Math.PI).toFixed(0) + ' degrees');
  check(tag + 'the Twisting Hall makes one whole turn', Math.abs(r.twistAt(-twist.z1 - 1) - 2 * Math.PI) < 1e-6, r.twistAt(-twist.z1 - 1));
}
{ const r = plan(4, 1, true); let m = 0; for (let i = 0; i < r.PH.length; i++) m = Math.max(m, Math.abs(r.PH[i]), Math.abs(r.PT[i]));
  check('visitors who ask for less motion get halls that neither wind nor twist', m === 0, m) }
console.log(fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);
