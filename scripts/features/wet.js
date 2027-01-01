import { WET } from "../config.js";
import { requestSlow } from "../core/movement.js";
import { setStatus } from "../core/hud.js";
import { inWater, inRain, isOnFire, nearCampfire } from "../core/environment.js";

const KEY = "wet:time";

export default {
  id: "wet",

  update(player, dt) {
    const before = player.getDynamicProperty(KEY) ?? 0;
    let wet = before;

    if (isOnFire(player)) {
      wet = 0;
    } else if (inWater(player) || inRain(player)) {
      wet = wet <= 0 ? 1 : Math.min(WET.maxSeconds, wet + dt);
    } else if (wet > 0) {
      wet -= nearCampfire(player, WET.campfireRange) ? dt * WET.campfireDrySpeed : dt;
      if (wet < 0.001) wet = 0;
    }

    if (wet !== before) player.setDynamicProperty(KEY, wet);

    let text = "";
    if (wet > 0) {
      // Slowness I = 15% slower
      requestSlow(player, 0);
      text = "Wet 0:" + String(Math.ceil(wet - 0.001)).padStart(2, "0");
    }
    setStatus(player, this.id, text);
  },

  reset(player) {
    player.setDynamicProperty(KEY, 0);
    setStatus(player, this.id, "");
  },
};
