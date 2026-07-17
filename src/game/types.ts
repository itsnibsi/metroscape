export type SkillId =
  | "vitality"
  | "brawling"
  | "marksmanship"
  | "hacking"
  | "contracts"
  | "salvaging"
  | "drilling"
  | "trawling"
  | "hydroponics"
  | "cooking"
  | "machining"
  | "fabrication"
  | "chemistry"
  | "construction"
  | "parkour"
  | "heists"
  | "drones";

export type SkillCategory = "combat" | "gathering" | "artisan" | "rogue";

export interface SkillDef {
  id: SkillId;
  name: string;
  category: SkillCategory;
  tagline: string;
  description: string;
  color: string; // hex accent
  icon: string;
  passive?: string;
}

export type CombatStyle = "brawling" | "marksmanship" | "hacking";
export type BuffStat = "speed" | "xp" | "damage" | "loot";
export type ItemCategory = "resource" | "crafted" | "food" | "potion" | "loot" | "weapon" | "armor";

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  icon: string;
  sell: number;
  buy?: number;
  heal?: number;
  buff?: { stat: BuffStat; mult: number; duration: number }; // seconds
  weapon?: { damage: number; speed: number; style: CombatStyle; levelReq: number };
  armor?: { defense: number; levelReq: number };
  desc?: string;
}

export interface ActionIO {
  item: string;
  qty: number;
  chance?: number; // 0-1, default 1
}

export interface ActionDef {
  id: string;
  skill: SkillId;
  name: string;
  levelReq: number;
  duration: number; // seconds per completion
  xp: number;
  inputs?: ActionIO[];
  outputs?: ActionIO[];
  credits?: [number, number];
  desc: string;
  droneAllowed?: boolean;
}

export interface DropDef {
  item: string;
  chance: number;
  qty?: number;
}

export interface EnemyDef {
  id: string;
  name: string;
  zone: string;
  level: number;
  hp: number;
  damage: number;
  speed: number; // seconds between attacks
  defense: number;
  style: CombatStyle;
  credits: [number, number];
  drops: DropDef[];
  desc: string;
}

export interface ZoneDef {
  id: string;
  name: string;
  levelReq: number; // combat level
  enemies: string[];
  desc: string;
}

export interface ContractDef {
  id: string;
  name: string;
  enemy: string;
  count: number;
  credits: number;
  xp: number;
  levelReq: number;
}

export interface UpgradeDef {
  id: string;
  name: string;
  desc: string;
  levelReq: number; // construction level
  credits: number;
  materials: { item: string; qty: number }[];
  xp: number;
  effect:
    | { kind: "xpSkill"; skills: SkillId[]; mult: number }
    | { kind: "xpAll"; mult: number }
    | { kind: "sellPrice"; mult: number }
    | { kind: "droneSlot" }
    | { kind: "globalSpeed"; mult: number };
}

// ---------- runtime state ----------

export interface ActiveBuff {
  id: string;
  name: string;
  stat: BuffStat;
  mult: number;
  expiresAt: number; // epoch ms
}

export interface ActiveAction {
  actionId: string;
  progress: number; // seconds accumulated
}

export interface CombatState {
  enemyId: string;
  enemyHp: number;
  playerHp: number;
  playerProgress: number;
  enemyProgress: number;
  respawnIn: number; // seconds until enemy respawns; >0 means waiting
  autoEat: boolean;
  hotZone: boolean;
  lastHit: { who: "player" | "enemy"; amount: number; ts: number } | null;
}

export interface GameStats {
  actions: number;
  kills: number;
  deaths: number;
  creditsEarned: number;
  itemsGathered: number;
  contractsCompleted: number;
  startedAt: number;
  highestCombat: number;
}

export interface GameState {
  version: number;
  xp: Record<SkillId, number>;
  inventory: Record<string, number>;
  credits: number;
  weapon: string | null;
  armor: string | null;
  action: ActiveAction | null;
  droneSlots: (ActiveAction | null)[];
  combat: CombatState | null;
  upgrades: string[];
  contract: { id: string; progress: number } | null;
  buffs: ActiveBuff[];
  nextEventRollAt: number;
  combatSettings: { autoEatThreshold: number; fleeAtPct: number; hotZone: boolean };
  legacyPoints: number;
  legacyUpgrades: string[];
  prestigeCount: number;
  unlockedTitles: string[];
  activeTitle: string | null;
  stats: GameStats;
  lastSaved: number;
  muted: boolean;
  sfxVolume: number;
  loginStreak: number;
  lastLoginDay: string | null; // "YYYY-MM-DD"
}

export type GameEvent =
  | { type: "levelup"; skill: SkillId; level: number; unlocks: string[] }
  | { type: "kill"; enemyName: string; credits: number; drops: string[] }
  | { type: "death"; lost: number }
  | { type: "contractComplete"; name: string; credits: number; xp: number }
  | { type: "actionBlocked"; reason: string }
  | { type: "worldEvent"; name: string; desc: string }
  | { type: "prestige"; gained: number }
  | { type: "loginBonus"; streak: number; credits: number }
  | { type: "achievement"; name: string; title: string }
  | { type: "sound"; sound: "levelup" | "coin" | "hit" | "complete" | "death" };
