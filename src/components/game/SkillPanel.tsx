import { useGame } from "@/game/GameContext";
import { SKILL_MAP, COMBAT_SKILLS } from "@/game/data/skills";
import { actionsForSkill } from "@/game/data/actions";
import { xpProgress, formatNumber, MAX_LEVEL } from "@/game/xp";
import { GameIcon } from "@/game/icons";
import { ActionCard } from "./ActionCard";
import { CombatView } from "./CombatView";
import { ContractsView } from "./ContractsView";
import { DroneBay } from "./DroneBay";
import { HQView } from "./HQView";
import type { SkillId } from "@/game/types";

export function SkillPanel({ skillId }: { skillId: SkillId }) {
  const { state } = useGame();
  const skill = SKILL_MAP[skillId];
  const prog = xpProgress(state.xp[skillId]);
  const actions = actionsForSkill(skillId);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="mx-auto max-w-5xl px-5 py-4">
        {/* header */}
        <div className="mb-4 flex items-start gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border"
            style={{
              borderColor: `${skill.color}55`,
              backgroundColor: `${skill.color}14`,
              boxShadow: `0 0 24px ${skill.color}22`,
            }}
          >
            <GameIcon name={skill.icon} className="h-7 w-7" style={{ color: skill.color }} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h1 className="font-display text-xl font-bold tracking-wide" style={{ color: skill.color }}>
                {skill.name}
              </h1>
              <span className="font-mono-num text-sm text-zinc-300">
                Level <span className="font-bold text-foreground">{prog.level}</span>
                {prog.level >= MAX_LEVEL && <span className="ml-1 text-amber-400">MAX</span>}
              </span>
              <span className="font-mono-num text-[11px] text-muted-foreground">
                {formatNumber(state.xp[skillId])} XP
              </span>
            </div>
            <div className="mt-1.5 h-1.5 max-w-md overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${prog.pct}%`, backgroundColor: skill.color }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">{skill.description}</p>
            {skill.passive && (
              <div className="mt-1 inline-flex items-center gap-1 rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-[10px] text-cyan-300">
                <GameIcon name="Sparkles" className="h-3 w-3" /> Passive: {skill.passive}
              </div>
            )}
          </div>
        </div>

        {/* body */}
        {COMBAT_SKILLS.includes(skillId) && <CombatView />}
        {skillId === "contracts" && <ContractsView />}
        {skillId === "drones" && <DroneBay />}
        {skillId === "construction" && <HQView />}

        {actions.length > 0 && (
          <>
            {skillId === "construction" && (
              <h2 className="mb-2 mt-5 font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                Contract Work
              </h2>
            )}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {actions.map((a) => (
                <ActionCard key={a.id} action={a} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
