import { EquipmentSlot } from "@minecraft/server";
import { WEIGHT } from "../config.js";
import { requestSlow } from "../core/movement.js";

function weightOf(item) {
  if (!item) return 0;
  const name = item.typeId.replace("minecraft:", "");
  const rule = WEIGHT.rules.find(([pattern]) => pattern.test(name));
  return (rule ? rule[1] : 1) * item.amount;
}

function totalWeight(player) {
  const container = player.getComponent("minecraft:inventory")?.container;
  let total = weightOf(player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Offhand));
  for (let i = 0; i < (container?.size ?? 0); i++) total += weightOf(container.getItem(i));
  return total;
}

const cache = new Map(); // playerId -> { age, slow }

// Hidden feature: nothing is shown on screen
export default {
  id: "weight",

  update(player) {
    let c = cache.get(player.id);
    // read the whole inventory only once a second
    if (!c || ++c.age >= 5) {
      const total = totalWeight(player);
      const level = WEIGHT.levels.find(([limit]) => total > limit);
      cache.set(player.id, (c = { age: 0, slow: level?.[1] ?? 0 }));
    }
    if (c.slow) requestSlow(player, c.slow);
  },

  reset(player) {
    cache.delete(player.id);
  },

  leave(playerId) {
    cache.delete(playerId);
  },
};
