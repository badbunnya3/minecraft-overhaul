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

export const WEIGHT = {
  // weight per single item; the first matching rule wins, anything else is 1
  rules: [
    [/(_helmet|_chestplate|_leggings|_boots|elytra|_armor)$/, 0], // armor is not counted
    [/shulker_box$/, 200],
    [/^(raw_)?(iron|gold|copper|netherite)_block$/, 18],
    [/(_ore|_ingot)$|^raw_(iron|gold|copper)$|^(ancient_debris|netherite_scrap|stone|cobblestone|deepslate|cobbled_deepslate|granite|diorite|andesite|tuff|blackstone|basalt)$/, 2],
    [/_(sword|pickaxe|axe|shovel|hoe|spear)$|^(bow|crossbow|trident|mace|shield|shears|fishing_rod|flint_and_steel|brush)$/, 5],
    [/(_seeds|_nugget|arrow)$|^(stick|feather|string|flint|bone_meal|redstone|glowstone_dust|gunpowder|sugar|paper)$/, 0.1],
  ],
  // [heavier than, Slowness amplifier], heaviest first
  levels: [
    [2000, 3], // 60% slower
    [1400, 1], // 30% slower
    [800, 0],  // 15% slower
  ],
};

export const SOUND = {
  // hearing range in blocks (sneaking is silent)
  range: { walk: 8, sprint: 12, block: 16, open: 8, explosion: 48 },
  memorySeconds: 8, // how long a mob follows a sound
  sightRange: 16,   // stop steering once the mob can see a player this close
  // walking speed toward a sound (blocks per tick); tune in game
  mobs: {
    "minecraft:zombie": 0.11,
    "minecraft:husk": 0.11,
    "minecraft:drowned": 0.11,
    "minecraft:zombie_villager": 0.11,
    "minecraft:zombie_villager_v2": 0.11,
    "minecraft:skeleton": 0.12,
    "minecraft:creeper": 0.12,
    "minecraft:spider": 0.15,
  },
};

export const TIRED = {
  days: 3,          // full days without sleep; symptoms start on day 4
  slowAmplifier: 0, // Slowness I = 15% slower
};

export const STORM = {
  rollSeconds: 10,   // how often a strike is rolled
  warnSeconds: 4,    // warning time before the strike
  // strike chance per worn armor piece, by material (leather, diamond = 0)
  chance: { copper: 0.04, iron: 0.02, golden: 0.02, chainmail: 0.01, netherite: 0.02 },
};
