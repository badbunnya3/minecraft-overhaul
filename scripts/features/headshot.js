// Headshots deal extra damage; leg shots slow players
import { world, system } from "@minecraft/server";
import { HEADSHOT } from "../config.js";
import { requestSlow } from "../core/movement.js";

const KEY = "leg:time";
const pending = new Map(); // "projectileId:targetId" -> hit position and damage

function zoneOf(target, hitY) {
  const feet = target.location.y;
  const eye = target.getHeadLocation().y - feet;
  const height = hitY - feet;
  if (height >= eye - HEADSHOT.headBelowEye) return "head";
  if (height <= eye * HEADSHOT.legRatio) return "leg";
  return "body";
}

// The hit event gives the position and the hurt event gives the damage.
// Their order is not guaranteed, so apply once both have arrived.
function collect(projectile, target, data) {
  const key = projectile.id + ":" + target.id;
  let hit = pending.get(key);
  if (!hit) {
    pending.set(key, (hit = {}));
    system.runTimeout(() => pending.delete(key), 2);
  }
  Object.assign(hit, data);
  if (hit.zone === undefined || hit.damage === undefined) return;
  pending.delete(key);
  apply(target, hit);
}

function apply(target, { zone, damage, shooter }) {
  if (!target.isValid) return;
  if (zone === "head") {
    if (shooter?.typeId === "minecraft:player") shooter.playSound("random.orb");
    const health = target.getComponent("minecraft:health");
    if (health && health.currentValue > 0) {
      health.setCurrentValue(Math.max(0, health.currentValue - damage * HEADSHOT.damageBonus));
    }
  } else if (zone === "leg" && target.typeId === "minecraft:player") {
    target.setDynamicProperty(KEY, HEADSHOT.legSeconds);
  }
}

world.afterEvents.projectileHitEntity.subscribe((e) => {
  const target = e.getEntityHit()?.entity;
  if (!target?.isValid || !HEADSHOT.targets.includes(target.typeId)) return;
  if (!HEADSHOT.projectiles.includes(e.projectile.typeId)) return;
  collect(e.projectile, target, { zone: zoneOf(target, e.location.y), shooter: e.source });
});

// A blocked arrow never reaches this event, so shields prevent the bonus
world.afterEvents.entityHurt.subscribe((e) => {
  const projectile = e.damageSource.damagingProjectile;
  if (!projectile || !HEADSHOT.targets.includes(e.hurtEntity.typeId)) return;
  collect(projectile, e.hurtEntity, { damage: e.damage });
});

export default {
  id: "headshot",

  update(player, dt) {
    const time = player.getDynamicProperty(KEY) ?? 0;
    if (time <= 0) return;
    requestSlow(player, HEADSHOT.legSlow);
    player.setDynamicProperty(KEY, time - dt < 0.001 ? 0 : time - dt);
  },

  reset(player) {
    player.setDynamicProperty(KEY, 0);
  },
};
