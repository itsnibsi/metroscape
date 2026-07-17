import { Button } from "@/components/ui/button";
import {
    Dialog, DialogContent,
    DialogDescription,
    DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useGame } from "@/game/GameContext";
import {
    ACHIEVEMENTS, ACHIEVEMENT_CATEGORY_LABELS, ACHIEVEMENT_CATEGORY_ORDER,
} from "@/game/data/achievements";
import { GameIcon } from "@/game/icons";
import { cn } from "@/lib/utils";

export function AchievementsPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { state, dispatch } = useGame();
  const unlockedCount = state.unlockedTitles.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-yellow-500/30 bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-yellow-300">Achievements</DialogTitle>
          <DialogDescription>
            {unlockedCount} / {ACHIEVEMENTS.length} unlocked. Pick a title to display next to your name.
          </DialogDescription>
        </DialogHeader>

        {state.activeTitle && (
          <div className="flex items-center justify-between rounded-lg border border-yellow-500/30 bg-yellow-500/5 px-3 py-2">
            <span className="text-xs text-zinc-300">
              Current title: <span className="font-semibold text-yellow-300">
                {ACHIEVEMENTS.find((a) => a.id === state.activeTitle)?.title}
              </span>
            </span>
            <Button size="sm" variant="ghost" className="h-6 text-[10px] text-zinc-500" onClick={() => dispatch({ type: "SET_TITLE", titleId: null })}>
              Clear
            </Button>
          </div>
        )}

        <div className="max-h-96 space-y-4 overflow-y-auto scrollbar-thin pr-1">
          {ACHIEVEMENT_CATEGORY_ORDER.map((cat) => {
            const items = ACHIEVEMENTS.filter((a) => a.category === cat);
            if (items.length === 0) return null;
            return (
              <div key={cat}>
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  {ACHIEVEMENT_CATEGORY_LABELS[cat]}
                </div>
                <div className="space-y-1.5">
                  {items.map((a) => {
                    const unlocked = state.unlockedTitles.includes(a.id);
                    const active = state.activeTitle === a.id;
                    return (
                      <button
                        key={a.id}
                        disabled={!unlocked}
                        onClick={() => dispatch({ type: "SET_TITLE", titleId: active ? null : a.id })}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition-colors",
                          unlocked
                            ? active
                              ? "border-yellow-500/60 bg-yellow-500/10"
                              : "border-emerald-500/30 bg-emerald-500/5 hover:border-yellow-500/40"
                            : "cursor-not-allowed border-border/50 bg-card/30 opacity-50"
                        )}
                      >
                        <GameIcon
                          name={unlocked ? "Award" : "Lock"}
                          className={cn("h-4 w-4 shrink-0", unlocked ? "text-yellow-400" : "text-zinc-600")}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-100">
                            {a.name}
                            {unlocked && (
                              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-normal text-yellow-300">
                                "{a.title}"
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-zinc-500">{a.desc}</div>
                        </div>
                        {active && <GameIcon name="Check" className="h-4 w-4 shrink-0 text-yellow-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
