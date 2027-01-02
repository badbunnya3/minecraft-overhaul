// Felling a tree with an axe takes several chops, then all connected logs fall
import { world, system, EquipmentSlot } from "@minecraft/server";
import { TREE, SOUND } from "../config.js";
import { playerNoise } from "./sound.js";
import { isCreativeOrSpectator } from "../core/player.js";

const LOG = /^minecraft:(?!stripped_).+_(log|stem)$/;
const CROWN = /leaves|wart_block$/;
const progress = new Map(); // playerId -> { key, chops, tick }

const keyOf = (b) => `${b.x},${b.y},${b.z}`;

// Connected logs of the same type at or above the cut. Returns null if it is not a tree.
function findTree(start) {
  const logs = [start.location];
  const seen = new Set([keyOf(start)]);
  let hasCrown = false;

  for (let i = 0; i < logs.length; i++) {
    const { x, y, z } = logs[i];
    for (let dy = 0; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
          const b = start.dimension.getBlock({ x: x + dx, y: y + dy, z: z + dz });
          if (!b) continue;
          // leaves placed by players are persistent and do not count
          if (CROWN.test(b.typeId) && b.permutation.getState("persistent_bit") !== true) hasCrown = true;
          if (b.typeId === start.typeId && !seen.has(keyOf(b)) && logs.length < TREE.maxLogs) {
            seen.add(keyOf(b));
            logs.push(b.location);
          }
        }
  }
  return hasCrown ? logs : null;
}

function fell(player, dimension, typeId, logs) {
  const gear = player.getComponent("minecraft:equippable");
  const axe = gear?.getEquipment(EquipmentSlot.Mainhand);
  if (!axe?.typeId.endsWith("_axe")) return;

  const durability = axe.getComponent("minecraft:durability");
  const unbreaking = axe.getComponent("minecraft:enchantable")?.getEnchantment("unbreaking")?.level ?? 0;

  for (const p of logs) {
    if (durability && durability.damage >= durability.maxDurability) break;
    if (dimension.getBlock(p)?.typeId !== typeId) continue;
    dimension.runCommand(`setblock ${p.x} ${p.y} ${p.z} air destroy`);
    if (durability && Math.random() < 1 / (unbreaking + 1)) durability.damage += 1;
  }

  const broken = durability && durability.damage >= durability.maxDurability;
  if (broken) dimension.playSound("random.break", player.location);
  gear.setEquipment(EquipmentSlot.Mainhand, broken ? undefined : axe);
}

world.beforeEvents.playerBreakBlock.subscribe((e) => {
  const { player, block, itemStack } = e;
  if (e.cancel || !LOG.test(block.typeId) || !itemStack?.typeId.endsWith("_axe")) return;
  if (player.isSneaking || isCreativeOrSpectator(player)) return;

  const logs = findTree(block);
  if (!logs) return;
  e.cancel = true;

  const key = keyOf(block);
  const now = system.currentTick;
  let p = progress.get(player.id);
  if (!p || p.key !== key || now - p.tick > TREE.resetSeconds * 20) p = { key, chops: 0 };
  p.chops++;
  p.tick = now;
  progress.set(player.id, p);

  const done = p.chops >= TREE.chops;
  if (done) progress.delete(player.id);

  const { dimension, typeId, location } = block;
  // the world cannot be changed inside a before event
  system.run(() => {
    dimension.playSound("dig.wood", location);
    playerNoise(player, location, done ? SOUND.range.treeFall : SOUND.range.block);
    if (done) fell(player, dimension, typeId, logs);
  });
});

export default {
  id: "treefell",

  reset(player) {
    progress.delete(player.id);
  },

  leave(playerId) {
    progress.delete(playerId);
  },
};
