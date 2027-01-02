// Sprint attack: melee hits after sprinting deal extra damage
import { world, system } from "@minecraft/server";
import { CHARGE } from "../config.js";

const MELEE = ["entityAttack", "maceSmash"];
const GRACE = 3; // ticks: the hit itself may stop the sprint
const state = new Map(); // playerId -> { sprint, readyUntil, cooldownUntil }

function stateOf(player) {
  let s = state.get(player.id);
  if (!s) state.set(player.id, (s = { sprint: 0, readyUntil: 0, cooldownUntil: 0 }));
  return s;
}

world.afterEvents.entityHurt.subscribe((e) => {
  const { cause, damagingEntity: attacker, damagingProjectile } = e.damageSource;
  if (attacker?.typeId !== "minecraft:player" || damagingProjectile || !MELEE.includes(cause)) return;

  const s = stateOf(attacker);
  const now = system.currentTick;
  if (now > s.readyUntil || now < s.cooldownUntil) return;
  if ((attacker.getDynamicProperty("sprain:time") ?? 0) > 0) return;
  s.cooldownUntil = now + CHARGE.cooldownSeconds * 20;

  const target = e.hurtEntity;
  const health = target.isValid ? target.getComponent("minecraft:health") : undefined;
  if (!health || health.currentValue <= 0) return;

  // Set health directly: a second hit would be ignored during the damage cooldown
  health.setCurrentValue(Math.max(0, health.currentValue - e.damage * CHARGE.damageBonus));

  const dx = target.location.x - attacker.location.x;
  const dz = target.location.z - attacker.location.z;
  const length = Math.hypot(dx, dz) || 1;
  target.applyKnockback(
    { x: (dx / length) * CHARGE.knockback, z: (dz / length) * CHARGE.knockback },
    CHARGE.knockbackUp
  );
});

export default {
  id: "charge",

  tick(player) {
    const s = stateOf(player);
    s.sprint = player.isSprinting ? s.sprint + 1 : 0;
    if (s.sprint >= Math.round(CHARGE.sprintSeconds * 20)) s.readyUntil = system.currentTick + GRACE;
  },

  reset(player) {
    state.delete(player.id);
  },

  leave(playerId) {
    state.delete(playerId);
  },
};
