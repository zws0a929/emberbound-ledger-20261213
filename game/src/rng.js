// Seeded randomness for Emberbound Ledger.
// Every run is fully described by its seed: the map, the shuffles, the
// enemy intents and the rewards all draw from one mulberry32 stream,
// so ?seed=N always replays the same tower.

export function hashSeed(text) {
  let h = 2166136261;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seed) {
    this.state = (typeof seed === "number" ? seed >>> 0 : hashSeed(seed)) || 0x9e3779b9;
    this.calls = 0;
  }

  // mulberry32: tiny, fast, good enough distribution for card shuffles.
  next() {
    this.calls++;
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(lo, hi) {
    return lo + this.next() * (hi - lo);
  }

  int(lo, hi) {
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  chance(p) {
    return this.next() < p;
  }

  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  // Weighted pick over [value, weight] pairs.
  weighted(pairs) {
    let total = 0;
    for (const [, w] of pairs) total += w;
    let roll = this.next() * total;
    for (const [value, w] of pairs) {
      roll -= w;
      if (roll <= 0) return value;
    }
    return pairs[pairs.length - 1][0];
  }

  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  sample(list, n) {
    return this.shuffle(list).slice(0, n);
  }
}

export function seedFromQuery(params) {
  const raw = params.get("seed");
  if (raw === null || raw === "") {
    return Math.floor(Math.random() * 900000) + 1000;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? Math.floor(Math.abs(n)) : hashSeed(raw) % 900000 + 1000;
}
