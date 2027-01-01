// Features request a slowness level; only the strongest one is applied (no stacking)
const requests = new Map(); // playerId -> amplifier

export function requestSlow(player, amplifier) {
  requests.set(player.id, Math.max(amplifier, requests.get(player.id) ?? -1));
}

export function applySlow(player) {
  const amplifier = requests.get(player.id);
  if (amplifier === undefined) return;
  requests.delete(player.id);
  player.addEffect("slowness", 20, { amplifier, showParticles: false });
}
