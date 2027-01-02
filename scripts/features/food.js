import { world } from "@minecraft/server";
import { FOOD } from "../config.js";
import { season } from "../core/calendar.js";

const TAG = /Expires: Day (\d+)/;
const SCAN_EVERY = 5; // scan inventory every 5 updates (1s)
const counters = new Map();

function expiryOf(item) {
  for (const line of item.getLore()) {
    const m = line.match(TAG);
    if (m) return Number(m[1]);
  }
  return undefined;
}

// Move a newly stamped stack into matching stacks so slots do not fill up
function merge(container, from) {
  const item = container.getItem(from);
  for (let i = 0; i < container.size && item.amount > 0; i++) {
    if (i === from) continue;
    const other = container.getItem(i);
    if (!other || !other.isStackableWith(item) || other.amount >= other.maxAmount) continue;
    const moved = Math.min(other.maxAmount - other.amount, item.amount);
    other.amount += moved;
    container.setItem(i, other);
    if (moved === item.amount) return container.setItem(from, undefined);
    item.amount -= moved;
    container.setItem(from, item);
  }
}

function stamp(container) {
  const today = world.getDay();
  for (let i = 0; i < container.size; i++) {
    const item = container.getItem(i);
    if (!item) continue;
    const life = FOOD.shelfLife[item.typeId];
    if (!life || expiryOf(item) !== undefined) continue;
    const day = Math.ceil((today + life * season().food) / FOOD.roundDays) * FOOD.roundDays;
    item.setLore([...item.getLore(), `§7Expires: Day ${day}`]);
    container.setItem(i, item);
    merge(container, i);
  }
}

// Food inside chests, barrels, etc. is stamped when a player opens them
world.afterEvents.playerInteractWithBlock.subscribe((e) => {
  // a stamped item in a furnace output would block newly cooked food from stacking
  if (/furnace|smoker/.test(e.block.typeId)) return;
  const container = e.block.getComponent("minecraft:inventory")?.container;
  if (container) stamp(container);
});

world.afterEvents.itemCompleteUse.subscribe((e) => {
  const expiry = e.itemStack && expiryOf(e.itemStack);
  if (expiry === undefined || world.getDay() < expiry) return;
  e.source.addEffect("poison", FOOD.poisonSeconds * 20);
  e.source.addEffect("hunger", FOOD.hungerSeconds * 20);
});

export default {
  id: "food",

  update(player) {
    const n = (counters.get(player.id) ?? 0) + 1;
    counters.set(player.id, n % SCAN_EVERY);
    if (n < SCAN_EVERY) return;
    const container = player.getComponent("minecraft:inventory")?.container;
    if (container) stamp(container);
  },

  leave(playerId) {
    counters.delete(playerId);
  },
};
