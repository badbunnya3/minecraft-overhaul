export const TICK_STEP = 4;

export const MOVEMENT = {
  sprintMultiplier: 1.3, // set to 1 if sprinting while slowed is too fast in game
};

export const CHARGE = {
  sprintSeconds: 1.2,
  damageBonus: 0.2, // 0.2 = 20% extra
  cooldownSeconds: 3,
  knockback: 0.6,
  knockbackUp: 0.15,
};

export const HEADSHOT = {
  damageBonus: 0.5, // 0.5 = 50% extra
  headBelowEye: 0.2, // head starts this far below eye level (blocks)
  legRatio: 0.45, // legs are below this fraction of eye height
  legSlow: 0.3, // players only
  legSeconds: 4,
  projectiles: ["minecraft:arrow", "minecraft:thrown_trident"],
  targets: "player zombie husk drowned zombie_villager zombie_villager_v2 skeleton stray bogged wither_skeleton villager villager_v2 pillager vindicator evocation_illager witch piglin piglin_brute zombie_pigman enderman creeper"
    .split(" ")
    .map((n) => "minecraft:" + n),
};

export const TREE = {
  chops: 4, // breaks needed to fell a tree (about 4x the time)
  maxLogs: 64,
  resetSeconds: 10, // chop progress is lost after this long
};

export const SEASON = {
  days: 16, // length of each season
  rainMinutes: [3, 8],
  titleColor: { spring: "§a", summer: "§e", autumn: "§6", winter: "§b" },
  // food: shelf life multiplier, dry: drying speed, rain: chance per day,
  // thunder: chance that the rain is a storm,
  // boost / stall: crop growth chance (extra stage / growth undone)
  list: {
    spring: { food: 1, dry: 1, rain: 0.25, thunder: 0.25, boost: 0.03, stall: 0 },
    summer: { food: 0.75, dry: 1.5, rain: 0.08, thunder: 0.7, boost: 0, stall: 0 },
    autumn: { food: 1, dry: 1, rain: 0.15, thunder: 0.1, boost: 0, stall: 0.4 },
    winter: { food: 1.5, dry: 0.5, rain: 0.12, thunder: 0, boost: 0, stall: 0.8 },
  },
  crops: ["minecraft:wheat", "minecraft:carrots", "minecraft:potatoes", "minecraft:beetroot"],
  cropScanSeconds: 10,
  cropRadius: 12,
};

export const WET = {
  slow: 0.15, // 0.15 = 15% slower
  maxSeconds: 16,
  campfireRange: 3,
  campfireDrySpeed: 2,
};

export const SPRAIN = {
  fallBlocks: 9,
  seconds: 32,
  slow: 0.6,
  jumpDamage: 1,
  softBlocks: ["minecraft:hay_block", "minecraft:slime"],
};

const ages = (days, names) =>
  Object.fromEntries(names.split(" ").map((n) => ["minecraft:" + n, days]));

export const FOOD = {
  roundDays: 2,
  poisonSeconds: 8,
  hungerSeconds: 18,
  shelfLife: {
    ...ages(3, "beef porkchop chicken mutton rabbit cod salmon tropical_fish"),
    ...ages(6, "cooked_beef cooked_porkchop cooked_chicken cooked_mutton cooked_rabbit cooked_cod cooked_salmon baked_potato mushroom_stew rabbit_stew beetroot_soup suspicious_stew"),
    ...ages(10, "bread apple melon_slice sweet_berries glow_berries carrot potato beetroot dried_kelp cookie pumpkin_pie"),
  },
};

export const WEIGHT = {
  rules: [
    [/(_helmet|_chestplate|_leggings|_boots|elytra|_armor)$/, 0],
    [/shulker_box$/, 200],
    [/^(raw_)?(iron|gold|copper|netherite)_block$/, 18],
    [/(_ore|_ingot)$|^raw_(iron|gold|copper)$|^(ancient_debris|netherite_scrap|stone|cobblestone|deepslate|cobbled_deepslate|granite|diorite|andesite|tuff|blackstone|basalt)$/, 2],
    [/_(sword|pickaxe|axe|shovel|hoe|spear)$|^(bow|crossbow|trident|mace|shield|shears|fishing_rod|flint_and_steel|brush)$/, 5],
    [/(_seeds|_nugget|arrow)$|^(stick|feather|string|flint|bone_meal|redstone|glowstone_dust|gunpowder|sugar|paper)$/, 0.1],
  ],
  levels: [
    [2000, 0.6],
    [1400, 0.3],
    [800, 0.15],
  ],
};

export const SOUND = {
  range: { walk: 8, sprint: 12, block: 16, open: 8, explosion: 48, treeFall: 24 },
  memorySeconds: 8,
  sightRange: 16,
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
  days: 3,
  slow: 0.15,
};

export const STORM = {
  rollSeconds: 10,
  warnSeconds: 4,
  chance: {
    copper: 0.04,
    iron: 0.02,
    golden: 0.02,
    chainmail: 0.01,
    netherite: 0.02,
  },
}; //comment NOT noww