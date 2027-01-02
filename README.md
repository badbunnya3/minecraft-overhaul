# 🔥 MinecraftOverhaul

Minecraft Overhaul makes survival in Bedrock tougher and more realistic. The world reacts to what you do, so every fall, storm and sleepless night matters.

> **Work in progress.** Features and balance may change. Made for Minecraft Bedrock 26.0+ (mobile and Windows).

Active conditions (Wet, Sprain, Tired) appear in the action bar above the hotbar.

## Features

### Wet
- Touching water or standing in rain makes you wet. The timer grows the longer you stay, up to 16 seconds, then counts down once you get out or find cover.
- Wet players walk 15% slower on land.
- A lit campfire within 3 blocks dries you twice as fast. Catching fire dries you instantly.

### Sprained Ankle
- Falling 9 or more blocks slows you by 60% for 32 seconds. Falling again restarts the timer.
- Each jump costs half a heart, but it never drops you below half a heart.
- Water, hay bales, slime blocks and Slow Falling prevent it. Feather Falling does not.

### Food Spoilage
- Food gets an expiry day in its description when it enters your inventory, or when you open the container holding it.
- Raw meat and fish last 3 days, cooked food and stews 6, and bread, fruit and vegetables 10. Expiry days are rounded up to even numbers so food can stack.
- Eating expired food gives Poison (8s) and Hunger (18s). Golden apples, golden carrots and honey never spoil.

### Item Weight
- Everything in your inventory and off-hand has a hidden weight. Armor and Elytra don't count.
- Above 800, 1400 and 2000 you walk 15%, 30% and 60% slower.

### Sound Attraction
- Zombies, husks, drowned, zombie villagers, skeletons, spiders and creepers walk toward noises.
- Hearing range in blocks: walking 8, sprinting 12, mining or building 16, opening doors or containers 8, felling a tree 24, explosions 48.
- Sneak-walking is silent.

### Sleep Deprivation
- After 3 days without sleep you become **Tired** and walk 15% slower.
- Only sleeping through to the next day cures it.

### Dangerous Storms
- Wearing metal armor outdoors in a thunderstorm can attract lightning. Copper is the riskiest.
- You get a 4-second warning. Take cover or remove the armor to avoid the strike.
- Fire caused by the strike is put out.

### Sprint Attack
- A melee or mace hit after sprinting for 1.2 seconds deals 20% more damage and knocks the target back.
- 3-second cooldown. It doesn't work with a sprained ankle.

### Weak Spots
- Arrow and thrown trident headshots on humanoids deal 50% more damage, with a sound cue for the shooter.
- Players hit in the legs walk 30% slower for 4 seconds.
- Mobs can hit your weak spots too. Blocking with a shield prevents the effect.

### Tree Felling
- Chop a log with an axe 4 times to bring down all connected logs above it (up to 64).
- The axe loses durability for each log.
- Sneak to chop one log at a time. Trees need natural leaves, so stripped logs and player-placed leaves don't count.

## ⚙️ How it works

The addon runs on the Bedrock Script API (`@minecraft/server`). `main.js` loops over every player: some checks run every tick, and feature timers update every 4 ticks.

Slowness from different features does **not** stack. Only the strongest one applies. It is set through the movement component instead of the Slowness effect, and it doesn't apply in water.

```
scripts/
├── main.js              entry point, registers and runs features
├── config.js            all tunable values
├── core/
│   ├── environment.js   water, rain, storm, fire and campfire checks
│   ├── hud.js           status text in the action bar
│   └── movement.js      walking speed
└── features/            one file per feature
```

### Adding a feature
1. Copy `features/_template.js` and give it a unique `id`.
2. Import it in `main.js` and add it to the `features` list.

## Installation

The scripts go inside a behavior pack. Its `manifest.json` needs a script module with `scripts/main.js` as the entry and a dependency on `@minecraft/server`.

## Known limitations
- Rain and thunder are detected from weather changes, so weather already active when the addon is first loaded is missed until it changes.
- Sound-attracted mobs walk in a straight line and don't path around walls.
- Bonus damage from Sprint Attack and headshots may not credit the player with the kill.
