// Slows players through the movement component. Only the strongest request is used.
import { MOVEMENT } from "../config.js";

const requests = new Map(); // playerId -> strongest request of this update
const active = new Map(); // playerId -> slow fraction in use
const FLAG = "move:slowed"; // survives rejoin so the speed can be restored

export function requestSlow(player, fraction) {
  requests.set(player.id, Math.max(fraction, requests.get(player.id) ?? 0));
}

// Call once after all features have updated
export function commitSlow(player) {
  active.set(player.id, requests.get(player.id) ?? 0);
  requests.delete(player.id);
}

// Level of a potion effect, 0 when not active
const level = (player, id) => {
  const effect = player.getEffect(id);
  return effect ? effect.amplifier + 1 : 0;
};

// Call every tick: sprinting and potions change the speed, so keep re-applying
export function applyMovement(player) {
  const slow = player.isInWater ? 0 : active.get(player.id) ?? 0;
  const wasSlowed = player.getDynamicProperty(FLAG) === true;
  if (!slow && !wasSlowed) return;

  const movement = player.getComponent("minecraft:movement");
  if (!movement) return;

  const target =
    movement.defaultValue *
    (player.isSprinting ? MOVEMENT.sprintMultiplier : 1) *
    (1 + 0.2 * level(player, "speed")) *
    Math.max(0, 1 - 0.15 * level(player, "slowness")) *
    (1 - slow);

  if (Math.abs(movement.currentValue - target) > 0.0001) movement.setCurrentValue(target);
  if (wasSlowed !== slow > 0) player.setDynamicProperty(FLAG, slow > 0);
}

export function clearMovement(playerId) {
  requests.delete(playerId);
  active.delete(playerId);
}
