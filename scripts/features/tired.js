import { world } from "@minecraft/server";
import { TIRED } from "../config.js";
import { setStatus } from "../core/hud.js";
import { requestSlow } from "../core/movement.js";

const KEY = "tired:lastSleep";
const DAY = 24000;
const WAKE_GRACE = 10; // updates to wait for the day to change after leaving bed
const beds = new Map(); // playerId -> { day, grace }

const restart = (player) => player.setDynamicProperty(KEY, world.getAbsoluteTime());

// Sleep only counts if the night was actually skipped into a new day
function checkSleep(player) {
  let bed = beds.get(player.id);
  if (player.isSleeping) {
    if (!bed) beds.set(player.id, (bed = { day: world.getDay(), grace: WAKE_GRACE }));
    bed.grace = WAKE_GRACE;
  }
  if (!bed) return;
  if (world.getDay() > bed.day) {
    restart(player);
    beds.delete(player.id);
  } else if (!player.isSleeping && --bed.grace <= 0) {
    beds.delete(player.id);
  }
}

export default {
  id: "tired",

  update(player) {
    const now = world.getAbsoluteTime();
    const last = player.getDynamicProperty(KEY);
    if (last === undefined || last > now) restart(player);
    checkSleep(player);

    const tired = now - player.getDynamicProperty(KEY) >= TIRED.days * DAY;
    if (tired) requestSlow(player, TIRED.slow);
    setStatus(player, this.id, tired ? "Tired" : "");
  },

  leave(playerId) {
    beds.delete(playerId);
  },

  reset(player) {
    beds.delete(player.id);
    restart(player);
    setStatus(player, this.id, "");
  },
};
