// Small helpers about players
export const isCreativeOrSpectator = (player) =>
  ["creative", "spectator"].includes(String(player.getGameMode()).toLowerCase());
