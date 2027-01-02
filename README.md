# 🔥 MinecraftOverhaul

Minecraft Overhaul makes survival in Bedrock tougher and more realistic. The world reacts to what you do, so every fall, storm and sleepless night matters.

> **Work in progress.** Features and balance may change. Made for Minecraft Bedrock 26.10+

Active conditions (Wet, Sprain, Tired) appear in the action bar above the hotbar.

## Features

### Seasons
Spring, Summer, Autumn and Winter last 16 days each, starting with Spring. A message appears in the middle of the screen when the season changes.

| | Spring | Summer | Autumn | Winter |
|---|---|---|---|---|
| Rain chance per day | 25% | 8% | 15% | 12% |
| Chance rain is a thunderstorm | 25% | 70% | 10% | 0% |
| Drying speed | Normal | 1.5x | Normal | 0.5x |
| Food shelf life | Normal | 0.75x | Normal | 1.5x |
| Crop growth | Faster | Normal | Slower | Very slow |

- Rain lasts 3 to 8 minutes.
- Food keeps the expiry day it already has. The season only affects newly stamped food.
- Crop effects apply to wheat, carrots, potatoes and beetroot near players. Bone meal works as usual.

### Wet
- Touching water or standing in rain makes you wet. The timer grows the longer you stay, up to 16 seconds, then counts down once you get out or find cover.
- Wet players walk 15% slower on land.
- A lit campfire within 3 blocks dries you twice as fast. Catching fire dries you instantly.
- You dry faster in Summer and slower in Winter.

### Sprained Ankle
- Falling 9 or more blocks slows you by 60% for 32 seconds. Falling again restarts the timer.
- Each jump costs half a heart, but it never drops you below half a heart.
- Water, hay bales, slime blocks and Slow Falling prevent it. Feather Falling does not.

### Food Spoilage
- Food gets an expiry day in its description when it enters your inventory, or when you open the container holding it.
- Raw meat and fish last 3 days, cooked food and stews 6, and bread, fruit and vegetables 10. Expiry days are rounded up to even numbers so food can stack.
- The season changes how long newly obtained food lasts.
- Eating expired food gives Poison (8s) and Hunger (18s). Golden apples, golden carrots and honey never spoil.

### Item Weight
- Everything in your inventory and offhand has a hidden weight. Armor and Elytra don't count.
- Above 800, 1400 and 2000 you walk 15%, 30% and 60% slower.

### Sound Attraction
- Zombies, husks, drowned, zombie villagers, skeletons, spiders and creepers walk toward noises.
- Hearing range in blocks: walking 8, sprinting 12, mining or building 16, opening doors or containers 8, felling a tree 24, explosions 48.
- Sneakwalking is silent.

### Sleep Deprivation
- After 3 days without sleep you become **Tired** and walk 15% slower.
- Only sleeping through to the next day cures it.

### Dangerous Storms
- Wearing metal armor outdoors in a thunderstorm can attract lightning. Copper is the riskiest.
- You get a 4 second warning. Take cover or remove the armor to avoid the strike.
- Fire caused by the strike is put out.

### Sprint Attack
- A melee or mace hit after sprinting for 1.2 seconds deals 20% more damage and knocks the target back.
- 3 second cooldown. It doesn't work with a sprained ankle.

### Weak Spots
- Arrow and thrown trident headshots on humanoids deal 50% more damage, with a sound cue for the shooter.
- Players hit in the legs walk 30% slower for 4 seconds.
- Mobs can hit your weak spots too. Blocking with a shield prevents the effect.

### Tree Felling
- Chop a log with an axe 4 times to bring down all connected logs above it (up to 64).
- The axe loses durability for each log.
- Sneak to chop one log at a time. Trees need natural leaves, so stripped logs and player placed leaves don't count.

## ⚙️ How it works

The addon runs on the Bedrock Script API (`@minecraft/server`). `main.js` loops over every player: some checks run every tick, and feature timers update every 4 ticks.

Slowness from different features does **not** stack. Only the strongest one applies. It is set through the movement component instead of the Slowness effect, and it doesn't apply in water.

```
scripts/
├── main.js              entry point, registers and runs features
├── config.js            all tunable values
├── core/
│   ├── calendar.js      current season
│   ├── environment.js   water, rain, storm, fire and campfire checks
│   ├── hud.js           status text in the action bar
│   ├── movement.js      walking speed
│   └── player.js        player helpers
└── features/            one file per feature
```

### Adding a feature
1. Copy `features/_template.js` and give it a unique `id`.
2. Import it in `main.js` and add it to the `features` list.

## Installation

Put `manifest.json` and the `scripts/` folder together at the top level of a behavior pack, then enable the pack in your world settings.

## Known limitations
- The addon controls the weather and turns off the vanilla weather cycle. This stays in the world after removing the addon. Run `/gamerule doweathercycle true` to restore it.
- Crops are slowed by undoing some new growth, so a crop may visibly step back.
- Sound attracted mobs walk in a straight line and don't path around walls.
- Bonus damage from Sprint Attack and headshots may not credit the player with the kill.

---

*The season system will be added in version 0.1.1, which is still in development. Performance improvements are also included in 0.1.1.*
