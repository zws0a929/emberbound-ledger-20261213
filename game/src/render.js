// DOM rendering helpers: element builder, cards, HUD, status pills and
// the ember backdrop. Screens themselves live in main.js; everything
// here is a small reusable piece of the table.

import { cardDef, RELICS, POTIONS } from "./cards.js";

export function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

export function emberBackdrop(frozen) {
  const bg = el("div", "bg");
  // Fixed pseudo-random ember positions so screenshots are stable.
  let s = 1234567;
  const rand = () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  for (let i = 0; i < 42; i++) {
    const e = el("div", "ember");
    const size = 3 + rand() * 7;
    e.style.left = (rand() * 100).toFixed(1) + "%";
    e.style.bottom = (rand() * 46).toFixed(1) + "%";
    e.style.width = size.toFixed(1) + "px";
    e.style.height = size.toFixed(1) + "px";
    e.style.animationDuration = (5 + rand() * 7).toFixed(1) + "s";
    e.style.animationDelay = (-rand() * 9).toFixed(1) + "s";
    if (frozen) e.style.transform = "translateY(" + (-rand() * 300).toFixed(0) + "px)";
    bg.appendChild(e);
  }
  return bg;
}

export function cardElement(instance, opts) {
  const options = opts || {};
  const def = cardDef(instance);
  const card = el("div", "card " + def.type + (def.upgraded ? " upgraded" : ""));
  card.title = def.name + " — " + def.text;
  const cost = el("div", "cost", def.unplayable ? "✕" : String(def.cost));
  const name = el("div", "cname", def.name + (def.upgraded ? "+" : ""));
  const art = el("div", "cart", def.art);
  const type = el("div", "ctype", def.rarity === "starter" ? def.type : def.rarity + " " + def.type);
  const text = el("div", "ctext", def.text);
  card.append(cost, name, art, type, text);
  if (options.keyLabel) card.appendChild(el("div", "ckey", options.keyLabel));
  if (options.onClick) card.addEventListener("click", options.onClick);
  return card;
}

export function statusPills(pairs) {
  const row = el("div", "status-row");
  for (const [label, cls] of pairs) {
    if (label) row.appendChild(el("span", "status-pill " + (cls || ""), label));
  }
  return row;
}

export function enemyStatuses(enemy) {
  const pairs = [];
  if (enemy.block > 0) pairs.push(["🛡️ " + enemy.block + " Block", "good"]);
  if (enemy.strength > 0) pairs.push(["💪 +" + enemy.strength + " Str", "bad"]);
  if (enemy.poison > 0) pairs.push(["☠️ " + enemy.poison + " Poison", "bad"]);
  if (enemy.burn > 0) pairs.push(["🔥 " + enemy.burn + " Burn", "bad"]);
  if (enemy.vuln > 0) pairs.push(["💢 " + enemy.vuln + " Vuln", "good"]);
  if (enemy.weak > 0) pairs.push(["🌀 " + enemy.weak + " Weak", "good"]);
  return pairs;
}

export function playerStatuses(combat) {
  const pairs = [];
  if (combat.block > 0) pairs.push(["🛡️ " + combat.block + " Block", "good"]);
  if (combat.strength > 0) pairs.push(["💪 +" + combat.strength + " Str", "good"]);
  if (combat.dex > 0) pairs.push(["🐾 +" + combat.dex + " Dex", "good"]);
  if (combat.vuln > 0) pairs.push(["💢 " + combat.vuln + " Vuln", "bad"]);
  if (combat.weak > 0) pairs.push(["🌀 " + combat.weak + " Weak", "bad"]);
  return pairs;
}

// The always-visible top bar: health, gold, floor, deck, relics, potions.
export function hudElement(run, handlers) {
  const hud = el("div");
  hud.id = "hud";
  hud.appendChild(el("div", "brand", "🕯️ Emberbound Ledger"));

  const hp = el("div", "hud-chip");
  hp.appendChild(el("span", "", "❤️"));
  const bar = el("div", "hpbar");
  const fill = el("div");
  fill.style.width = Math.max(0, (run.hp / run.maxHp) * 100).toFixed(1) + "%";
  bar.appendChild(fill);
  hp.append(bar, el("b", "", run.hp + " / " + run.maxHp));
  hud.appendChild(hp);

  hud.appendChild(chip("🪙", run.gold + " gold"));
  hud.appendChild(chip("🏰", run.floor >= 15 ? "The Keeper" : "Floor " + Math.min(15, run.floor + 1) + " / 15"));
  hud.appendChild(chip("🃏", run.deck.length + " cards"));

  const relics = el("div", "relic-row");
  for (const id of run.relics) {
    const dot = el("div", "relic-dot", RELICS[id].icon);
    dot.title = RELICS[id].name + " — " + RELICS[id].text;
    relics.appendChild(dot);
  }
  hud.appendChild(relics);

  const potions = el("div", "relic-row");
  run.potions.forEach((id, i) => {
    const dot = el("div", "potion-dot" + (id ? "" : " empty"), id ? POTIONS[id].icon : "·");
    if (id) {
      dot.style.background = POTIONS[id].color;
      dot.title = POTIONS[id].name + " — " + POTIONS[id].text + " (click to use in combat)";
      dot.addEventListener("click", () => handlers.onPotion(i));
    }
    potions.appendChild(dot);
  });
  hud.appendChild(potions);

  hud.appendChild(el("div", "spacer"));
  const deckBtn = el("button", "hud-btn", "Deck (D)");
  deckBtn.addEventListener("click", handlers.onDeck);
  const mapBtn = el("button", "hud-btn", "Map");
  mapBtn.addEventListener("click", handlers.onMap);
  const muteBtn = el("button", "hud-btn", handlers.muted ? "🔇 Sound" : "🔊 Sound");
  muteBtn.addEventListener("click", handlers.onMute);
  hud.append(deckBtn, mapBtn, muteBtn);
  return hud;
}

function chip(icon, text) {
  const c = el("div", "hud-chip");
  c.append(el("span", "", icon), el("b", "", text));
  return c;
}

export function toastElement(text) {
  return el("div", "toast", text);
}

export function panel(title, bodyText) {
  const screen = el("div", "screen");
  const box = el("div", "panel");
  box.appendChild(el("h2", "", title));
  if (bodyText) box.appendChild(el("p", "", bodyText));
  screen.appendChild(box);
  return { screen, box };
}
