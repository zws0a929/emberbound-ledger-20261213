// Emberbound Ledger — controller.
// Owns the run state machine (title → map → rooms → boss → end),
// renders each screen, routes mouse/keyboard input into the combat
// and room dispatchers, and stages the deterministic ?shot= states
// plus the ?test=N autoplay probe.

import { Rng, seedFromQuery } from "./rng.js";
import {
  CARDS, STARTER_DECK, cardDef, needsTarget, rollReward, rollRelic,
  rollPotion, RELICS, POTIONS,
} from "./cards.js";
import { ENEMIES, rollEncounter, intentText } from "./enemies.js";
import { generateMap, openNodes, floorLabel, NODE_INFO, FLOORS } from "./mapgen.js";
import {
  newRun, startCombat, playCard, endTurn, usePotion, canPlay,
  incomingDamage, combatScore, hasRelic, logLine,
} from "./combat.js";
import { makeShop, EVENTS, restHealAmount, treasureLoot } from "./rooms.js";
import { botChoosePlay, botShouldPotion, botChooseReward, botChooseNode } from "./bot.js";
import { el, clear, emberBackdrop, cardElement, statusPills, enemyStatuses, playerStatuses, hudElement, toastElement, panel } from "./render.js";
import { playerFigure, enemyFigure } from "./art.js";
import { sfx, setMuted, isMuted, startDrone, stopDrone } from "./audio.js";

const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");
const TEST = params.get("test");

const state = {
  screen: "title",
  seed: seedFromQuery(params),
  rng: null,
  run: null,
  map: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  eventResult: null,
  treasure: null,
  selected: -1,
  overlay: null, // "deck" | "pause" | "map" | "upgrade" | "remove"
  toast: null,
  frozen: Boolean(SHOT),
  lastNodeType: null,
};

function freshRun(seed) {
  state.seed = seed;
  state.rng = new Rng(seed);
  state.run = newRun(seed);
  state.run.deck = STARTER_DECK.map((id) => ({ id, up: false }));
  state.map = generateMap(state.rng);
  state.combat = null;
  state.reward = null;
  state.selected = -1;
  state.overlay = null;
}

function toast(text) {
  state.toast = text;
  render();
  if (!state.frozen) {
    setTimeout(() => {
      if (state.toast === text) { state.toast = null; render(); }
    }, 2600);
  }
}

// ---------------------------------------------------------------- flow

function startRun() {
  freshRun(state.seed);
  state.screen = "map";
  sfx.click();
  startDrone();
  render();
}

function enterNode(id) {
  const node = state.map.byId[id];
  if (!node) return;
  node.done = true;
  state.run.nodeId = id;
  state.run.floor = node.floor;
  state.lastNodeType = node.type;
  state.selected = -1;
  const rng = state.rng;
  if (node.type === "combat" || node.type === "elite" || node.type === "boss") {
    const foes = rollEncounter(rng, node.floor, node.type);
    state.combat = startCombat(state.run, foes, rng, node.floor);
    state.screen = "combat";
  } else if (node.type === "shop") {
    state.shop = makeShop(rng, state.run);
    state.screen = "shop";
  } else if (node.type === "rest") {
    state.screen = "rest";
  } else if (node.type === "event") {
    state.event = rng.pick(EVENTS);
    state.eventResult = null;
    state.screen = "event";
  } else if (node.type === "treasure") {
    state.treasure = treasureLoot(rng, state.run);
    state.screen = "treasure";
  }
  render();
}

function backToMap() {
  state.screen = "map";
  state.combat = null;
  state.reward = null;
  state.shop = null;
  state.event = null;
  state.treasure = null;
  render();
}

function combatFinished() {
  const run = state.run;
  const combat = state.combat;
  if (!combat.won) {
    state.screen = "end";
    sfx.defeat();
    stopDrone();
    render();
    return;
  }
  run.fightsWon++;
  if (state.lastNodeType === "elite") run.elitesSlain++;
  if (hasRelic(run, "warm_quilt")) run.hp = Math.min(run.maxHp, run.hp + 4);
  if (state.lastNodeType === "boss") {
    state.screen = "end";
    sfx.victory();
    stopDrone();
    render();
    return;
  }
  const rng = state.rng;
  let gold = state.lastNodeType === "elite" ? rng.int(45, 75) : rng.int(18, 38);
  if (hasRelic(run, "misers_purse")) gold = Math.round(gold * 1.25);
  run.gold += gold;
  run.goldEarned += gold;
  const offer = rollReward(rng, state.lastNodeType === "elite");
  if (hasRelic(run, "lucky_inkwell")) {
    const extra = rollReward(rng, false).find((id) => !offer.includes(id));
    if (extra) offer.push(extra);
  }
  state.reward = {
    offer,
    gold,
    potion: rng.chance(0.4) ? rollPotion(rng) : null,
    relic: state.lastNodeType === "elite" ? rollRelic(rng, run.relics) : null,
    elite: state.lastNodeType === "elite",
  };
  if (state.reward.relic) run.relics.push(state.reward.relic);
  if (state.reward.potion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = state.reward.potion;
    else { run.gold += 20; state.reward.potion = null; }
  }
  state.screen = "reward";
  sfx.reward();
  render();
}

function chooseReward(index) {
  if (index >= 0 && state.reward.offer[index]) {
    const id = state.reward.offer[index];
    state.run.deck.push({ id, up: false });
    sfx.cardPlay();
    toast("Added " + CARDS[id].name + " to your deck.");
  }
  backToMap();
}

// ------------------------------------------------------------- actions

function applyEvents(events) {
  render();
  if (!events || state.frozen) return;
  const arena = document.getElementById("arena");
  for (const ev of events) {
    if (ev.kind === "card-played") sfx.cardPlay();
    else if (ev.kind === "enemy-hurt") { ev.amount >= 14 ? sfx.bigHit() : sfx.hit(); floatNum(arena, enemyX(ev.enemy), ev.amount, "hurt"); shake(ev.enemy); }
    else if (ev.kind === "enemy-blocked") { sfx.blocked(); floatNum(arena, enemyX(ev.enemy), "Blocked", "block"); }
    else if (ev.kind === "enemy-down") { sfx.enemyDown(); floatNum(arena, enemyX(ev.enemy), "Ash!", "heal"); }
    else if (ev.kind === "player-hurt") { sfx.hurt(); floatNum(arena, 17, "-" + ev.amount, "hurt"); }
    else if (ev.kind === "player-blocked") { sfx.blocked(); floatNum(arena, 17, "Blocked", "block"); }
    else if (ev.kind === "player-block") { sfx.blockGain(); floatNum(arena, 17, "+" + ev.amount + " 🛡️", "block"); }
    else if (ev.kind === "player-heal") { sfx.heal(); floatNum(arena, 17, "+" + ev.amount + " ❤️", "heal"); }
    else if (ev.kind === "enemy-heal") floatNum(arena, enemyX(ev.enemy), "+" + ev.amount, "heal");
    else if (ev.kind === "enemy-block") floatNum(arena, enemyX(ev.enemy), "+" + ev.amount + " 🛡️", "block");
    else if (ev.kind === "player-buff" || ev.kind === "enemy-buff") sfx.buff();
    else if (ev.kind === "player-debuff") sfx.debuff();
    else if (ev.kind === "potion") sfx.potion();
    else if (ev.kind === "turn-start") sfx.turnStart();
    else if (ev.kind === "victory") sfx.victory();
  }
}

function enemyX(index) {
  const n = state.combat ? state.combat.enemies.length : 1;
  const spots = { 1: [68], 2: [57, 81], 3: [47, 67, 87] };
  return (spots[n] || spots[1])[index] || 68;
}

function floatNum(arena, xPct, text, cls) {
  if (!arena) return;
  const node = el("div", "float-num " + (cls || ""), String(text));
  node.style.left = "calc(" + xPct + "% - 30px)";
  node.style.bottom = "300px";
  arena.appendChild(node);
  setTimeout(() => node.remove(), 1100);
}

function shake(enemyIndex) {
  const node = document.querySelector('[data-enemy="' + enemyIndex + '"]');
  if (node) node.classList.add("hit");
}

function doPlayCard(handIndex, targetIndex) {
  const events = playCard(state.run, state.combat, handIndex, targetIndex, state.rng);
  state.selected = -1;
  if (!events) return false;
  applyEvents(events);
  if (state.combat.over) {
    if (state.frozen) combatFinished();
    else setTimeout(combatFinished, 850);
  }
  return true;
}

function doEndTurn() {
  if (!state.combat || state.combat.over) return;
  state.selected = -1;
  const events = endTurn(state.run, state.combat, state.rng);
  applyEvents(events);
  if (state.combat.over) {
    if (state.frozen) combatFinished();
    else setTimeout(combatFinished, 850);
  }
}

function doPotion(slot) {
  if (state.screen !== "combat" || !state.combat) {
    if (state.run.potions[slot]) toast("Potions are for combat. The tower can wait.");
    return;
  }
  const events = usePotion(state.run, state.combat, slot, state.rng);
  if (events) {
    applyEvents(events);
    if (state.combat.over) {
      if (state.frozen) combatFinished();
      else setTimeout(combatFinished, 850);
    }
  }
}

function doRestHeal() {
  const amount = restHealAmount(state.run);
  state.run.hp = Math.min(state.run.maxHp, state.run.hp + amount);
  sfx.heal();
  toast("You rest by the coals. +" + amount + " HP.");
  backToMap();
}

function doRestUpgrade(deckIndex) {
  const card = state.run.deck[deckIndex];
  if (!card || card.up) return;
  card.up = true;
  state.overlay = null;
  sfx.reward();
  toast(CARDS[card.id].name + " upgraded at the whetstone.");
  backToMap();
}

function shopBuyCard(i) {
  const item = state.shop.cards[i];
  if (!item || item.sold || state.run.gold < item.price) return false;
  state.run.gold -= item.price;
  item.sold = true;
  state.run.deck.push({ id: item.id, up: false });
  sfx.coin();
  render();
  return true;
}

function shopBuyRelic() {
  const shop = state.shop;
  if (!shop.relic || shop.relicSold || state.run.gold < shop.relicPrice) return false;
  state.run.gold -= shop.relicPrice;
  shop.relicSold = true;
  state.run.relics.push(shop.relic);
  sfx.coin();
  render();
  return true;
}

function shopBuyPotion() {
  const shop = state.shop;
  const slot = state.run.potions.indexOf(null);
  if (shop.potionSold || slot < 0 || state.run.gold < shop.potionPrice) return false;
  state.run.gold -= shop.potionPrice;
  shop.potionSold = true;
  state.run.potions[slot] = shop.potion;
  sfx.coin();
  render();
  return true;
}

function shopRemoveCard(deckIndex) {
  const shop = state.shop;
  if (shop.removed || state.run.gold < shop.removePrice) return false;
  const [gone] = state.run.deck.splice(deckIndex, 1);
  state.run.gold -= shop.removePrice;
  shop.removed = true;
  state.overlay = null;
  sfx.coin();
  toast("The shopkeeper burns your " + CARDS[gone.id].name + ".");
  render();
  return true;
}

function eventChoose(i) {
  const choice = state.event.choices[i];
  if (!choice || (choice.can && !choice.can(state.run))) return;
  state.eventResult = choice.apply(state.run, state.rng);
  sfx.click();
  render();
}

function claimTreasure() {
  const loot = state.treasure;
  state.run.gold += loot.gold;
  state.run.goldEarned += loot.gold;
  if (loot.relic) state.run.relics.push(loot.relic);
  sfx.coin();
  toast("+" + loot.gold + " gold" + (loot.relic ? " and the " + RELICS[loot.relic].name : "") + "!");
  backToMap();
}

// ------------------------------------------------------------- screens

function render() {
  const app = clear(document.getElementById("app"));
  app.className = state.frozen ? "frozen" : "";
  app.appendChild(emberBackdrop(state.frozen));
  app.appendChild(hudElement(state.run, {
    muted: isMuted(),
    onPotion: doPotion,
    onDeck: () => { state.overlay = state.overlay === "deck" ? null : "deck"; render(); },
    onMap: () => { state.overlay = state.overlay === "map" ? null : "map"; render(); },
    onMute: () => { setMuted(!isMuted()); render(); },
  }));
  const stage = el("div");
  stage.id = "stage";
  app.appendChild(stage);
  const screens = {
    title: renderTitle, map: renderMap, combat: renderCombat,
    reward: renderReward, shop: renderShop, rest: renderRest,
    event: renderEvent, treasure: renderTreasure, end: renderEnd,
  };
  (screens[state.screen] || renderTitle)(stage);
  if (state.overlay) stage.appendChild(renderOverlay());
  if (state.toast) app.appendChild(toastElement(state.toast));
}

function renderTitle(stage) {
  const screen = el("div", "screen");
  screen.appendChild(el("h1", "title", "Emberbound Ledger"));
  screen.appendChild(el("div", "subtitle",
    "A roguelike deckbuilder — climb the candle-lit tower, keep the ledger, " +
    "and burn the last page before it burns you."));
  const fan = el("div", "title-fan");
  for (const id of ["pyre_arc", "kindling_heart", "grand_finale", "fortress_of_books", "executioners_quill"]) {
    fan.appendChild(cardElement({ id, up: id === "grand_finale" }));
  }
  screen.appendChild(fan);
  const row = el("div", "btn-row");
  const start = el("button", "big-btn", "🕯️ Begin the Climb");
  start.addEventListener("click", startRun);
  const seedBtn = el("button", "ghost-btn", "Seed " + state.seed + " · new seed");
  seedBtn.addEventListener("click", () => {
    state.seed = Math.floor(Math.random() * 900000) + 1000;
    freshRun(state.seed);
    render();
  });
  row.append(start, seedBtn);
  screen.appendChild(row);
  screen.appendChild(el("div", "howto",
    "Fifteen floors of fights, elites, shops and strange kindnesses, then the Keeper of the Last Page. " +
    "Click a card to play it (click an enemy to aim), or use number keys; E ends your turn. " +
    "Watch the intent badge above each enemy — it never lies."));
  const left = el("div", "title-side left");
  left.innerHTML = playerFigure(190);
  left.appendChild(el("div", "cap", "You, the lantern-keeper"));
  const right = el("div", "title-side right");
  right.innerHTML = enemyFigure({ boss: true, shape: "keeper", hue: "#e2543e" }, 210);
  right.appendChild(el("div", "cap", "The Keeper of the Last Page awaits"));
  screen.append(left, right);
  stage.appendChild(screen);
}

function mapElement(interactive) {
  const wrap = el("div", "map-wrap");
  const W = 960;
  const H = 636;
  const yFor = (floor) => H - 34 - (floor / FLOORS) * (H - 96);
  const pos = (node) => ({ x: node.x * W, y: yFor(node.floor) });
  // Edges as an SVG underlay.
  let paths = "";
  for (const row of state.map.rows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const a = pos(node);
        const b = pos(state.map.byId[nextId]);
        const lit = node.done && state.map.byId[nextId].done;
        paths += '<path d="M' + a.x + " " + a.y + " Q" + ((a.x + b.x) / 2) + " " + ((a.y + b.y) / 2) +
          " " + b.x + " " + b.y + '" fill="none" stroke="' + (lit ? "#ffd98a" : "#7a5a8a") +
          '" stroke-width="' + (lit ? 3.4 : 2.2) + '" stroke-dasharray="7 6" opacity="0.85"/>';
      }
    }
  }
  const svg = el("div");
  svg.innerHTML = '<svg width="' + W + '" height="' + H + '" style="position:absolute;inset:0">' + paths + "</svg>";
  wrap.appendChild(svg);
  const open = interactive ? openNodes(state.map, state.run.nodeId) : [];
  const all = state.map.rows.flat().concat([state.map.boss]);
  for (const node of all) {
    const info = NODE_INFO[node.type];
    const isOpen = open.includes(node.id);
    const cls = "map-node" + (node.type === "boss" ? " boss" : "") +
      (node.done ? " done" : "") + (state.run.nodeId === node.id ? " here" : "") +
      (isOpen ? " open" : "");
    const dot = el("div", cls, state.run.nodeId === node.id ? "🕯️" : info.icon);
    const p = pos(node);
    dot.style.left = p.x + "px";
    dot.style.top = p.y + "px";
    dot.title = floorLabel(node.floor) + " — " + info.label;
    if (node.type === "boss" || isOpen) dot.appendChild(el("span", "nlab", info.label));
    if (isOpen) dot.addEventListener("click", () => { sfx.click(); enterNode(node.id); });
    wrap.appendChild(dot);
  }
  return wrap;
}

function renderMap(stage) {
  const screen = el("div", "screen");
  screen.appendChild(el("div", "map-title", "🗺️ The Tower of the Ledger"));
  const next = state.run.nodeId
    ? "Choose your next room — the lit paths are open."
    : "Choose a door on the first floor to begin the climb.";
  screen.appendChild(el("div", "map-sub", floorLabel(Math.min(state.run.floor, FLOORS)) + " · " + next));
  screen.appendChild(mapElement(true));
  const legend = el("div", "legend");
  legend.innerHTML = Object.values(NODE_INFO)
    .map((i) => i.icon + " " + i.label).join("<br>");
  screen.appendChild(legend);
  stage.appendChild(screen);
}

function combatantPlate(name, hp, maxHp) {
  const wrap = el("div");
  const plate = el("div", "plate");
  plate.append(el("span", "", name + "  "), el("span", "ehp", "❤️ " + hp + "/" + maxHp));
  const bar = el("div", "mini-hp");
  const fill = el("div");
  fill.style.width = Math.max(0, (hp / maxHp) * 100).toFixed(1) + "%";
  bar.appendChild(fill);
  wrap.append(plate, bar);
  return wrap;
}

function renderCombat(stage) {
  const run = state.run;
  const combat = state.combat;
  const screen = el("div", "screen");
  const arena = el("div");
  arena.id = "arena";

  const foeNames = combat.enemies.filter((e) => e.hp > 0).map((e) => e.name).join(" & ");
  const banner = el("div", "", "⚔️ Turn " + combat.turn + " — " + foeNames +
    " · incoming " + incomingDamage(combat) + " damage");
  banner.id = "turn-banner";
  arena.appendChild(banner);

  const log = el("div");
  log.id = "combat-log";
  for (const line of combat.log.slice(0, 5)) log.appendChild(el("div", "", line));
  arena.appendChild(log);

  // The lantern-keeper.
  const hero = el("div", "combatant");
  hero.style.left = "calc(17% - 100px)";
  hero.innerHTML = playerFigure(198);
  hero.appendChild(combatantPlate("Lantern-Keeper", run.hp, run.maxHp));
  hero.appendChild(statusPills(playerStatuses(combat)));
  arena.appendChild(hero);

  // Enemies with intent badges.
  const selectedDef = state.selected >= 0 && combat.hand[state.selected]
    ? cardDef(combat.hand[state.selected]) : null;
  combat.enemies.forEach((enemy, i) => {
    const node = el("div", "combatant");
    node.dataset.enemy = String(i);
    node.style.left = "calc(" + enemyX(i) + "% - 105px)";
    if (enemy.hp <= 0) {
      node.style.opacity = "0.28";
      node.style.filter = "grayscale(1)";
    }
    const intent = enemy.intent;
    const badge = el("div", "intent" +
      (intent && intent.kind === "attack" ? "" : intent && intent.kind === "debuff" ? " sneaky" : " calm"),
      enemy.hp > 0 ? intentText(enemy) : "💀 Ashes");
    node.appendChild(badge);
    const fig = el("div");
    fig.innerHTML = enemyFigure(enemy);
    node.appendChild(fig);
    node.appendChild(combatantPlate(enemy.name, enemy.hp, enemy.maxHp));
    node.appendChild(statusPills(enemyStatuses(enemy)));
    if (selectedDef && needsTarget(selectedDef) && enemy.hp > 0) {
      node.classList.add("targetable");
      node.addEventListener("click", () => doPlayCard(state.selected, i));
    }
    arena.appendChild(node);
  });
  screen.appendChild(arena);

  // Hand bar: energy orb, piles, fanned hand, end turn.
  const bar = el("div");
  bar.id = "handbar";
  const orb = el("div", "energy-orb");
  const orbInner = el("div");
  orbInner.append(
    el("div", "enum", combat.energy + "/" + combat.maxEnergy),
    el("div", "elab", "Energy"),
  );
  orb.appendChild(orbInner);
  bar.appendChild(orb);
  bar.appendChild(pileElement("draw-pile", combat.drawPile.length, "Draw pile"));
  bar.appendChild(pileElement("discard-pile", combat.discard.length, "Discard"));
  bar.appendChild(pileElement("exhaust-pile", combat.exhaust.length, "Exhaust"));

  const hand = el("div");
  hand.id = "hand";
  const n = combat.hand.length;
  combat.hand.forEach((instance, i) => {
    const card = cardElement(instance, {
      keyLabel: String(i + 1),
      onClick: () => clickCard(i),
    });
    const tilt = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0;
    card.style.transform = "rotate(" + tilt.toFixed(1) + "deg) translateY(" + lift.toFixed(0) + "px)";
    if (!canPlay(combat, i)) card.classList.add("unplayable");
    if (state.selected === i) card.classList.add("selected");
    hand.appendChild(card);
  });
  bar.appendChild(hand);

  const endBtn = el("button", "", "End Turn ⏭ (E)");
  endBtn.id = "end-turn";
  endBtn.addEventListener("click", doEndTurn);
  bar.appendChild(endBtn);
  screen.appendChild(bar);
  stage.appendChild(screen);

  if (state.frozen && SHOT === "combat") {
    // Frozen damage numbers so the still frame shows the fight moving.
    const floats = [
      [57, "-14", "hurt"], [81, "🔥 6 Burn", "hurt"], [17, "+9 🛡️", "block"],
    ];
    for (const [x, text, cls] of floats) {
      const node = el("div", "float-num " + cls, text);
      node.style.left = "calc(" + x + "% - 30px)";
      node.style.bottom = x === 17 ? "262px" : "318px";
      arena.appendChild(node);
    }
  }
}

function pileElement(id, count, label) {
  const pile = el("div", "pile");
  pile.id = id;
  const inner = el("div");
  inner.append(el("span", "pnum", String(count)), el("span", "plab", label));
  pile.appendChild(inner);
  pile.title = label + ": " + count + " cards";
  return pile;
}

function clickCard(i) {
  const combat = state.combat;
  if (!combat || combat.over) return;
  if (!canPlay(combat, i)) {
    const def = cardDef(combat.hand[i]);
    toast(def.unplayable ? def.name + " is unplayable." : "Not enough energy for " + def.name + ".");
    return;
  }
  const def = cardDef(combat.hand[i]);
  if (needsTarget(def)) {
    state.selected = state.selected === i ? -1 : i;
    sfx.click();
    render();
    if (state.selected >= 0) toast("Choose a target for " + def.name + " (click an enemy, or press 1–" + combat.enemies.length + ").");
  } else {
    doPlayCard(i, -1);
  }
}

function renderReward(stage) {
  const reward = state.reward;
  const { screen, box } = panel(
    reward.elite ? "💀 Elite Slain!" : "⚔️ Victory!",
    "The room is quiet but for settling ash. Spoils: +" + reward.gold + " gold" +
      (reward.potion ? ", a " + POTIONS[reward.potion].name : "") +
      (reward.relic ? ", and the relic " + RELICS[reward.relic].icon + " " + RELICS[reward.relic].name : "") +
      ". Add one card to your deck:",
  );
  const row = el("div", "choice-row");
  reward.offer.forEach((id, i) => {
    row.appendChild(cardElement({ id, up: false }, {
      keyLabel: String(i + 1),
      onClick: () => chooseReward(i),
    }));
  });
  box.appendChild(row);
  const skip = el("button", "ghost-btn", "Skip — keep the deck lean (0)");
  skip.style.marginTop = "24px";
  skip.addEventListener("click", () => chooseReward(-1));
  box.appendChild(skip);
  stage.appendChild(screen);
}

function renderShop(stage) {
  const shop = state.shop;
  const run = state.run;
  const { screen, box } = panel("🪙 The Candlewick Shop",
    "\"Everything must go, keeper. Even the curses. Especially the curses.\" You have " + run.gold + " gold.");
  const grid = el("div", "shop-grid");
  shop.cards.forEach((item, i) => {
    const cell = el("div", "shop-item" + (item.sold ? " sold" : run.gold < item.price ? " cant" : ""));
    cell.appendChild(cardElement({ id: item.id, up: false }, { onClick: () => shopBuyCard(i) }));
    cell.appendChild(el("div", "price", item.sold ? "Sold" : "🪙 " + item.price));
    grid.appendChild(cell);
  });
  box.appendChild(grid);
  const extras = el("div", "btn-row");
  extras.style.marginTop = "22px";
  if (shop.relic) {
    const btn = el("button", "ghost-btn",
      RELICS[shop.relic].icon + " " + RELICS[shop.relic].name + " — 🪙 " + shop.relicPrice +
      (shop.relicSold ? " (sold)" : ""));
    btn.title = RELICS[shop.relic].text;
    btn.addEventListener("click", shopBuyRelic);
    extras.appendChild(btn);
  }
  const potBtn = el("button", "ghost-btn",
    POTIONS[shop.potion].icon + " " + POTIONS[shop.potion].name + " — 🪙 " + shop.potionPrice +
    (shop.potionSold ? " (sold)" : ""));
  potBtn.title = POTIONS[shop.potion].text;
  potBtn.addEventListener("click", shopBuyPotion);
  extras.appendChild(potBtn);
  const removeBtn = el("button", "ghost-btn",
    "🔥 Burn a card from your deck — 🪙 " + shop.removePrice + (shop.removed ? " (done)" : ""));
  removeBtn.addEventListener("click", () => {
    if (!shop.removed && run.gold >= shop.removePrice) { state.overlay = "remove"; render(); }
  });
  extras.appendChild(removeBtn);
  const leave = el("button", "big-btn", "Leave the Shop");
  leave.style.marginTop = "0";
  leave.addEventListener("click", backToMap);
  extras.appendChild(leave);
  box.appendChild(extras);
  stage.appendChild(screen);
}

function renderRest(stage) {
  const { screen, box } = panel("🔥 A Quiet Landing",
    "A brazier, a whetstone, and ten whole minutes where nothing tries to eat you. Choose one:");
  const row = el("div", "btn-row");
  row.style.marginTop = "24px";
  const heal = el("button", "big-btn", "🛏️ Rest — heal " + restHealAmount(state.run) + " HP");
  heal.style.marginTop = "0";
  heal.addEventListener("click", doRestHeal);
  const smith = el("button", "big-btn", "⚒️ Smith — upgrade a card");
  smith.style.marginTop = "0";
  smith.addEventListener("click", () => { state.overlay = "upgrade"; render(); });
  row.append(heal, smith);
  box.appendChild(row);
  stage.appendChild(screen);
}

function renderEvent(stage) {
  const ev = state.event;
  const { screen, box } = panel(ev.icon + " " + ev.title, ev.text);
  if (state.eventResult) {
    box.appendChild(el("p", "", state.eventResult));
    const cont = el("button", "big-btn", "Climb On");
    cont.addEventListener("click", backToMap);
    box.appendChild(cont);
  } else {
    const col = el("div");
    col.style.marginTop = "22px";
    col.style.display = "flex";
    col.style.flexDirection = "column";
    col.style.gap = "12px";
    col.style.alignItems = "center";
    ev.choices.forEach((choice, i) => {
      const btn = el("button", "ghost-btn", (i + 1) + ". " + choice.label);
      if (choice.can && !choice.can(state.run)) btn.style.opacity = "0.4";
      btn.addEventListener("click", () => eventChoose(i));
      col.appendChild(btn);
    });
    box.appendChild(col);
  }
  stage.appendChild(screen);
}

function renderTreasure(stage) {
  const loot = state.treasure;
  const { screen, box } = panel("🎁 The Warm Stacks",
    "Behind a false shelf: a strongbox of " + loot.gold + " gold" +
      (loot.relic ? " and the " + RELICS[loot.relic].icon + " " + RELICS[loot.relic].name +
        " (" + RELICS[loot.relic].text + ")" : "") + ".");
  const claim = el("button", "big-btn", "Take It All");
  claim.addEventListener("click", claimTreasure);
  box.appendChild(claim);
  stage.appendChild(screen);
}

function renderEnd(stage) {
  const run = state.run;
  const won = state.combat ? state.combat.won : run.floor >= FLOORS;
  const { screen, box } = panel(
    won ? "👑 The Last Page Burns!" : "💀 The Ledger Closes",
    won
      ? "The Keeper folds like a burnt letter. Dawn comes up the stairwell " +
        "for the first time in a hundred years, and your name is not in the book."
      : "Somewhere above, a quill scratches your name into the final column. " +
        "The tower keeps its ledger. This time.",
  );
  const stats = el("div", "stat-grid");
  const stat = (value, label) => {
    const cell = el("div");
    cell.append(el("b", "", String(value)), el("span", "", label));
    return cell;
  };
  stats.append(
    stat(combatScore(run) + (won ? 1000 : 0), "Score"),
    stat(Math.min(15, run.floor + 1), "Floor reached"),
    stat(run.fightsWon, "Fights won"),
    stat(run.elitesSlain, "Elites slain"),
    stat(run.deck.length, "Cards in deck"),
    stat(run.relics.length, "Relics"),
    stat(run.cardsPlayed, "Cards played"),
  );
  box.appendChild(stats);
  if (run.relics.length) {
    box.appendChild(el("p", "", "Relics carried: " +
      run.relics.map((id) => RELICS[id].icon + " " + RELICS[id].name).join(" · ")));
  }
  const row = el("div", "btn-row");
  row.style.marginTop = "24px";
  const again = el("button", "big-btn", "🕯️ Climb Again (seed " + (state.seed + 1) + ")");
  again.style.marginTop = "0";
  again.addEventListener("click", () => { state.seed += 1; startRun(); });
  const same = el("button", "ghost-btn", "Retry seed " + state.seed);
  same.addEventListener("click", startRun);
  row.append(again, same);
  box.appendChild(row);
  stage.appendChild(screen);
  // A closing tableau under the panel: keeper, final deck, fallen Keeper.
  const tableau = el("div", "btn-row");
  tableau.style.marginTop = "10px";
  tableau.style.alignItems = "flex-end";
  const heroSide = el("div");
  heroSide.innerHTML = playerFigure(150);
  const fan = el("div", "title-fan");
  fan.style.height = "172px";
  fan.style.marginTop = "-14px";
  fan.style.transform = "scale(0.82)";
  for (const instance of run.deck.slice(-5)) fan.appendChild(cardElement(instance));
  const bossSide = el("div");
  bossSide.innerHTML = enemyFigure({ boss: true, shape: "keeper", hue: "#e2543e" }, 160);
  if (won) bossSide.style.filter = "grayscale(0.85) opacity(0.55)";
  tableau.append(heroSide, fan, bossSide);
  screen.appendChild(tableau);
}

function renderOverlay() {
  const overlay = el("div", "overlay");
  const box = el("div", "panel");
  box.style.marginTop = "0";
  if (state.overlay === "deck" || state.overlay === "upgrade" || state.overlay === "remove") {
    const titles = {
      deck: "🃏 Your Deck (" + state.run.deck.length + " cards)",
      upgrade: "⚒️ Choose a card to upgrade",
      remove: "🔥 Choose a card to burn forever",
    };
    box.appendChild(el("h2", "", titles[state.overlay]));
    const grid = el("div", "deck-grid");
    state.run.deck.forEach((instance, i) => {
      const card = cardElement(instance, {
        onClick: () => {
          if (state.overlay === "upgrade" && !instance.up) doRestUpgrade(i);
          else if (state.overlay === "remove") shopRemoveCard(i);
        },
      });
      if (state.overlay === "upgrade" && instance.up) card.style.opacity = "0.45";
      grid.appendChild(card);
    });
    box.appendChild(grid);
  } else if (state.overlay === "map") {
    box.appendChild(el("h2", "", "🗺️ The Tower"));
    box.appendChild(mapElement(false));
  } else if (state.overlay === "pause") {
    box.appendChild(el("h2", "", "⏸️ Paused"));
    box.appendChild(el("p", "",
      "Seed " + state.seed + " · Floor " + (state.run.floor + 1) + " · " +
      "Click cards or press 1–9 · E ends the turn · D views the deck · M mutes."));
    const resume = el("button", "big-btn", "Resume");
    resume.addEventListener("click", () => { state.overlay = null; render(); });
    const quit = el("button", "ghost-btn", "Abandon run");
    quit.addEventListener("click", () => {
      state.overlay = null;
      state.screen = "title";
      freshRun(state.seed);
      render();
    });
    const row = el("div", "btn-row");
    row.style.marginTop = "20px";
    row.append(resume, quit);
    box.appendChild(row);
  }
  const close = el("button", "ghost-btn", "Close (Esc)");
  close.style.marginTop = "16px";
  close.addEventListener("click", () => { state.overlay = null; render(); });
  if (state.overlay !== "pause") box.appendChild(close);
  overlay.appendChild(box);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) { state.overlay = null; render(); }
  });
  return overlay;
}

// --------------------------------------------------------------- input

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (key === "m") { setMuted(!isMuted()); render(); return; }
  if (state.overlay) {
    if (key === "escape" || key === "d") { state.overlay = null; render(); }
    return;
  }
  if (key === "d" && state.screen !== "title") {
    state.overlay = "deck";
    render();
    return;
  }
  if (state.screen === "title") {
    if (key === "enter" || key === " ") { e.preventDefault(); startRun(); }
    return;
  }
  if (state.screen === "end") {
    if (key === "enter") { state.seed += 1; startRun(); }
    return;
  }
  if (key === "escape") {
    if (state.selected >= 0) { state.selected = -1; render(); }
    else { state.overlay = "pause"; render(); }
    return;
  }
  const digit = /^[0-9]$/.test(key) ? Number(key) : -1;
  if (state.screen === "combat" && state.combat) {
    if (key === "e" || key === " ") { e.preventDefault(); doEndTurn(); return; }
    if (digit >= 1) {
      const selectedDef = state.selected >= 0 && state.combat.hand[state.selected]
        ? cardDef(state.combat.hand[state.selected]) : null;
      if (selectedDef && needsTarget(selectedDef) && digit - 1 < state.combat.enemies.length) {
        doPlayCard(state.selected, digit - 1);
      } else if (digit - 1 < state.combat.hand.length) {
        clickCard(digit - 1);
      }
    }
    return;
  }
  if (state.screen === "map" && digit >= 1) {
    const open = openNodes(state.map, state.run.nodeId);
    if (open[digit - 1]) enterNode(open[digit - 1]);
    return;
  }
  if (state.screen === "reward") {
    if (digit === 0) chooseReward(-1);
    else if (digit >= 1 && state.reward.offer[digit - 1]) chooseReward(digit - 1);
    return;
  }
  if (state.screen === "event" && !state.eventResult && digit >= 1) {
    eventChoose(digit - 1);
  }
});

// ------------------------------------------------- staged shot states
// ?shot=start|combat|map|end&seed=1 freezes a rich, fully-populated
// frame of the real game for screenshots: same renderers, same state
// shapes, animations held still.

function stageRun() {
  freshRun(state.seed);
  const run = state.run;
  run.hp = 58;
  run.maxHp = 80;
  run.gold = 187;
  run.floor = 7;
  run.fightsWon = 6;
  run.elitesSlain = 1;
  run.cardsPlayed = 41;
  run.deck = STARTER_DECK.concat([
    "twin_coals", "cinder_dart", "page_shield", "kindling_heart",
    "flurry_of_pages", "pyre_arc", "second_wind", "venom_quill",
  ]).map((id, i) => ({ id, up: i === 12 || i === 15 }));
  run.relics = ["brass_lantern", "coal_heart", "silk_gloves"];
  run.potions = ["ember_flask", "mist_vial", null];
  return run;
}

function stageShot(name) {
  const run = stageRun();
  if (name === "start") {
    state.screen = "title";
  } else if (name === "combat") {
    state.lastNodeType = "combat";
    const combat = startCombat(run, ["furnace_knight", "ink_wraith"], state.rng, 7);
    combat.turn = 4;
    combat.energy = 2;
    combat.block = 9;
    combat.strength = 2;
    combat.dex = 1;
    combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.62);
    combat.enemies[0].burn = 6;
    combat.enemies[0].vuln = 2;
    combat.enemies[0].intent = { kind: "attack", dmg: 13, icon: "⚔️", label: "Molten Arc", preview: 13 };
    combat.enemies[1].hp = Math.round(combat.enemies[1].maxHp * 0.78);
    combat.enemies[1].poison = 5;
    combat.enemies[1].weak = 1;
    combat.enemies[1].intent = { kind: "attack", dmg: 5, hits: 3, icon: "⚔️", label: "Splatter", preview: 3 };
    combat.hand = [
      { id: "ember_strike", up: true }, { id: "twin_coals", up: false },
      { id: "page_shield", up: false }, { id: "pyre_arc", up: false },
      { id: "ledger_spark", up: false }, { id: "second_wind", up: true },
    ];
    combat.drawPile = run.deck.slice(0, 9);
    combat.discard = run.deck.slice(9, 15);
    combat.exhaust = run.deck.slice(15, 17);
    combat.log = [
      "You play Cinder Dart. Furnace Knight smoulders.",
      "Ink Wraith uses Blot the Page.",
      "Poison eats at Ink Wraith for 5.",
      "You play Kindling Heart. +2 Strength.",
    ];
    state.combat = combat;
    state.selected = -1;
    state.screen = "combat";
  } else if (name === "map") {
    // Walk a plausible path up to floor 8 so the map shows history.
    let current = state.map.rows[0][1];
    for (let f = 0; f <= 7; f++) {
      current.done = true;
      run.nodeId = current.id;
      run.floor = current.floor;
      if (f < 7) {
        const nextId = current.next.slice()
          .sort((a, b) => Math.abs(state.map.byId[a].x - 0.5) - Math.abs(state.map.byId[b].x - 0.5))[0];
        current = state.map.byId[nextId];
      }
    }
    state.screen = "map";
  } else if (name === "end") {
    run.floor = FLOORS;
    run.hp = 34;
    run.fightsWon = 13;
    run.elitesSlain = 2;
    run.cardsPlayed = 118;
    run.relics = ["brass_lantern", "coal_heart", "silk_gloves", "warm_quilt", "spare_wick"];
    state.combat = { won: true, enemies: [] };
    state.screen = "end";
  }
  render();
}

// ---------------------------------------------------- autoplay probe
// ?test=N plays a whole run with the greedy bot through the real
// dispatchers and reports where it ended. Used for verification.

function runAutoplay(seed) {
  freshRun(seed);
  state.frozen = true; // no timers, no sound scheduling surprises
  state.screen = "map";
  const run = state.run;
  let steps = 0;
  let outcome = "unfinished";
  while (steps++ < 4000) {
    if (state.screen === "end") {
      outcome = state.combat && state.combat.won ? "VICTORY" : "defeat";
      break;
    }
    if (state.screen === "map") {
      enterNode(botChooseNode(run, state.map, openNodes(state.map, run.nodeId)));
    } else if (state.screen === "combat") {
      const potion = botShouldPotion(run, state.combat);
      if (potion >= 0) { doPotion(potion); continue; }
      const play = botChoosePlay(run, state.combat);
      if (play) doPlayCard(play.hand, play.target);
      else doEndTurn();
    } else if (state.screen === "reward") {
      chooseReward(botChooseReward(run, state.reward.offer));
    } else if (state.screen === "shop") {
      let bought = true;
      let guard = 0;
      while (bought && guard++ < 8) {
        bought = false;
        const shop = state.shop;
        const affordable = shop.cards
          .map((item, i) => [item, i])
          .filter(([item]) => !item.sold && run.gold >= item.price)
          .sort((a, b) => b[0].price - a[0].price);
        if (shop.relic && !shop.relicSold && run.gold >= shop.relicPrice + 40) bought = shopBuyRelic();
        else if (affordable.length && run.deck.length < 30) bought = shopBuyCard(affordable[0][1]);
        else if (!shop.potionSold && run.potions.includes(null) && run.gold >= shop.potionPrice + 60) bought = shopBuyPotion();
      }
      backToMap();
    } else if (state.screen === "rest") {
      if (run.hp < run.maxHp * 0.75) doRestHeal();
      else {
        const idx = run.deck.findIndex((c) => !c.up && CARDS[c.id].rarity !== "curse" && CARDS[c.id].type === "attack");
        if (idx >= 0) doRestUpgrade(idx);
        else doRestHeal();
      }
    } else if (state.screen === "event") {
      if (state.eventResult) backToMap();
      else {
        const idx = state.event.choices.findIndex((c) => !c.can || c.can(run));
        eventChoose(Math.max(0, idx));
      }
    } else if (state.screen === "treasure") {
      claimTreasure();
    } else {
      break;
    }
  }
  const report = {
    seed,
    outcome,
    floor: Math.min(15, run.floor + 1),
    hp: run.hp + "/" + run.maxHp,
    fightsWon: run.fightsWon,
    elitesSlain: run.elitesSlain,
    deck: run.deck.length,
    relics: run.relics.length,
    gold: run.gold,
    score: combatScore(run) + (outcome === "VICTORY" ? 1000 : 0),
    steps,
  };
  window.__testResult = report;
  render();
  const box = el("div", "toast", "TEST " + JSON.stringify(report));
  box.id = "test-result";
  box.style.whiteSpace = "normal";
  box.style.maxWidth = "90vw";
  document.getElementById("app").appendChild(box);
  console.log("TEST-RESULT " + JSON.stringify(report));
  return report;
}

// ---------------------------------------------------------------- boot

if (TEST !== null) {
  runAutoplay(Number(TEST) || 1);
} else if (SHOT) {
  stageShot(SHOT);
} else {
  freshRun(state.seed);
  state.screen = "title";
  render();
}
