import { system, EquipmentSlot } from "@minecraft/server";
import { STORM } from "../config.js";
import { inStorm } from "../core/environment.js";

const SLOTS = [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet];
const state = new Map(); // playerId -> { ticks, warn }

function strikeChance(player) {
  const gear = player.getComponent("minecraft:equippable");
  return SLOTS.reduce((sum, slot) => {
    const m = gear?.getEquipment(slot)?.typeId.match(/^minecraft:(\w+?)_(helmet|chestplate|leggings|boots)$/);
    return sum + (STORM.chance[m?.[1]] ?? 0);
  }, 0);
}

const isSafeMode = (player) => ["creative", "spectator"].includes(String(player.getGameMode()).toLowerCase());
const atRisk = (player) => !isSafeMode(player) && strikeChance(player) > 0 && inStorm(player);

function firesAround(dimension, center) {
  const found = [];
  for (let dx = -3; dx <= 3; dx++)
    for (let dy = -2; dy <= 2; dy++)
      for (let dz = -3; dz <= 3; dz++) {
        const b = dimension.getBlock({ x: center.x + dx, y: center.y + dy, z: center.z + dz });
        if (b && (b.typeId === "minecraft:fire" || b.typeId === "minecraft:soul_fire")) found.push(b);
      }
  return found;
}

const key = (b) => `${b.x},${b.y},${b.z}`;

// Real lightning, then put out any new fire for the next 2 seconds
function strike(player) {
  const dimension = player.dimension;
  const pos = { ...player.location };
  const before = new Set(firesAround(dimension, pos).map(key));
  dimension.spawnEntity("minecraft:lightning_bolt", pos);

  let runs = 0;
  const id = system.runInterval(() => {
    try {
      for (const b of firesAround(dimension, pos)) if (!before.has(key(b))) b.setType("minecraft:air");
      for (const e of dimension.getEntities({ location: pos, maxDistance: 5 })) e.extinguishFire(false);
    } catch (err) {
      console.warn("[storm] " + err);
    }
    if (++runs >= 40) system.clearRun(id);
  }, 1);
}

function warn(player) {
  const p = player.location;
  player.dimension.playSound("note.pling", p, { pitch: 2, volume: 1 });
  player.dimension.spawnParticle("minecraft:electric_spark_particle", { x: p.x, y: p.y + 1.8, z: p.z });
}

export default {
  id: "storm",

  tick(player) {
    let s = state.get(player.id);
    if (!s) state.set(player.id, (s = { ticks: 0, warn: 0 }));

    if (s.warn > 0) {
      s.warn--;
      // going indoors or taking off metal armor cancels the strike
      if (s.warn % 5 === 0) {
        if (!atRisk(player)) s.warn = 0;
        else if (s.warn === 0) strike(player);
        else warn(player);
      }
      return;
    }

    if (++s.ticks < STORM.rollSeconds * 20) return;
    s.ticks = 0;
    if (atRisk(player) && Math.random() < strikeChance(player)) s.warn = STORM.warnSeconds * 20;
  },

  update() {},

  reset(player) {
    state.delete(player.id);
  },
};
