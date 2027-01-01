// Collects statuses from all features and shows them top-right (one per line)
const statuses = new Map(); // playerId -> Map(featureId -> text)
const shown = new Set();    // playerIds with text currently on screen

export function setStatus(player, id, text) {
  let list = statuses.get(player.id);
  if (!list) statuses.set(player.id, (list = new Map()));
  if (text) list.set(id, text);
  else list.delete(id);
}

export function render(player, order) {
  const list = statuses.get(player.id);
  const text = order.map((id) => list?.get(id)).filter(Boolean).join("\n");
  if (!text && !shown.has(player.id)) return;

  player.onScreenDisplay.setTitle("wetui:" + text, {
    fadeInDuration: 0,
    stayDuration: 40,
    fadeOutDuration: 0,
  });

  if (text) shown.add(player.id);
  else shown.delete(player.id);
}

export function forget(playerId) {
  statuses.delete(playerId);
  shown.delete(playerId);
}
