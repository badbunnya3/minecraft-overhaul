// รวมสถานะจากทุกฟีเจอร์แล้วแสดงที่มุมขวาบน (บรรทัดละ 1 สถานะ)
const statuses = new Map(); // playerId -> Map(featureId -> ข้อความ)
const shown = new Set();    // playerId ที่มีข้อความค้างบนจอ

export function setStatus(player, id, text) {
  let list = statuses.get(player.id);
  if (!list) statuses.set(player.id, (list = new Map()));
  if (text) list.set(id, text);
  else list.delete(id);
}

export function render(player) {
  const text = [...(statuses.get(player.id)?.values() ?? [])].join("\n");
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
