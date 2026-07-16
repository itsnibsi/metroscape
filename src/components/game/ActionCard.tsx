import { useGame } from "@/game/GameContext";
import type { ActionDef } from "@/game/types";
import { ITEM_MAP } from "@/game/data/items";
import { getLevel, hasInputs, countItem } from "@/game/engine";
import { GameIcon } from "@/game/icons";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function IOChip({ item, qty, chance }: { item: string; qty: number; chance?: number }) {
  const def = ITEM_MAP[item];
  if (!def) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded bg-zinc-800/80 px-1.5 py-0.5 text-[10px] text-zinc-300">
      <GameIcon name={def.icon} className="h-3 w-3 text-zinc-400" />
      {qty > 1 ? `${qty}× ` : ""}
      {def.name}
      {chance !== undefined && chance < 1 && (
        <span className="text-fuchsia-400">{Math.round(chance * 100)}%</span>
      )}
    </span>
  );
}

export function ActionCard({ action }: { action: ActionDef }) {
  const { state, dispatch } = useGame();
  const lvl = getLevel(state, action.skill);
  const locked = lvl < action.levelReq;
  const craftable = hasInputs(state, action);
  const isActive = state.action?.actionId === action.id;
  const progress = isActive ? (state.action!.progress / action.duration) * 100 : 0;

  return (
    <button
      disabled={locked}
      onClick={() =>
        dispatch(isActive ? { type: "STOP_ACTION" } : { type: "START_ACTION", actionId: action.id })
      }
      className={cn(
        "group relative flex flex-col gap-2 overflow-hidden rounded-xl border p-3 text-left transition-all",
        locked
          ? "cursor-not-allowed border-border/50 bg-card/30 opacity-45"
          : isActive
            ? "border-cyan-500/60 bg-cyan-500/5 shadow-[0_0_24px_rgba(34,211,238,0.12)]"
            : "border-border bg-card/60 hover:border-zinc-600 hover:bg-card"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="font-display text-sm font-semibold leading-tight text-zinc-100">
          {action.name}
        </div>
        <div
          className={cn(
            "shrink-0 rounded-md px-1.5 py-0.5 font-mono-num text-[10px] font-semibold",
            locked ? "bg-zinc-800 text-zinc-500" : "bg-zinc-800 text-cyan-300"
          )}
        >
          {locked && <GameIcon name="Lock" className="mr-1 inline h-2.5 w-2.5" />}
          Lv {action.levelReq}
        </div>
      </div>

      <p className="text-[11px] leading-snug text-muted-foreground">{action.desc}</p>

      <div className="flex flex-wrap gap-1">
        {action.inputs?.map((io) => {
          const have = countItem(state, io.item);
          return (
            <span key={io.item} className={cn(have < io.qty && "opacity-50 saturate-0")}>
              <IOChip {...io} />
              <span className={cn("ml-0.5 text-[9px] font-mono-num", have >= io.qty ? "text-zinc-500" : "text-rose-400")}>
                ({have})
              </span>
            </span>
          );
        })}
        {action.inputs && action.outputs && <span className="self-center text-[10px] text-zinc-600">→</span>}
        {action.outputs?.map((io) => (
          <IOChip key={io.item} {...io} />
        ))}
        {action.credits && (
          <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-300">
            <GameIcon name="Coins" className="h-3 w-3" />
            {action.credits[0]}–{action.credits[1]}
          </span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between pt-1 text-[10px] font-mono-num text-zinc-500">
        <span className="flex items-center gap-1">
          <GameIcon name="Timer" className="h-3 w-3" /> {action.duration}s
        </span>
        <span className="flex items-center gap-1 text-emerald-400/90">
          <GameIcon name="TrendingUp" className="h-3 w-3" /> {action.xp} XP
        </span>
      </div>

      {isActive && (
        <div className="absolute inset-x-0 bottom-0">
          <Progress value={progress} className="h-1 rounded-none bg-zinc-800 [&>div]:bg-cyan-400" />
        </div>
      )}
      {!locked && !craftable && !isActive && (
        <div className="absolute right-2 top-8 rounded bg-rose-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-rose-300">
          NO MATERIALS
        </div>
      )}
    </button>
  );
}
