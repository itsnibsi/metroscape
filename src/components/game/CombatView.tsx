import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useGame } from "@/game/GameContext";
import { CONTRACT_MAP } from "@/game/data/contracts";
import { ENEMY_MAP, ZONES } from "@/game/data/enemies";
import { ITEM_MAP } from "@/game/data/items";
import {
  combatLevel,
  getDefense, getLevel,
  getWeapon,
  maxHp,
  styleModifier,
} from "@/game/engine";
import { GameIcon } from "@/game/icons";
import type { CombatState, CombatStyle } from "@/game/types";
import { formatNumber } from "@/game/xp";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

const STYLE_ICON: Record<CombatStyle, string> = {
  brawling: "Dumbbell",
  marksmanship: "Crosshair",
  hacking: "Terminal",
};

const STYLE_COLOR: Record<CombatStyle, string> = {
  brawling: "#ef4444",
  marksmanship: "#f97316",
  hacking: "#a855f7",
};

function HpBar({ current, max, color, label }: { current: number; max: number; color: string; label: string }) {
  const pct = Math.max(0, Math.min(100, (current / max) * 100));
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] font-mono-num">
        <span className="text-zinc-400">{label}</span>
        <span style={{ color }}>{Math.max(0, Math.ceil(current))} / {max}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{ width: `${pct}%`, backgroundColor: color, boxShadow: `0 0 12px ${color}88` }}
        />
      </div>
    </div>
  );
}

export function CombatView() {
  const { state, dispatch } = useGame();
  const cl = combatLevel(state);
  const weapon = getWeapon(state);
  const defense = getDefense(state);
  const hp = maxHp(state);
  const combat = state.combat;

  const foods = Object.entries(state.inventory)
    .filter(([id, q]) => q > 0 && ITEM_MAP[id]?.heal)
    .sort((a, b) => (ITEM_MAP[b[0]].heal ?? 0) - (ITEM_MAP[a[0]].heal ?? 0));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-rose-500/30 bg-rose-500/5 px-3 py-2">
        <div className="flex items-center gap-2">
          <GameIcon name="Flame" className="h-4 w-4 text-rose-400" />
          <div className="text-xs">
            <span className="font-semibold text-rose-300">Hot Zone</span>
            <span className="ml-2 text-zinc-500">+50% enemy damage · 2× credits &amp; drop chance</span>
          </div>
        </div>
        <Switch
          checked={state.combatSettings.hotZone}
          onCheckedChange={(v) => dispatch({ type: "SET_COMBAT_SETTINGS", settings: { hotZone: v } })}
          disabled={!!combat}
        />
      </div>

      {/* loadout summary */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-card/60 p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Weapon</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold" style={{ color: STYLE_COLOR[weapon.style] }}>
            <GameIcon name={STYLE_ICON[weapon.style]} className="h-4 w-4" />
            <span className="truncate">{weapon.name}</span>
          </div>
          <div className="mt-0.5 text-[11px] font-mono-num text-zinc-400">
            {weapon.damage} dmg · {weapon.speed}s
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card/60 p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Armor</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-sky-300">
            <GameIcon name={state.armor ? ITEM_MAP[state.armor].icon : "Shirt"} className="h-4 w-4" />
            <span className="truncate">{state.armor ? ITEM_MAP[state.armor].name : "None"}</span>
          </div>
          <div className="mt-0.5 text-[11px] font-mono-num text-zinc-400">{defense} def</div>
        </div>
        <div className="rounded-lg border border-border bg-card/60 p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Max HP</div>
          <div className="mt-0.5 text-sm font-semibold text-rose-400">{hp}</div>
          <div className="mt-0.5 text-[11px] font-mono-num text-zinc-400">Vitality {getLevel(state, "vitality")}</div>
        </div>
        <div className="rounded-lg border border-border bg-card/60 p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Combat Level</div>
          <div className="mt-0.5 text-sm font-semibold text-amber-300">{cl}</div>
          <div className="mt-0.5 text-[11px] font-mono-num text-zinc-400">Kills: {formatNumber(state.stats.kills)}</div>
        </div>
      </div>

      {/* active contract */}
      {state.contract && (
        <ContractBanner id={state.contract.id} progress={state.contract.progress} />
      )}

      {/* active fight */}
      {combat && <FightPanel foods={foods} />}

      {/* zones */}
      <div className="space-y-3">
        {ZONES.map((zone) => {
          const locked = cl < zone.levelReq;
          return (
            <div key={zone.id} className={cn("rounded-xl border border-border bg-card/50 p-3", locked && "opacity-50")}>
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <span className="font-display text-sm font-bold tracking-wide text-zinc-100">{zone.name}</span>
                  <span className="ml-2 text-[11px] text-muted-foreground">{zone.desc}</span>
                </div>
                <span className={cn("rounded px-1.5 py-0.5 font-mono-num text-[10px] font-semibold",
                  locked ? "bg-zinc-800 text-zinc-500" : "bg-emerald-500/10 text-emerald-400")}>
                  {locked && <GameIcon name="Lock" className="mr-1 inline h-2.5 w-2.5" />}
                  CB {zone.levelReq}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {zone.enemies.map((eid) => {
                  const e = ENEMY_MAP[eid];
                  const isFighting = combat?.enemyId === eid;
                  const mod = styleModifier(weapon.style, e.style);
                  return (
                    <div
                      key={eid}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border p-2.5",
                        isFighting ? "border-rose-500/50 bg-rose-500/5" : "border-border/70 bg-zinc-900/40"
                      )}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800">
                        <GameIcon name={e.level >= 88 ? "Ghost" : e.style === "hacking" ? "Cpu" : "Siren"} className="h-4.5 w-4.5 text-zinc-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[13px] font-semibold text-zinc-100">{e.name}</span>
                          <GameIcon name={STYLE_ICON[e.style]} className="h-3 w-3 shrink-0" style={{ color: STYLE_COLOR[e.style] }} />
                          {mod > 1 && <span className="text-[9px] font-bold text-emerald-400">+15%</span>}
                          {mod < 1 && <span className="text-[9px] font-bold text-rose-400">-10%</span>}
                        </div>
                        <div className="mt-0.5 text-[10px] font-mono-num text-zinc-500">
                          Lv {e.level} · {e.hp} HP · {e.damage} dmg · {e.credits[0]}–{e.credits[1]}cr
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {e.drops.map((d) => (
                            <span key={d.item} className="inline-flex items-center gap-0.5 rounded bg-zinc-800/80 px-1 py-0.5 text-[9px] text-zinc-400">
                              <GameIcon name={ITEM_MAP[d.item]?.icon ?? "Package"} className="h-2.5 w-2.5" />
                              {Math.round(d.chance * 100)}%
                            </span>
                          ))}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        disabled={locked}
                        variant={isFighting ? "destructive" : "outline"}
                        className={cn("shrink-0", !isFighting && !locked && "border-rose-500/40 text-rose-300 hover:bg-rose-500/10")}
                        onClick={() =>
                          dispatch(isFighting ? { type: "FLEE" } : { type: "START_COMBAT", enemyId: eid })
                        }
                      >
                        {isFighting ? "Flee" : "Fight"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ContractBanner({ id, progress }: { id: string; progress: number }) {
  const c = CONTRACT_MAP[id];
  if (!c) return null;
  const enemy = ENEMY_MAP[c.enemy];
  return (
    <div className="flex items-center gap-3 rounded-lg border border-yellow-500/40 bg-yellow-500/5 px-3 py-2">
      <GameIcon name="ScrollText" className="h-4 w-4 shrink-0 text-yellow-400" />
      <div className="flex-1 text-xs">
        <span className="font-semibold text-yellow-300">{c.name}:</span>{" "}
        <span className="text-zinc-300">
          eliminate {c.count}× {enemy?.name} — {progress}/{c.count}
        </span>
      </div>
      <div className="w-24">
        <Progress value={(progress / c.count) * 100} className="h-1.5 bg-zinc-800 [&>div]:bg-yellow-400" />
      </div>
    </div>
  );
}

interface Floater { id: number; text: string; who: "player" | "enemy" }

function useDamageFloaters(lastHit: CombatState["lastHit"]) {
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const seen = useRef(0);
  useEffect(() => {
    if (!lastHit) return;
    const id = lastHit.ts;
    if (id === seen.current) return;
    seen.current = id;
    setFloaters((f) => [...f, { id, text: `-${lastHit.amount}`, who: lastHit.who }]);
    const t = setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 900);
    return () => clearTimeout(t);
  }, [lastHit]);
  return floaters;
}

function FightPanel({ foods }: { foods: [string, number][] }) {
  const { state, dispatch } = useGame();
  const combat = state.combat!;
  const enemy = ENEMY_MAP[combat.enemyId];
  const hp = maxHp(state);
  const weapon = getWeapon(state);
  const floaters = useDamageFloaters(combat.lastHit);

  return (
    <div className="rounded-xl border border-rose-500/40 bg-gradient-to-b from-rose-500/10 to-transparent p-4 shadow-[0_0_40px_rgba(244,63,94,0.08)]">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-display text-sm font-bold uppercase tracking-widest text-rose-300">
          {combat.respawnIn > 0 ? "Target down — respawning" : "In combat"}
        </span>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <GameIcon name="Soup" className="h-3.5 w-3.5" />
            Auto-eat
            <Switch
              checked={combat.autoEat}
              onCheckedChange={() => dispatch({ type: "TOGGLE_AUTOEAT" })}
              className="scale-75"
            />
          </label>
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            Eat below {Math.round(state.combatSettings.autoEatThreshold * 100)}%
            <Slider
              value={[state.combatSettings.autoEatThreshold * 100]}
              min={10} max={80} step={5}
              className="w-16"
              onValueChange={([v]) => dispatch({ type: "SET_COMBAT_SETTINGS", settings: { autoEatThreshold: v / 100 } })}
            />
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            Flee below {state.combatSettings.fleeAtPct || "off"}{state.combatSettings.fleeAtPct ? "%" : ""}
            <Slider
              value={[state.combatSettings.fleeAtPct]}
              min={0} max={50} step={5}
              className="w-16"
              onValueChange={([v]) => dispatch({ type: "SET_COMBAT_SETTINGS", settings: { fleeAtPct: v } })}
            />
          </div>
          <Button size="sm" variant="outline" className="h-7 border-zinc-600 text-xs" onClick={() => dispatch({ type: "FLEE" })}>
            Flee
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="relative">
            {floaters.filter((f) => f.who === "player").map((f) => (
              <span key={f.id} className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 text-sm font-bold text-rose-400 animate-float-up">
                {f.text}
              </span>
            ))}
            <div className="flex items-center gap-2">
              <GameIcon name="Heart" className="h-4 w-4 text-rose-400" />
              <span className="text-sm font-semibold text-zinc-100">You</span>
              <span className="text-[10px] text-zinc-500">{weapon.name}</span>
            </div>
          </div>
          <HpBar current={combat.playerHp} max={hp} color="#f43f5e" label="HP" />
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-cyan-400 transition-none"
              style={{ width: `${Math.min(100, (combat.playerProgress / weapon.speed) * 100)}%` }}
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <GameIcon name={STYLE_ICON[enemy.style]} className="h-4 w-4" style={{ color: STYLE_COLOR[enemy.style] }} />
            <span className="text-sm font-semibold text-zinc-100">{enemy.name}</span>
            <span className="text-[10px] text-zinc-500">Lv {enemy.level}</span>
          </div>
          <HpBar current={combat.enemyHp} max={enemy.hp} color="#f97316" label="HP" />
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-orange-400 transition-none"
              style={{ width: `${Math.min(100, (combat.enemyProgress / enemy.speed) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* food bar */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-rose-500/20 pt-3">
        <span className="text-[10px] uppercase tracking-wider text-zinc-500">Eat:</span>
        {foods.length === 0 && (
          <span className="text-[11px] text-zinc-500">No food! Cook something or buy noodles from the shop.</span>
        )}
        {foods.map(([id, qty]) => {
          const def = ITEM_MAP[id];
          return (
            <button
              key={id}
              onClick={() => dispatch({ type: "EAT", itemId: id })}
              className="flex items-center gap-1 rounded-md border border-border bg-zinc-900/70 px-2 py-1 text-[11px] text-zinc-300 transition-colors hover:border-emerald-500/50 hover:text-emerald-300"
            >
              <GameIcon name={def.icon} className="h-3.5 w-3.5 text-emerald-400" />
              {def.name}
              <span className="font-mono-num text-emerald-400">+{def.heal}</span>
              <span className="font-mono-num text-zinc-500">×{qty}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
