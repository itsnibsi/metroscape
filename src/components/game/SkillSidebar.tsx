import { useGame } from "@/game/GameContext";
import { SKILLS, CATEGORY_LABELS, CATEGORY_ORDER } from "@/game/data/skills";
import { ACTION_MAP } from "@/game/data/actions";
import { levelForXp, xpProgress, MAX_LEVEL } from "@/game/xp";
import { GameIcon } from "@/game/icons";
import type { SkillId } from "@/game/types";
import { cn } from "@/lib/utils";

interface Props {
  selected: SkillId;
  onSelect: (s: SkillId) => void;
}

export function SkillSidebar({ selected, onSelect }: Props) {
  const { state } = useGame();
  const activeSkill = state.action ? ACTION_MAP[state.action.actionId]?.skill : null;

  return (
    <aside className="w-56 shrink-0 overflow-y-auto scrollbar-thin border-r border-border bg-card/40">
      {CATEGORY_ORDER.map((cat) => (
        <div key={cat} className="px-2 pt-3">
          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {CATEGORY_LABELS[cat]}
          </div>
          <div className="space-y-0.5">
            {SKILLS.filter((s) => s.category === cat).map((skill) => {
              const xp = state.xp[skill.id];
              const lvl = levelForXp(xp);
              const prog = xpProgress(xp);
              const isSelected = selected === skill.id;
              const isActive = activeSkill === skill.id;
              return (
                <button
                  key={skill.id}
                  onClick={() => onSelect(skill.id)}
                  className={cn(
                    "group w-full rounded-lg px-2 py-1.5 text-left transition-all",
                    isSelected
                      ? "bg-secondary shadow-[inset_0_0_0_1px_rgba(34,211,238,0.35)]"
                      : "hover:bg-secondary/50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <GameIcon
                      name={skill.icon}
                      className="h-4 w-4 shrink-0"
                      style={{ color: skill.color }}
                    />
                    <span className={cn("flex-1 truncate text-[13px]", isSelected ? "text-foreground" : "text-zinc-400 group-hover:text-zinc-200")}>
                      {skill.name}
                    </span>
                    {isActive && (
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                      </span>
                    )}
                    <span
                      className={cn(
                        "font-mono-num text-xs font-semibold",
                        lvl >= MAX_LEVEL ? "text-amber-400" : "text-zinc-300"
                      )}
                    >
                      {lvl}
                    </span>
                  </div>
                  <div className="ml-6 mt-1 h-1 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${prog.pct}%`, backgroundColor: skill.color }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="h-4" />
    </aside>
  );
}
