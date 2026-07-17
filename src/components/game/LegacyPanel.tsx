import { Button } from "@/components/ui/button";
import {
    Dialog, DialogContent,
    DialogDescription,
    DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useGame } from "@/game/GameContext";
import { LEGACY_UPGRADES, PRESTIGE_LEVEL_REQ } from "@/game/data/legacy";
import { canPrestige, prestigeGain, totalLevel } from "@/game/engine";
import { GameIcon } from "@/game/icons";
import { cn } from "@/lib/utils";

export function LegacyPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { state, dispatch } = useGame();
  const eligible = canPrestige(state);
  const gain = prestigeGain(state);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-amber-500/30 bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-amber-300">Legacy</DialogTitle>
          <DialogDescription>
            {eligible
              ? `Prestige now for +${gain} legacy points. This resets skills, inventory and credits — legacy points and upgrades stay.`
              : `Reach total level ${PRESTIGE_LEVEL_REQ} to unlock prestige. You're at ${totalLevel(state)}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
          <span className="text-sm text-zinc-300">Legacy Points</span>
          <span className="font-mono-num text-lg font-bold text-amber-300">{state.legacyPoints}</span>
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto scrollbar-thin">
          {LEGACY_UPGRADES.map((u) => {
            const owned = state.legacyUpgrades.includes(u.id);
            const afford = state.legacyPoints >= u.cost;
            return (
              <div key={u.id} className={cn("flex items-center gap-3 rounded-lg border p-2.5",
                owned ? "border-emerald-500/40 bg-emerald-500/5" : "border-border bg-zinc-900/40")}>
                <GameIcon name="Sparkles" className={cn("h-4 w-4", owned ? "text-emerald-400" : "text-amber-400")} />
                <div className="flex-1">
                  <div className="text-xs font-semibold text-zinc-100">{u.name}</div>
                  <div className="text-[10px] text-zinc-500">{u.desc}</div>
                </div>
                {owned ? (
                  <GameIcon name="Check" className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Button size="sm" variant="outline" disabled={!afford}
                    className="h-7 shrink-0 text-xs border-amber-500/40 text-amber-300"
                    onClick={() => dispatch({ type: "BUY_LEGACY", upgradeId: u.id })}>
                    {u.cost} pts
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        <Button disabled={!eligible} className="w-full bg-amber-500 font-semibold text-zinc-950 hover:bg-amber-400"
          onClick={() => dispatch({ type: "PRESTIGE" })}>
          Prestige {eligible ? `(+${gain} points)` : ""}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
