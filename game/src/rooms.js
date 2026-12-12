// Non-combat rooms: the shop, the rest site, mystery events and the
// treasure landing. Each returns plain data the controller renders;
// choices mutate the run through the apply* helpers here.

import { CARDS, SHOP_PRICES, rollReward, rollRelic, rollPotion } from "./cards.js";

export function makeShop(rng, run) {
  const cards = rollReward(rng, false).concat(rollReward(rng, true).slice(0, 2));
  const unique = [...new Set(cards)].slice(0, 5);
  return {
    cards: unique.map((id) => ({
      id,
      price: Math.round(SHOP_PRICES[CARDS[id].rarity] * rng.range(0.9, 1.15)),
      sold: false,
    })),
    relic: rollRelic(rng, run.relics),
    relicPrice: SHOP_PRICES.relic,
    relicSold: false,
    potion: rollPotion(rng),
    potionPrice: SHOP_PRICES.potion,
    potionSold: false,
    removePrice: SHOP_PRICES.remove,
    removed: false,
  };
}

export const EVENTS = [
  {
    id: "fountain",
    title: "The Ink Fountain",
    icon: "⛲",
    text: "A fountain burbles black ink that smells faintly of honey. " +
      "The basin is carved with a single word: DRINK.",
    choices: [
      { label: "Drink deep — heal 18 HP", apply(run) { run.hp = Math.min(run.maxHp, run.hp + 18); return "Warmth spreads to your fingertips. +18 HP."; } },
      { label: "Bottle it — gain a random potion", apply(run, rng) { return gainPotion(run, rng); } },
      { label: "Walk away", apply() { return "You leave the fountain to its burbling."; } },
    ],
  },
  {
    id: "shrine",
    title: "Shrine of the Ninth Candle",
    icon: "🕯️",
    text: "Eight candles burn. The ninth holder is empty, and a brass " +
      "plaque reads: LEAVE SOMETHING BRIGHT.",
    choices: [
      {
        label: "Leave 60 gold — gain a relic",
        can(run) { return run.gold >= 60; },
        apply(run, rng) {
          run.gold -= 60;
          const relic = rollRelic(rng, run.relics);
          if (relic) { run.relics.push(relic); return "The ninth candle flares to life. A relic is yours."; }
          return "The candle lights, but the shrine has nothing left to give.";
        },
      },
      { label: "Take a candle — gain 45 gold, take a curse", apply(run) { run.gold += 45; run.deck.push({ id: "damp_page", up: false }); return "The dark follows you a little closer now. +45 gold, Damp Page added."; } },
      { label: "Bow and leave", apply() { return "The candles bow back. Probably."; } },
    ],
  },
  {
    id: "scribe",
    title: "The Retired Scribe",
    icon: "👵",
    text: "An old scribe sharpens a quill the size of a fence post. " +
      "\"One card, dear. I'll make it sing.\"",
    choices: [
      {
        label: "Let her edit — upgrade a random card",
        apply(run, rng) {
          const plain = run.deck.filter((c) => !c.up && CARDS[c.id].rarity !== "curse");
          if (!plain.length) return "She squints. \"Already perfect, dear.\"";
          const card = rng.pick(plain);
          card.up = true;
          return "She hums as she works. " + CARDS[card.id].name + " upgraded!";
        },
      },
      {
        label: "Ask for stories — heal 10 HP, gain 30 gold",
        apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 10);
          run.gold += 30;
          return "Her story about the bell loft is worth every minute. +10 HP, +30 gold.";
        },
      },
    ],
  },
  {
    id: "vault",
    title: "The Sealed Vault",
    icon: "🔐",
    text: "A vault door stands ajar, breathing cold air and the smell " +
      "of old coins. Something inside shifts its weight.",
    choices: [
      {
        label: "Reach in — 50/50: 110 gold or lose 12 HP",
        apply(run, rng) {
          if (rng.chance(0.5)) { run.gold += 110; run.goldEarned += 110; return "Your hand closes on a fat purse. +110 gold!"; }
          run.hp = Math.max(1, run.hp - 12);
          return "Teeth. Definitely teeth. −12 HP.";
        },
      },
      { label: "Close it gently", apply() { return "Some doors are closed for a reason."; } },
    ],
  },
  {
    id: "mirror",
    title: "The Kind Mirror",
    icon: "🪞",
    text: "Your reflection is holding your deck, fanned out, and " +
      "mouthing: \"this one. trust me.\"",
    choices: [
      {
        label: "Trust it — remove a random starter card",
        apply(run, rng) {
          const starters = run.deck.map((c, i) => [c, i]).filter(([c]) => CARDS[c.id].rarity === "starter");
          if (!starters.length) return "Your reflection shrugs. Nothing left to trim.";
          const [card, idx] = rng.pick(starters);
          run.deck.splice(idx, 1);
          return "The mirror eats the " + CARDS[card.id].name + ". Your deck feels lighter.";
        },
      },
      { label: "Gain 8 max HP instead", apply(run) { run.maxHp += 8; run.hp += 8; return "Your reflection stands a little taller. +8 max HP."; } },
    ],
  },
  {
    id: "gambler",
    title: "The Cardsharp Ghost",
    icon: "👻",
    text: "\"One hand, lantern-keeper. Win, and the pot is yours. " +
      "Lose, and I keep a page of you.\"",
    choices: [
      {
        label: "Play — 55% to win 90 gold, else take a curse",
        apply(run, rng) {
          if (rng.chance(0.55)) { run.gold += 90; run.goldEarned += 90; return "A royal flush of embers. +90 gold!"; }
          run.deck.push({ id: "overdue_bill", up: false });
          return "The ghost grins and tears out a page. Overdue Bill added.";
        },
      },
      { label: "Decline politely", apply() { return "\"Coward,\" it says, fondly."; } },
    ],
  },
];

export function gainPotion(run, rng) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) {
    run.gold += 25;
    return "Your belt is full of potions, so you sell it instead. +25 gold.";
  }
  run.potions[slot] = rollPotion(rng);
  return "A new potion clinks into your belt.";
}

export function restHealAmount(run) {
  return Math.round(run.maxHp * 0.3);
}

export function treasureLoot(rng, run) {
  const gold = rng.int(70, 120);
  const relic = rollRelic(rng, run.relics);
  return { gold, relic };
}
