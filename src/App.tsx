import { useState } from "react";
import { Routes, Route } from "react-router";
import { GameProvider, useGame } from "@/game/GameContext";
import { TopBar } from "@/components/game/TopBar";
import { SkillSidebar } from "@/components/game/SkillSidebar";
import { SkillPanel } from "@/components/game/SkillPanel";
import { SidePanel } from "@/components/game/SidePanel";
import { OfflineModal } from "@/components/game/OfflineModal";
import { Toaster } from "@/components/ui/sonner";
import { ACTION_MAP } from "@/game/data/actions";
import { SKILL_MAP, SKILLS } from "@/game/data/skills";
import { GameIcon } from "@/game/icons";
import { Progress } from "@/components/ui/progress";
import { levelForXp } from "@/game/xp";
import { cn } from "@/lib/utils";
import type { SkillId } from "@/game/types";

function ActivityBar() {
  const { state, dispatch } = useGame();
  if (state.combat) {
    return (
      <div className="flex items-center gap-3 border-t border-rose-500/40 bg-rose-500/10 px-4 py-2">
        <GameIcon name="Swords" className="h-4 w-4 text-rose-400" />
        <span className="text-xs text-rose-200">In combat — skilling paused</span>
      </div>
    );
  }
  if (!state.action) return null;
  const action = ACTION_MAP[state.action.actionId];
  if (!action) return null;
  const skill = SKILL_MAP[action.skill];
  return (
    <div className="flex items-center gap-3 border-t border-border bg-card/80 px-4 py-2">
      <GameIcon name={skill.icon} className="h-4 w-4" style={{ color: skill.color }} />
      <span className="text-xs font-semibold text-zinc-200">{action.name}</span>
      <div className="w-40 sm:w-64">
        <Progress
          value={(state.action.progress / action.duration) * 100}
          className="h-1.5 bg-zinc-800 [&>div]:bg-cyan-400"
        />
      </div>
      <button
        className="ml-auto text-[11px] text-zinc-500 hover:text-rose-400"
        onClick={() => dispatch({ type: "STOP_ACTION" })}
      >
        Stop
      </button>
    </div>
  );
}

function MobileSkillBar({ selected, onSelect }: { selected: SkillId; onSelect: (s: SkillId) => void }) {
  const { state } = useGame();
  return (
    <div className="flex gap-1 overflow-x-auto scrollbar-thin border-b border-border bg-card/40 px-2 py-1.5 lg:hidden">
      {SKILLS.map((s) => (
        <button
          key={s.id}
          onClick={() => onSelect(s.id)}
          className={cn(
            "flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px]",
            selected === s.id ? "bg-secondary text-foreground" : "text-zinc-500"
          )}
        >
          <GameIcon name={s.icon} className="h-3.5 w-3.5" style={{ color: s.color }} />
          {s.name}
          <span className="font-mono-num text-[10px] text-zinc-400">{levelForXp(state.xp[s.id])}</span>
        </button>
      ))}
    </div>
  );
}

function Game() {
  const [selected, setSelected] = useState<SkillId>("salvaging");
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <TopBar />
      <MobileSkillBar selected={selected} onSelect={setSelected} />
      <div className="flex min-h-0 flex-1">
        <div className="hidden lg:flex">
          <SkillSidebar selected={selected} onSelect={setSelected} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <SkillPanel skillId={selected} />
          <ActivityBar />
        </div>
        <div className="hidden xl:flex">
          <SidePanel />
        </div>
      </div>
      <div className="h-[45vh] border-t border-border xl:hidden">
        <SidePanel />
      </div>
      <OfflineModal />
      <Toaster position="bottom-right" theme="dark" toastOptions={{
        style: { background: "#131320", border: "1px solid rgba(34,211,238,0.25)", color: "#e4e4e7" },
      }} />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <GameProvider>
            <Game />
          </GameProvider>
        }
      />
    </Routes>
  );
}
