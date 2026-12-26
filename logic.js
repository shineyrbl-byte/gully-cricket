export const SPOTS = { roof: ['Terrace', 6], wall: ['Far wall', 4], scooter: ['Scooter', 2], lane: ['Open lane', 1], window: ['Aunty’s window', 0], catcher: ['One tip, one hand', 0], drain: ['The drain', 0] }, WIDE = 78, BALLS = 12, WICKETS = 3;
export const RIVALS = [['Lane 2 Boys', 18], ['Tuition Tigers', 24], ['Society Uncles', 30], ['Water Tank XI', 36], ['Hostel Block C', 41], ['The Bade Log', 46]];
export function field(n, rand = Math.random) { const l = ['roof', 'wall', 'wall', 'scooter', 'lane', 'window', n % 6 > 1 ? 'catcher' : 'lane', 'drain', ...(n % 6 > 3 ? ['window'] : [])]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } const w = l.map((k) => (k === 'roof' ? 0.75 : k === 'lane' ? 1.25 : 1)), t = w.reduce((a, b) => a + b); let a = -WIDE; return l.map((k, i) => { const z = (w[i] / t) * WIDE * 2, q = { k, a, b: a + z }; a += z; return q; }); }
export const newMatch = (n = 0, rand = Math.random) => ({ n, rival: RIVALS[n % 6][0], target: RIVALS[n % 6][1] + 12 * Math.floor(n / 6), runs: 0, balls: 0, out: 0, field: field(n, rand), stage: 'wait', t: 0, ball: null, hit: null, last: null, end: null, events: [], rand });
const bowl = (m) => { const f = 1 + Math.min(0.5, m.n * 0.05), slow = m.rand() < 0.2; return { time: (slow ? 1.35 : 0.85 + m.rand() * 0.25) / f, line: (m.rand() - 0.5) * 1.6, curve: (m.rand() - 0.5) * 1.2, slow }; };
export const angle = (err) => Math.max(-90, Math.min(90, err * 520));
export function swing(m) {
  if (m.stage === 'run') { m.steps++; m.events.push('step'); return; } if (m.stage !== 'bowl' || m.swung) return; const err = m.t - m.ball.time; m.swung = true; if (Math.abs(err) > 0.16) { m.events.push('air'); return; }
  const a = angle(err), s = m.field.find((q) => a >= q.a && a < q.b), near = Math.abs(a) <= WIDE; m.hit = { a, k: near ? s.k : 'lane', edge: !near }; m.stage = 'hit'; m.t = 0; m.events.push('bat');
}
function done(m, runs, out, text) { m.runs += runs; m.out += out ? 1 : 0; m.last = { runs, out, text }; m.stage = 'after'; m.t = 0; m.events.push(out ? 'out' : runs >= 4 ? 'big' : runs ? 'runs' : 'dot'); if (m.runs >= m.target) m.end = 'won'; else if (m.balls >= BALLS || m.out >= WICKETS) m.end = m.runs === m.target - 1 ? 'tied' : 'lost'; }
export const STEPS = 14, RUN = 2.6;
export function step(m, dt) {
  m.events = []; m.t += dt; if (m.stage === 'wait' && m.t > 0.7) { m.ball = bowl(m); m.stage = 'bowl'; m.t = 0; m.swung = false; m.hit = null; m.balls++; m.events.push('bowl'); }
  else if (m.stage === 'bowl' && m.t > m.ball.time + 0.17) { const on = Math.abs(m.ball.line) < 0.32; done(m, 0, on, on ? 'Bricks down. Bowled!' : 'Left alone. No run.'); }
  else if (m.stage === 'hit' && m.t > 0.75) { const k = m.hit.k; if (k === 'window') { m.stage = 'run'; m.t = 0; m.steps = 0; m.events.push('glass'); } else if (k === 'catcher') done(m, 0, true, 'One tip, one hand. Out!'); else if (k === 'drain') done(m, 0, true, 'In the drain. Out, and you fetch it.'); else done(m, SPOTS[k][1], false, m.hit.edge ? 'Edged for 1.' : { roof: 'On the terrace! SIX!', wall: 'Off the far wall. FOUR!', scooter: 'Dent in the scooter. 2 runs.', lane: 'Down the lane for 1.' }[k]); }
  else if (m.stage === 'run') { if (m.steps >= STEPS) done(m, 0, false, 'You escaped! Aunty blames Pinku.'); else if (m.t > RUN) done(m, 0, true, 'Aunty has your ear. Out!'); }
  else if (m.stage === 'after' && m.t > 1.3 && !m.end) { m.stage = 'wait'; m.t = 0; if (m.balls % 6 === 0) { m.field = field(m.n, m.rand); m.events.push('field'); } } return m;
}
