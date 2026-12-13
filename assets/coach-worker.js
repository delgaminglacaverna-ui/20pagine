let FRENCH_MODE = false;
const Ht = 1,
  Zt = 2,
  Vt = 3,
  _t = 4,
  Lt = 5,
  Rt = 6,
  oe = 7,
  Zf = [0, 100, 280, 320, 479, 929, 6e4, 400],
  Vf = [0, 1, 3, 3, 5, 9, 2, 4],
  Xe = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ],
  Tc = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ],
  pc = [...Xe, ...Tc],
  Lf = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ],
  Qe = new Int8Array(100).fill(15);
Qe[91] = 13;
Qe[98] = 14;
Qe[95] = 12;
Qe[1] = 7;
Qe[8] = 11;
Qe[5] = 3;
const Qt = (o, h) => o >= 0 && o < 10 && h >= 0 && h < 10,
  ca = (o) => (o / 10) | 0,
  ia = (o) => o % 10,
  Ge = (o) => String.fromCharCode(97 + ia(o)) + (10 - ca(o)),
  nr = (o) => (10 - parseInt(o.slice(1), 10)) * 10 + (o.charCodeAt(0) - 97),
  cr = [oe, _t, Zt, Vt, Lt, Rt, Vt, Zt, _t, oe];

class rr {
  b = new Int8Array(100);
  turn = 1;
  castling = 15;
  ep = -1;
  half = 0;
  full = 1;
  kings = [0, 0];
  hist = [];
  constructor() {
    this.setup();
  }
  setup() {
    this.b.fill(0);
    for (let h = 0; h < 10; h++)
      ((this.b[h] = -cr[h]),
        (this.b[10 + h] = -Ht),
        (this.b[80 + h] = Ht),
        (this.b[90 + h] = cr[h]));
    ((this.turn = 1),
      (this.castling = 15),
      (this.ep = -1),
      (this.half = 0),
      (this.full = 1),
      (this.kings = [95, 5]),
      (this.hist = []));
  }
  key() {
    return (
      this.b.join(",") + "|" + this.turn + "|" + this.castling + "|" + this.ep
    );
  }
  frenchSides = null;
  isFrench(color) { return this.frenchSides ? this.frenchSides.includes(color) : FRENCH_MODE; }
  attacked(h, b) {
    if (this.isFrench(b)) {
      const turn = this.turn;
      try {
        this.turn = b;
        return this.pseudo(true).some(move => move.to === h);
      } finally {
        this.turn = turn;
      }
    }
    const f = this.b,
      z = ca(h),
      x = ia(h),
      j = z + b;
    if (
      j >= 0 &&
      j < 10 &&
      ((x > 0 && f[j * 10 + x - 1] === b * Ht) ||
        (x < 9 && f[j * 10 + x + 1] === b * Ht))
    )
      return !0;
    for (let D = 0; D < 8; D++) {
      const M = z + Lf[D][0],
        y = x + Lf[D][1];
      if (Qt(M, y) && f[M * 10 + y] === b * Zt) return !0;
    }
    for (let D = 0; D < 8; D++) {
      const M = z + pc[D][0],
        y = x + pc[D][1];
      if (Qt(M, y) && f[M * 10 + y] === b * Rt) return !0;
    }
    for (let D = 0; D < 4; D++) {
      const M = Tc[D][0],
        y = Tc[D][1];
      let U = z + M,
        H = x + y;
      for (; Qt(U, H);) {
        const C = f[U * 10 + H];
        if (C !== 0) {
          if (C === b * Vt || C === b * Lt) return !0;
          break;
        }
        ((U += M), (H += y));
      }
    }
    for (let D = 0; D < 4; D++) {
      const M = Xe[D][0],
        y = Xe[D][1];
      let U = z + M,
        H = x + y,
        C = 1;
      for (; Qt(U, H);) {
        const k = f[U * 10 + H];
        if (k !== 0) {
          if (k === b * _t || k === b * Lt || (C <= 3 && k === b * oe))
            return !0;
          break;
        }
        ((U += M), (H += y), C++);
      }
    }
    for (let D = 0; D < 4; D++) {
      const M = Xe[D][0],
        y = Xe[D][1];
      for (let U = -1; U <= 1; U += 2) {
        const H = y * U,
          C = M * U,
          k = z - H,
          L = x - C,
          q = k - 3 * M,
          $ = L - 3 * y;
        if (
          !(!Qt(k, L) || !Qt(q, $)) &&
          f[q * 10 + $] === b * oe &&
          f[(q + M) * 10 + $ + y] === 0 &&
          f[(q + 2 * M) * 10 + $ + 2 * y] === 0 &&
          f[k * 10 + L] === 0
        )
          return !0;
      }
    }
    return !1;
  }
  inCheck() {
    const h = this.turn;
    return this.attacked(this.kings[h === 1 ? 0 : 1], -h);
  }
  pseudo(h = !1) {
    const b = [],
      f = this.b,
      z = this.turn,
      x = (j, D, M, y, U = 0, H = 0) => {

        if (this.isFrench(z) && (ia(D) < ia(j) || H === 3 || H === 4)) return;
        b.push({ from: j, to: D, piece: M, captured: y, promo: U, flag: H });
      };
    for (let j = 0; j < 100; j++) {
      const D = f[j];
      if (D === 0 || D > 0 != z > 0) continue;
      const M = D < 0 ? -D : D,
        y = ca(j),
        U = ia(j);
      if (M === Ht) {
        const H = -z,
          C = z === 1 ? 0 : 9,
          k = z === 1 ? 8 : 1,
          L = y + H;
        if (L < 0 || L > 9) continue;
        const q = L * 10 + U;
        if (f[q] === 0) {
          if (L === C)
            (x(j, q, D, 0, Lt),
              x(j, q, D, 0, Zt),
              x(j, q, D, 0, _t),
              x(j, q, D, 0, Vt));
          else if (!h && (x(j, q, D, 0), y === k)) {
            const $ = (y + 2 * H) * 10 + U;
            f[$] === 0 && x(j, $, D, 0, 0, 1);
          }
        }
        for (let $ = -1; $ <= 1; $ += 2) {
          const il = U + $;
          if (il < 0 || il > 9) continue;
          const Q = L * 10 + il,
            K = f[Q];
          K !== 0 && K > 0 != z > 0
            ? L === C
              ? (x(j, Q, D, K, Lt),
                x(j, Q, D, K, Zt),
                x(j, Q, D, K, _t),
                x(j, Q, D, K, Vt))
              : x(j, Q, D, K)
            : K === 0 && Q === this.ep && x(j, Q, D, -z * Ht, 0, 2);
        }
        continue;
      }
      if (M === Zt || M === Rt) {
        const H = M === Zt ? Lf : pc;
        for (let C = 0; C < 8; C++) {
          const k = y + H[C][0],
            L = U + H[C][1];
          if (!Qt(k, L)) continue;
          const q = k * 10 + L,
            $ = f[q];
          $ === 0 ? h || x(j, q, D, 0) : $ > 0 != z > 0 && x(j, q, D, $);
        }
        if (M === Rt && !h) {
          const C = z === 1 ? 95 : 5;
          if (j === C) {
            const k = z === 1 ? 1 : 4,
              L = z === 1 ? 2 : 8;
            (this.castling & k &&
              f[C + 3] === z * _t &&
              f[C + 1] === 0 &&
              f[C + 2] === 0 &&
              !this.attacked(C, -z) &&
              !this.attacked(C + 1, -z) &&
              !this.attacked(C + 2, -z) &&
              x(j, C + 2, D, 0, 0, 3),
              this.castling & L &&
                f[C - 4] === z * _t &&
                f[C - 1] === 0 &&
                f[C - 2] === 0 &&
                f[C - 3] === 0 &&
                !this.attacked(C, -z) &&
                !this.attacked(C - 1, -z) &&
                !this.attacked(C - 2, -z) &&
                x(j, C - 2, D, 0, 0, 4));
          }
        }
        continue;
      }
      if (M === Vt || M === _t || M === Lt) {
        const H = M === Vt ? Tc : M === _t ? Xe : pc;
        for (let C = 0; C < H.length; C++) {
          const k = H[C][0],
            L = H[C][1];
          let q = y + k,
            $ = U + L;
          for (; Qt(q, $);) {
            const il = q * 10 + $,
              Q = f[il];
            if (Q === 0) h || x(j, il, D, 0);
            else {
              Q > 0 != z > 0 && x(j, il, D, Q);
              break;
            }
            ((q += k), ($ += L));
          }
        }
        continue;
      }
      if (M === oe)
        for (let H = 0; H < 4; H++) {
          const C = Xe[H][0],
            k = Xe[H][1];
          let L = !0;
          for (let q = 1; q <= 3; q++) {
            const $ = y + C * q,
              il = U + k * q;
            if (!Qt($, il)) {
              L = !1;
              break;
            }
            const Q = $ * 10 + il,
              K = f[Q];
            if (K === 0) h || x(j, Q, D, 0);
            else {
              (K > 0 != z > 0 && x(j, Q, D, K), (L = !1));
              break;
            }
          }
          if (L) {
            const q = y + C * 3,
              $ = U + k * 3;
            for (let il = -1; il <= 1; il += 2) {
              const Q = q + k * il,
                K = $ + C * il;
              if (!Qt(Q, K)) continue;
              const F = Q * 10 + K,
                ql = f[F];
              ql === 0 ? h || x(j, F, D, 0) : ql > 0 != z > 0 && x(j, F, D, ql);
            }
          }
        }
    }
    return b;
  }
  make(h) {
    const b = this.b,
      f = this.turn;
    (this.hist.push({
      move: h,
      castling: this.castling,
      ep: this.ep,
      half: this.half,
    }),
      (b[h.to] = h.promo ? f * h.promo : h.piece),
      (b[h.from] = 0),
      h.flag === 2
        ? (b[ca(h.from) * 10 + ia(h.to)] = 0)
        : h.flag === 3
          ? ((b[h.to - 1] = b[h.to + 1]), (b[h.to + 1] = 0))
          : h.flag === 4 && ((b[h.to + 1] = b[h.to - 2]), (b[h.to - 2] = 0)),
      h.piece === f * Rt && (this.kings[f === 1 ? 0 : 1] = h.to),
      (this.castling &= Qe[h.from] & Qe[h.to]),
      (this.ep = h.flag === 1 ? (h.from + h.to) / 2 : -1),
      (this.half = h.piece === f * Ht || h.captured ? 0 : this.half + 1),
      f === -1 && this.full++,
      (this.turn = -f));
  }
  unmake() {
    const h = this.hist.pop();
    if (!h) return;
    const b = h.move,
      f = this.b;
    this.turn = -this.turn;
    const z = this.turn;
    ((f[b.from] = b.piece),
      (f[b.to] = b.flag === 2 ? 0 : b.captured),
      b.flag === 2
        ? (f[ca(b.from) * 10 + ia(b.to)] = -z * Ht)
        : b.flag === 3
          ? ((f[b.to + 1] = f[b.to - 1]), (f[b.to - 1] = 0))
          : b.flag === 4 && ((f[b.to - 2] = f[b.to + 1]), (f[b.to + 1] = 0)),
      b.piece === z * Rt && (this.kings[z === 1 ? 0 : 1] = b.from),
      (this.castling = h.castling),
      (this.ep = h.ep),
      (this.half = h.half),
      z === -1 && this.full--);
  }
  legalMoves() {
    const h = [],
      b = this.turn,
      f = b === 1 ? 0 : 1,
      z = this.pseudo();
    for (let x = 0; x < z.length; x++)
      (this.make(z[x]),
        this.attacked(this.kings[f], -b) || h.push(z[x]),
        this.unmake());
    return h;
  }
  insufficientMaterial() {
    let h = 0;
    for (let b = 0; b < 100; b++) {
      const f = Math.abs(this.b[b]);
      if (f === Ht || f === _t || f === Lt || f === oe) return !1;
      (f === Zt || f === Vt) && h++;
    }
    return h <= 1;
  }
}
function ir(o, h, b, f) {
  const z = ca(b),
    x = ia(b),
    j = h === 0 ? 9 - z : z,
    D = Math.abs(x - 4.5),
    M = Math.abs(j - 4.5),
    y = 4.5 - D + (4.5 - M);
  switch (o) {
    case Ht:
      return j * 7 + (4.5 - D) * (j < 5 ? 4 : 1) + (j >= 7 ? 40 : 0);
    case Zt:
      return y * 9 - 40;
    case Vt:
      return y * 5 - 15;
    case _t:
      return (j >= 8 ? 25 : 0) + (4.5 - D) * 3;
    case Lt:
      return y * 2;
    case oe:
      return y * 4 - 10;
    case Rt:
      return f ? y * 10 : -j * 14 + (j === 0 && (x === 3 || x === 7) ? 25 : 0);
  }
  return 0;
}
const Fa = [],
  mr = [[], []];
for (let o = 1; o <= 7; o++) {
  Fa[o] = [[], []];
  for (let h = 0; h < 2; h++)
    for (let b = 0; b < 100; b++)
      ((Fa[o][h][b] = ir(o, h, b, !1)),
        o === Rt && (mr[h][b] = ir(o, h, b, !0)));
}
function hr(o) {
  const h = o.b;
  let b = 0,
    f = 0;
  for (let j = 0; j < 100; j++) {
    const D = h[j];
    if (D === 0) continue;
    const M = D < 0 ? -D : D;
    M !== Rt &&
      (M !== Ht && (f += Zf[M]),
      D > 0 ? (b += Zf[M] + Fa[M][0][j]) : (b -= Zf[M] + Fa[M][1][j]));
  }
  const x = f < 2400 ? mr : null;
  return (
    (b += x
      ? x[0][o.kings[0]] - x[1][o.kings[1]]
      : Fa[Rt][0][o.kings[0]] - Fa[Rt][1][o.kings[1]]),
    b
  );
}
const vr = 1e6;
function fr(o) {
  let h = 0;
  return (
    o.captured &&
      (h += 1e3 + 100 * Vf[Math.abs(o.captured)] - Vf[Math.abs(o.piece)]),
    o.promo && (h += 900 + Vf[o.promo] * 10),
    h
  );
}
function $f(o) {
  o.sort((h, b) => fr(b) - fr(h));
}


function searchPosition(pos, state, evaluate) {
  const key = pos.key(), count = state.repetitions.get(key) || 0;
  if (count >= 2) return 0;
  state.repetitions.set(key, count + 1);
  try { return evaluate(); }
  finally {
    if (count) state.repetitions.set(key, count);
    else state.repetitions.delete(key);
  }
}
function yr(o, h, b, f, z) {
  return f === 0 ? quiescence(o, h, b, f, z)
    : searchPosition(o, z, () => quiescence(o, h, b, f, z));
}
function quiescence(o, h, b, f, z) {
  z.nodes++;
  const x = o.turn * hr(o);
  if (f >= 6) return x;
  if (x >= b) return b;
  x > h && (h = x);
  const j = o.pseudo(!0);
  $f(j);
  const D = o.turn,
    M = D === 1 ? 0 : 1;
  for (let y = 0; y < j.length; y++) {
    if ((o.make(j[y]), o.attacked(o.kings[M], -D))) {
      o.unmake();
      continue;
    }
    const U = -yr(o, -b, -h, f + 1, z);
    if ((o.unmake(), U >= b)) return b;
    U > h && (h = U);
  }
  return h;
}
function gr(o, h, b, f, z, x) {
  return searchPosition(o, x, () => searchNode(o, h, b, f, z, x));
}
function searchNode(o, h, b, f, z, x) {
  if (
    (x.check &&
      (x.nodes & 1023) === 0 &&
      Date.now() > x.deadline &&
      (x.aborted = !0),
    x.aborted || o.half >= 100)
  )
    return 0;
  if (h <= 0) return yr(o, b, f, 0, x);
  x.nodes++;
  const j = o.pseudo();
  $f(j);
  const D = o.turn,
    M = D === 1 ? 0 : 1;
  let y = 0,
    U = -1e9;
  for (let H = 0; H < j.length; H++) {
    if ((o.make(j[H]), o.attacked(o.kings[M], -D))) {
      o.unmake();
      continue;
    }
    y++;
    const C = -gr(o, h - 1, -f, -b, z + 1, x);
    if ((o.unmake(), x.aborted)) return 0;
    if ((C > U && (U = C), U > b && (b = U), b >= f)) break;
  }
  return y === 0 ? (o.attacked(o.kings[M], -D) ? -vr + z : 0) : U;
}
function Kh(o) {
  for (let h = o.length - 1; h > 0; h--) {
    const b = Math.floor(Math.random() * (h + 1));
    [o[h], o[b]] = [o[b], o[h]];
  }
}
function sr(o, h, b = 7e3, history = [o.key()]) {
  const f = Date.now(),
    z = { nodes: 0, deadline: f + b, check: !1, aborted: !1, repetitions: new Map() };
  for (const key of history) z.repetitions.set(key, (z.repetitions.get(key) || 0) + 1);
  let x = o.legalMoves();
  if (x.length === 0)
    return { move: null, score: 0, nodes: 0, ms: 0, depth: 0 };
  (Kh(x), $f(x));
  let j = x[0],
    D = 0,
    M = 0;
  for (let y = 1; y <= h; y++) {
    z.check = y > 1;
    let U = -1e9,
      H = null,
      C = -1e9;
    const k = [];
    for (const L of x) {
      o.make(L);


      const visits = z.repetitions.get(o.key()) || 0,
        penalty = Math.min(visits, 2) * 35,
        q = -gr(o, y - 1, -1e9, -U - penalty, 1, z) - penalty;
      if ((o.unmake(), z.aborted)) break;
      (k.push([L, q]), q > C && ((C = q), (H = L)), q > U && (U = q));
    }
    if (
      z.aborted ||
      !H ||
      ((j = H),
      (D = C),
      (M = y),
      k.sort((L, q) => q[1] - L[1]),
      (x = k.map((L) => L[0])),
      Math.abs(D) > vr - 200)
    )
      break;
  }
  return { move: j, score: D, nodes: z.nodes, ms: Date.now() - f, depth: M };
}

const encode = move => ({ from: move.from, to: move.to, promo: move.promo });

function coachSearch(pos, depth, alpha, beta, ply, state) {
  if (Date.now() > state.deadline) throw Error('Deadline');
  const key = pos.key(), visits = state.repetitions.get(key) || 0;
  if (visits >= 2 || pos.half >= 100 || pos.insufficientMaterial()) return { score: 0, pv: [] };
  state.repetitions.set(key, visits + 1);
  try {
    const moves = pos.legalMoves();
    if (!moves.length) return { score: pos.inCheck() ? -vr + ply : 0, pv: [] };
    if (depth === 0) return { score: pos.turn * hr(pos), pv: [] };
    $f(moves);
    let best = { score: -1e9, pv: [] };
    for (const move of moves) {
      pos.make(move);
      let reply;
      try { reply = coachSearch(pos, depth - 1, -beta, -alpha, ply + 1, state); }
      finally { pos.unmake(); }
      const score = -reply.score;
      if (score > best.score) best = { score, pv: [encode(move), ...reply.pv] };
      alpha = Math.max(alpha, score);
      if (alpha >= beta) break;
    }
    return best;
  } finally {
    if (visits) state.repetitions.set(key, visits); else state.repetitions.delete(key);
  }
}
self.onmessage = ({ data }) => {
  try {
    FRENCH_MODE = !!data.french;
    const pos = new rr();
    if (Array.isArray(data.frenchSides)) pos.frenchSides = data.frenchSides.filter(side => side === 1 || side === -1);
    const history = [pos.key()];
    const find = code => pos.legalMoves().find(m => m.from === code.from && m.to === code.to && (m.promo || 0) === (code.promo || 0));
    for (const code of data.moves.slice(0, -1)) {
      const move = find(code); if (!move) throw Error('Invalid history');
      pos.make(move); history.push(pos.key());
    }
    const played = find(data.moves[data.moves.length - 1]);
    if (!played) throw Error('Invalid move');
    const candidates = pos.legalMoves(); $f(candidates);
    let complete, depth = 0;
    const deadline = Date.now() + 4000;
    for (let d = 1; d <= (data.targetDepth === 4 ? 4 : 3); d++) {
      const state = { nodes: 0, deadline, check: true, aborted: false, repetitions: new Map() };
      for (const key of history) state.repetitions.set(key, (state.repetitions.get(key) || 0) + 1);
      const scores = [];
      let timedOut = false;
      for (const move of candidates) {
        pos.make(move);
        try {
          const reply = coachSearch(pos, d - 1, -1e9, 1e9, 1, state);
          scores.push({ move, score: -reply.score, pv: [encode(move), ...reply.pv] });
        } catch { timedOut = true; break; }
        finally { pos.unmake(); }
      }
      if (timedOut) break;
      complete = scores; depth = d;
      candidates.sort((a, b) => scores.find(s => s.move === b).score - scores.find(s => s.move === a).score);
    }
    if (!complete) throw Error('Analysis timed out');
    complete.sort((a, b) => b.score - a.score);
    const chosen = complete.find(({ move }) => move.from === played.from && move.to === played.to && move.promo === played.promo);
    const bestMove = chosen.score === complete[0].score;

    pos.make(played);
    const sacrifice = pos.legalMoves().some(m => m.to === played.to && Math.abs(m.captured) === Math.abs(played.piece) && Vf[Math.abs(played.piece)] > Vf[Math.abs(m.piece)] + (Vf[Math.abs(played.captured)] || 0));
    self.postMessage({ best: complete[0].score, played: chosen.score, second: complete[1]?.score ?? complete[0].score, bestMove, sacrifice, depth, alternative: encode(complete[0].move), playedLine: chosen.pv, alternativeLine: complete[0].pv, whiteScore: chosen.score * Math.sign(played.piece) });
  } catch { self.postMessage({ error: true }); }
};
