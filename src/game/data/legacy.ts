
export interface LegacyUpgradeDef {
  id: string;
  name: string;
  desc: string;
  cost: number; // legacy points
  effect:
    | { kind: "xpAll"; mult: number }
    | { kind: "globalSpeed"; mult: number }
    | { kind: "startCredits"; amount: number }
    | { kind: "droneSlot" };
}

export const LEGACY_UPGRADES: LegacyUpgradeDef[] = [
  { id: "leg-xp1", name: "Old Instincts", desc: "+5% all XP, permanently.", cost: 3, effect: { kind: "xpAll", mult: 0.05 } },
  { id: "leg-speed1", name: "Muscle Memory", desc: "+3% global action speed, permanently.", cost: 4, effect: { kind: "globalSpeed", mult: 0.03 } },
  { id: "leg-credits1", name: "Rainy Day Fund", desc: "Start each run with 2,000 extra credits.", cost: 3, effect: { kind: "startCredits", amount: 2000 } },
  { id: "leg-drone1", name: "Spare Parts", desc: "+1 drone slot from the start.", cost: 6, effect: { kind: "droneSlot" } },
  { id: "leg-xp2", name: "Street Smarts", desc: "+10% all XP, permanently.", cost: 10, effect: { kind: "xpAll", mult: 0.10 } },
  { id: "leg-speed2", name: "Second Nature", desc: "+6% global action speed, permanently.", cost: 12, effect: { kind: "globalSpeed", mult: 0.06 } },
];

export const LEGACY_MAP: Record<string, LegacyUpgradeDef> = Object.fromEntries(LEGACY_UPGRADES.map((u) => [u.id, u]));

export const PRESTIGE_LEVEL_REQ = 300; // sum of all skill levels required to unlock prestige
