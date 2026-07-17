import { ACHIEVEMENTS } from "./data/achievements";
import { ACTION_MAP, ACTIONS } from "./data/actions";
import { CONTRACT_MAP } from "./data/contracts";
import { ENEMY_MAP, ZONES } from "./data/enemies";
import { WORLD_EVENTS } from "./data/events";
import { ITEM_MAP } from "./data/items";
import { LEGACY_UPGRADES, PRESTIGE_LEVEL_REQ } from "./data/legacy";
import { SKILL_MAP } from "./data/skills";
import { UPGRADE_MAP } from "./data/upgrades";
import type {
  ActionDef,
  CombatStyle,
  EnemyDef,
  GameEvent,
  GameState,
  SkillId,
} from "./types";
import { levelForXp } from "./xp";

export const DRONE_XP_FACTOR = 0.6;
export const DRONE_SPEED = 0.5;
export const OFFLINE_CAP_HOURS = 12;

// ---------- level helpers ----------
export function getLevel(state: GameState, skill: SkillId): number {
  return levelForXp(state.xp[skill] ?? 0);
}

export function getLevels(state: GameState): Record<SkillId, number> {
  const out = {} as Record<SkillId, number>;
  (Object.keys(state.xp) as SkillId[]).forEach((k) => (out[k] = levelForXp(state.xp[k])));
  return out;
}

export function totalLevel(state: GameState): number {
  return (Object.keys(state.xp) as SkillId[]).reduce((s, k) => s + levelForXp(state.xp[k]), 0);
}

export function combatLevel(state: GameState): number {
  const l = getLevels(state);
  return Math.max(1, Math.floor((l.vitality + l.brawling + l.marksmanship + l.hacking) / 4));
}

export function maxHp(state: GameState): number {
  return getLevel(state, "vitality") * 10;
}

// ---------- multipliers ----------
function activeBuffMult(state: GameState, stat: string, now: number): number {
  let m = 1;
  for (const b of state.buffs) {
    if (b.stat === stat && b.expiresAt > now) m *= 1 + b.mult;
  }
  return m;
}

function upgradeGlobalSpeed(state: GameState): number {
  let m = 1;
  for (const id of state.upgrades) {
    const u = UPGRADE_MAP[id];
    if (u?.effect.kind === "globalSpeed") m *= 1 + u.effect.mult;
  }
  return m;
}

function legacyBonus(state: GameState, kind: "xpAll" | "globalSpeed"): number {
  let m = 1;
  for (const id of state.legacyUpgrades) {
    const u = LEGACY_UPGRADES.find((l) => l.id === id);
    if (u?.effect.kind === kind) m *= 1 + u.effect.mult;
  }
  return m;
}

export function speedMultiplier(state: GameState, now = Date.now()): number {
  const parkour = 1 + getLevel(state, "parkour") * 0.0025;
  return parkour * upgradeGlobalSpeed(state) * legacyBonus(state, "globalSpeed") * activeBuffMult(state, "speed", now);
}

export function xpMultiplier(state: GameState, skill: SkillId, now = Date.now()): number {
  let m = activeBuffMult(state, "xp", now) * legacyBonus(state, "xpAll");
  for (const id of state.upgrades) {
    const u = UPGRADE_MAP[id];
    if (!u) continue;
    if (u.effect.kind === "xpAll") m *= 1 + u.effect.mult;
    if (u.effect.kind === "xpSkill" && u.effect.skills.includes(skill)) m *= 1 + u.effect.mult;
  }
  return m;
}

export function lootMultiplier(state: GameState, now = Date.now()): number {
  return activeBuffMult(state, "loot", now);
}

export function damageMultiplier(state: GameState, now = Date.now()): number {
  return activeBuffMult(state, "damage", now);
}

export function sellMultiplier(state: GameState): number {
  let m = 1;
  for (const id of state.upgrades) {
    const u = UPGRADE_MAP[id];
    if (u?.effect.kind === "sellPrice") m *= 1 + u.effect.mult;
  }
  return m;
}

export function droneSlotCount(state: GameState): number {
  const lvl = getLevel(state, "drones");
  let slots = 1 + Math.floor(lvl / 25);
  if (state.upgrades.includes("drone-bay")) slots += 1;
  if (state.legacyUpgrades.includes("leg-drone1")) slots += 1;
  return slots;
}

export function canPrestige(state: GameState): boolean {
  return totalLevel(state) >= PRESTIGE_LEVEL_REQ;
}

export function prestigeGain(state: GameState): number {
  return Math.floor(totalLevel(state) / 10);
}

// ---------- inventory ----------
export function addItem(state: GameState, id: string, qty: number): void {
  if (qty === 0) return;
  state.inventory[id] = (state.inventory[id] ?? 0) + qty;
  if (state.inventory[id] <= 0) delete state.inventory[id];
}

export function countItem(state: GameState, id: string): number {
  return state.inventory[id] ?? 0;
}

export function hasInputs(state: GameState, action: ActionDef): boolean {
  return (action.inputs ?? []).every((io) => countItem(state, io.item) >= io.qty);
}

export function maxCraftable(state: GameState, action: ActionDef): number {
  if (!action.inputs || action.inputs.length === 0) return Infinity;
  let max = Infinity;
  for (const io of action.inputs) {
    max = Math.min(max, Math.floor(countItem(state, io.item) / io.qty));
  }
  return max;
}

// ---------- XP ----------
export function unlocksForLevel(skill: SkillId, level: number): string[] {
  const unlocks: string[] = [];
  for (const a of ACTIONS) {
    if (a.skill === skill && a.levelReq === level) unlocks.push(a.name);
  }
  return unlocks;
}

export function addXp(state: GameState, skill: SkillId, amount: number, events: GameEvent[]): void {
  if (amount <= 0) return;
  const before = levelForXp(state.xp[skill] ?? 0);
  state.xp[skill] = (state.xp[skill] ?? 0) + amount;
  const after = levelForXp(state.xp[skill]);
  if (after > before) {
    const unlocks = unlocksForLevel(skill, after);
    events.push({ type: "levelup", skill, level: after, unlocks });
    events.push({ type: "sound", sound: "levelup" });
  }
}

// ---------- random ----------
export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function rollInt(min: number, max: number): number {
  return Math.floor(rand(min, max + 1));
}

// ---------- style triangle ----------
const BEATS: Record<CombatStyle, CombatStyle> = {
  brawling: "marksmanship",
  marksmanship: "hacking",
  hacking: "brawling",
};

export function styleModifier(playerStyle: CombatStyle, enemyStyle: CombatStyle): number {
  if (BEATS[playerStyle] === enemyStyle) return 1.15;
  if (BEATS[enemyStyle] === playerStyle) return 0.9;
  return 1;
}

// ---------- action completion ----------
export function completeAction(
  state: GameState,
  action: ActionDef,
  events: GameEvent[],
  opts: { isDrone?: boolean; count?: number } = {}
): void {
  const count = opts.count ?? 1;
  const now = Date.now();
  const xpMult = opts.isDrone ? 1 : xpMultiplier(state, action.skill, now);
  const lootMult = lootMultiplier(state, now);

  for (let n = 0; n < count; n++) {
    // consume inputs
    for (const io of action.inputs ?? []) addItem(state, io.item, -io.qty);
    // outputs
    for (const io of action.outputs ?? []) {
      const chance = (io.chance ?? 1) * (io.chance ? lootMult : 1);
      if (Math.random() < Math.min(1, chance)) {
        addItem(state, io.item, io.qty);
        state.stats.itemsGathered += io.qty;
      }
    }
    if (action.credits) {
      const c = Math.round(rollInt(action.credits[0], action.credits[1]) * lootMult);
      state.credits += c;
      state.stats.creditsEarned += c;
    }
    state.stats.actions++;
  }

  const xpGain = action.xp * count * (opts.isDrone ? DRONE_XP_FACTOR : xpMult);
  addXp(state, opts.isDrone ? "drones" : action.skill, xpGain, events);
  if (opts.isDrone) addXp(state, action.skill, action.xp * count * 0.25, events); // drones also train the trade a little
}

// ---------- offline batch completion (deterministic-ish) ----------
export function completeActionBatch(
  state: GameState,
  action: ActionDef,
  count: number,
  events: GameEvent[],
  opts: { isDrone?: boolean } = {}
): void {
  const now = Date.now();
  const xpMult = opts.isDrone ? 1 : xpMultiplier(state, action.skill, now);
  const lootMult = lootMultiplier(state, now);

  for (const io of action.inputs ?? []) addItem(state, io.item, -io.qty * count);
  for (const io of action.outputs ?? []) {
    const chance = (io.chance ?? 1) * (io.chance ? lootMult : 1);
    const expected = count * io.qty * Math.min(1, chance);
    const qty = Math.floor(expected) + (Math.random() < expected % 1 ? 1 : 0);
    addItem(state, io.item, qty);
    state.stats.itemsGathered += qty;
  }
  if (action.credits) {
    const avg = (action.credits[0] + action.credits[1]) / 2;
    const c = Math.round(count * avg * lootMult);
    state.credits += c;
    state.stats.creditsEarned += c;
  }
  state.stats.actions += count;

  const xpGain = action.xp * count * (opts.isDrone ? DRONE_XP_FACTOR : xpMult);
  addXp(state, opts.isDrone ? "drones" : action.skill, xpGain, events);
  if (opts.isDrone) addXp(state, action.skill, action.xp * count * 0.25, events);
}

// ---------- combat ----------
export interface WeaponStats { damage: number; speed: number; style: CombatStyle; name: string }

export function getWeapon(state: GameState): WeaponStats {
  if (state.weapon && ITEM_MAP[state.weapon]?.weapon) {
    const w = ITEM_MAP[state.weapon].weapon!;
    return { damage: w.damage, speed: w.speed, style: w.style, name: ITEM_MAP[state.weapon].name };
  }
  return { damage: 4, speed: 2.4, style: "brawling", name: "Bare Hands" };
}

export function getDefense(state: GameState): number {
  if (state.armor && ITEM_MAP[state.armor]?.armor) return ITEM_MAP[state.armor].armor!.defense;
  return 0;
}

function playerAttack(state: GameState, enemy: EnemyDef, events: GameEvent[]): void {
  const weapon = getWeapon(state);
  const skillLvl = getLevel(state, weapon.style);
  const now = Date.now();
  const hitChance = Math.min(0.99, Math.max(0.55, 0.85 + (skillLvl - enemy.level) * 0.004));
  const c = state.combat!;
  if (Math.random() > hitChance) return; // miss
  const xpMult = xpMultiplier(state, weapon.style, now);
  const styleMod = styleModifier(weapon.style, enemy.style);
  const raw = weapon.damage * (1 + skillLvl * 0.02) * styleMod * damageMultiplier(state, now) * rand(0.85, 1.15);
  const dmg = Math.max(1, Math.round(raw - enemy.defense));
  c.enemyHp -= dmg;
  c.lastHit = { who: "enemy", amount: dmg, ts: Date.now() };
  addXp(state, weapon.style, dmg * 0.35 * xpMult, events);
  addXp(state, "vitality", dmg * 0.12 * xpMultiplier(state, "vitality", now), events);
  events.push({ type: "sound", sound: "hit" });
}

function enemyAttack(state: GameState, enemy: EnemyDef): void {
  const c = state.combat!;
  if (Math.random() > 0.85) return; // miss
  const hotMult = c.hotZone ? 1.5 : 1;
  const raw = enemy.damage * hotMult * rand(0.85, 1.15) - getDefense(state) * 0.8;
  const dmg = Math.max(1, Math.round(raw));
  c.playerHp -= dmg;
  c.lastHit = { who: "player", amount: dmg, ts: Date.now() };
}

export function bestFood(state: GameState, deficit = Infinity): string | null {
  let bestFit: string | null = null;
  let bestFitHeal = Infinity;
  let biggest: string | null = null;
  let biggestHeal = 0;
  for (const [id, qty] of Object.entries(state.inventory)) {
    if (qty > 0) {
      const heal = ITEM_MAP[id]?.heal;
      if (heal) {
        if (heal >= deficit && heal < bestFitHeal) {
          bestFit = id;
          bestFitHeal = heal;
        }
        if (heal > biggestHeal) {
          biggest = id;
          biggestHeal = heal;
        }
      }
    }
  }
  return bestFit ?? biggest;
}

function onEnemyKilled(state: GameState, enemy: EnemyDef, events: GameEvent[]): void {
  const c = state.combat!;
  const now = Date.now();
  state.stats.kills++;
  const weapon = getWeapon(state);
  addXp(state, weapon.style, enemy.hp * 0.15 * xpMultiplier(state, weapon.style, now), events);
  addXp(state, "vitality", enemy.hp * 0.05 * xpMultiplier(state, "vitality", now), events);

  const lootMult = lootMultiplier(state, now);
  const hotLoot = c.hotZone ? 2 : 1;
  const credits = Math.round(rollInt(enemy.credits[0], enemy.credits[1]) * lootMult * hotLoot);

  state.credits += credits;
  state.stats.creditsEarned += credits;

  const dropNames: string[] = [];
  for (const d of enemy.drops) {
    if (Math.random() < Math.min(1, d.chance * lootMult * hotLoot)) {
      addItem(state, d.item, d.qty ?? 1);
      dropNames.push(ITEM_MAP[d.item]?.name ?? d.item);
    }
  }
  events.push({ type: "kill", enemyName: enemy.name, credits, drops: dropNames });
  events.push({ type: "sound", sound: "coin" });

  // contract progress
  if (state.contract) {
    const contract = CONTRACT_MAP[state.contract.id];
    if (contract && contract.enemy === enemy.id) {
      state.contract.progress++;
      if (state.contract.progress >= contract.count) {
        state.credits += contract.credits;
        state.stats.creditsEarned += contract.credits;
        state.stats.contractsCompleted++;
        addXp(state, "contracts", contract.xp, events);
        events.push({ type: "contractComplete", name: contract.name, credits: contract.credits, xp: contract.xp });
        state.contract = null;
      }
    }
  }

  c.respawnIn = 1.5;
  c.enemyHp = 0;
}

function checkAchievements(state: GameState, events: GameEvent[]): void {
  for (const a of ACHIEVEMENTS) {
    if (state.unlockedTitles.includes(a.id)) continue;
    if (a.check(state)) {
      state.unlockedTitles.push(a.id);
      events.push({ type: "achievement", name: a.name, title: a.title });
    }
  }
}

function onPlayerDeath(state: GameState, events: GameEvent[]): void {
  const lost = Math.min(5000, Math.round(state.credits * 0.02));
  state.credits -= lost;
  state.stats.deaths++;
  state.combat = null;
  events.push({ type: "death", lost });
  events.push({ type: "sound", sound: "death" });
}

function tryAutoEat(state: GameState): void {
  const c = state.combat;
  if (!c || !c.autoEat) return;
  if (c.playerHp >= maxHp(state) * state.combatSettings.autoEatThreshold) return;

  const food = bestFood(state, maxHp(state) - c.playerHp);
  if (food) {
    addItem(state, food, -1);
    c.playerHp = Math.min(maxHp(state), c.playerHp + (ITEM_MAP[food].heal ?? 0));
  }
}

function checkAutoFlee(state: GameState, events: GameEvent[]): void {
  const c = state.combat;
  if (!c || state.combatSettings.fleeAtPct <= 0) return;
  if (c.playerHp / maxHp(state) <= state.combatSettings.fleeAtPct / 100) {
    state.combat = null;
    events.push({ type: "actionBlocked", reason: "Fled — HP dropped below your threshold." });
  }
}

const EVENT_MIN_GAP_MS = 5 * 60 * 1000;
const EVENT_MAX_GAP_MS = 10 * 60 * 1000;
const EVENT_CHANCE = 0.35; // chance a roll actually fires an event

export function nextEventDelay(): number {
  return EVENT_MIN_GAP_MS + Math.random() * (EVENT_MAX_GAP_MS - EVENT_MIN_GAP_MS);
}

function rollWorldEvent(state: GameState, events: GameEvent[]): void {
  const now = Date.now();
  if (now < state.nextEventRollAt) return;
  state.nextEventRollAt = now + nextEventDelay();
  if (Math.random() > EVENT_CHANCE) return;
  const def = WORLD_EVENTS[Math.floor(Math.random() * WORLD_EVENTS.length)];
  state.buffs = state.buffs.filter((b) => !b.id.startsWith("event:"));
  state.buffs.push({
    id: `event:${def.id}`, name: def.name, stat: def.stat, mult: def.mult,
   expiresAt: now + def.duration * 1000,
  });
  events.push({ type: "worldEvent", name: def.name, desc: def.desc });
  events.push({ type: "sound", sound: "levelup" });
}

// ---------- main tick ----------
export function processTick(state: GameState, dtSec: number, events: GameEvent[]): void {
  const now = Date.now();
  // expire buffs
  if (state.buffs.length) state.buffs = state.buffs.filter((b) => b.expiresAt > now);

  rollWorldEvent(state, events);
  checkAchievements(state, events);

  // player skilling action
  if (state.action) {
    const action = ACTION_MAP[state.action.actionId];
    if (!action) {
      state.action = null;
    } else if (state.combat) {
      // combat suspends skilling
    } else if (!hasInputs(state, action)) {
      state.action = null;
      events.push({ type: "actionBlocked", reason: `Out of materials for ${action.name}` });
    } else {
      state.action.progress += dtSec * speedMultiplier(state, now);
      while (state.action && state.action.progress >= action.duration) {
        state.action.progress -= action.duration;
        completeAction(state, action, events);
        events.push({ type: "sound", sound: "complete" });
        if (!hasInputs(state, action)) {
          state.action = null;
          events.push({ type: "actionBlocked", reason: `Out of materials for ${action.name}` });
        }
      }
    }
  }

  // drones
  const slots = droneSlotCount(state);
  for (let i = 0; i < Math.min(state.droneSlots.length, slots); i++) {
    const d = state.droneSlots[i];
    if (!d) continue;
    const action = ACTION_MAP[d.actionId];
    if (!action || !action.droneAllowed || !hasInputs(state, action)) continue;
    d.progress += dtSec * DRONE_SPEED * speedMultiplier(state, now);
    while (d.progress >= action.duration && hasInputs(state, action)) {
      d.progress -= action.duration;
      completeAction(state, action, events, { isDrone: true });
    }
  }

  // combat
  if (state.combat) {
    const c = state.combat;
    const enemy = ENEMY_MAP[c.enemyId];
    if (!enemy) {
      state.combat = null;
    } else if (c.respawnIn > 0) {
      c.respawnIn -= dtSec;
      if (c.respawnIn <= 0) {
        c.enemyHp = enemy.hp;
        c.playerProgress = 0;
        c.enemyProgress = 0;
      }
    } else {
      const weapon = getWeapon(state);
      c.playerProgress += dtSec;
      while (c.playerProgress >= weapon.speed && c.enemyHp > 0) {
        c.playerProgress -= weapon.speed;
        playerAttack(state, enemy, events);
        if (c.enemyHp <= 0) {
          onEnemyKilled(state, enemy, events);
          break;
        }
      }
      if (state.combat && c.enemyHp > 0) {
        c.enemyProgress += dtSec;
        while (c.enemyProgress >= enemy.speed && c.playerHp > 0) {
          c.enemyProgress -= enemy.speed;
          enemyAttack(state, enemy);
          tryAutoEat(state);
          checkAutoFlee(state, events);
          if (!state.combat) break;
          if (c.playerHp <= 0) {
            onPlayerDeath(state, events);
            break;
          }
        }
      }
    }
  }
}

// ---------- offline simulation ----------
export interface OfflineReport {
  elapsedSec: number;
  capped: boolean;
  actionName?: string;
  completions: number;
  droneCompletions: number;
  items: { id: string; qty: number }[];
  credits: number;
  xpGains: { skill: SkillId; before: number; after: number; beforeLvl: number; afterLvl: number }[];
}

export function simulateOffline(state: GameState, elapsedSec: number): OfflineReport {
  const capped = elapsedSec > OFFLINE_CAP_HOURS * 3600;
  const elapsed = Math.min(elapsedSec, OFFLINE_CAP_HOURS * 3600);
  const events: GameEvent[] = [];
  const report: OfflineReport = {
    elapsedSec: elapsed, capped, completions: 0, droneCompletions: 0, items: [], credits: 0, xpGains: [],
  };

  const beforeCredits = state.credits;
  const beforeInv = { ...state.inventory };
  const beforeXp = { ...state.xp };

  const speed = speedMultiplier(state);

  if (state.action && !state.combat) {
    const action = ACTION_MAP[state.action.actionId];
    if (action) {
      report.actionName = action.name;
      let n = Math.floor((elapsed * speed + state.action.progress) / action.duration);
      const craftable = maxCraftable(state, action);
      n = Math.min(n, craftable === Infinity ? n : craftable);
      if (n > 0) {
        completeActionBatch(state, action, n, events);
        report.completions = n;
        state.action.progress = 0;
      }
    }
  }

  // drones offline
  const slots = droneSlotCount(state);
  for (let i = 0; i < Math.min(state.droneSlots.length, slots); i++) {
    const d = state.droneSlots[i];
    if (!d) continue;
    const action = ACTION_MAP[d.actionId];
    if (!action || !action.droneAllowed) continue;
    let n = Math.floor((elapsed * DRONE_SPEED * speed + d.progress) / action.duration);
    const craftable = maxCraftable(state, action);
    n = Math.min(n, craftable === Infinity ? n : craftable);
    if (n > 0) {
      completeActionBatch(state, action, n, events, { isDrone: true });
      report.droneCompletions += n;
      d.progress = 0;
    }
  }

  // heal up while away
  if (state.combat) state.combat.playerHp = maxHp(state);

  report.credits = state.credits - beforeCredits;
  for (const [id, qty] of Object.entries(state.inventory)) {
    const diff = qty - (beforeInv[id] ?? 0);
    if (diff > 0) report.items.push({ id, qty: diff });
  }
  for (const k of Object.keys(state.xp) as SkillId[]) {
    const diff = state.xp[k] - beforeXp[k];
    if (diff > 0.5) {
      report.xpGains.push({
        skill: k, before: beforeXp[k], after: state.xp[k],
        beforeLvl: levelForXp(beforeXp[k]), afterLvl: levelForXp(state.xp[k]),
      });
    }
  }
  report.xpGains.sort((a, b) => (b.after - b.before) - (a.after - a.before));
  return report;
}

// ---------- misc selectors ----------
export function zoneUnlocked(state: GameState, zoneId: string): boolean {
  const z = ZONES.find((z) => z.id === zoneId);
  return !!z && combatLevel(state) >= z.levelReq;
}

export function sellPrice(state: GameState, itemId: string): number {
  const def = ITEM_MAP[itemId];
  if (!def) return 0;
  return Math.max(1, Math.floor(def.sell * sellMultiplier(state)));
}

export function skillName(id: SkillId): string {
  return SKILL_MAP[id]?.name ?? id;
}
