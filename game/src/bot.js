// A greedy autoplay pilot. It plays through the same dispatchers as a
// human (playCard / endTurn / room choices) so ?test=N is an honest
// end-to-end probe: if the bot can climb, the game loop is sound.

import { cardDef, needsTarget, CARDS } from "./cards.js";
import { canPlay, incomingDamage, livingEnemies } from "./combat.js";

function cardValue(def, combat) {
  let v = 0;
  if (def.dmg) v += def.dmg * (def.hits || 1) * (def.aoe ? livingEnemies(combat).length : 1);
  if (def.block) v += def.block * (incomingDamage(combat) > combat.block + 4 ? 1.7 : 0.55);
  if (def.poison) v += def.poison * 1.6;
  if (def.burn) v += def.burn * 1.2;
  if (def.vuln) v += def.vuln * 4;
  if (def.weak) v += def.weak * 3.5;
  if (def.strength) v += def.strength * 7;
  if (def.dex) v += def.dex * 6;
  if (def.draw) v += def.draw * 3;
  if (def.energy) v += def.energy * 4;
  if (def.heal) v += def.heal * 0.9;
  if (def.selfVuln) v -= 3;
  return v / (def.cost + 0.6);
}

// Best (handIndex, targetIndex) to play right now, or null to end turn.
export function botChoosePlay(run, combat) {
  let best = null;
  let bestScore = 0.5;
  combat.hand.forEach((instance, i) => {
    if (!canPlay(combat, i)) return;
    const def = cardDef(instance);
    const value = cardValue(def, combat);
    if (needsTarget(def)) {
      combat.enemies.forEach((enemy, t) => {
        if (enemy.hp <= 0) return;
        let score = value;
        // Finish wounded enemies; spread poison to the healthiest.
        if (def.dmg && enemy.hp <= def.dmg * (def.hits || 1)) score += 9;
        if (def.poison) score += enemy.hp / 14;
        if (enemy.intent && enemy.intent.kind === "attack") score += 1.2;
        if (score > bestScore) { bestScore = score; best = { hand: i, target: t }; }
      });
    } else if (value > bestScore) {
      bestScore = value;
      best = { hand: i, target: -1 };
    }
  });
  return best;
}

export function botShouldPotion(run, combat) {
  const incoming = incomingDamage(combat) - combat.block;
  if (run.hp <= 16 && run.potions.includes("honey_jar")) return run.potions.indexOf("honey_jar");
  if (incoming >= run.hp && run.potions.includes("mist_vial")) return run.potions.indexOf("mist_vial");
  const foes = livingEnemies(combat);
  if (foes.some((e) => e.boss || e.elite) && run.potions.includes("ember_flask")) {
    return run.potions.indexOf("ember_flask");
  }
  return -1;
}

// Reward pick: prefer rares and attacks early, block when hurt.
export function botChooseReward(run, offer) {
  let best = -1;
  let bestScore = 4; // skip if everything is worse than this
  offer.forEach((id, i) => {
    const def = CARDS[id];
    let score = { common: 6, uncommon: 9, rare: 14 }[def.rarity] || 5;
    if (def.type === "attack") score += 2;
    if (def.block && run.hp < run.maxHp * 0.55) score += 3;
    if (def.cost >= 3) score -= 3;
    if (run.deck.length > 26) score -= 4;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}

// Map choice: rest when hurt, elites only when strong, else climb.
export function botChooseNode(run, map, openIds) {
  const nodes = openIds.map((id) => map.byId[id]);
  const hurt = run.hp < run.maxHp * 0.5;
  const strong = run.hp > run.maxHp * 0.8 && run.deck.length >= 13;
  const score = (n) => {
    switch (n.type) {
      case "boss": return 100;
      case "rest": return hurt ? 60 : 22;
      case "treasure": return 48;
      case "shop": return run.gold >= 90 ? 40 : 16;
      case "elite": return strong ? 38 : 4;
      case "event": return 30;
      default: return 34;
    }
  };
  return nodes.slice().sort((a, b) => score(b) - score(a))[0].id;
}
