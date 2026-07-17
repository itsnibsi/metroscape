import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGame } from "@/game/GameContext";
import { ITEM_MAP, ITEMS } from "@/game/data/items";
import { SKILL_MAP } from "@/game/data/skills";
import {
  combatLevel,
  getDefense,
  getLevel,
  getWeapon,
  sellPrice,
  totalLevel,
} from "@/game/engine";
import { GameIcon } from "@/game/icons";
import type { ItemDef } from "@/game/types";
import { formatNumber, levelForXp } from "@/game/xp";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
import { toast } from "sonner";
// ---------------- Backpack ----------------

function Backpack() {
  const { state, dispatch } = useGame();
  const [selected, setSelected] = useState<string | null>(null);

  const entries = Object.entries(state.inventory)
    .filter(([, q]) => q > 0)
    .sort((a, b) => (ITEM_MAP[a[0]]?.name ?? "").localeCompare(ITEM_MAP[b[0]]?.name ?? ""));

  const sel: ItemDef | null = selected ? ITEM_MAP[selected] ?? null : null;
  const selQty = selected ? state.inventory[selected] ?? 0 : 0;

  return (
    <div className="flex h-full flex-col">
      <div className="grid flex-1 auto-rows-min grid-cols-5 gap-1.5 overflow-y-auto scrollbar-thin p-1">
        {entries.map(([id, qty]) => {
          const def = ITEM_MAP[id];
          if (!def) return null;
          return (
            <button
              key={id}
              onClick={() => setSelected(id === selected ? null : id)}
              className={cn(
                "relative flex aspect-square items-center justify-center rounded-lg border transition-all",
                id === selected
                  ? "border-cyan-400/70 bg-cyan-400/10"
                  : "border-border/60 bg-zinc-900/60 hover:border-zinc-600"
              )}
              title={def.name}
            >
              <GameIcon name={def.icon} className="h-5 w-5 text-zinc-300" />
              <span className="absolute bottom-0.5 right-1 font-mono-num text-[9px] font-semibold text-amber-300">
                {formatNumber(qty)}
              </span>
            </button>
          );
        })}
        {entries.length === 0 && (
          <div className="col-span-5 py-8 text-center text-xs text-muted-foreground">
            Empty. Go gather something.
          </div>
        )}
      </div>

      {/* detail / actions */}
      {sel && selQty > 0 && (
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2">
            <GameIcon name={sel.icon} className="h-5 w-5 text-zinc-200" />
            <div className="flex-1">
              <div className="text-sm font-semibold text-zinc-100">{sel.name}</div>
              <div className="text-[10px] text-muted-foreground">{sel.desc}</div>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sel.weapon || sel.armor ? (
              <Button size="sm" className="h-7 text-xs" onClick={() => dispatch({ type: "EQUIP", itemId: sel.id })}>
                <GameIcon name="Swords" className="mr-1 h-3 w-3" /> Equip
              </Button>
            ) : null}
            {sel.buff && (
              <Button size="sm" className="h-7 text-xs" onClick={() => { dispatch({ type: "DRINK", itemId: sel.id }); }}>
                <GameIcon name="Pill" className="mr-1 h-3 w-3" /> Drink
              </Button>
            )}
            {sel.heal && !state.combat && (
              <span className="self-center text-[10px] text-zinc-500">Usable in combat (+{sel.heal} HP)</span>
            )}
            <Button
              size="sm" variant="outline" className="h-7 text-xs"
              onClick={() => dispatch({ type: "SELL", itemId: sel.id, qty: 1 })}
            >
              Sell 1 ({formatNumber(sellPrice(state, sel.id))}cr)
            </Button>
          {(() => {
            const guarded = sel.category === "weapon" || sel.category === "armor" || sel.category === "loot";
            const sellAllBtn = (
              <Button size="sm" variant="outline" className="h-7 text-xs text-amber-300">
                Sell all ({formatNumber(sellPrice(state, sel.id) * selQty)}cr)
              </Button>
            );
            if (!guarded) {
              return (
                <Button
                  size="sm" variant="outline" className="h-7 text-xs text-amber-300"
                  onClick={() => dispatch({ type: "SELL", itemId: sel.id, qty: selQty })}
                >
                  Sell all ({formatNumber(sellPrice(state, sel.id) * selQty)}cr)
                </Button>
              );
            }
            return (
              <AlertDialog>
                <AlertDialogTrigger asChild>{sellAllBtn}</AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Sell {selQty}× {sel.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This is worth {formatNumber(sellPrice(state, sel.id) * selQty)} credits. There's no buyback.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => dispatch({ type: "SELL", itemId: sel.id, qty: selQty })}>
                      Sell
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            );
          })()}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------- Shop ----------------

function Shop() {
  const { state, dispatch } = useGame();
  const [tab, setTab] = useState<"all" | "weapon" | "armor" | "supplies">("all");
  const weapon = getWeapon(state);
  const defense = getDefense(state);

  const stock = ITEMS.filter((i) => i.buy !== undefined).filter((i) =>
    tab === "all" ? true : tab === "supplies" ? i.category === "food" || i.category === "potion" : i.category === tab
  );

  const equippedIds = [state.weapon, state.armor];

  return (
    <div className="flex h-full flex-col">
      <div className="flex gap-1 p-2">
        {(["all", "weapon", "armor", "supplies"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors",
              tab === t ? "bg-cyan-500/15 text-cyan-300" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="flex-1 space-y-1.5 overflow-y-auto scrollbar-thin px-2 pb-2">
        {stock.map((item) => {
          const owned = equippedIds.includes(item.id);
          const styleLvl = item.weapon ? getLevel(state, item.weapon.style) : item.armor ? getLevel(state, "vitality") : 99;
          const reqLvl = item.weapon?.levelReq ?? item.armor?.levelReq ?? 0;
          const meetsReq = styleLvl >= reqLvl;
          const afford = state.credits >= (item.buy ?? 0);
          const currentStat = item.weapon ? weapon.damage : item.armor ? defense : null;
          const itemStat = item.weapon?.damage ?? item.armor?.defense ?? null;
          const isUpgrade = itemStat !== null && currentStat !== null && itemStat > currentStat;
          return (
            <div key={item.id} className="flex items-center gap-2.5 rounded-lg border border-border/70 bg-zinc-900/40 p-2">
              <GameIcon name={item.icon} className="h-5 w-5 shrink-0 text-zinc-300" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-zinc-100">{item.name}</span>
                  {owned && <span className="rounded bg-emerald-500/15 px-1 text-[8px] font-bold text-emerald-400">EQUIPPED</span>}
                  {isUpgrade && !owned && <span className="rounded bg-cyan-500/15 px-1 text-[8px] font-bold text-cyan-300">UPGRADE</span>}
                </div>
                <div className="text-[10px] text-zinc-500">
                  {item.desc}
                  {reqLvl > 1 && (
                    <span className={cn("ml-1", meetsReq ? "text-zinc-500" : "text-rose-400")}>
                      · req {item.weapon ? SKILL_MAP[item.weapon.style].name : "Vitality"} {reqLvl}
                    </span>
                  )}
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                className={cn(
                  "h-7 shrink-0 font-mono-num text-[11px]",
                  afford && meetsReq ? "border-amber-500/40 text-amber-300 hover:bg-amber-500/10" : "opacity-50"
                )}
                disabled={!afford || !meetsReq}
                onClick={() => {
                  dispatch({ type: "BUY", itemId: item.id });
                  toast.success(`Bought ${item.name}`, { duration: 1500 });
                }}
              >
                {formatNumber(item.buy ?? 0)}cr
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------- Stats ----------------

function Stats() {
  const { state } = useGame();
  const totalXp = Object.values(state.xp).reduce((a, b) => a + b, 0);
  const hours = (Date.now() - state.stats.startedAt) / 3600000;

  const rows: [string, string][] = [
    ["Total level", String(totalLevel(state))],
    ["Total XP", formatNumber(totalXp)],
    ["Combat level", String(combatLevel(state))],
    ["Actions completed", formatNumber(state.stats.actions)],
    ["Enemies defeated", formatNumber(state.stats.kills)],
    ["Knockouts", String(state.stats.deaths)],
    ["Items gathered", formatNumber(state.stats.itemsGathered)],
    ["Credits earned", formatNumber(state.stats.creditsEarned)],
    ["Days in the city", hours < 24 ? `${(hours * 24).toFixed(1)} hrs` : `${hours.toFixed(1)} days`],
  ];

  const topSkills = useMemo(
    () =>
      (Object.entries(state.xp) as [keyof typeof state.xp, number][])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5),
    [state.xp]
  );

  return (
    <div className="h-full space-y-3 overflow-y-auto scrollbar-thin p-3">
      <div>
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Career
        </div>
        <div className="space-y-1">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between text-xs">
              <span className="text-zinc-500">{k}</span>
              <span className="font-mono-num text-zinc-200">{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Top Skills
        </div>
        <div className="space-y-1.5">
          {topSkills.map(([id, xp]) => {
            const skill = SKILL_MAP[id];
            return (
              <div key={id} className="flex items-center gap-2 text-xs">
                <GameIcon name={skill.icon} className="h-3.5 w-3.5" style={{ color: skill.color }} />
                <span className="flex-1 text-zinc-400">{skill.name}</span>
                <span className="font-mono-num text-zinc-200">{levelForXp(xp)}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-zinc-900/40 p-2.5 text-[10px] leading-relaxed text-zinc-500">
        <GameIcon name="Info" className="mr-1 inline h-3 w-3" />
        Progress saves automatically. You keep gathering while away (up to 12h) as long as an action
        or your drones were running when you left.
      </div>
    </div>
  );
}

// ---------------- container ----------------

export function SidePanel() {
  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-border bg-card/40">
      <Tabs defaultValue="backpack" className="flex h-full flex-col">
        <TabsList className="mx-2 mt-2 grid grid-cols-3 bg-zinc-900/60">
          <TabsTrigger value="backpack" className="text-xs">
            <GameIcon name="Package" className="mr-1 h-3.5 w-3.5" /> Pack
          </TabsTrigger>
          <TabsTrigger value="shop" className="text-xs">
            <GameIcon name="Store" className="mr-1 h-3.5 w-3.5" /> Shop
          </TabsTrigger>
          <TabsTrigger value="stats" className="text-xs">
            <GameIcon name="BarChart3" className="mr-1 h-3.5 w-3.5" /> Stats
          </TabsTrigger>
        </TabsList>
        <TabsContent value="backpack" className="mt-0 flex-1 overflow-hidden">
          <Backpack />
        </TabsContent>
        <TabsContent value="shop" className="mt-0 flex-1 overflow-hidden">
          <Shop />
        </TabsContent>
        <TabsContent value="stats" className="mt-0 flex-1 overflow-hidden">
          <Stats />
        </TabsContent>
      </Tabs>
    </aside>
  );
}
