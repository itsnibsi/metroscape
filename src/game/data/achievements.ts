import type { GameState, SkillId } from "../types";
import { levelForXp, MAX_LEVEL } from "../xp";

function totalLvl(state: GameState): number {
  return (Object.keys(state.xp) as SkillId[]).reduce((s, k) => s + levelForXp(state.xp[k]), 0);
}

function combatLvl(state: GameState): number {
  const l = (id: SkillId) => levelForXp(state.xp[id]);
  return Math.max(1, Math.floor((l("vitality") + l("brawling") + l("marksmanship") + l("hacking")) / 4));
}

function anySkillMaxed(state: GameState): boolean {
  return (Object.keys(state.xp) as SkillId[]).some((k) => levelForXp(state.xp[k]) >= MAX_LEVEL);
}

function allSkillsMaxed(state: GameState): boolean {
  return (Object.keys(state.xp) as SkillId[]).every((k) => levelForXp(state.xp[k]) >= MAX_LEVEL);
}

export type AchievementCategory = "combat" | "wealth" | "industry" | "dedication" | "mastery" | "legacy";

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  title: string; // cosmetic title unlocked alongside it
  category: AchievementCategory;
  check: (state: GameState) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // ---------------- combat ----------------
  { id: "first-blood", name: "First Blood", desc: "Win your first fight.", title: "Brawler",
    category: "combat", check: (s) => s.stats.kills >= 1 },
  { id: "century", name: "Century", desc: "Defeat 100 enemies.", title: "Veteran",
    category: "combat", check: (s) => s.stats.kills >= 100 },
  { id: "thousand-kills", name: "Body Count", desc: "Defeat 1,000 enemies.", title: "Reaper",
    category: "combat", check: (s) => s.stats.kills >= 1000 },
  { id: "knocked-out", name: "Learning Experience", desc: "Get knocked out for the first time.", title: "Punching Bag",
    category: "combat", check: (s) => s.stats.deaths >= 1 },
  { id: "combat-30", name: "Street Fighter", desc: "Reach combat level 30.", title: "Enforcer",
    category: "combat", check: (s) => combatLvl(s) >= 30 },
  { id: "combat-70", name: "Apex Predator", desc: "Reach combat level 70.", title: "Warlord",
    category: "combat", check: (s) => combatLvl(s) >= 70 },
  { id: "first-contract", name: "On the Books", desc: "Complete your first contract.", title: "Fixer",
    category: "combat", check: (s) => s.stats.contractsCompleted >= 1 },
  { id: "contract-10", name: "Steady Work", desc: "Complete 10 contracts.", title: "Bounty Hunter",
    category: "combat", check: (s) => s.stats.contractsCompleted >= 10 },

  // ---------------- wealth ----------------
  { id: "first-10k", name: "Getting By", desc: "Earn 10,000 credits lifetime.", title: "Hustler",
    category: "wealth", check: (s) => s.stats.creditsEarned >= 10_000 },
  { id: "first-100k", name: "Comfortable", desc: "Earn 100,000 credits lifetime.", title: "Made Man",
    category: "wealth", check: (s) => s.stats.creditsEarned >= 100_000 },
  { id: "millionaire", name: "Millionaire", desc: "Earn 1,000,000 credits lifetime.", title: "Tycoon",
    category: "wealth", check: (s) => s.stats.creditsEarned >= 1_000_000 },

  // ---------------- industry ----------------
  { id: "pack-rat", name: "Pack Rat", desc: "Gather 1,000 items.", title: "Pack Rat",
    category: "industry", check: (s) => s.stats.itemsGathered >= 1000 },
  { id: "industrialist", name: "Industrialist", desc: "Gather 25,000 items.", title: "Industrialist",
    category: "industry", check: (s) => s.stats.itemsGathered >= 25_000 },
  { id: "builder", name: "Builder", desc: "Build 5 HQ upgrades.", title: "Developer",
    category: "industry", check: (s) => s.upgrades.length >= 5 },
  { id: "architect", name: "Architect", desc: "Build every HQ upgrade.", title: "Architect",
    category: "industry", check: (s) => s.upgrades.length >= 10 },

  // ---------------- dedication ----------------
  { id: "grinder", name: "Grinder", desc: "Complete 1,000 actions.", title: "Grinder",
    category: "dedication", check: (s) => s.stats.actions >= 1000 },
  { id: "workhorse", name: "Workhorse", desc: "Complete 25,000 actions.", title: "Workhorse",
    category: "dedication", check: (s) => s.stats.actions >= 25_000 },
  { id: "regular", name: "Regular", desc: "Play for 24 hours since starting your city.", title: "Regular",
    category: "dedication", check: (s) => Date.now() - s.stats.startedAt >= 24 * 3600 * 1000 },

  // ---------------- mastery ----------------
  { id: "total-100", name: "Rising Star", desc: "Reach total level 100.", title: "Rising Star",
    category: "mastery", check: (s) => totalLvl(s) >= 100 },
  { id: "total-500", name: "Jack of All Trades", desc: "Reach total level 500.", title: "Jack of All Trades",
    category: "mastery", check: (s) => totalLvl(s) >= 500 },
  { id: "maxed-skill", name: "Specialist", desc: "Get any one skill to level 99.", title: "Specialist",
    category: "mastery", check: (s) => anySkillMaxed(s) },
  { id: "all-maxed", name: "Living Legend", desc: "Get every skill to level 99.", title: "Living Legend",
    category: "mastery", check: (s) => allSkillsMaxed(s) },

  // ---------------- legacy ----------------
  { id: "first-prestige", name: "Reborn", desc: "Prestige for the first time.", title: "Reborn",
    category: "legacy", check: (s) => s.prestigeCount >= 1 },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a])
);

export const ACHIEVEMENT_CATEGORY_LABELS: Record<AchievementCategory, string> = {
  combat: "Combat",
  wealth: "Wealth",
  industry: "Industry",
  dedication: "Dedication",
  mastery: "Mastery",
  legacy: "Legacy",
};

export const ACHIEVEMENT_CATEGORY_ORDER: AchievementCategory[] = [
  "combat", "wealth", "industry", "dedication", "mastery", "legacy",
];
