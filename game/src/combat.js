// Turn-based card combat. Pure state transitions: every function takes
// the run + combat state and returns a list of events ({kind, ...}) that
// the renderer turns into floating numbers, shakes and sounds. The
// autoplay probe drives these exact functions, so what it tests is what
// the player plays.

import { cardDef, needsTarget, POTIONS } from "./cards.js";
import { spawnEnemy, chooseIntent } from "./enemies.js";

export function newRun(seed) {
  return {
    seed,
    hp: 80,
    maxHp: 80,
    gold: 60,
    deck: [],
    relics: [],
    potions: [null, null, null],
    floor: 0,
    nodeId: null,
    fightsWon: 0,
    elitesSlain: 0,
    cardsPlayed: 0,
    damageDealt: 0,
    goldEarned: 0,
    startedAt: Date.now(),
  };
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function startCombat(run, enemyIds, rng, floor) {
  const combat = {
    enemies: enemyIds.map((id) => spawnEnemy(id, rng, floor)),
    drawPile: rng.shuffle(run.deck.map((c) => ({ id: c.id, up: c.up }))),
    hand: [],
    discard: [],
    exhaust: [],
    energy: 3,
    maxEnergy: 3,
    turn: 1,
    block: 0,
    strength: 0,
    dex: 0,
    vuln: 0,
    weak: 0,
    over: false,
    won: false,
    log: [],
  };
  if (hasRelic(run, "brass_lantern")) combat.block += 6;
  if (hasRelic(run, "coal_heart")) combat.strength += 1;
  if (hasRelic(run, "iron_spine")) combat.dex += 1;
  if (hasRelic(run, "spare_wick")) combat.energy += 1;
  for (const enemy of combat.enemies) chooseIntent(enemy, rng);
  const opening = 5 + (hasRelic(run, "silk_gloves") ? 1 : 0);
  drawCards(combat, rng, opening);
  logLine(combat, combat.enemies.map((e) => e.name).join(" and ") + " blocks the stairs!");
  return combat;
}

export function logLine(combat, text) {
  combat.log.unshift(text);
  if (combat.log.length > 6) combat.log.pop();
}

export function drawCards(combat, rng, n) {
  let drawn = 0;
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) break;
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) break;
      combat.drawPile = rng.shuffle(combat.discard);
      combat.discard = [];
      logLine(combat, "Discard shuffled into the deck.");
    }
    combat.hand.push(combat.drawPile.pop());
    drawn++;
  }
  return drawn;
}

function refreshIntent(enemy) {
  const m = enemy.intent;
  if (m && m.dmg) {
    let per = m.dmg + enemy.strength;
    if (enemy.weak > 0) per = Math.floor(per * 0.75);
    m.preview = per;
  }
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

// Damage to an enemy: block absorbs first, Vulnerable amplifies.
export function damageEnemy(run, combat, enemy, raw, events, source) {
  if (enemy.hp <= 0) return 0;
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  run.damageDealt += dealt;
  events.push({
    kind: dealt > 0 ? "enemy-hurt" : "enemy-blocked",
    enemy: combat.enemies.indexOf(enemy),
    amount: dealt,
    blocked,
    source: source || "",
  });
  if (enemy.hp <= 0) {
    events.push({ kind: "enemy-down", enemy: combat.enemies.indexOf(enemy), name: enemy.name });
    logLine(combat, enemy.name + " crumbles into ash.");
  }
  return dealt;
}

export function damagePlayer(run, combat, raw, events, source) {
  let amount = raw;
  if (combat.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp = Math.max(0, run.hp - dealt);
  events.push({
    kind: dealt > 0 ? "player-hurt" : "player-blocked",
    amount: dealt,
    blocked,
    source: source || "",
  });
  if (run.hp <= 0) {
    combat.over = true;
    combat.won = false;
  }
  return dealt;
}

function checkVictory(run, combat, events) {
  if (!combat.over && livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
    events.push({ kind: "victory" });
    logLine(combat, "The way up is clear.");
  }
}

export function canPlay(combat, handIndex) {
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return false;
  const def = cardDef(instance);
  return !def.unplayable && def.cost <= combat.energy;
}

// Play the card at handIndex. targetIndex is required for targeted
// cards and ignored otherwise. Returns events, or null if illegal.
export function playCard(run, combat, handIndex, targetIndex, rng) {
  const instance = combat.hand[handIndex];
  if (!instance || !canPlay(combat, handIndex)) return null;
  const def = cardDef(instance);
  const targets = def.aoe
    ? livingEnemies(combat)
    : needsTarget(def)
      ? [combat.enemies[targetIndex]].filter((e) => e && e.hp > 0)
      : [];
  if (needsTarget(def) && targets.length === 0) return null;

  const events = [{ kind: "card-played", name: def.name, cardType: def.type }];
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  run.cardsPlayed++;
  logLine(combat, "You play " + def.name + ".");

  if (def.block) {
    const gained = def.block + combat.dex;
    combat.block += gained;
    events.push({ kind: "player-block", amount: gained });
  }
  if (def.strength) {
    combat.strength += def.strength;
    events.push({ kind: "player-buff", text: "+" + def.strength + " Strength" });
  }
  if (def.dex) {
    combat.dex += def.dex;
    events.push({ kind: "player-buff", text: "+" + def.dex + " Dexterity" });
  }
  if (def.energy) {
    combat.energy += def.energy;
    events.push({ kind: "energy", amount: def.energy });
  }
  if (def.heal) {
    const healed = Math.min(def.heal, run.maxHp - run.hp);
    run.hp += healed;
    events.push({ kind: "player-heal", amount: healed });
  }
  if (def.selfVuln) combat.vuln += def.selfVuln;

  for (const enemy of targets) {
    if (def.vuln) enemy.vuln += def.vuln;
    if (def.weak) {
      enemy.weak += def.weak;
      refreshIntent(enemy);
    }
    if (def.poison) enemy.poison += def.poison;
    if (def.burn) enemy.burn += def.burn;
    if (def.dmg) {
      let per = def.dmg + combat.strength;
      if (combat.weak > 0) per = Math.floor(per * 0.75);
      const hits = def.hits || 1;
      for (let h = 0; h < hits; h++) {
        damageEnemy(run, combat, enemy, per, events, def.name);
      }
    }
  }
  if (def.draw) drawCards(combat, rng, def.draw);

  if (def.type === "power" || def.exhaust) combat.exhaust.push(instance);
  else combat.discard.push(instance);
  checkVictory(run, combat, events);
  return events;
}

export function usePotion(run, combat, slot, rng) {
  const id = run.potions[slot];
  if (!id || combat.over) return null;
  run.potions[slot] = null;
  const events = [{ kind: "potion", name: POTIONS[id].name }];
  logLine(combat, "You quaff the " + POTIONS[id].name + ".");
  if (id === "ember_flask") {
    const foes = livingEnemies(combat);
    if (foes.length) damageEnemy(run, combat, rng.pick(foes), 12, events, "Ember Flask");
  } else if (id === "mist_vial") {
    combat.block += 12;
    events.push({ kind: "player-block", amount: 12 });
  } else if (id === "vigor_tonic") {
    combat.energy += 2;
    events.push({ kind: "energy", amount: 2 });
  } else if (id === "honey_jar") {
    const healed = Math.min(14, run.maxHp - run.hp);
    run.hp += healed;
    events.push({ kind: "player-heal", amount: healed });
  }
  checkVictory(run, combat, events);
  return events;
}

// End the player's turn: discard the hand, let every living enemy act
// on its intent, tick statuses, then start a fresh turn.
export function endTurn(run, combat, rng) {
  if (combat.over) return [];
  const events = [{ kind: "turn-end", turn: combat.turn }];
  combat.discard.push(...combat.hand);
  combat.hand = [];
  if (combat.weak > 0) combat.weak--;

  for (const enemy of livingEnemies(combat)) {
    // Damage over time bites before the enemy can act.
    if (enemy.poison > 0) {
      enemy.hp = Math.max(0, enemy.hp - enemy.poison);
      events.push({ kind: "enemy-hurt", enemy: combat.enemies.indexOf(enemy), amount: enemy.poison, blocked: 0, source: "Poison" });
      logLine(combat, "Poison eats at " + enemy.name + " for " + enemy.poison + ".");
      enemy.poison--;
      if (enemy.hp <= 0) {
        events.push({ kind: "enemy-down", enemy: combat.enemies.indexOf(enemy), name: enemy.name });
        continue;
      }
    }
    if (enemy.burn > 0) {
      enemy.hp = Math.max(0, enemy.hp - enemy.burn);
      events.push({ kind: "enemy-hurt", enemy: combat.enemies.indexOf(enemy), amount: enemy.burn, blocked: 0, source: "Burn" });
      logLine(combat, enemy.name + " smoulders for " + enemy.burn + ".");
      enemy.burn = Math.floor(enemy.burn / 2);
      if (enemy.hp <= 0) {
        events.push({ kind: "enemy-down", enemy: combat.enemies.indexOf(enemy), name: enemy.name });
        continue;
      }
    }
    enemy.block = 0;
    const move = enemy.intent;
    if (!move) continue;
    logLine(combat, enemy.name + " uses " + move.label + ".");
    if (move.kind === "attack") {
      let per = move.dmg + enemy.strength;
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      const hits = move.hits || 1;
      for (let h = 0; h < hits && run.hp > 0; h++) {
        damagePlayer(run, combat, per, events, enemy.name);
      }
      if (move.poison) {
        run.hp = Math.max(0, run.hp - move.poison);
        events.push({ kind: "player-hurt", amount: move.poison, blocked: 0, source: "Poison" });
        if (run.hp <= 0) { combat.over = true; combat.won = false; }
      }
    } else if (move.kind === "defend") {
      enemy.block += move.block;
      if (move.strength) enemy.strength += move.strength;
      events.push({ kind: "enemy-block", enemy: combat.enemies.indexOf(enemy), amount: move.block });
    } else if (move.kind === "buff") {
      enemy.strength += move.strength || 0;
      if (move.block) enemy.block += move.block;
      events.push({ kind: "enemy-buff", enemy: combat.enemies.indexOf(enemy), text: move.label });
    } else if (move.kind === "heal") {
      const healed = Math.min(move.heal, enemy.maxHp - enemy.hp);
      enemy.hp += healed;
      events.push({ kind: "enemy-heal", enemy: combat.enemies.indexOf(enemy), amount: healed });
    } else if (move.kind === "debuff") {
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
      events.push({ kind: "player-debuff", text: move.label });
    }
    if (combat.over) break;
  }

  // Statuses fade at the end of the round.
  for (const enemy of combat.enemies) {
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
  }
  if (combat.vuln > 0) combat.vuln--;

  checkVictory(run, combat, events);
  if (combat.over) return events;

  combat.turn++;
  combat.block = 0;
  combat.energy = combat.maxEnergy;
  for (const enemy of livingEnemies(combat)) chooseIntent(enemy, rng);
  drawCards(combat, rng, 5);
  events.push({ kind: "turn-start", turn: combat.turn });
  return events;
}

// Incoming damage next enemy phase, for the UI warning and the bot.
export function incomingDamage(combat) {
  let total = 0;
  for (const enemy of livingEnemies(combat)) {
    const m = enemy.intent;
    if (m && m.kind === "attack") total += (m.preview || m.dmg) * (m.hits || 1);
  }
  if (combat.vuln > 0) total = Math.floor(total * 1.5);
  return total;
}

export function combatScore(run) {
  return (
    run.fightsWon * 100 +
    run.elitesSlain * 250 +
    run.floor * 60 +
    run.deck.length * 12 +
    run.relics.length * 90 +
    Math.max(0, run.hp) * 3 +
    run.gold
  );
}
