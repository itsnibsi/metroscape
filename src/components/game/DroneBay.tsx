import { Progress } from "@/components/ui/progress";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useGame } from "@/game/GameContext";
import { ACTION_MAP, DRONE_ACTIONS } from "@/game/data/actions";
import { SKILL_MAP } from "@/game/data/skills";
import { droneSlotCount, getLevel } from "@/game/engine";
import { GameIcon } from "@/game/icons";
import { cn } from "@/lib/utils";

export function DroneBay() {
  const { state, dispatch } = useGame();
  const droneLvl = getLevel(state, "drones");
  const slots = droneSlotCount(state);
  const nextSlotAt = droneLvl >= 75 ? null : (Math.floor(droneLvl / 25) + 1) * 25;

  const available = DRONE_ACTIONS.filter((a) => a.levelReq <= getLevel(state, a.skill));

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-indigo-400/30 bg-indigo-400/5 p-3 text-xs text-zinc-300">
        <GameIcon name="Info" className="mr-1 inline h-3.5 w-3.5 text-indigo-300" />
        Drones run gathering jobs in parallel with you — at <span className="text-indigo-300 font-semibold">50% speed</span>,
        even while offline. They earn <span className="text-indigo-300 font-semibold">Drone XP</span> (plus a little trade XP).
        Higher Drone level unlocks more slots and better jobs.
        {nextSlotAt !== null && (
          <span className="ml-1 text-zinc-400">Next slot at level {nextSlotAt}.</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {Array.from({ length: slots }).map((_, i) => {
          const assignment = state.droneSlots[i];
          const action = assignment ? ACTION_MAP[assignment.actionId] : null;
          const skill = action ? SKILL_MAP[action.skill] : null;
          return (
            <div
              key={i}
              className={cn(
                "rounded-xl border p-3",
                action ? "border-indigo-400/40 bg-indigo-400/5" : "border-dashed border-zinc-700 bg-card/40"
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GameIcon name="Bot" className={cn("h-4 w-4", action ? "text-indigo-300" : "text-zinc-600")} />
                  <span className="font-display text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Drone {i + 1}
                  </span>
                </div>
                {action && (
                  <button
                    className="text-[10px] text-zinc-500 hover:text-rose-400"
                    onClick={() => dispatch({ type: "ASSIGN_DRONE", slot: i, actionId: null })}
                  >
                    Recall
                  </button>
                )}
              </div>

              {action && skill ? (
                <div>
                  <div className="text-sm font-semibold" style={{ color: skill.color }}>{action.name}</div>
                  <div className="mt-0.5 text-[10px] font-mono-num text-zinc-500">
                    {(action.duration / 0.5).toFixed(1)}s per run · {Math.round(action.xp * 0.6)} drone XP
                  </div>
                  <Progress
                    value={assignment ? (assignment.progress / action.duration) * 100 : 0}
                    className="mt-2 h-1.5 bg-zinc-800 [&>div]:bg-indigo-400"
                  />
                </div>
              ) : (
                <Select
                  value=""
                  onValueChange={(v) => dispatch({ type: "ASSIGN_DRONE", slot: i, actionId: v })}
                >
                  <SelectTrigger className="h-8 border-zinc-700 bg-zinc-900/60 text-xs">
                    <SelectValue placeholder="Assign a gathering job…" />
                  </SelectTrigger>
                  <SelectContent>
                    {available.length === 0 && (
                      <SelectItem value="none" disabled>No jobs at your level</SelectItem>
                    )}
                    {available.map((a) => (
                      <SelectItem key={a.id} value={a.id} className="text-xs">
                        <span style={{ color: SKILL_MAP[a.skill].color }}>{SKILL_MAP[a.skill].name}</span>
                        {" — "}{a.name} (Lv {a.levelReq})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
