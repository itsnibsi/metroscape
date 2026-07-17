import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { useGame } from "@/game/GameContext";
import { ACHIEVEMENTS } from "@/game/data/achievements";
import { combatLevel, totalLevel } from "@/game/engine";
import { GameIcon } from "@/game/icons";
import { wipeSave } from "@/game/state";
import { formatNumber } from "@/game/xp";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { AchievementsPanel } from "./AchievementsPanel";
import { LegacyPanel } from "./LegacyPanel";

function BuffChip({ name, stat, mult, expiresAt, isEvent }: { name: string; stat: string; mult: number; expiresAt: number; isEvent?: boolean }) {  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  return (
    <div className={cn("flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px]",
      isEvent ? "border-amber-500/40 bg-amber-500/10" : "border-cyan-500/30 bg-cyan-500/10")}>
      <GameIcon name={isEvent ? "Zap" : "Pill"} className={cn("h-3 w-3", isEvent ? "text-amber-300" : "text-cyan-300")} />
      <span className={isEvent ? "text-amber-200" : "text-cyan-200"}>{name}</span>
      <span className={cn("font-mono-num", isEvent ? "text-amber-400/70" : "text-cyan-400/70")}>
        +{Math.round(mult * 100)}% {stat} · {mm}:{ss}
      </span>
    </div>
  );
}

export function TopBar() {
  const { state, dispatch } = useGame();
  const [legacyOpen, setLegacyOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const activeTitle = state.activeTitle ? ACHIEVEMENTS.find((a) => a.id === state.activeTitle)?.title : null;

  return (
    <header className="flex items-center gap-4 border-b border-border bg-card/60 px-4 py-2.5 backdrop-blur-sm">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-fuchsia-500 shadow-[0_0_18px_rgba(34,211,238,0.4)]">
          <GameIcon name="Building2" className="h-5 w-5 text-zinc-950" />
        </div>
        <div>
          <div className="font-display text-lg font-bold leading-none tracking-wider">
            <span className="text-cyan-300 glow-cyan">METRO</span>
            <span className="text-fuchsia-400">SCAPE</span>
          </div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            {activeTitle ? <span className="text-yellow-400/80">"{activeTitle}"</span> : "Idle Protocol"}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 ml-6">
        <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5">
          <GameIcon name="Coins" className="h-4 w-4 text-amber-400" />
          <span className="font-mono-num text-sm font-semibold text-amber-300">{formatNumber(state.credits)}</span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-border bg-secondary/60 px-3 py-1.5" title="Total level">
          <GameIcon name="Trophy" className="h-4 w-4 text-cyan-300" />
          <span className="font-mono-num text-sm text-zinc-200">{totalLevel(state)}</span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-border bg-secondary/60 px-3 py-1.5" title="Combat level">
          <GameIcon name="Swords" className="h-4 w-4 text-rose-400" />
          <span className="font-mono-num text-sm text-zinc-200">{combatLevel(state)}</span>
        </div>
      </div>

      <div className="flex-1" />

      <div className="hidden md:flex items-center gap-2">
        {state.buffs.map((b) => (
          <BuffChip key={b.id} {...b} />
        ))}
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-400 hover:text-amber-300"
          onClick={() => setLegacyOpen(true)} title="Legacy">
          <GameIcon name="Sparkles" className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-yellow-400 hover:text-yellow-300"
          onClick={() => setAchievementsOpen(true)} title="Achievements">
          <GameIcon name="Award" className="h-4 w-4" />
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Sound">
              <GameIcon name={state.muted || state.sfxVolume === 0 ? "VolumeX" : "Volume2"} className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-3" align="end">
            <div className="flex items-center gap-2">
              <GameIcon name="Volume2" className="h-3.5 w-3.5 text-zinc-400" />
              <Slider
                value={[state.muted ? 0 : state.sfxVolume * 100]}
                max={100} step={5}
                onValueChange={([v]) => {
                  if (state.muted) dispatch({ type: "TOGGLE_MUTE" });
                  dispatch({ type: "SET_VOLUME", volume: v / 100 });
                }}
              />
            </div>
          </PopoverContent>
        </Popover>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" title="Reset save">
              <GameIcon name="RotateCcw" className="h-4 w-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Wipe your save?</AlertDialogTitle>
              <AlertDialogDescription>
                This deletes all progress — every skill, item, and credit. There is no undo.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  wipeSave();
                  dispatch({ type: "RESET" });
                }}
              >
                Wipe it
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <LegacyPanel open={legacyOpen} onOpenChange={setLegacyOpen} />
      <AchievementsPanel open={achievementsOpen} onOpenChange={setAchievementsOpen} />
    </header>
  );
}
