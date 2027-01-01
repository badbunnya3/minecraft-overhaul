// Tunable values for all features
export const TICK_STEP = 4; // update every 4 ticks (0.2s)

export const WET = {
  maxSeconds: 16,      // maximum wet time
  campfireRange: 3,    // campfire range (blocks)
  campfireDrySpeed: 2, // drying speed multiplier
};

export const SPRAIN = {
  fallBlocks: 9,        // minimum fall height (blocks) to sprain
  seconds: 32,          // recovery time
  slowAmplifier: 3,     // Slowness IV = 60% slower
  jumpDamage: 1,        // 1 = half a heart
  softBlocks: ["minecraft:hay_block", "minecraft:slime"],
};
