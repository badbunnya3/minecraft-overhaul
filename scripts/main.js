import { world, system } from "@minecraft/server";
import { TICK_STEP } from "./config.js";
import { render, forget } from "./core/hud.js";
import { forgetEnvironment } from "./core/environment.js";
import wet from "./features/wet.js";
import sprain from "./features/sprain.js";
import food from "./features/food.js";
import weight from "./features/weight.js";
import sound from "./features/sound.js";
import tired from "./features/tired.js";
import storm from "./features/storm.js";
import charge from "./features/charge.js";
import headshot from "./features/headshot.js";
import treefell from "./features/treefell.js";
import seasons from "./features/season.js";
import { commitSlow, applyMovement, clearMovement } from "./core/movement.js";

// Adding a feature: import it and add it to this list
const features = [wet, sprain, food, weight, sound, tired, storm, charge, headshot, treefell, seasons]; // this order is the on-screen order
const order = features.map((f) => f.id);

function safe(id, fn) {
  try {
    fn();
  } catch (err) {
    console.warn(`[${id}] ${err}`);
  }
}

let ticks = 0;
system.runInterval(() => {
  const slow = ++ticks % TICK_STEP === 0;
  for (const player of world.getAllPlayers()) {
    for (const f of features) if (f.tick) safe(f.id, () => f.tick(player));
    if (!slow) {
      safe("movement", () => applyMovement(player));
      continue;
    }
    for (const f of features) if (f.update) safe(f.id, () => f.update(player, TICK_STEP / 20));
    safe("movement", () => {
      commitSlow(player);
      applyMovement(player);
    });
    safe("hud", () => render(player, order));
  }
}, 1);

world.afterEvents.entityDie.subscribe((e) => {
  const player = e.deadEntity;
  if (player.typeId !== "minecraft:player") return;
  for (const f of features) if (f.reset) safe(f.id, () => f.reset(player));
  clearMovement(player.id);
  safe("hud", () => render(player, order));
});

world.afterEvents.playerLeave.subscribe((e) => {
  forget(e.playerId);
  clearMovement(e.playerId);
  forgetEnvironment(e.playerId);
  for (const f of features) if (f.leave) safe(f.id, () => f.leave(e.playerId));
});
