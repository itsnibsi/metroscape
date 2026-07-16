import type { SkillDef, SkillId, SkillCategory } from "../types";

export const SKILLS: SkillDef[] = [
  // --- combat ---
  { id: "vitality", name: "Vitality", category: "combat", color: "#f43f5e", icon: "Heart",
    tagline: "Stay standing.", description: "Your health and toughness. Trained by taking fights. Max HP = 10 × level.", passive: "+10 Max HP per level" },
  { id: "brawling", name: "Brawling", category: "combat", color: "#ef4444", icon: "Dumbbell",
    tagline: "Fists do the talking.", description: "Close-quarters combat with melee weapons. Strong against Marksmanship targets." },
  { id: "marksmanship", name: "Marksmanship", category: "combat", color: "#f97316", icon: "Crosshair",
    tagline: "Never miss.", description: "Ranged combat with firearms and launchers. Strong against Hacking targets." },
  { id: "hacking", name: "Hacking", category: "combat", color: "#a855f7", icon: "Terminal",
    tagline: "Code is a weapon.", description: "Cyber-warfare using decks and rigs. Strong against Brawling targets." },
  { id: "contracts", name: "Contracts", category: "combat", color: "#eab308", icon: "ScrollText",
    tagline: "Everyone has a price.", description: "Take bounty contracts from the syndicate. Eliminate targets for credits and rare rewards." },

  // --- gathering ---
  { id: "salvaging", name: "Salvaging", category: "gathering", color: "#84cc16", icon: "Recycle",
    tagline: "One city's trash...", description: "Strip junkyards, construction sites and boneyards for scrap and rare alloys. Feeds Fabrication." },
  { id: "drilling", name: "Drilling", category: "gathering", color: "#78716c", icon: "Pickaxe",
    tagline: "Dig deeper.", description: "Extract ore, lithium and rare elements from quarries, rigs and lunar claims. Feeds Machining." },
  { id: "trawling", name: "Trawling", category: "gathering", color: "#0ea5e9", icon: "Fish",
    tagline: "The harbor provides.", description: "Fish the city harbor, the open ocean and the abyss. Catch ingredients for Street Cooking." },
  { id: "hydroponics", name: "Hydroponics", category: "gathering", color: "#22c55e", icon: "Sprout",
    tagline: "Grow your own.", description: "Run rooftop gardens and vertical farms. Grow produce for Cooking and Chemistry." },

  // --- artisan ---
  { id: "cooking", name: "Street Cooking", category: "artisan", color: "#fb923c", icon: "ChefHat",
    tagline: "Fuel for the grind.", description: "Turn fish and produce into meals that heal you in combat. Better food heals more." },
  { id: "machining", name: "Machining", category: "artisan", color: "#94a3b8", icon: "Cog",
    tagline: "Precision parts.", description: "Mill raw ore and scrap into industrial components. Needed for high-end construction." },
  { id: "fabrication", name: "Fabrication", category: "artisan", color: "#2dd4bf", icon: "Printer",
    tagline: "Print the future.", description: "3D-print salvaged materials into circuits, chassis and tech. Needed for high-end construction." },
  { id: "chemistry", name: "Chemistry", category: "artisan", color: "#4ade80", icon: "FlaskConical",
    tagline: "Better living.", description: "Brew tonics and serums from produce that grant powerful temporary buffs." },
  { id: "construction", name: "Construction", category: "artisan", color: "#fbbf24", icon: "Building2",
    tagline: "Build your empire.", description: "Take building contracts for cash, and construct HQ upgrades that grant permanent bonuses." },

  // --- rogue ---
  { id: "parkour", name: "Parkour", category: "rogue", color: "#38bdf8", icon: "Footprints",
    tagline: "The city is a jungle gym.", description: "Run rooftops and dive towers. Every level makes ALL of your actions faster.", passive: "+0.25% action speed per level" },
  { id: "heists", name: "Heists", category: "rogue", color: "#e879f9", icon: "VenetianMask",
    tagline: "Fortune favors the bold.", description: "Pick pockets, skim ATMs and crack vaults. Earns credits and priceless loot." },
  { id: "drones", name: "Drones", category: "rogue", color: "#818cf8", icon: "Bot",
    tagline: "Automate everything.", description: "Deploy autonomous drones on gathering jobs. They work while you do something else — even offline.", passive: "+1 drone slot every 25 levels" },
];

export const SKILL_MAP: Record<SkillId, SkillDef> = Object.fromEntries(
  SKILLS.map((s) => [s.id, s])
) as Record<SkillId, SkillDef>;

export const CATEGORY_LABELS: Record<SkillCategory, string> = {
  combat: "Combat",
  gathering: "Gathering",
  artisan: "Artisan",
  rogue: "Rogue",
};

export const CATEGORY_ORDER: SkillCategory[] = ["combat", "gathering", "artisan", "rogue"];

export const COMBAT_SKILLS: SkillId[] = ["vitality", "brawling", "marksmanship", "hacking"];
export const GATHER_SKILLS: SkillId[] = ["salvaging", "drilling", "trawling", "hydroponics"];
