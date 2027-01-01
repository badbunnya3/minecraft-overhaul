import { world, system } from "@minecraft/server";
import { TICK_STEP } from "./config.js";
import { render, forget } from "./core/hud.js";
import wet from "./features/wet.js";

// เพิ่มฟีเจอร์ใหม่: import แล้วใส่ในรายการนี้
const features = [wet];

function safe(id, fn) {
  try {
    fn();
  } catch (err) {
    console.warn(`[${id}] ${err}`);
  }
}

system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    for (const f of features) safe(f.id, () => f.update(player, TICK_STEP / 20));
    safe("hud", () => render(player));
  }
}, TICK_STEP);

world.afterEvents.entityDie.subscribe((e) => {
  const player = e.deadEntity;
  if (player.typeId !== "minecraft:player") return;
  for (const f of features) safe(f.id, () => f.reset(player));
  safe("hud", () => render(player));
});

world.afterEvents.playerLeave.subscribe((e) => forget(e.playerId));
