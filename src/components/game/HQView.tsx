import { useGame } from "@/game/GameContext";
import { UPGRADES } from "@/game/data/upgrades";
import { ITEM_MAP } from "@/game/data/items";
import { getLevel, countItem } from "@/game/engine";
import { GameIcon } from "@/game/icons";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/game/xp";
import { cn } from "@/lib/utils";

export function HQView() {
  const { state, dispatch } = useGame();
  const conLvl = getLevel(state, "construction");

  return (
    <div className="space-y-2">
      <p className="mb-3 text-xs text-muted-foreground">
        Your headquarters. Each upgrade is built once and grants a permanent bonus.
        Building also grants big Construction XP.
      </p>
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {UPGRADES.map((u) => {
          const built = state.upgrades.includes(u.id);
          const locked = conLvl < u.levelReq;
          const canAfford = state.credits >= u.credits && u.materials.every((m) => countItem(state, m.item) >= m.qty);
          return (
            <div
              key={u.id}
              className={cn(
                "rounded-xl border p-3",
                built
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : locked
                    ? "border-border/50 bg-card/30 opacity-55"
                    : "border-border bg-card/60"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GameIcon
                    name="Building2"
                    className={cn("h-4 w-4", built ? "text-emerald-400" : "text-amber-400")}
                  />
                  <span className="font-display text-sm font-semibold text-zinc-100">{u.name}</span>
                </div>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-num text-[9px] text-zinc-400">
                  Lv {u.levelReq}
                </span>
              </div>
              <div className="mt-1 text-[11px] font-medium text-cyan-300">{u.desc}</div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-mono-num">
                <span className={cn("flex items-center gap-1", state.credits >= u.credits ? "text-amber-300" : "text-rose-400")}>
                  <GameIcon name="Coins" className="h-3 w-3" />
                  {formatNumber(u.credits)}
                </span>
                {u.materials.map((m) => {
                  const have = countItem(state, m.item);
                  const def = ITEM_MAP[m.item];
                  return (
                    <span
                      key={m.item}
                      className={cn(
                        "flex items-center gap-1 rounded bg-zinc-800/70 px-1.5 py-0.5",
                        have >= m.qty ? "text-zinc-300" : "text-rose-400"
                      )}
                    >
                      <GameIcon name={def?.icon ?? "Package"} className="h-3 w-3" />
                      {def?.name} {have}/{m.qty}
                    </span>
                  );
                })}
                <span className="text-emerald-400">+{formatNumber(u.xp)} XP</span>
              </div>
              <div className="mt-2.5">
                {built ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <GameIcon name="Check" className="h-3.5 w-3.5" /> Built — active
                  </span>
                ) : (
                  <Button
                    size="sm"
                    className="h-7 text-xs"
                    disabled={locked || !canAfford}
                    onClick={() => dispatch({ type: "BUILD", upgradeId: u.id })}
                  >
                    {locked ? <GameIcon name="Lock" className="mr-1 h-3 w-3" /> : null}
                    {locked ? `Requires Construction ${u.levelReq}` : canAfford ? "Build" : "Missing resources"}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
