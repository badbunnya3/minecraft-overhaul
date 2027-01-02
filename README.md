# 🔥 MinecraftOverhaul 1.0.0

**IT'S OUT! 🎉** MinecraftOverhaul 1.0.0 is finally here!

Survival in Bedrock just got tougher and way more realistic. The world reacts to what you do, so every fall, thunderstorm, and sleepless night actually matters. Good luck out there 💀

> **✅ Version 1.0.0 — Released!**  
> The full feature system is now complete, most bugs have been fixed, and performance has been improved. Made for Minecraft Bedrock 26.10+.

Keep an eye on your action bar above the hotbar. Active conditions like **Wet, Sprain, and Tired** show up there.

## ✨ Features

### 🍂 Seasons

Spring, Summer, Autumn, and Winter each last **16 days**. You start in Spring, and whenever the season switches, a message pops up in the middle of your screen.

| | 🌸 Spring | ☀️ Summer | 🍂 Autumn | ❄️ Winter |
|---|---|---|---|---|
| Daily rain chance | 25% | 8% | 15% | 12% |
| Chance of thunder if it rains | 25% | 70% | 10% | 0% |
| Drying speed | Normal | 1.5x | Normal | 0.5x |
| Food shelf life | Normal | 0.75x | Normal | 1.5x |
| Crop growth | Faster | Normal | Slower | Very slow |

- Rain lasts **3–8 minutes**.
- Food keeps its original expiry day. Season changes only affect newly stamped food.
- Crop growth changes apply to wheat, carrots, potatoes, and beetroot near players. Bone meal still works like usual.

### 💧 Wet

- Touch water or stand in the rain and you'll get **Wet**. The longer you stay wet, the longer the timer gets, up to 16 seconds. Once you get out of the water or find cover from the rain, it starts counting down.
- Walking on land while wet? You're **15% slower**.
- A lit campfire within 3 blocks dries you twice as fast. If you catch fire, you dry instantly. Wild, but hey, Minecraft logic.
- You dry faster in Summer and slower in Winter.

### 🦶 Sprained Ankle

- Fall **9 blocks or more** and you'll get a sprained ankle, slowing you down by 60% for 32 seconds. Fall again and the timer resets.
- Every jump costs half a heart. It won't drop your health below half a heart, though.
- Water, hay bales, slime blocks, and Slow Falling can prevent a sprain. Feather Falling won't save you from this one.

### 🍞 Food Spoilage

- Food gets an expiry day in its description when it enters your inventory or when you open the container it's in.
- Here's how long food lasts before seasonal changes.
  - **3 days:** Raw meat and fish
  - **6 days:** Cooked food and stews
  - **10 days:** Bread, fruit, and vegetables
- Expiry days get rounded up to even numbers so food can stack.
- The season affects how long newly obtained food lasts.
- Eat expired food and you'll get **Poison (8s)** and **Hunger (18s)**. Probably worth checking that date first 💀
- Golden apples, golden carrots, and honey never spoil.

### 🎒 Item Weight

- Everything in your inventory and offhand has a hidden weight. Armor and Elytra don't count.
- The more you carry, the slower you walk.

| Total weight | Walking slowdown |
|---|---|
| Above 800 | 15% |
| Above 1400 | 30% |
| Above 2000 | 60% |

### 🔊 Sound Attraction

Zombies, husks, drowned, zombie villagers, skeletons, spiders, and creepers can hear you and walk toward the noise you make.

| Action | Hearing range |
|---|---|
| Walking | 8 blocks |
| Sprinting | 12 blocks |
| Mining or building | 16 blocks |
| Opening doors or containers | 8 blocks |
| Felling a tree | 24 blocks |
| Explosions | 48 blocks |

Sneakwalking is silent. Use that info wisely 👀

### 😴 Sleep Deprivation

- Go **3 days without sleep** and you'll become **Tired**, walking 15% slower.
- The only way to get rid of it is to sleep through to the next day. Time to find a bed.

### ⛈️ Dangerous Storms

- Wearing metal armor outdoors during a thunderstorm can attract lightning. Copper armor is the riskiest.
- You'll get a **4 second warning**. Find cover or take off your armor before the strike hits.
- Any fire caused by the strike gets put out.

### ⚔️ Sprint Attack

- Sprint for at least **1.2 seconds**, then land a melee or mace hit to deal 20% extra damage and knock the target back.
- There's a 3 second cooldown.
- It won't work while you have a sprained ankle.

### 🎯 Weak Spots

- Arrow and thrown trident headshots on humanoids deal 50% extra damage. You'll also hear a sound cue when you land one.
- If a player's legs get hit, they walk 30% slower for 4 seconds.
- Mobs can hit your weak spots too. Blocking with a shield prevents the effect.

### 🌲 Tree Felling

- Chop a log with an axe **4 times** to bring down all connected logs above it, up to 64 logs.
- Your axe loses durability for every log that falls.
- Sneak while chopping if you only want to break one log at a time.
- Trees need natural leaves to count. Stripped logs and player-placed leaves don't count.

## 🛠️ What's New in 1.0.0?

- **Full release!** All listed gameplay systems are now complete and available.
- **Season system complete.** All four seasons are live, with their own weather, drying speeds, food shelf life, and crop growth rates.
- **Bug fixes.** Most bugs have been fixed.
- **Performance improvements.** The improvements are now included in the 1.0.0 release.

## ⚙️ How It Works

The addon runs on the Bedrock Script API (`@minecraft/server`).

`main.js` loops through every player. Some checks run every tick, while feature timers update every 4 ticks.

Slowness from different features **doesn't stack**. Only the strongest slowdown applies. It's handled through the movement component instead of the Slowness effect, and it doesn't apply in water.

```text
scripts/
├── main.js              Entry point, registers and runs features
├── config.js            All tunable values
├── core/
│   ├── calendar.js      Tracks the current season
│   ├── environment.js   Checks water, rain, storms, fire and campfires
│   ├── hud.js           Shows status text in the action bar
│   ├── movement.js      Handles walking speed
│   └── player.js        Player helper functions
└── features/            One file per feature
```

### Adding Your Own Feature

Wanna add something?

1. Copy `features/_template.js` and give your feature a unique `id`.
2. Import it in `main.js` and add it to the `features` list.

## 📦 Installation

1. Put `manifest.json` and the `scripts/` folder at the top level of your behavior pack.
2. Open your world settings and enable the pack.

## ⚠️ Known Limitations

Even with most bugs fixed in 1.0.0, a few limitations are still worth knowing.

- **Weather:** The addon controls the weather and turns off the vanilla weather cycle. This stays that way even after you remove the addon. Run `/gamerule doweathercycle true` to turn the vanilla cycle back on.
- **Crop growth:** Slower growth works by undoing some newly grown stages, so you might actually see a crop step back a stage.
- **Mob movement:** Mobs attracted by sound walk in a straight line. They won't path around walls.
- **Kill credit:** Bonus damage from Sprint Attack and headshots might not give the player credit for the kill.

---

**🔥 MinecraftOverhaul 1.0.0 is live!** Full systems, improved performance, and most bugs squashed. Survival just got a whole lot more intense.
