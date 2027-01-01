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

// Hidden feature: nothing is shown on screen
export default {
  id: "weight",

  update(player) {
    const total = totalWeight(player);
    const level = WEIGHT.levels.find(([limit]) => total > limit);
    if (level) requestSlow(player, level[1]);
  },

  reset() {},
};
