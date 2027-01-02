import { world, system } from "@minecraft/server";
import { SOUND } from "../config.js";

const alerted = new Map(); // mobId -> { mob, pos, until }
const OPENABLE = /chest|barrel|shulker_box|door|fence_gate/;

const isSilent = (player) => ["creative", "spectator"].includes(String(player.getGameMode()).toLowerCase());

function makeNoise(dimension, pos, range) {
  const until = system.currentTick + SOUND.memorySeconds * 20;
  for (const mob of dimension.getEntities({ location: pos, maxDistance: range })) {
    if (SOUND.mobs[mob.typeId]) alerted.set(mob.id, { mob, pos: { ...pos }, until });
  }
}

function canSeePlayer(mob) {
  const players = mob.dimension.getPlayers({ location: mob.location, maxDistance: SOUND.sightRange });
  return players.some((p) => {
    if (isSilent(p)) return false;
    const a = mob.getHeadLocation();
    const b = p.getHeadLocation();
    const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    const length = Math.hypot(d.x, d.y, d.z);
    return length < 1 || !mob.dimension.getBlockFromRay(a, d, { maxDistance: length });
  });
}

// Move one step toward the sound; jump 1-block steps, stop at drops and lava
function steer(mob, pos) {
  const p = mob.location;
  const dx = pos.x - p.x;
  const dz = pos.z - p.z;
  const distance = Math.hypot(dx, dz);
  if (distance < 1.5) return false;
  if (!mob.isOnGround) return true;

  const nx = dx / distance;
  const nz = dz / distance;
  const at = (dy) => mob.dimension.getBlock({ x: p.x + nx * 0.8, y: p.y + dy, z: p.z + nz * 0.8 });
  const open = (b) => !b || b.isAir || b.isLiquid;
  const lava = [0, -1].some((dy) => at(dy)?.typeId.includes("lava"));
  const cliff = [-1, -2, -3].every((dy) => at(dy)?.isAir);
  if (lava || (open(at(0)) && cliff)) return true;

  mob.setRotation({ x: 0, y: (Math.atan2(-dx, dz) * 180) / Math.PI });
  const v = mob.getVelocity();
  const speed = SOUND.mobs[mob.typeId];
  const jump = !open(at(0)) && open(at(1)) ? 0.42 : 0;
  mob.applyImpulse({ x: nx * speed - v.x, y: jump, z: nz * speed - v.z });
  return true;
}

system.runInterval(() => {
  for (const [id, a] of alerted) {
    try {
      if (!a.mob.isValid || system.currentTick > a.until) alerted.delete(id);
      else if (!canSeePlayer(a.mob) && !steer(a.mob, a.pos)) alerted.delete(id);
    } catch {
      alerted.delete(id); // e.g. unloaded chunk
    }
  }
}, 1);

export function playerNoise(player, pos, range) {
  if (!isSilent(player)) makeNoise(player.dimension, pos, range);
}

world.afterEvents.playerBreakBlock.subscribe((e) => playerNoise(e.player, e.block.location, SOUND.range.block));
world.afterEvents.playerPlaceBlock.subscribe((e) => playerNoise(e.player, e.block.location, SOUND.range.block));
world.afterEvents.playerInteractWithBlock.subscribe((e) => {
  if (OPENABLE.test(e.block.typeId)) playerNoise(e.player, e.block.location, SOUND.range.open);
});

world.beforeEvents.explosion.subscribe((e) => {
  const source = e.source?.location ?? e.getImpactedBlocks()[0]?.location;
  if (!source) return;
  const pos = { ...source };
  const dimension = e.dimension;
  system.run(() => makeNoise(dimension, pos, SOUND.range.explosion));
});

export default {
  id: "sound",

  update(player) {
    const v = player.getVelocity();
    if (player.isSneaking || Math.hypot(v.x, v.z) < 0.05) return;
    playerNoise(player, player.location, player.isSprinting ? SOUND.range.sprint : SOUND.range.walk);
  },

  reset() {},
};
