// New feature template: copy this file, rename it, then add it in main.js
import { setStatus } from "../core/hud.js";

export default {
  id: "example", // must be unique across features

  // Called every TICK_STEP per player, dt = elapsed time (seconds)
  update(player, dt) {
    setStatus(player, this.id, ""); // pass text to show a status, "" to hide it
  },

  // (optional) tick(player) {} for checks needed every tick

  // (optional) leave(playerId) {} to free data kept for a player who left

  // Called when the player dies
  reset(player) {
    setStatus(player, this.id, "");
  },
};
