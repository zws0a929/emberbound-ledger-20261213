// The tower map: 15 floors of branching rooms plus the boss landing.
// Each floor holds 2-4 rooms; edges connect a room to the nearest rooms
// on the floor above, so every path is a real choice and every room is
// reachable from the entrance.

export const FLOORS = 15;

export const NODE_INFO = {
  combat: { icon: "⚔️", label: "Fight" },
  elite: { icon: "💀", label: "Elite" },
  rest: { icon: "🔥", label: "Rest" },
  shop: { icon: "🪙", label: "Shop" },
  event: { icon: "❓", label: "Mystery" },
  treasure: { icon: "🎁", label: "Treasure" },
  boss: { icon: "👑", label: "The Keeper" },
};

function nodeType(rng, floor) {
  // Fixed beats give the climb a shape: a rest before the boss, a
  // treasure landing mid-way, elites only once the deck can take it.
  if (floor === FLOORS - 1) return "rest";
  if (floor === 7) return rng.chance(0.7) ? "treasure" : "rest";
  if (floor === 0) return "combat";
  return rng.weighted([
    ["combat", 46],
    ["elite", floor >= 4 ? 13 : 0],
    ["rest", 13],
    ["shop", 11],
    ["event", 17],
  ]);
}

export function generateMap(rng) {
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const count = floor === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: floor + "-" + i,
        floor,
        slot: i,
        type: nodeType(rng, floor),
        // x in 0..1 across the map, jittered so paths feel hand-drawn.
        x: count === 1 ? 0.5 : 0.5 + (i - (count - 1) / 2) * (count === 2 ? 0.44 : count === 3 ? 0.34 : 0.26) + rng.range(-0.02, 0.02),
        next: [],
        done: false,
      });
    }
    rows.push(row);
  }
  // Guarantee at least one shop and one rest in the back half.
  const backHalf = rows.slice(8, 14).flat();
  if (!backHalf.some((n) => n.type === "shop")) rng.pick(backHalf).type = "shop";
  if (!rows.slice(3, 13).flat().some((n) => n.type === "rest")) {
    rng.pick(rows.slice(5, 12).flat()).type = "rest";
  }
  const boss = {
    id: "boss", floor: FLOORS, slot: 0, type: "boss", x: 0.5, next: [], done: false,
  };
  // Edges: each room links to its nearest neighbour above, plus a second
  // link half the time; then any orphan above gets adopted.
  for (let floor = 0; floor < FLOORS; floor++) {
    const above = floor === FLOORS - 1 ? [boss] : rows[floor + 1];
    for (const node of rows[floor]) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted.length > 1 && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      if (!rows[floor].some((n) => n.next.includes(target.id))) {
        const nearest = rows[floor].slice()
          .sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const byId = {};
  for (const row of rows) for (const node of row) byId[node.id] = node;
  byId[boss.id] = boss;
  return { rows, boss, byId };
}

// Rooms the player may step into next: the whole first floor at the
// start, otherwise the current room's outgoing edges.
export function openNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const current = map.byId[currentId];
  return current ? current.next.slice() : [];
}

export function floorLabel(floor) {
  if (floor >= FLOORS) return "The Last Landing";
  const names = [
    "The Coal Cellar", "Ashen Stairs", "The Ink Gallery", "Bell Loft",
    "Thorn Conservatory", "The Counting House", "Mirror Landing",
    "The Warm Stacks", "Furnace Chapel", "Widow's Walk",
    "The Audit Office", "Ember Cloister", "The Sealed Stacks",
    "Candle Gallery", "The Quiet Landing",
  ];
  return "Floor " + (floor + 1) + " · " + names[floor];
}
