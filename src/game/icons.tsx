import {
  Heart, Dumbbell, Crosshair, Terminal, ScrollText, Recycle, Pickaxe, Fish, Sprout,
  ChefHat, Cog, Printer, FlaskConical, Building2, Footprints, VenetianMask, Bot,
  Wrench, Cable, Layers, Hexagon, Rocket, Mountain, Battery, Shield, Radiation, Moon,
  FishSymbol, Salad, Zap, Coffee, Sparkles, Gem, Crown, Atom, Box, Cpu, Soup, Sandwich,
  Beef, Pizza, CupSoda, Droplets, Syringe, Watch, Wallet, Banknote, Satellite, Hammer,
  Axe, Sword, Smartphone, Tablet, Radar, Shirt, Package, Coins, Store, BarChart3,
  Swords, Play, Square, Lock, Volume2, VolumeX, RotateCcw, Target, ChevronRight,
  Check, X, Info, Trophy, Skull, Timer, TrendingUp, Landmark, CircleDollarSign,
  Activity, Siren, Ghost, Plane, Award, MapPin, Pill, Warehouse, Flame, Star,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Heart, Dumbbell, Crosshair, Terminal, ScrollText, Recycle, Pickaxe, Fish, Sprout,
  ChefHat, Cog, Printer, FlaskConical, Building2, Footprints, VenetianMask, Bot,
  Wrench, Cable, Layers, Hexagon, Rocket, Mountain, Battery, Shield, Radiation, Moon,
  FishSymbol, Salad, Zap, Coffee, Sparkles, Gem, Crown, Atom, Box, Cpu, Soup, Sandwich,
  Beef, Pizza, CupSoda, Droplets, Syringe, Watch, Wallet, Banknote, Satellite, Hammer,
  Axe, Sword, Smartphone, Tablet, Radar, Shirt, Package, Coins, Store, BarChart3,
  Swords, Play, Square, Lock, Volume2, VolumeX, RotateCcw, Target, ChevronRight,
  Check, X, Info, Trophy, Skull, Timer, TrendingUp, Landmark, CircleDollarSign,
  Activity, Siren, Ghost, Plane, Award, MapPin, Pill, Warehouse, Flame, Star,
};

export function GameIcon({ name, className, style }: { name: string; className?: string; style?: React.CSSProperties }) {
  const Icon = ICONS[name] ?? Package;
  return <Icon className={className} style={style} />;
}
