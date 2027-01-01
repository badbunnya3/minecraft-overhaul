// Show active conditions in the action bar above the hotbar.
const statuses = new Map(); // playerId -> Map(featureId -> text)
const shown = new Set();

export function setStatus(player, id, text) {
  let list = statuses.get(player.id);
  if (!list) statuses.set(player.id, (list = new Map()));
  if (text) list.set(id, text);
  else list.delete(id);
}

export function render(player, order) {
  const list = statuses.get(player.id);
  const text = order.map((id) => list?.get(id)).filter(Boolean).join("  |  ");

  if (text) {
    // Refresh while active so the action bar does not fade between updates.
    player.onScreenDisplay.setActionBar("§7" + text + "§r");
    shown.add(player.id);
  } else if (shown.has(player.id)) {
    player.onScreenDisplay.setActionBar("");
    shown.delete(player.id);
  }
}

export function forget(playerId) {
  statuses.delete(playerId);
  shown.delete(playerId);
}