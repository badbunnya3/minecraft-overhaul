// Current season, based on the world day
import { world } from "@minecraft/server";
import { SEASON } from "../config.js";

const names = Object.keys(SEASON.list);

export const seasonName = () => names[Math.floor(world.getDay() / SEASON.days) % names.length];
export const season = () => SEASON.list[seasonName()];
