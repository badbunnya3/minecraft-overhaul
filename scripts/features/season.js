// Season messages, weather and crop growth
import { world, system, WeatherType } from "@minecraft/server";
import { SEASON } from "../config.js";
import { season, seasonName } from "../core/calendar.js";

const crops = new Map(); // block key -> { growth, pass }
let pass = 0;
const keyOf = (dimension, p) => `${dimension.id}:${p.x},${p.y},${p.z}`;
let scanning = false;

function announce() {
  const name = seasonName();
  const last = world.getDynamicProperty("season:name");
  if (last === name) return;
  world.setDynamicProperty("season:name", name);
  if (last === undefined) return;

  const title = SEASON.titleColor[name] + name[0].toUpperCase() + name.slice(1) + " has begun";
  for (const player of world.getAllPlayers()) {
    // 5 seconds in total
    player.onScreenDisplay.setTitle(title, { fadeInDuration: 10, stayDuration: 80, fadeOutDuration: 10 });
  }
}

function setWeather(type, duration) {
  world.getDimension("overworld").setWeather(type, duration);
  world.setDynamicProperty("wet:rain", type !== WeatherType.Clear);
  world.setDynamicProperty("wet:thunder", type === WeatherType.Thunder);
}

// Roll the weather once per day: at most one rain period
function planDay() {
  const now = world.getAbsoluteTime();
  const { rain, thunder } = season();
  const plan = { day: world.getDay() };
  if (Math.random() < rain) {
    const [min, max] = SEASON.rainMinutes;
    plan.length = Math.floor((min + Math.random() * (max - min)) * 1200);
    plan.start = now + Math.floor(Math.random() * Math.max(1, 24000 - world.getTimeOfDay() - plan.length));
    plan.thunder = Math.random() < thunder;
  }
  setWeather(WeatherType.Clear, 24000);
  return plan;
}

function updateWeather() {
  world.gameRules.doWeatherCycle = false;

  const saved = world.getDynamicProperty("season:weather");
  let plan = saved ? JSON.parse(saved) : undefined;
  if (!plan || plan.day !== world.getDay()) plan = planDay();

  const now = world.getAbsoluteTime();
  if (plan.start !== undefined) {
    const end = plan.start + plan.length;
    if (!plan.active && now >= plan.start && now < end) {
      setWeather(plan.thunder ? WeatherType.Thunder : WeatherType.Rain, end - now);
      plan.active = true;
    } else if (now >= end) {
      setWeather(WeatherType.Clear, 24000);
      delete plan.start;
    }
  }
  world.setDynamicProperty("season:weather", JSON.stringify(plan));
}

// Crops can't be slowed directly, so new growth near players is sometimes undone
function updateCrop(block) {
  const key = keyOf(block.dimension, block.location);
  if (!SEASON.crops.includes(block.typeId)) {
    crops.delete(key);
    return;
  }
  const { boost, stall } = season();
  let growth = block.permutation.getState("growth");
  const seen = crops.get(key);
  if (seen?.pass === pass) return; // already handled for another nearby player
  const last = seen?.growth;

  if (last !== undefined && growth > last && Math.random() < stall) growth = last;
  else if (growth < 7 && Math.random() < boost) growth++;

  if (growth !== block.permutation.getState("growth")) {
    block.setPermutation(block.permutation.withState("growth", growth));
  }
  crops.set(key, { growth, pass });
}

// Spread over several ticks so the game does not stutter
function* scanCrops() {
  const r = SEASON.cropRadius;
  pass++;
  for (const player of world.getAllPlayers()) {
    try {
      const { dimension } = player;
      const { x, y, z } = player.location;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          for (let dy = -4; dy <= 4; dy++) {
            const block = dimension.getBlock({ x: x + dx, y: y + dy, z: z + dz });
            if (block) updateCrop(block);
          }
          yield;
        }
      }
    } catch (err) {
      console.warn("[season] " + err); // player left or chunk unloaded
    }
  }
  // forget crops that were out of range, so old values are never restored
  for (const [key, crop] of crops) if (crop.pass !== pass) crops.delete(key);
  scanning = false;
}

system.runInterval(() => {
  announce();
  updateWeather();
}, 20);

system.runInterval(() => {
  if (scanning) return;
  scanning = true;
  system.runJob(scanCrops());
}, SEASON.cropScanSeconds * 20);

// Bone meal always works: forget the old growth value
world.afterEvents.playerInteractWithBlock.subscribe((e) => {
  if (e.beforeItemStack?.typeId === "minecraft:bone_meal") {
    crops.delete(keyOf(e.block.dimension, e.block.location));
  }
});

export default {
  id: "season",
};
