import { useGame } from "@/game/GameContext";
import { ITEM_MAP } from "@/game/data/items";
import { SKILL_MAP } from "@/game/data/skills";
import { formatNumber, formatDuration } from "@/game/xp";
import { GameIcon } from "@/game/icons";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function OfflineModal() {
  const { offlineReport, dismissOffline } = useGame();
  if (!offlineReport) return null;
  const r = offlineReport;

  return (
    <Dialog open onOpenChange={(o) => !o && dismissOffline()}>
      <DialogContent className="max-w-md border-cyan-500/30 bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            <span className="text-cyan-300">Welcome back</span> to the city
          </DialogTitle>
          <DialogDescription>
            You were away for {formatDuration(r.elapsedSec * 1000)}
            {r.capped && " (capped at 12h)"}. Your crew kept working.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-72 space-y-3 overflow-y-auto scrollbar-thin py-1">
          {r.actionName && r.completions > 0 && (
            <div className="rounded-lg border border-border bg-zinc-900/50 p-3 text-sm">
              <span className="text-zinc-300 font-semibold">{r.actionName}</span>
              <span className="ml-2 font-mono-num text-cyan-300">×{formatNumber(r.completions)}</span>
            </div>
          )}
          {r.droneCompletions > 0 && (
            <div className="rounded-lg border border-indigo-400/30 bg-indigo-400/5 p-3 text-sm">
              <GameIcon name="Bot" className="mr-1 inline h-4 w-4 text-indigo-300" />
              <span className="text-zinc-300 font-semibold">Drones</span>
              <span className="ml-2 font-mono-num text-indigo-300">×{formatNumber(r.droneCompletions)} runs</span>
            </div>
          )}

          {r.items.length > 0 && (
            <div>
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Collected
              </div>
              <div className="flex flex-wrap gap-1.5">
                {r.items.slice(0, 24).map(({ id, qty }) => {
                  const def = ITEM_MAP[id];
                  return (
                    <span key={id} className="inline-flex items-center gap-1 rounded-md bg-zinc-800/80 px-2 py-1 text-[11px] text-zinc-300">
                      <GameIcon name={def?.icon ?? "Package"} className="h-3.5 w-3.5 text-zinc-400" />
                      {def?.name ?? id}
                      <span className="font-mono-num text-amber-300">×{formatNumber(qty)}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {r.credits > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <GameIcon name="Coins" className="h-4 w-4 text-amber-400" />
              <span className="font-mono-num text-amber-300">+{formatNumber(r.credits)} credits</span>
            </div>
          )}

          {r.xpGains.length > 0 && (
            <div>
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                XP Gained
              </div>
              <div className="space-y-1">
                {r.xpGains.slice(0, 8).map((g) => {
                  const skill = SKILL_MAP[g.skill];
                  return (
                    <div key={g.skill} className="flex items-center gap-2 text-xs">
                      <GameIcon name={skill.icon} className="h-3.5 w-3.5" style={{ color: skill.color }} />
                      <span className="w-24 text-zinc-400">{skill.name}</span>
                      <span className="font-mono-num text-emerald-400">+{formatNumber(g.after - g.before)}</span>
                      {g.afterLvl > g.beforeLvl && (
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-amber-300">
                          {g.beforeLvl} → {g.afterLvl}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <Button onClick={dismissOffline} className="mt-2 w-full bg-cyan-500 font-semibold text-zinc-950 hover:bg-cyan-400">
          Back to the grind
        </Button>
      </DialogContent>
    </Dialog>
  );
}
