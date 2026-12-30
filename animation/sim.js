// Mission logic: pure functions of time. Metres, x forward, y left, z up. Angles in degrees unless noted.
const D = Math.PI / 180;
const ROBOT = { L: .58, W: .42, wb: .32, track: .375, r: .075, sx: .23, sz: .32, L1: .245, L2: .175, G: .12, off: .07, binX: -.085 };
const PLAT = { x0: .6, x1: 2.8, y0: 1.2, y1: 2.8, h: .15 }, RAMP = { x0: .04, x1: .6, y0: 1.55, y1: 2.45 };
const TRAY = { x: -1.72, y: .685, w: .4, l: .5, h: .14 };
const OBST = {
  round: [{ k: 'tree', x: -.5, y: -1.35, r: .11 }, { k: 'tree', x: 2.1, y: .3, r: .11 }, { k: 'pot', x: -1.5, y: -1.2, r: .15 }, { k: 'pot', x: 2.4, y: -1.6, r: .17 }, { k: 'pot', x: -2.6, y: 2.55, r: .15 }],
  wall: { x0: -1.2, x1: -.2, y0: .15, y1: .25, h: .6 }
};
const ITEMS = {
  cup:    { name: 'Paper cup',    x: -.9, y: -2.45, z: 0,   hc: .0475, tip: .05,  grip: .076 },
  bottle: { name: 'PET bottle',   x: 1.3, y: -2.45, z: 0,   hc: .032,  tip: .022, grip: .066 },
  box:    { name: 'Juice box',    x: 1.9, y: 2,     z: .15, hc: .055,  tip: .055, grip: .052 }
};
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;

// Arm angles for a target R metres from the yaw axis, in direction phi, fingertips at height z, gripper pointing down.
function ik(R, z, phi = 0) {
  const { L1, L2, G, off, sz } = ROBOT, p = Math.sqrt(R * R - off * off), h = z + G - sz;
  const c = (p * p + h * h - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  if (Math.abs(c) > 1) throw new Error('Out of reach: R=' + R + ' z=' + z);
  const e = -Math.acos(c), s = Math.atan2(h, p) - Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
  return [phi - Math.asin(off / R) / D, s / D, e / D, -90 - s / D - e / D];
}
function groundAt(x, y) {
  if (x >= PLAT.x0 && x <= PLAT.x1 && y >= PLAT.y0 && y <= PLAT.y1) return PLAT.h;
  if (x > RAMP.x0 && x < RAMP.x1 && y >= RAMP.y0 && y <= RAMP.y1) return PLAT.h * (x - RAMP.x0) / (RAMP.x1 - RAMP.x0);
  return 0;
}
function tilt(s) {
  const c = Math.cos(s.h * D) * ROBOT.wb / 2, n = Math.sin(s.h * D) * ROBOT.wb / 2;
  const f = groundAt(s.x + c, s.y + n), b = groundAt(s.x - c, s.y - n);
  return { z: (f + b) / 2, pitch: Math.atan2(f - b, ROBOT.wb) / D };
}

const STOW = [0, 180, -180, 0], OVER = [80, 90, -90, 0], DROP = ik(ROBOT.sx - ROBOT.binX, .39, 180), FRONT = ik(.27, .3);
const acts = [], steps = [];
let S = { x: -2.45, y: -2.45, h: 0, j: STOW, g: .02, bin: 0, items: { cup: { m: 'floor' }, bottle: { m: 'floor' }, box: { m: 'floor' } }, seen: '' }, T = 0;
function act(d, cap, f) { const s0 = S; acts.push({ t0: T, d, cap, s0, f }); T += d; S = f(s0, 1); }
const step = n => steps.push({ t: T, n });
const joints = (d, cap, to, extra = {}) => act(d, cap, (s, u) => ({ ...s, ...(u >= 1 ? extra : {}), j: s.j.map((a, i) => mix(a, to[i], ease(u))) }));
function turn(h, cap) { let dh = ((h - S.h + 540) % 360) - 180; if (Math.abs(dh) < .5) return; act(Math.max(.6, Math.abs(dh) / 75), cap, (s, u) => ({ ...s, h: s.h + dh * ease(u) })); }
function drive(x, y, cap, back) { const d = Math.hypot(x - S.x, y - S.y); act(d / .42 + .3, cap, (s, u) => ({ ...s, x: mix(s.x, x, ease(u)), y: mix(s.y, y, ease(u)) })); }
function goto(x, y, cap) { turn(Math.atan2(y - S.y, x - S.x) / D, cap); drive(x, y, cap); }
const pause = (d, cap, extra = {}) => act(d, cap, s => ({ ...s, ...extra }));
const setItem = (s, k, v) => ({ ...s, items: { ...s.items, [k]: v } });
function pick(k) {
  const it = ITEMS[k], R = Math.hypot(it.x - S.x, it.y - S.y) - ROBOT.sx, up = it.tip + .13, n = it.name.toLowerCase();
  pause(.9, `${it.name} found. The camera measures its position.`, { seen: k });
  joints(1.5, 'The arm unfolds and moves above the item.', ik(R, up), { g: .11 });
  act(.4, 'The gripper opens to 110 mm.', (s, u) => ({ ...s, g: mix(.02, .11, ease(u)) }));
  act(.9, 'Straight down. The joint angles come from the arm equations.', (s, u) => ({ ...s, j: ik(R, mix(up, it.tip, ease(u))) }));
  act(.6, `The fingers close on the ${n}.`, (s, u) => { const q = { ...s, g: mix(.11, it.grip, ease(u)) }; return u >= 1 ? { ...setItem(q, k, { m: 'held' }), seen: '' } : q; });
  act(1, 'Lift, and check that the grip is holding.', (s, u) => ({ ...s, j: ik(R, mix(it.tip, .44, ease(u))) }));
  joints(1.4, 'Swing over the bin.', DROP);
  act(.6, `Release. The ${n} drops into the bin.`, (s, u) => setItem({ ...s, g: mix(it.grip, .11, ease(u * 2)) }, k, { m: 'fall', u }));
  joints(.9, 'The arm folds flat, below the LiDAR beam.', OVER, { g: .02 }); joints(.9, 'The arm folds flat, below the LiDAR beam.', STOW);
}

step('Start'); pause(1.6, 'The robot starts at its dock and scans the arena.');
step('Pick a cup'); drive(-1.4, -2.45, 'Driving towards the first item.'); pick('cup');
step('Pick a bottle'); drive(.8, -2.45, 'The LiDAR maps walls, trees and pots along the way.'); pick('bottle');
step('Wait for a person'); goto(.8, -1.6, 'Heading for the raised platform.');
const CROSS = T + 1.3; pause(2.6, 'A person is crossing. The robot stops and waits.');
drive(.8, .35, 'The way is clear, so it continues.'); goto(-.8, .9, 'Around the platform to reach the ramp.');
step('Climb the ramp'); goto(-.8, 2, 'Lining up with the ramp: straight and centred.'); goto(1.4, 2, 'Up the 15° ramp. Tilted LiDAR scans are ignored here.');
step('Pick on the platform'); pick('box');
step('Empty the bin'); goto(-.8, 2, 'Back down the ramp.'); goto(-2.2, 1.5, 'In this demo three items fill the bin, so it goes to empty it.'); goto(-2.2, .6, 'Parking beside the disposal tray.');
joints(1.4, 'The arm moves clear of the bin.', FRONT);
act(2.2, 'The bin tips 130° to the left.', (s, u) => ({ ...s, bin: 130 * ease(u), items: Object.fromEntries(Object.keys(s.items).map(k => [k, { m: 'tray', u: Math.max(0, (u - .6) / .4) }])) }));
pause(.5, 'Empty.'); act(1.4, 'The bin returns.', (s, u) => ({ ...s, bin: 130 * (1 - ease(u)) })); joints(1.2, 'The arm folds again.', STOW);
step('Dock'); goto(-2.2, -2.45, 'No litter left, so it goes home.'); turn(0, 'Turning to line up with the dock.'); drive(-2.45, -2.45, 'Reversing into the dock.'); pause(1.5, 'Docked. Task complete, with no human control.');
const TOTAL = T;

function personAt(t) { const raw = .8 + .8 * (CROSS - t); return { x: Math.min(2.5, Math.max(-1.1, raw)), y: -.6, walking: raw < 2.5 && raw > -1.1 }; }
function stateAt(t) {
  t = Math.min(Math.max(t, 0), TOTAL - 1e-6);
  let a = acts[0]; for (const b of acts) if (b.t0 <= t) a = b;
  return { ...a.f(a.s0, (t - a.t0) / a.d), cap: a.cap, ...tilt(a.f(a.s0, (t - a.t0) / a.d)) };
}
