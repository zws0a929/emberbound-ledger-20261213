// The tower's inhabitants. Each enemy is a small intent machine:
// `moves` is its pattern book, and chooseIntent() picks the next move
// (never the same buff twice in a row) so the player can always plan
// around the intent badge shown above its head.
//
// Move fields: dmg/hits (attack), block (defend), strength (buff),
// weak/vuln (debuff the player), poison (poison the player),
// heal (mend itself), label/icon for the intent badge.

export const ENEMIES = {
  cindermoth: {
    name: "Cindermoth", hp: [24, 30], tier: 1, shape: "moth", hue: "#e08a3c",
    blurb: "It eats the light first, then the librarian.",
    moves: [
      { kind: "attack", dmg: 6, icon: "⚔️", label: "Wing Buffet" },
      { kind: "attack", dmg: 4, hits: 2, icon: "⚔️", label: "Double Flutter" },
      { kind: "buff", strength: 2, icon: "⬆️", label: "Fan the Coals" },
    ],
  },
  soot_imp: {
    name: "Soot Imp", hp: [18, 24], tier: 1, shape: "imp", hue: "#8a5aa0",
    blurb: "Small, smug, and legally a chimney.",
    moves: [
      { kind: "attack", dmg: 5, icon: "⚔️", label: "Poke" },
      { kind: "debuff", weak: 1, icon: "🌀", label: "Ash in the Eyes" },
      { kind: "attack", dmg: 8, icon: "⚔️", label: "Soot Slam" },
    ],
  },
  ledger_golem: {
    name: "Ledger Golem", hp: [38, 46], tier: 1, shape: "golem", hue: "#7a8a5a",
    blurb: "Every page a debt. Every debt a fist.",
    moves: [
      { kind: "attack", dmg: 9, icon: "⚔️", label: "Overdue!" },
      { kind: "defend", block: 10, icon: "🛡️", label: "Close the Books" },
      { kind: "attack", dmg: 6, hits: 2, icon: "⚔️", label: "Double Entry" },
    ],
  },
  ink_wraith: {
    name: "Ink Wraith", hp: [28, 34], tier: 2, shape: "wraith", hue: "#3e6ea6",
    blurb: "It was a footnote once. It remembers.",
    moves: [
      { kind: "attack", dmg: 8, icon: "⚔️", label: "Ink Lash" },
      { kind: "debuff", vuln: 1, icon: "💢", label: "Blot the Page" },
      { kind: "attack", dmg: 5, hits: 3, icon: "⚔️", label: "Splatter" },
    ],
  },
  bell_ringer: {
    name: "Bell Ringer", hp: [34, 42], tier: 2, shape: "bell", hue: "#c9a13c",
    blurb: "The tower's alarm clock, with opinions.",
    moves: [
      { kind: "attack", dmg: 11, icon: "🔔", label: "Peal" },
      { kind: "buff", strength: 3, icon: "⬆️", label: "Wind the Spring" },
      { kind: "defend", block: 12, icon: "🛡️", label: "Hide in the Bell" },
    ],
  },
  thorn_archivist: {
    name: "Thorn Archivist", hp: [40, 48], tier: 2, shape: "thorn", hue: "#4a8a5a",
    blurb: "Files visitors under 'compost'.",
    moves: [
      { kind: "attack", dmg: 7, poison: 2, icon: "🌿", label: "Thorn Quill" },
      { kind: "heal", heal: 8, icon: "💚", label: "Photosynthesise" },
      { kind: "attack", dmg: 13, icon: "⚔️", label: "Bramble Slam" },
    ],
  },
  furnace_knight: {
    name: "Furnace Knight", hp: [47, 55], tier: 3, shape: "knight", hue: "#c2451e",
    blurb: "Sworn to the boiler room. The boiler room is winning.",
    moves: [
      { kind: "attack", dmg: 13, icon: "⚔️", label: "Molten Arc" },
      { kind: "defend", block: 14, strength: 1, icon: "🛡️", label: "Bank the Fire" },
      { kind: "attack", dmg: 7, hits: 2, icon: "⚔️", label: "Twin Vents" },
    ],
  },
  mirror_scribe: {
    name: "Mirror Scribe", hp: [40, 48], tier: 3, shape: "mirror", hue: "#9a7fd1",
    blurb: "Writes your moves down, then does them back.",
    moves: [
      { kind: "attack", dmg: 10, icon: "⚔️", label: "Reflected Stroke" },
      { kind: "debuff", weak: 2, icon: "🌀", label: "Smear the Ink" },
      { kind: "attack", dmg: 16, icon: "⚔️", label: "Perfect Copy" },
    ],
  },
  // ---- elites ----
  widow_of_embers: {
    name: "Widow of Embers", hp: [78, 88], tier: 9, shape: "widow", hue: "#a63a5a", elite: true,
    blurb: "She keeps the tower's ashes in labelled jars.",
    moves: [
      { kind: "attack", dmg: 12, icon: "⚔️", label: "Ashen Kiss" },
      { kind: "attack", dmg: 6, hits: 3, icon: "⚔️", label: "Three Veils" },
      { kind: "buff", strength: 3, icon: "⬆️", label: "Mourning Rage" },
      { kind: "debuff", vuln: 2, icon: "💢", label: "Funeral Bell" },
    ],
  },
  the_auditor: {
    name: "The Auditor", hp: [92, 104], tier: 9, shape: "auditor", hue: "#5a6ea6", elite: true,
    blurb: "He has come to check your arithmetic. Personally.",
    moves: [
      { kind: "attack", dmg: 15, icon: "⚔️", label: "Disallowance" },
      { kind: "defend", block: 18, icon: "🛡️", label: "Paper Trail" },
      { kind: "attack", dmg: 9, hits: 2, icon: "⚔️", label: "Line by Line" },
      { kind: "debuff", weak: 2, icon: "🌀", label: "Fine Print" },
    ],
  },
  // ---- boss ----
  keeper_of_the_last_page: {
    name: "Keeper of the Last Page", hp: [156, 156], tier: 10, shape: "keeper", hue: "#e2543e", boss: true,
    blurb: "The final entry in the ledger is your name.",
    moves: [
      { kind: "attack", dmg: 16, icon: "⚔️", label: "Final Stroke" },
      { kind: "attack", dmg: 8, hits: 3, icon: "⚔️", label: "Three Seals" },
      { kind: "buff", strength: 3, block: 12, icon: "⬆️", label: "Turn the Page" },
      { kind: "debuff", vuln: 2, weak: 1, icon: "💢", label: "Read Aloud" },
      { kind: "attack", dmg: 22, icon: "🔥", label: "Burn the Ledger" },
    ],
  },
};

export function spawnEnemy(id, rng, floor) {
  const def = ENEMIES[id];
  const scale = 1 + Math.max(0, floor - 4) * 0.035;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
  return {
    id,
    name: def.name,
    shape: def.shape,
    hue: def.hue,
    blurb: def.blurb,
    elite: Boolean(def.elite),
    boss: Boolean(def.boss),
    maxHp: hp,
    hp,
    block: 0,
    strength: 0,
    poison: 0,
    burn: 0,
    vuln: 0,
    weak: 0,
    intent: null,
    lastMove: -1,
    moveCount: 0,
  };
}

// Pick the next intent. Buffs and heals never repeat back-to-back, and
// the boss cycles its book in order so the fight has a readable rhythm.
export function chooseIntent(enemy, rng) {
  const moves = ENEMIES[enemy.id].moves;
  let idx;
  if (enemy.boss) {
    idx = enemy.moveCount % moves.length;
  } else {
    idx = rng.int(0, moves.length - 1);
    let guard = 0;
    while (guard++ < 12 && idx === enemy.lastMove && moves[idx].kind !== "attack") {
      idx = rng.int(0, moves.length - 1);
    }
  }
  enemy.lastMove = idx;
  enemy.moveCount++;
  const move = Object.assign({}, moves[idx]);
  // Intent damage preview already includes Strength and Weak so the
  // badge never lies about what is coming.
  if (move.dmg) {
    let per = move.dmg + enemy.strength;
    if (enemy.weak > 0) per = Math.floor(per * 0.75);
    move.preview = per;
  }
  enemy.intent = move;
  return move;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return "…";
  if (m.kind === "attack") {
    const hits = m.hits && m.hits > 1 ? " ×" + m.hits : "";
    return m.icon + " " + m.label + " · " + m.preview + hits;
  }
  if (m.kind === "defend") return m.icon + " " + m.label + " · Block " + m.block;
  if (m.kind === "buff") return m.icon + " " + m.label + " · +" + m.strength + " Str";
  if (m.kind === "heal") return m.icon + " " + m.label + " · Heal " + m.heal;
  return m.icon + " " + m.label;
}

// Encounter tables by depth: early floors are gentle, later floors mix.
export function rollEncounter(rng, floor, kind) {
  if (kind === "boss") return ["keeper_of_the_last_page"];
  if (kind === "elite") return [rng.pick(["widow_of_embers", "the_auditor"])];
  const tier1 = ["cindermoth", "soot_imp", "ledger_golem"];
  const tier2 = ["ink_wraith", "bell_ringer", "thorn_archivist"];
  const tier3 = ["furnace_knight", "mirror_scribe"];
  if (floor <= 2) return [rng.pick(tier1)];
  if (floor <= 5) {
    return rng.chance(0.45)
      ? [rng.pick(tier1), rng.pick(tier1)]
      : [rng.pick(tier1.concat(tier2))];
  }
  if (floor <= 9) {
    return rng.chance(0.55)
      ? [rng.pick(tier2), rng.pick(tier1)]
      : [rng.pick(tier2.concat(tier3))];
  }
  return rng.chance(0.45)
    ? [rng.pick(tier3), rng.pick(tier2)]
    : [rng.pick(tier3), rng.pick(tier3)];
}
