import type { ContractDef } from "../types";

export const CONTRACTS: ContractDef[] = [
  { id: "c-alley", name: "Alley Sweep", enemy: "street-punk", count: 5, credits: 150, xp: 60, levelReq: 1 },
  { id: "c-mugger", name: "Mugging Prevention", enemy: "mugger", count: 8, credits: 350, xp: 120, levelReq: 5 },
  { id: "c-gang", name: "Gang Deterrence", enemy: "gang-enforcer", count: 10, credits: 800, xp: 250, levelReq: 10 },
  { id: "c-affairs", name: "Internal Affairs", enemy: "corrupt-cop", count: 12, credits: 1400, xp: 400, levelReq: 16 },
  { id: "c-decommission", name: "Decommission", enemy: "rogue-android", count: 12, credits: 2600, xp: 650, levelReq: 25 },
  { id: "c-jam", name: "Signal Jam", enemy: "drone-swarm", count: 15, credits: 3800, xp: 900, levelReq: 32 },
  { id: "c-ninja", name: "Shadow Contract", enemy: "cyber-ninja", count: 15, credits: 6000, xp: 1400, levelReq: 42 },
  { id: "c-chrome", name: "Chrome Hunt", enemy: "chrome-assassin", count: 18, credits: 8500, xp: 1900, levelReq: 50 },
  { id: "c-sabotage", name: "Corporate Sabotage", enemy: "exo-guard", count: 20, credits: 13000, xp: 2800, levelReq: 62 },
  { id: "c-classified", name: "Classified", enemy: "black-ops", count: 22, credits: 18000, xp: 3600, levelReq: 70 },
  { id: "c-mech", name: "Mech Buster", enemy: "war-mech", count: 25, credits: 30000, xp: 5500, levelReq: 82 },
  { id: "c-singularity", name: "The Singularity Job", enemy: "ai-overlord", count: 3, credits: 50000, xp: 10000, levelReq: 90 },
];

export const CONTRACT_MAP: Record<string, ContractDef> = Object.fromEntries(CONTRACTS.map((c) => [c.id, c]));
