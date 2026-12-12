// The card pool, relics and potions of Emberbound Ledger.
// A card definition is plain data; combat.js interprets the effect fields:
//   dmg / hits   damage per hit and how many hits (target or all foes)
//   block        block gained      draw    cards drawn
//   energy       energy gained     heal    hit points restored
//   poison/burn  damage-over-time stacks applied to the target
//   vuln/weak    status stacks applied to the target
//   strength/dex permanent-for-the-fight stat gains
//   selfVuln     vulnerability you take on yourself (a price)
//   exhaust      the card leaves the fight after one play
// `up` overrides fields when the card has been upgraded at a rest site.

export const CARDS = {
  // ---- starter deck ----
  ember_strike: {
    name: "Ember Strike", type: "attack", cost: 1, rarity: "starter", art: "🔥",
    dmg: 6, text: "Deal 6 damage.", up: { dmg: 9, text: "Deal 9 damage." },
  },
  soot_guard: {
    name: "Soot Guard", type: "skill", cost: 1, rarity: "starter", art: "🛡️",
    block: 5, text: "Gain 5 Block.", up: { block: 8, text: "Gain 8 Block." },
  },
  ledger_spark: {
    name: "Ledger Spark", type: "attack", cost: 0, rarity: "starter", art: "✨",
    dmg: 3, text: "Deal 3 damage.", up: { dmg: 5, text: "Deal 5 damage." },
  },
  // ---- common attacks ----
  twin_coals: {
    name: "Twin Coals", type: "attack", cost: 1, rarity: "common", art: "🪨",
    dmg: 4, hits: 2, text: "Deal 4 damage twice.", up: { dmg: 6, text: "Deal 6 damage twice." },
  },
  ash_lash: {
    name: "Ash Lash", type: "attack", cost: 1, rarity: "common", art: "🌪️",
    dmg: 5, weak: 1, text: "Deal 5 damage. Apply 1 Weak.",
    up: { dmg: 7, weak: 2, text: "Deal 7 damage. Apply 2 Weak." },
  },
  cinder_dart: {
    name: "Cinder Dart", type: "attack", cost: 1, rarity: "common", art: "🎯",
    dmg: 4, burn: 3, text: "Deal 4 damage. Apply 3 Burn.",
    up: { dmg: 6, burn: 5, text: "Deal 6 damage. Apply 5 Burn." },
  },
  heavy_tome: {
    name: "Heavy Tome", type: "attack", cost: 2, rarity: "common", art: "📕",
    dmg: 14, text: "Deal 14 damage.", up: { dmg: 19, text: "Deal 19 damage." },
  },
  ink_splash: {
    name: "Ink Splash", type: "attack", cost: 1, rarity: "common", art: "🖋️",
    dmg: 5, aoe: true, text: "Deal 5 damage to ALL enemies.",
    up: { dmg: 8, text: "Deal 8 damage to ALL enemies." },
  },
  venom_quill: {
    name: "Venom Quill", type: "attack", cost: 1, rarity: "common", art: "🪶",
    dmg: 3, poison: 4, text: "Deal 3 damage. Apply 4 Poison.",
    up: { dmg: 5, poison: 7, text: "Deal 5 damage. Apply 7 Poison." },
  },
  // ---- common skills ----
  page_shield: {
    name: "Page Shield", type: "skill", cost: 1, rarity: "common", art: "📄",
    block: 8, text: "Gain 8 Block.", up: { block: 12, text: "Gain 12 Block." },
  },
  marginalia: {
    name: "Marginalia", type: "skill", cost: 1, rarity: "common", art: "📝",
    block: 4, draw: 1, text: "Gain 4 Block. Draw 1 card.",
    up: { block: 7, draw: 2, text: "Gain 7 Block. Draw 2 cards." },
  },
  deep_breath: {
    name: "Deep Breath", type: "skill", cost: 0, rarity: "common", art: "🌬️",
    draw: 2, exhaust: true, text: "Draw 2 cards. Exhaust.",
    up: { draw: 3, text: "Draw 3 cards. Exhaust." },
  },
  stoke: {
    name: "Stoke the Flue", type: "skill", cost: 0, rarity: "common", art: "🕯️",
    energy: 1, exhaust: true, text: "Gain 1 Energy. Exhaust.",
    up: { energy: 2, text: "Gain 2 Energy. Exhaust." },
  },
  smudge: {
    name: "Smudge the Entry", type: "skill", cost: 1, rarity: "common", art: "🧽",
    vuln: 2, text: "Apply 2 Vulnerable.", up: { vuln: 3, text: "Apply 3 Vulnerable." },
  },
  warm_tea: {
    name: "Warm Tea", type: "skill", cost: 1, rarity: "common", art: "🍵",
    heal: 5, exhaust: true, text: "Heal 5 HP. Exhaust.",
    up: { heal: 9, text: "Heal 9 HP. Exhaust." },
  },
  // ---- uncommon ----
  flurry_of_pages: {
    name: "Flurry of Pages", type: "attack", cost: 1, rarity: "uncommon", art: "📚",
    dmg: 2, hits: 4, text: "Deal 2 damage 4 times.",
    up: { dmg: 3, text: "Deal 3 damage 4 times." },
  },
  pyre_arc: {
    name: "Pyre Arc", type: "attack", cost: 2, rarity: "uncommon", art: "☄️",
    dmg: 9, aoe: true, burn: 2, text: "Deal 9 damage and 2 Burn to ALL enemies.",
    up: { dmg: 13, burn: 4, text: "Deal 13 damage and 4 Burn to ALL enemies." },
  },
  counter_entry: {
    name: "Counter-Entry", type: "attack", cost: 1, rarity: "uncommon", art: "↩️",
    dmg: 7, block: 5, text: "Deal 7 damage. Gain 5 Block.",
    up: { dmg: 10, block: 8, text: "Deal 10 damage. Gain 8 Block." },
  },
  audit: {
    name: "Ruthless Audit", type: "attack", cost: 1, rarity: "uncommon", art: "🔍",
    dmg: 8, vuln: 1, text: "Deal 8 damage. Apply 1 Vulnerable.",
    up: { dmg: 11, vuln: 2, text: "Deal 11 damage. Apply 2 Vulnerable." },
  },
  iron_binding: {
    name: "Iron Binding", type: "skill", cost: 2, rarity: "uncommon", art: "⛓️",
    block: 16, text: "Gain 16 Block.", up: { block: 22, text: "Gain 22 Block." },
  },
  second_wind: {
    name: "Second Wind", type: "skill", cost: 1, rarity: "uncommon", art: "🍃",
    block: 6, draw: 2, text: "Gain 6 Block. Draw 2 cards.",
    up: { block: 9, draw: 3, text: "Gain 9 Block. Draw 3 cards." },
  },
  kindling_heart: {
    name: "Kindling Heart", type: "power", cost: 1, rarity: "uncommon", art: "❤️‍🔥",
    strength: 2, text: "Gain 2 Strength.", up: { strength: 3, text: "Gain 3 Strength." },
  },
  cat_footwork: {
    name: "Cat Footwork", type: "power", cost: 1, rarity: "uncommon", art: "🐾",
    dex: 2, text: "Gain 2 Dexterity.", up: { dex: 3, text: "Gain 3 Dexterity." },
  },
  poisoned_well: {
    name: "Poisoned Well", type: "skill", cost: 1, rarity: "uncommon", art: "🧪",
    poison: 6, aoe: true, text: "Apply 6 Poison to ALL enemies.",
    up: { poison: 9, text: "Apply 9 Poison to ALL enemies." },
  },
  reckless_loan: {
    name: "Reckless Loan", type: "skill", cost: 0, rarity: "uncommon", art: "💸",
    energy: 2, selfVuln: 1, exhaust: true,
    text: "Gain 2 Energy. Take 1 Vulnerable. Exhaust.",
    up: { energy: 3, text: "Gain 3 Energy. Take 1 Vulnerable. Exhaust." },
  },
  // ---- rare ----
  grand_finale: {
    name: "Grand Finale", type: "attack", cost: 3, rarity: "rare", art: "🎆",
    dmg: 26, aoe: true, text: "Deal 26 damage to ALL enemies.",
    up: { dmg: 36, text: "Deal 36 damage to ALL enemies." },
  },
  phoenix_ledger: {
    name: "Phoenix Ledger", type: "power", cost: 2, rarity: "rare", art: "🦅",
    strength: 3, dex: 2, text: "Gain 3 Strength and 2 Dexterity.",
    up: { strength: 4, dex: 3, text: "Gain 4 Strength and 3 Dexterity." },
  },
  time_theft: {
    name: "Time Theft", type: "skill", cost: 1, rarity: "rare", art: "⏳",
    draw: 3, energy: 1, exhaust: true, text: "Draw 3 cards. Gain 1 Energy. Exhaust.",
    up: { draw: 4, energy: 2, text: "Draw 4 cards. Gain 2 Energy. Exhaust." },
  },
  executioners_quill: {
    name: "Executioner's Quill", type: "attack", cost: 2, rarity: "rare", art: "⚔️",
    dmg: 18, poison: 6, text: "Deal 18 damage. Apply 6 Poison.",
    up: { dmg: 24, poison: 10, text: "Deal 24 damage. Apply 10 Poison." },
  },
  fortress_of_books: {
    name: "Fortress of Books", type: "skill", cost: 2, rarity: "rare", art: "🏰",
    block: 24, draw: 1, text: "Gain 24 Block. Draw 1 card.",
    up: { block: 32, draw: 2, text: "Gain 32 Block. Draw 2 cards." },
  },
  // ---- curses (events can add these; they clog the hand) ----
  damp_page: {
    name: "Damp Page", type: "curse", cost: 99, rarity: "curse", art: "💧",
    unplayable: true, text: "Unplayable. It just sits there, soggy.",
    up: { text: "Unplayable. Still soggy." },
  },
  overdue_bill: {
    name: "Overdue Bill", type: "curse", cost: 99, rarity: "curse", art: "🧾",
    unplayable: true, text: "Unplayable. The tower wants its due.",
    up: { text: "Unplayable. Interest accrues." },
  },
};

export const STARTER_DECK = [
  "ember_strike", "ember_strike", "ember_strike", "ember_strike",
  "soot_guard", "soot_guard", "soot_guard", "soot_guard",
  "ledger_spark", "ledger_spark",
];

export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!base) throw new Error("unknown card " + instance.id);
  if (instance.up && base.up) return Object.assign({}, base, base.up, { id: instance.id, upgraded: true });
  return Object.assign({}, base, { id: instance.id, upgraded: false });
}

export function needsTarget(def) {
  if (def.unplayable) return false;
  if (def.aoe) return false;
  return Boolean(def.dmg || def.poison || def.burn || def.vuln || def.weak);
}

export function rewardPool(rarity) {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
}

// One reward offer: rarity is rolled per slot, duplicates within an offer
// are re-rolled so the choice is always three different cards.
export function rollReward(rng, elite) {
  const offer = [];
  let guard = 0;
  while (offer.length < 3 && guard++ < 60) {
    const rarity = elite
      ? rng.weighted([["common", 30], ["uncommon", 45], ["rare", 25]])
      : rng.weighted([["common", 62], ["uncommon", 30], ["rare", 8]]);
    const id = rng.pick(rewardPool(rarity));
    if (!offer.includes(id)) offer.push(id);
  }
  return offer;
}

export const RELICS = {
  brass_lantern: { name: "Brass Lantern", icon: "🏮", text: "Start each fight with 6 Block." },
  coal_heart: { name: "Coal Heart", icon: "🖤", text: "Start each fight with 1 Strength." },
  silk_gloves: { name: "Silk Gloves", icon: "🧤", text: "Draw 1 extra card on turn 1." },
  misers_purse: { name: "Miser's Purse", icon: "👛", text: "Gain 25% more gold." },
  warm_quilt: { name: "Warm Quilt", icon: "🧶", text: "Heal 4 HP after each fight." },
  spare_wick: { name: "Spare Wick", icon: "🕯️", text: "Start each fight with 1 extra Energy." },
  iron_spine: { name: "Iron Spine", icon: "🦴", text: "Start each fight with 1 Dexterity." },
  lucky_inkwell: { name: "Lucky Inkwell", icon: "🍀", text: "Card rewards offer a 4th card." },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}

export const POTIONS = {
  ember_flask: { name: "Ember Flask", icon: "🧴", color: "#c2451e", text: "Deal 12 damage to a random enemy." },
  mist_vial: { name: "Mist Vial", icon: "🫧", color: "#3e7ea6", text: "Gain 12 Block." },
  vigor_tonic: { name: "Vigor Tonic", icon: "⚗️", color: "#7a4fa3", text: "Gain 2 Energy." },
  honey_jar: { name: "Honey Jar", icon: "🍯", color: "#c98a1e", text: "Heal 14 HP." },
};

export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}

export const SHOP_PRICES = { common: 45, uncommon: 75, rare: 150, relic: 160, potion: 50, remove: 75 };
