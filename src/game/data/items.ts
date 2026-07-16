import type { ItemDef } from "../types";

export const ITEMS: ItemDef[] = [
  // ---------- Salvaging products ----------
  { id: "rusty-scrap", name: "Rusty Scrap", category: "resource", icon: "Wrench", sell: 4, desc: "Pulled from the junkyard. Basic fabrication material." },
  { id: "copper-wire", name: "Copper Wire", category: "resource", icon: "Cable", sell: 10, desc: "Stripped cabling. Conducts credits nicely." },
  { id: "alloy-plate", name: "Alloy Plate", category: "resource", icon: "Layers", sell: 25, desc: "Cut from construction girders." },
  { id: "carbon-lattice", name: "Carbon Lattice", category: "resource", icon: "Hexagon", sell: 60, desc: "Aerospace-grade weave from the shipyard." },
  { id: "aerospace-alloy", name: "Aerospace Alloy", category: "resource", icon: "Rocket", sell: 140, desc: "Salvaged from the orbital boneyard." },

  // ---------- Drilling products ----------
  { id: "bauxite", name: "Bauxite Ore", category: "resource", icon: "Mountain", sell: 5, desc: "Common industrial ore." },
  { id: "lithium", name: "Lithium", category: "resource", icon: "Battery", sell: 14, desc: "The white gold of the battery age." },
  { id: "titanium", name: "Titanium", category: "resource", icon: "Shield", sell: 32, desc: "Light, strong, expensive." },
  { id: "uranium", name: "Enriched Uranium", category: "resource", icon: "Radiation", sell: 75, desc: "Handle with lead gloves." },
  { id: "helium-3", name: "Helium-3", category: "resource", icon: "Moon", sell: 170, desc: "Lunar fusion fuel. Worth its weight in crypto." },

  // ---------- Trawling products ----------
  { id: "sardine", name: "Harbor Sardine", category: "resource", icon: "FishSymbol", sell: 3, desc: "A humble catch from the pier." },
  { id: "mackerel", name: "Mackerel", category: "resource", icon: "FishSymbol", sell: 8, desc: "City harbor staple." },
  { id: "tuna", name: "Bluefin Tuna", category: "resource", icon: "FishSymbol", sell: 20, desc: "Deep-sea delicacy." },
  { id: "marlin", name: "Neon Marlin", category: "resource", icon: "FishSymbol", sell: 48, desc: "It glows faintly. Probably fine." },
  { id: "abyss-eel", name: "Abyss Eel", category: "resource", icon: "FishSymbol", sell: 110, desc: "Dredged from the trench." },
  { id: "leviathan-fillet", name: "Leviathan Fillet", category: "resource", icon: "FishSymbol", sell: 260, desc: "You caught WHAT?" },

  // ---------- Hydroponics products ----------
  { id: "lettuce", name: "Hydro Lettuce", category: "resource", icon: "Salad", sell: 3, desc: "Crisp, clean, corporate-free." },
  { id: "chili", name: "Volt Chili", category: "resource", icon: "Zap", sell: 9, desc: "Illegal in three districts." },
  { id: "coffee", name: "Cold Brew Beans", category: "resource", icon: "Coffee", sell: 22, desc: "The city's true currency." },
  { id: "glow-shrooms", name: "Glow Shrooms", category: "resource", icon: "Sparkles", sell: 55, desc: "Bioluminescent and delicious." },
  { id: "synth-truffle", name: "Synth Truffle", category: "resource", icon: "Gem", sell: 120, desc: "Lab-grown umami bomb." },
  { id: "ambrosia", name: "Ambrosia Fruit", category: "resource", icon: "Crown", sell: 280, desc: "Tastes like a level-up." },

  // ---------- Machining products ----------
  { id: "steel-parts", name: "Steel Parts", category: "crafted", icon: "Cog", sell: 16, desc: "Milled brackets and fittings." },
  { id: "lithium-cell", name: "Lithium Cell", category: "crafted", icon: "Battery", sell: 45, desc: "A charged power cell." },
  { id: "titanium-frame", name: "Titanium Frame", category: "crafted", icon: "Box", sell: 100, desc: "Featherweight structural frame." },
  { id: "reactor-core", name: "Reactor Core", category: "crafted", icon: "Radiation", sell: 240, desc: "Powers a city block." },
  { id: "fusion-coil", name: "Fusion Coil", category: "crafted", icon: "Atom", sell: 550, desc: "The heart of a starship." },

  // ---------- Fabrication products ----------
  { id: "scrap-gadget", name: "Scrap Gadget", category: "crafted", icon: "Cpu", sell: 12, desc: "It beeps. That's about it." },
  { id: "copper-circuit", name: "Copper Circuit", category: "crafted", icon: "Cpu", sell: 30, desc: "Printed circuit board." },
  { id: "alloy-chassis", name: "Alloy Chassis", category: "crafted", icon: "Box", sell: 70, desc: "Drone-grade chassis." },
  { id: "carbon-exosuit", name: "Carbon Weave", category: "crafted", icon: "Hexagon", sell: 160, desc: "Flexible armor substrate." },
  { id: "starship-hull", name: "Starship Hull", category: "crafted", icon: "Rocket", sell: 380, desc: "Rated for re-entry." },

  // ---------- Food ----------
  { id: "instant-noodles", name: "Instant Noodles", category: "food", icon: "Soup", sell: 5, buy: 8, heal: 30, desc: "Heals 30 HP. A classic." },
  { id: "grilled-sardine", name: "Grilled Sardine", category: "food", icon: "Fish", sell: 8, heal: 35, desc: "Heals 35 HP." },
  { id: "fish-tacos", name: "Fish Tacos", category: "food", icon: "Sandwich", sell: 20, heal: 70, desc: "Heals 70 HP. Food truck favorite." },
  { id: "tuna-melt", name: "Tuna Melt", category: "food", icon: "Sandwich", sell: 45, heal: 110, desc: "Heals 110 HP." },
  { id: "marlin-steak", name: "Marlin Steak", category: "food", icon: "Beef", sell: 95, heal: 170, desc: "Heals 170 HP." },
  { id: "eel-ramen", name: "Abyss Ramen", category: "food", icon: "Soup", sell: 200, heal: 260, desc: "Heals 260 HP." },
  { id: "leviathan-feast", name: "Leviathan Feast", category: "food", icon: "Pizza", sell: 480, heal: 420, desc: "Heals 420 HP. Serves one legend." },

  // ---------- Potions ----------
  { id: "green-smoothie", name: "Green Smoothie", category: "potion", icon: "CupSoda", sell: 15,
    buff: { stat: "speed", mult: 0.10, duration: 180 }, desc: "+10% action speed for 3 min." },
  { id: "chili-shot", name: "Volt Chili Shot", category: "potion", icon: "Zap", sell: 25,
    buff: { stat: "damage", mult: 0.15, duration: 180 }, desc: "+15% combat damage for 3 min." },
  { id: "cold-brew", name: "Triple Cold Brew", category: "potion", icon: "Coffee", sell: 50,
    buff: { stat: "xp", mult: 0.15, duration: 300 }, desc: "+15% all XP for 5 min." },
  { id: "glow-tonic", name: "Glow Tonic", category: "potion", icon: "Sparkles", sell: 110,
    buff: { stat: "loot", mult: 0.25, duration: 300 }, desc: "+25% loot & credits for 5 min." },
  { id: "truffle-elixir", name: "Truffle Elixir", category: "potion", icon: "Droplets", sell: 240,
    buff: { stat: "speed", mult: 0.25, duration: 300 }, desc: "+25% action speed for 5 min." },
  { id: "ambrosia-serum", name: "Ambrosia Serum", category: "potion", icon: "Syringe", sell: 600,
    buff: { stat: "xp", mult: 0.35, duration: 600 }, desc: "+35% all XP for 10 min." },

  // ---------- Heist valuables ----------
  { id: "gold-watch", name: "Gold Watch", category: "loot", icon: "Watch", sell: 60, desc: "Lifted from a suit." },
  { id: "diamond", name: "Diamond", category: "loot", icon: "Gem", sell: 150, desc: "Flawless. Probably hot." },
  { id: "crypto-wallet", name: "Crypto Wallet", category: "loot", icon: "Wallet", sell: 400, desc: "Seed phrase included." },
  { id: "bearer-bonds", name: "Bearer Bonds", category: "loot", icon: "Banknote", sell: 900, desc: "Untraceable. Cash them fast." },
  { id: "alien-tech", name: "Alien Tech", category: "loot", icon: "Satellite", sell: 2000, desc: "Not from this exchange. Not from this planet." },

  // ---------- Weapons: Brawling ----------
  { id: "pipe-wrench", name: "Pipe Wrench", category: "weapon", icon: "Wrench", sell: 40, buy: 100,
    weapon: { damage: 12, speed: 2.6, style: "brawling", levelReq: 1 }, desc: "DMG 12 · 2.6s · Heavy plumbing." },
  { id: "nail-bat", name: "Nail Bat", category: "weapon", icon: "Hammer", sell: 140, buy: 350,
    weapon: { damage: 18, speed: 2.6, style: "brawling", levelReq: 10 }, desc: "DMG 18 · 2.6s · A classic." },
  { id: "shock-baton", name: "Shock Baton", category: "weapon", icon: "Zap", sell: 480, buy: 1200,
    weapon: { damage: 30, speed: 2.4, style: "brawling", levelReq: 25 }, desc: "DMG 30 · 2.4s · 50,000 volts." },
  { id: "chainsaw", name: "Chainsaw", category: "weapon", icon: "Axe", sell: 1600, buy: 4000,
    weapon: { damage: 50, speed: 2.6, style: "brawling", levelReq: 40 }, desc: "DMG 50 · 2.6s · Vrrrm." },
  { id: "plasma-katana", name: "Plasma Katana", category: "weapon", icon: "Sword", sell: 6000, buy: 15000,
    weapon: { damage: 85, speed: 2.2, style: "brawling", levelReq: 60 }, desc: "DMG 85 · 2.2s · Cuts atoms." },
  { id: "graviton-hammer", name: "Graviton Hammer", category: "weapon", icon: "Hammer", sell: 24000, buy: 60000,
    weapon: { damage: 140, speed: 2.8, style: "brawling", levelReq: 80 }, desc: "DMG 140 · 2.8s · Bends gravity." },

  // ---------- Weapons: Marksmanship ----------
  { id: "slingshot", name: "Tactical Slingshot", category: "weapon", icon: "Crosshair", sell: 36, buy: 90,
    weapon: { damage: 9, speed: 2.2, style: "marksmanship", levelReq: 1 }, desc: "DMG 9 · 2.2s · Surprisingly legal." },
  { id: "nail-gun", name: "Nail Gun", category: "weapon", icon: "Crosshair", sell: 128, buy: 320,
    weapon: { damage: 17, speed: 2.2, style: "marksmanship", levelReq: 10 }, desc: "DMG 17 · 2.2s · OSHA approved." },
  { id: "smg", name: "Street SMG", category: "weapon", icon: "Crosshair", sell: 440, buy: 1100,
    weapon: { damage: 28, speed: 2.0, style: "marksmanship", levelReq: 25 }, desc: "DMG 28 · 2.0s · Spray and pray." },
  { id: "assault-rifle", name: "Assault Rifle", category: "weapon", icon: "Crosshair", sell: 1520, buy: 3800,
    weapon: { damage: 48, speed: 2.0, style: "marksmanship", levelReq: 40 }, desc: "DMG 48 · 2.0s · Military surplus." },
  { id: "railgun", name: "Railgun", category: "weapon", icon: "Radar", sell: 5600, buy: 14000,
    weapon: { damage: 82, speed: 1.8, style: "marksmanship", levelReq: 60 }, desc: "DMG 82 · 1.8s · Magnetic diplomacy." },
  { id: "antimatter-rifle", name: "Antimatter Rifle", category: "weapon", icon: "Radar", sell: 22000, buy: 55000,
    weapon: { damage: 135, speed: 1.8, style: "marksmanship", levelReq: 80 }, desc: "DMG 135 · 1.8s · Deletes matter." },

  // ---------- Weapons: Hacking ----------
  { id: "burner-phone", name: "Burner Phone", category: "weapon", icon: "Smartphone", sell: 44, buy: 110,
    weapon: { damage: 11, speed: 3.0, style: "hacking", levelReq: 1 }, desc: "DMG 11 · 3.0s · Script kiddie special." },
  { id: "jailbroken-tablet", name: "Jailbroken Tablet", category: "weapon", icon: "Tablet", sell: 152, buy: 380,
    weapon: { damage: 20, speed: 3.0, style: "hacking", levelReq: 10 }, desc: "DMG 20 · 3.0s · Rooted and dangerous." },
  { id: "cyberdeck", name: "Cyberdeck", category: "weapon", icon: "Terminal", sell: 520, buy: 1300,
    weapon: { damage: 34, speed: 2.8, style: "hacking", levelReq: 25 }, desc: "DMG 34 · 2.8s · Console cowboy certified." },
  { id: "neural-rig", name: "Neural Rig", category: "weapon", icon: "Cpu", sell: 1720, buy: 4300,
    weapon: { damage: 55, speed: 2.8, style: "hacking", levelReq: 40 }, desc: "DMG 55 · 2.8s · Think it, breach it." },
  { id: "quantum-deck", name: "Quantum Deck", category: "weapon", icon: "Cpu", sell: 6400, buy: 16000,
    weapon: { damage: 92, speed: 2.6, style: "hacking", levelReq: 60 }, desc: "DMG 92 · 2.6s · Every encryption, instantly nostalgic." },
  { id: "ai-familiar", name: "AI Familiar", category: "weapon", icon: "Bot", sell: 26000, buy: 65000,
    weapon: { damage: 150, speed: 2.4, style: "hacking", levelReq: 80 }, desc: "DMG 150 · 2.4s · It chose you." },

  // ---------- Armor ----------
  { id: "hoodie", name: "Armored Hoodie", category: "armor", icon: "Shirt", sell: 32, buy: 80,
    armor: { defense: 2, levelReq: 1 }, desc: "DEF 2 · Streetwear with plates." },
  { id: "leather-jacket", name: "Reinforced Leather", category: "armor", icon: "Shirt", sell: 120, buy: 300,
    armor: { defense: 5, levelReq: 10 }, desc: "DEF 5 · Biker bar certified." },
  { id: "riot-gear", name: "Riot Gear", category: "armor", icon: "Shield", sell: 400, buy: 1000,
    armor: { defense: 10, levelReq: 25 }, desc: "DEF 10 · Borrowed from a cop. Permanently." },
  { id: "kevlar-weave", name: "Kevlar Weave", category: "armor", icon: "Shield", sell: 1400, buy: 3500,
    armor: { defense: 16, levelReq: 40 }, desc: "DEF 16 · Business casual ballistic." },
  { id: "nano-armor", name: "Nano Armor", category: "armor", icon: "Shield", sell: 5200, buy: 13000,
    armor: { defense: 25, levelReq: 60 }, desc: "DEF 25 · Self-repairing." },
  { id: "powered-exosuit", name: "Powered Exosuit", category: "armor", icon: "Bot", sell: 20000, buy: 50000,
    armor: { defense: 38, levelReq: 80 }, desc: "DEF 38 · You are the vehicle." },
];

export const ITEM_MAP: Record<string, ItemDef> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

export function itemName(id: string): string {
  return ITEM_MAP[id]?.name ?? id;
}
