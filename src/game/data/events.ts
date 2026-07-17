import type { BuffStat } from "../types";

export interface WorldEventDef {
  id: string;
  name: string;
  desc: string;
  stat: BuffStat;
  mult: number;
  duration: number; // seconds
}

export const WORLD_EVENTS: WorldEventDef[] = [
  { id: "scrap-rush", name: "Scrap Rush", desc: "Salvage yards are wide open across the city.", stat: "loot", mult: 0.5, duration: 240 },
  { id: "double-bounty", name: "Bounty Spike", desc: "The syndicate is paying double for kills.", stat: "loot", mult: 1.0, duration: 180 },
  { id: "overtime", name: "Overtime Shift", desc: "Everything's moving faster tonight.", stat: "speed", mult: 0.25, duration: 240 },
  { id: "cram-session", name: "Cram Session", desc: "Something in the water is making you sharper.", stat: "xp", mult: 0.3, duration: 300 },
  { id: "adrenaline", name: "Adrenaline Rush", desc: "Your hits are landing harder than usual.", stat: "damage", mult: 0.3, duration: 200 },
];

export const WORLD_EVENT_MAP: Record<string, WorldEventDef> = Object.fromEntries(WORLD_EVENTS.map((e) => [e.id, e]));
