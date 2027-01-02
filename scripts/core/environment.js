// Environment checks shared by all features
import { world, system } from "@minecraft/server";

const DRY_BIOMES = /desert|savanna|badlands|mesa|snowy|frozen|ice|grove|jagged/;

world.afterEvents.weatherChange.subscribe((e) => {
  if (e.dimension.includes("overworld")) {
    world.setDynamicProperty("wet:rain", e.newWeather !== "Clear");
    world.setDynamicProperty("wet:thunder", e.newWeather === "Thunder");
  }
});

export function inWater(player) {
  if (player.isInWater) return true;
  const block = player.dimension.getBlock(player.location);
  return !!block && (block.typeId.endsWith("water") || block.isWaterlogged);
}

export function inRain(player) {
  const dim = player.dimension;
  if (dim.id !== "minecraft:overworld") return false;
  if (world.getDynamicProperty("wet:rain") !== true) return false;
  const p = player.location;
  const biome = dim.getBiome?.(p)?.id;
  if (biome && DRY_BIOMES.test(biome)) return false;
  const top = dim.getTopmostBlock({ x: Math.floor(p.x), z: Math.floor(p.z) });
  return !top || top.y < Math.floor(player.getHeadLocation().y);
}

// Outdoors during a thunderstorm
export function inStorm(player) {
  return world.getDynamicProperty("wet:thunder") === true && inRain(player);
}

export function isOnFire(player) {
  return !!player.getComponent("minecraft:onfire");
}

const campfires = new Map(); // playerId -> { tick, found }

export const forgetEnvironment = (playerId) => campfires.delete(playerId);

// Scanning blocks is expensive, so the result is reused for 1 second
export function nearCampfire(player, r) {
  const cached = campfires.get(player.id);
  if (cached && system.currentTick - cached.tick < 20) return cached.found;
  const found = findCampfire(player, r);
  campfires.set(player.id, { tick: system.currentTick, found });
  return found;
}

function findCampfire(player, r) {
  const { x, y, z } = player.location;
  for (let dx = -r; dx <= r; dx++)
    for (let dy = -1; dy <= 2; dy++)
      for (let dz = -r; dz <= r; dz++) {
        const b = player.dimension.getBlock({ x: x + dx, y: y + dy, z: z + dz });
        if (b && b.typeId.endsWith("campfire") && b.permutation.getState("extinguished") === false) return true;
      }
  return false;
}
