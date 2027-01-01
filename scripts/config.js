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

const ages = (days, names) => Object.fromEntries(names.split(" ").map((n) => ["minecraft:" + n, days]));

export const FOOD = {
  roundDays: 2,       // expiry days are rounded up to this step so food can stack
  poisonSeconds: 8,
  hungerSeconds: 18,
  // shelf life in game days; food not listed here never spoils
  shelfLife: {
    ...ages(3, "beef porkchop chicken mutton rabbit cod salmon tropical_fish"),
    ...ages(6, "cooked_beef cooked_porkchop cooked_chicken cooked_mutton cooked_rabbit cooked_cod cooked_salmon baked_potato mushroom_stew rabbit_stew beetroot_soup suspicious_stew"),
    ...ages(10, "bread apple melon_slice sweet_berries glow_berries carrot potato beetroot dried_kelp cookie pumpkin_pie"),
  },
};
