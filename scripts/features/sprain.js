import { SPRAIN } from "../config.js";
import { requestSlow } from "../core/movement.js";
import { setStatus } from "../core/hud.js";

const KEY = "sprain:time";
const track = new Map(); // playerId -> { peak, ground, dim }

function softLanding(player) {
  const p = player.location;
  return [0, -0.5].some((dy) => {
    const b = player.dimension.getBlock({ x: p.x, y: p.y + dy, z: p.z });
    return !!b && SPRAIN.softBlocks.includes(b.typeId);
  });
}

export default {
  id: "sprain",

  // Called every tick: detects falls and jumps
  tick(player) {
    const y = player.location.y;
    const ground = player.isOnGround;
    let t = track.get(player.id);
    if (!t || t.dim !== player.dimension.id) {
      t = { peak: y, ground, dim: player.dimension.id };
      track.set(player.id, t);
    }
    const vy = player.getVelocity().y;

    const safe =
      player.isInWater || player.isClimbing || player.isFlying || player.isGliding ||
      !!player.getEffect("slow_falling");

    if (safe) {
      t.peak = y;
    } else if (ground) {
      // allow for small position errors
      if (t.peak - y >= SPRAIN.fallBlocks - 0.01 && !softLanding(player)) {
        player.setDynamicProperty(KEY, SPRAIN.seconds); // falling again restarts the timer
      }
      t.peak = y;
    } else {
      t.peak = vy >= 0 ? y : Math.max(t.peak, y);

      const jumped = t.ground && vy > 0 && player.isJumping;
      if (jumped && (player.getDynamicProperty(KEY) ?? 0) > 0) {
        const hp = player.getComponent("minecraft:health");
        if (hp && hp.currentValue > 1) {
          hp.setCurrentValue(Math.max(1, hp.currentValue - SPRAIN.jumpDamage));
        }
      }
    }
    if (safe && player.isInWater) t.ground = false;
    else t.ground = ground;
  },

  update(player, dt) {
    let time = player.getDynamicProperty(KEY) ?? 0;
    let text = "";

    if (time > 0) {
      requestSlow(player, SPRAIN.slow);
      text = "Sprain 0:" + String(Math.ceil(time - 0.001)).padStart(2, "0");
      time -= dt;
      player.setDynamicProperty(KEY, time < 0.001 ? 0 : time);
    }
    setStatus(player, this.id, text);
  },

  leave(playerId) {
    track.delete(playerId);
  },

  reset(player) {
    track.delete(player.id);
    player.setDynamicProperty(KEY, 0);
    setStatus(player, this.id, "");
  },
};
