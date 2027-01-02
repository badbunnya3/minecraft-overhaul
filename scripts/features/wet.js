import { WET } from "../config.js";
import { season } from "../core/calendar.js";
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
      const speed = season().dry * (nearCampfire(player, WET.campfireRange) ? WET.campfireDrySpeed : 1);
      wet -= dt * speed;
      if (wet < 0.001) wet = 0;
    }

    if (wet !== before) player.setDynamicProperty(KEY, wet);

    let text = "";
    if (wet > 0) {
      requestSlow(player, WET.slow);
      text = "Wet 0:" + String(Math.ceil(wet - 0.001)).padStart(2, "0");
    }
    setStatus(player, this.id, text);
  },

  reset(player) {
    player.setDynamicProperty(KEY, 0);
    setStatus(player, this.id, "");
  },
};
