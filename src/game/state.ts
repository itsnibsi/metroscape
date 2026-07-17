import { ACTION_MAP } from "./data/actions";
import { CONTRACT_MAP } from "./data/contracts";
import { ENEMY_MAP, ZONE_MAP } from "./data/enemies";
import { ITEM_MAP } from "./data/items";
import { LEGACY_UPGRADES } from "./data/legacy";
import { SKILLS } from "./data/skills";
import { UPGRADE_MAP } from "./data/upgrades";
import {
  addItem,
  addXp,
  canPrestige,
  countItem,
  droneSlotCount,
  getLevel,
  hasInputs,
  maxHp,
  nextEventDelay,
  prestigeGain,
  processTick,
  sellPrice,
  unlocksForLevel,
  zoneUnlocked,
} from "./engine";
import type { GameEvent, GameState, SkillId } from "./types";
import { levelForXp } from "./xp";

export const SAVE_KEY = "metroscape-save-v1";
export const SAVE_VERSION = 1;

// events emitted by reducers, drained by the provider for toasts/sfx
export const eventBus: GameEvent[] = [];

export function initialState(): GameState {
  const xp = {} as Record<SkillId, number>;
  for (const s of SKILLS) xp[s.id] = 0;
  return {
    version: SAVE_VERSION,
    xp,
    inventory: { "instant-noodles": 12 },
    credits: 50,
    weapon: "pipe-wrench",
    armor: "hoodie",
    action: null,
    droneSlots: [null, null, null, null, null],
    combat: null,
    upgrades: [],
    contract: null,
    buffs: [],
    nextEventRollAt: Date.now() + nextEventDelay(),
    combatSettings: { autoEatThreshold: 0.4, fleeAtPct: 0, hotZone: false },
    unlockedTitles: [],
    activeTitle: null,
    legacyPoints: 0,
    legacyUpgrades: [],
    prestigeCount: 0,
    stats: {
      actions: 0, kills: 0, deaths: 0, creditsEarned: 0, itemsGathered: 0,
      startedAt: Date.now(), highestCombat: 1, contractsCompleted: 0,
    },
    lastSaved: Date.now(),
    muted: false,
    sfxVolume: 0.7,
    loginStreak: 0,
    lastLoginDay: null,
  };
}

// ---------- persistence ----------
export function saveGame(state: GameState): void {
  try {
    state.lastSaved = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode */
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || parsed.version !== SAVE_VERSION) return null;
    // merge with initial to tolerate new fields
    const base = initialState();
    return {
      ...base,
      ...parsed,
      xp: { ...base.xp, ...parsed.xp },
      stats: { ...base.stats, ...parsed.stats },
      droneSlots: Array.isArray(parsed.droneSlots) ? parsed.droneSlots : base.droneSlots,
    };
  } catch {
    return null;
  }
}

export function wipeSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch { /* noop */ }
}

// ---------- actions ----------
export type GameAction =
  | { type: "TICK"; dt: number }
  | { type: "START_ACTION"; actionId: string }
  | { type: "STOP_ACTION" }
  | { type: "ASSIGN_DRONE"; slot: number; actionId: string | null }
  | { type: "SELL"; itemId: string; qty: number }
  | { type: "BUY"; itemId: string }
  | { type: "EQUIP"; itemId: string }
  | { type: "EAT"; itemId: string }
  | { type: "DRINK"; itemId: string }
  | { type: "START_COMBAT"; enemyId: string }
  | { type: "FLEE" }
  | { type: "TOGGLE_AUTOEAT" }
  | { type: "SET_COMBAT_SETTINGS"; settings: Partial<GameState["combatSettings"]> }
  | { type: "PRESTIGE" }
  | { type: "BUY_LEGACY"; upgradeId: string }
  | { type: "SET_TITLE"; titleId: string | null }
  | { type: "ACCEPT_CONTRACT"; contractId: string }
  | { type: "ABANDON_CONTRACT" }
  | { type: "BUILD"; upgradeId: string }
  | { type: "LOAD"; state: GameState }
  | { type: "RESET" }
  | { type: "TOGGLE_MUTE" }
  | { type: "SET_VOLUME"; volume: number }
  | { type: "CHECK_STREAK" };

function apply(state: GameState, action: GameAction, events: GameEvent[]): void {
  switch (action.type) {
    case "TICK":
      processTick(state, action.dt, events);
      break;

    case "START_ACTION": {
      const a = ACTION_MAP[action.actionId];
      if (!a) return;
      if (getLevel(state, a.skill) < a.levelReq) return;
      if (!hasInputs(state, a)) {
        events.push({ type: "actionBlocked", reason: `Missing materials for ${a.name}` });
        return;
      }
      if (state.combat) state.combat = null;
      state.action = { actionId: action.actionId, progress: 0 };
      break;
    }

    case "STOP_ACTION":
      state.action = null;
      break;

    case "ASSIGN_DRONE": {
      const slots = droneSlotCount(state);
      if (action.slot >= slots) return;
      if (action.actionId === null) {
        state.droneSlots[action.slot] = null;
        return;
      }
      const a = ACTION_MAP[action.actionId];
      if (!a || !a.droneAllowed) return;
      if (getLevel(state, "drones") < a.levelReq) return;
      // one drone per job type
      for (let i = 0; i < state.droneSlots.length; i++) {
        if (state.droneSlots[i]?.actionId === action.actionId) state.droneSlots[i] = null;
      }
      state.droneSlots[action.slot] = { actionId: action.actionId, progress: 0 };
      break;
    }

    case "SELL": {
      const have = countItem(state, action.itemId);
      const qty = Math.min(have, action.qty);
      if (qty <= 0) return;
      addItem(state, action.itemId, -qty);
      const gain = sellPrice(state, action.itemId) * qty;
      state.credits += gain;
      state.stats.creditsEarned += gain;
      events.push({ type: "sound", sound: "coin" });
      break;
    }

    case "BUY": {
      const def = ITEM_MAP[action.itemId];
      if (!def?.buy) return;
      if (state.credits < def.buy) return;
      state.credits -= def.buy;
      addItem(state, action.itemId, 1);
      events.push({ type: "sound", sound: "coin" });
      break;
    }

    case "EQUIP": {
      const def = ITEM_MAP[action.itemId];
      if (!def || countItem(state, action.itemId) <= 0) return;
      if (def.weapon) {
        if (getLevel(state, def.weapon.style) < def.weapon.levelReq) return;
        if (state.weapon === action.itemId) return;
        if (state.weapon) addItem(state, state.weapon, 1);
        addItem(state, action.itemId, -1);
        state.weapon = action.itemId;
      } else if (def.armor) {
        if (getLevel(state, "vitality") < def.armor.levelReq) return;
        if (state.armor === action.itemId) return;
        if (state.armor) addItem(state, state.armor, 1);
        addItem(state, action.itemId, -1);
        state.armor = action.itemId;
      }
      break;
    }

    case "EAT": {
      const def = ITEM_MAP[action.itemId];
      if (!def?.heal || countItem(state, action.itemId) <= 0) return;
      if (!state.combat) return;
      addItem(state, action.itemId, -1);
      state.combat.playerHp = Math.min(maxHp(state), state.combat.playerHp + def.heal);
      break;
    }

    case "DRINK": {
      const def = ITEM_MAP[action.itemId];
      if (!def?.buff || countItem(state, action.itemId) <= 0) return;
      addItem(state, action.itemId, -1);
      state.buffs = state.buffs.filter((b) => b.id !== def.id);
      state.buffs.push({
        id: def.id, name: def.name, stat: def.buff.stat, mult: def.buff.mult,
        expiresAt: Date.now() + def.buff.duration * 1000,
      });
      break;
    }

    case "START_COMBAT": {
      const enemy = ENEMY_MAP[action.enemyId];
      if (!enemy) return;
      if (!zoneUnlocked(state, enemy.zone)) return;
      state.combat = {
        enemyId: enemy.id, enemyHp: enemy.hp, playerHp: maxHp(state),
        playerProgress: 0, enemyProgress: 0, respawnIn: 0, autoEat: state.combat?.autoEat ?? true,
        hotZone: state.combatSettings.hotZone,
        lastHit: null,
      };
      break;
    }

    case "FLEE":
      state.combat = null;
      break;

    case "TOGGLE_AUTOEAT":
      if (state.combat) state.combat.autoEat = !state.combat.autoEat;
      break;

    case "SET_COMBAT_SETTINGS":
      state.combatSettings = { ...state.combatSettings, ...action.settings };
      break;

    case "PRESTIGE": {
      if (!canPrestige(state)) return;
      const gained = prestigeGain(state);
      const keep = {
        legacyPoints: state.legacyPoints + gained,
        legacyUpgrades: state.legacyUpgrades,
        prestigeCount: state.prestigeCount + 1,
        muted: state.muted,
      };
      const fresh = initialState();
      Object.assign(state, fresh, keep);
      for (const id of keep.legacyUpgrades) {
        const u = LEGACY_UPGRADES.find((l) => l.id === id);
        if (u?.effect.kind === "startCredits") state.credits += u.effect.amount;
      }
      events.push({ type: "prestige", gained });
      break;
    }

    case "BUY_LEGACY": {
      const u = LEGACY_UPGRADES.find((l) => l.id === action.upgradeId);
      if (!u || state.legacyUpgrades.includes(u.id)) return;
      if (state.legacyPoints < u.cost) return;
      state.legacyPoints -= u.cost;
      state.legacyUpgrades.push(u.id);
      if (u.effect.kind === "startCredits") state.credits += u.effect.amount;
      break;
    }

    case "SET_TITLE": {
      if (action.titleId !== null && !state.unlockedTitles.includes(action.titleId)) return;
      state.activeTitle = action.titleId;
      break;
    }

    case "ACCEPT_CONTRACT": {
      const c = CONTRACT_MAP[action.contractId];
      if (!c) return;
      if (getLevel(state, "contracts") < c.levelReq) return;
      state.contract = { id: c.id, progress: 0 };
      break;
    }

    case "ABANDON_CONTRACT":
      state.contract = null;
      break;

    case "BUILD": {
      const u = UPGRADE_MAP[action.upgradeId];
      if (!u || state.upgrades.includes(u.id)) return;
      if (getLevel(state, "construction") < u.levelReq) return;
      if (state.credits < u.credits) return;
      if (!u.materials.every((m) => countItem(state, m.item) >= m.qty)) return;
      state.credits -= u.credits;
      for (const m of u.materials) addItem(state, m.item, -m.qty);
      state.upgrades.push(u.id);
      addXp(state, "construction", u.xp, events);
      break;
    }

    case "CHECK_STREAK": {
      const today = new Date().toISOString().slice(0, 10);
      if (state.lastLoginDay === today) return; // already claimed today
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const streak = state.lastLoginDay === yesterday ? state.loginStreak + 1 : 1;
      const capped = Math.min(streak, 7);
      const credits = capped * 100;
      state.credits += credits;
      state.stats.creditsEarned += credits;
      state.buffs.push({
        id: "event:login", name: "Welcome Back", stat: "xp", mult: 0.03 * capped,
        expiresAt: Date.now() + 600_000,
      });
      state.loginStreak = streak;
      state.lastLoginDay = today;
      events.push({ type: "loginBonus", streak, credits });
      break;
    }


    case "LOAD":
      Object.assign(state, action.state);
      break;

    case "TOGGLE_MUTE":
      state.muted = !state.muted;
      break;

    case "SET_VOLUME":
      state.sfxVolume = Math.max(0, Math.min(1, action.volume));
      break;

    case "RESET":
      Object.assign(state, initialState());
      break;
  }
}

export function gameReducer(
  state: GameState,
  action: GameAction,
  events: GameEvent[] = eventBus
): GameState {
  const draft: GameState = structuredClone(state);
  apply(draft, action, events);
  return draft;
}

// expose for UI (level helper re-export convenience)
export { getLevel, levelForXp, unlocksForLevel, ZONE_MAP };

