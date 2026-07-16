import type { EnemyDef, ZoneDef } from "../types";

export const ZONES: ZoneDef[] = [
  { id: "back-alley", name: "Back Alley", levelReq: 1, enemies: ["street-punk", "mugger"],
    desc: "Where everyone starts. Watch the dumpsters." },
  { id: "downtown", name: "Downtown", levelReq: 10, enemies: ["gang-enforcer", "corrupt-cop"],
    desc: "Neon signs and bad intentions." },
  { id: "industrial", name: "Industrial District", levelReq: 25, enemies: ["rogue-android", "drone-swarm"],
    desc: "The machines here stopped taking orders." },
  { id: "neon-strip", name: "Neon Strip", levelReq: 40, enemies: ["cyber-ninja", "chrome-assassin"],
    desc: "Beautiful, electric, lethal." },
  { id: "corporate-tower", name: "Corporate Tower", levelReq: 60, enemies: ["exo-guard", "black-ops"],
    desc: "The elevator only goes up if they let you." },
  { id: "orbital", name: "Orbital Platform", levelReq: 80, enemies: ["war-mech", "ai-overlord"],
    desc: "Above the law. Above the atmosphere." },
];

export const ENEMIES: EnemyDef[] = [
  // Back Alley
  { id: "street-punk", name: "Street Punk", zone: "back-alley", level: 3, hp: 45, damage: 3, speed: 3.0, defense: 1,
    style: "brawling", credits: [8, 20],
    drops: [{ item: "rusty-scrap", chance: 0.5 }, { item: "instant-noodles", chance: 0.15 }],
    desc: "All mohawk, no plan." },
  { id: "mugger", name: "Mugger", zone: "back-alley", level: 6, hp: 80, damage: 5, speed: 3.0, defense: 2,
    style: "brawling", credits: [15, 35],
    drops: [{ item: "copper-wire", chance: 0.4 }, { item: "gold-watch", chance: 0.08 }],
    desc: "He picked the wrong mark." },
  // Downtown
  { id: "gang-enforcer", name: "Gang Enforcer", zone: "downtown", level: 14, hp: 160, damage: 10, speed: 2.8, defense: 4,
    style: "brawling", credits: [30, 60],
    drops: [{ item: "alloy-plate", chance: 0.35 }, { item: "steel-parts", chance: 0.25 }],
    desc: "Collecting debts, paying in bruises." },
  { id: "corrupt-cop", name: "Corrupt Cop", zone: "downtown", level: 20, hp: 240, damage: 14, speed: 2.6, defense: 6,
    style: "marksmanship", credits: [50, 90],
    drops: [{ item: "copper-wire", chance: 0.4, qty: 2 }, { item: "diamond", chance: 0.06 }],
    desc: "His badge is for sale. So is yours." },
  // Industrial
  { id: "rogue-android", name: "Rogue Android", zone: "industrial", level: 32, hp: 400, damage: 20, speed: 2.6, defense: 9,
    style: "marksmanship", credits: [80, 140],
    drops: [{ item: "lithium", chance: 0.45 }, { item: "lithium-cell", chance: 0.2 }],
    desc: "Factory reset failed." },
  { id: "drone-swarm", name: "Drone Swarm", zone: "industrial", level: 38, hp: 360, damage: 24, speed: 2.0, defense: 11,
    style: "hacking", credits: [90, 160],
    drops: [{ item: "copper-circuit", chance: 0.3 }, { item: "titanium", chance: 0.3 }],
    desc: "One mind, forty rotors." },
  // Neon Strip
  { id: "cyber-ninja", name: "Cyber Ninja", zone: "neon-strip", level: 50, hp: 620, damage: 32, speed: 2.2, defense: 14,
    style: "brawling", credits: [150, 250],
    drops: [{ item: "carbon-lattice", chance: 0.4 }, { item: "titanium-frame", chance: 0.2 }],
    desc: "You won't see him. You'll feel him." },
  { id: "chrome-assassin", name: "Chrome Assassin", zone: "neon-strip", level: 58, hp: 800, damage: 40, speed: 2.4, defense: 17,
    style: "marksmanship", credits: [200, 320],
    drops: [{ item: "alloy-chassis", chance: 0.18 }, { item: "crypto-wallet", chance: 0.1 }],
    desc: "Mirrored skin, mirrored morals." },
  // Corporate Tower
  { id: "exo-guard", name: "Exo-Guard", zone: "corporate-tower", level: 70, hp: 1150, damage: 50, speed: 2.6, defense: 21,
    style: "brawling", credits: [300, 480],
    drops: [{ item: "uranium", chance: 0.45 }, { item: "reactor-core", chance: 0.15 }],
    desc: "Corporate security, powered armor division." },
  { id: "black-ops", name: "Black-Ops Agent", zone: "corporate-tower", level: 76, hp: 1450, damage: 58, speed: 2.4, defense: 24,
    style: "marksmanship", credits: [380, 600],
    drops: [{ item: "carbon-exosuit", chance: 0.12 }, { item: "bearer-bonds", chance: 0.08 }],
    desc: "He doesn't exist. Neither will you." },
  // Orbital
  { id: "war-mech", name: "War Mech", zone: "orbital", level: 88, hp: 2100, damage: 72, speed: 2.8, defense: 30,
    style: "brawling", credits: [600, 900],
    drops: [{ item: "helium-3", chance: 0.45 }, { item: "fusion-coil", chance: 0.12 }],
    desc: "Twelve tons of diplomacy." },
  { id: "ai-overlord", name: "AI Overlord", zone: "orbital", level: 99, hp: 3200, damage: 95, speed: 2.6, defense: 38,
    style: "hacking", credits: [1200, 2000],
    drops: [{ item: "starship-hull", chance: 0.15 }, { item: "alien-tech", chance: 0.15 }],
    desc: "It already predicted this fight. Prove it wrong." },
];

export const ENEMY_MAP: Record<string, EnemyDef> = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));
export const ZONE_MAP: Record<string, ZoneDef> = Object.fromEntries(ZONES.map((z) => [z.id, z]));
