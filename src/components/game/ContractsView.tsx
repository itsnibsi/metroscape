import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useGame } from "@/game/GameContext";
import { CONTRACTS, CONTRACT_MAP } from "@/game/data/contracts";
import { ENEMY_MAP } from "@/game/data/enemies";
import { getLevel } from "@/game/engine";
import { GameIcon } from "@/game/icons";
import { ZONE_MAP } from "@/game/state";
import { formatNumber } from "@/game/xp";
import { cn } from "@/lib/utils";

export function ContractsView() {
  const { state, dispatch } = useGame();
  const lvl = getLevel(state, "contracts");

  return (
    <div className="space-y-2">
      <p className="mb-3 text-xs text-muted-foreground">
        The syndicate pays for results. Accept a contract, then go eliminate the target — kills count automatically.
        Contract XP scales fast and the payouts are real.
      </p>
      {CONTRACTS.map((c) => {
        const locked = lvl < c.levelReq;
        const active = state.contract?.id === c.id;
        const enemy = ENEMY_MAP[c.enemy];
        return (
          <div
            key={c.id}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3",
              active
                ? "border-yellow-500/50 bg-yellow-500/5"
                : locked
                  ? "border-border/50 bg-card/30 opacity-50"
                  : "border-border bg-card/60"
            )}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-yellow-500/10">
              <GameIcon name="ScrollText" className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-semibold text-zinc-100">{c.name}</span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono-num text-[9px] text-zinc-400">
                  Lv {c.levelReq}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                Eliminate {c.count}× {enemy?.name ?? c.enemy}
              </div>
              <div className="mt-1 flex gap-3 text-[10px] font-mono-num">
                <span className="text-amber-300">+{formatNumber(c.credits)}cr</span>
                <span className="text-emerald-400">+{formatNumber(c.xp)} XP</span>
              </div>
              {active && (
                <div className="mt-2 max-w-xs">
                  <Progress value={(state.contract!.progress / c.count) * 100} className="h-1.5 bg-zinc-800 [&>div]:bg-yellow-400" />
                  <div className="mt-0.5 text-[10px] font-mono-num text-yellow-300">
                    {state.contract!.progress} / {c.count}
                  </div>
                </div>
              )}
            </div>
            {active ? (
              <Button size="sm" variant="outline" className="border-zinc-600" onClick={() => dispatch({ type: "ABANDON_CONTRACT" })}>
                Abandon
              </Button>
            ) : (
              <Button
                size="sm"
                disabled={locked}
                variant="outline"
                className="border-yellow-500/40 text-yellow-300 hover:bg-yellow-500/10"
                onClick={() => dispatch({ type: "ACCEPT_CONTRACT", contractId: c.id })}
              >
                {locked ? <GameIcon name="Lock" className="h-3.5 w-3.5" /> : state.contract ? "Swap" : "Accept"}
              </Button>
            )}
          </div>
        );
      })}
      {state.contract && (
        <ActiveContractHint enemyId={CONTRACT_MAP[state.contract.id]?.enemy} />
      )}
    </div>
  );
}

function ActiveContractHint({ enemyId }: { enemyId?: string }) {
  if (!enemyId) return null;
  const e = ENEMY_MAP[enemyId];
  if (!e) return null;
  const zone = ZONE_MAP[e.zone];
  return (
    <p className="pt-2 text-[11px] text-zinc-500">
      <GameIcon name="Info" className="mr-1 inline h-3 w-3" />
      Target location: <span className="text-zinc-300">{zone?.name ?? e.zone}</span> — find it in any combat skill view.
    </p>
  );
}
