import { useState } from "react";
import { RiInformationLine, RiSettings3Line } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { fmtFull } from "@/utils/format";

interface DailyGoalCardProps {
  title: string;
  tooltip: string;
  currentValue: number;
  goalValue?: number;
  onUpdateGoal?: (newGoal: number) => void;
}

export function DailyGoalCard({
  title,
  tooltip,
  currentValue,
  goalValue = 1000,
  onUpdateGoal,
}: DailyGoalCardProps) {
  const [open, setOpen] = useState(false);
  const [inputGoal, setInputGoal] = useState(String(goalValue));

  const safeGoal = goalValue > 0 ? goalValue : 1000;
  const progress = Math.min(Math.max((currentValue / safeGoal) * 100, 0), 100);
  const remaining = Math.max(safeGoal - currentValue, 0);
  const remainingPct = Math.max(100 - progress, 0);

  const handleSave = () => {
    const parsed = Number(inputGoal);
    if (!Number.isNaN(parsed) && parsed > 0) {
      onUpdateGoal?.(parsed);
    }
    setOpen(false);
  };

  return (
    <>
      <div
        className="relative flex h-full w-full flex-col justify-between rounded-lg border border-blue-400/30 bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 p-4 text-white shadow-sm overflow-hidden"
        title={tooltip}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs sm:text-[13px] font-semibold truncate">{title}</span>
            <RiInformationLine className="size-3.5 shrink-0 text-white/80" />
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setInputGoal(String(safeGoal));
              setOpen(true);
            }}
            onMouseDown={(e) => e.stopPropagation()}
            className="rounded-md p-1 text-white/80 hover:bg-white/15 hover:text-white transition-colors"
            title="Configurar meta diária"
          >
            <RiSettings3Line className="size-4" />
          </button>
        </div>

        <div className="space-y-2 my-auto pt-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xl sm:text-2xl font-bold tabular-nums">
              {progress.toFixed(2).replace(".", ",")}%
            </span>
            <span className="text-xs font-medium text-white/90 tabular-nums">
              {fmtFull(currentValue)} / {fmtFull(safeGoal)}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] font-medium text-emerald-300 tabular-nums">
            {remaining > 0
              ? `Faltam ${fmtFull(remaining)} para a meta - ${remainingPct.toFixed(2).replace(".", ",")}%`
              : "Meta atingida!"}
          </p>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Defina o valor da sua meta diária para acompanhar o progresso no dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="daily-goal-input" className="text-xs">
              Valor da Meta Diária (BRL)
            </Label>
            <Input
              id="daily-goal-input"
              type="number"
              min={1}
              step="any"
              value={inputGoal}
              onChange={(e) => setInputGoal(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button size="sm" onClick={handleSave}>
              Salvar meta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
