import { useEffect, useState } from "react";
import { RiInformationLine, RiSettings3Line } from "@remixicon/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { fmtFull } from "@/utils/format";
import { convertFromBRL, convertToBRL } from "@/lib/currencySettings";

const REPEAT_OPTIONS = [
  { value: "1", label: "Apenas hoje" },
  { value: "7", label: "Próximos 7 dias" },
  { value: "15", label: "Próximos 15 dias" },
  { value: "30", label: "Próximos 30 dias" },
  { value: "forever", label: "Todos os dias" },
];

function computeValidUntil(repeatValue: string): string {
  if (repeatValue === "forever") return "sem prazo";
  const days = Number(repeatValue) || 15;
  const target = new Date();
  target.setDate(target.getDate() + Math.max(days - 1, 0));
  return target.toLocaleDateString("pt-BR");
}

/**
 * Parses user input supporting both dot and comma decimals (e.g. "100.50", "100,50", "1.500,00").
 */
function parseGoalInput(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.,]/g, "").trim();
  if (!cleaned) return null;

  let normalized = cleaned;
  const hasComma = cleaned.includes(",");
  const hasDot = cleaned.includes(".");

  if (hasComma && hasDot) {
    if (cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")) {
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (hasComma) {
    normalized = cleaned.replace(",", ".");
  }

  const parsed = Number(normalized);
  if (Number.isNaN(parsed) || parsed < 0) return null;
  return parsed;
}

interface StoredGoal {
  goalValue: number;
  repeatDays: string;
  validUntil?: string;
}

function loadStoredGoal(goalKey?: string): StoredGoal | null {
  if (!goalKey || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`dashboard-goal-${goalKey}`);
    if (raw) return JSON.parse(raw) as StoredGoal;
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveStoredGoal(goalKey: string | undefined, data: StoredGoal) {
  if (!goalKey || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`dashboard-goal-${goalKey}`, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

interface DailyGoalCardProps {
  goalKey?: string;
  title: string;
  metricLabel?: string;
  tooltip: string;
  currentValue: number;
  goalValue?: number;
  repeatDays?: string;
  validUntil?: string;
  onUpdateGoal?: (newGoal: number, repeatDays: string, validUntil: string) => void;
}

export function DailyGoalCard({
  goalKey,
  title,
  metricLabel = "Lucro",
  tooltip,
  currentValue,
  goalValue = 0,
  repeatDays = "15",
  validUntil,
  onUpdateGoal,
}: DailyGoalCardProps) {
  const stored = loadStoredGoal(goalKey);
  const initialGoal = goalValue > 0 ? goalValue : stored?.goalValue ?? 0;
  const initialRepeat = stored?.repeatDays ?? repeatDays;
  const initialValidUntil = validUntil ?? stored?.validUntil;

  const [open, setOpen] = useState(false);
  const [localGoal, setLocalGoal] = useState<number>(initialGoal);
  const [localRepeat, setLocalRepeat] = useState<string>(initialRepeat);
  const [localValidUntil, setLocalValidUntil] = useState<string | undefined>(initialValidUntil);

  const [inputGoal, setInputGoal] = useState("0");
  const [selectedRepeat, setSelectedRepeat] = useState(localRepeat);

  useEffect(() => {
    if (goalValue > 0) setLocalGoal(goalValue);
  }, [goalValue]);

  useEffect(() => {
    setLocalRepeat(repeatDays);
  }, [repeatDays]);

  useEffect(() => {
    if (validUntil) setLocalValidUntil(validUntil);
  }, [validUntil]);

  const safeGoal = localGoal > 0 ? localGoal : 0;
  const progress =
    safeGoal > 0 ? Math.min(Math.max((currentValue / safeGoal) * 100, 0), 100) : 0;
  const remaining = safeGoal > 0 ? Math.max(safeGoal - currentValue, 0) : 0;
  const remainingPct = safeGoal > 0 ? Math.max(100 - progress, 0) : 0;

  const displayValidUntil = localValidUntil || computeValidUntil(selectedRepeat);

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    const displayNum = safeGoal > 0 ? convertFromBRL(safeGoal) : 0;
    setInputGoal(displayNum > 0 ? displayNum.toFixed(2) : "0.00");
    setSelectedRepeat(localRepeat);
    setOpen(true);
  };

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    const parsedDisplay = parseGoalInput(inputGoal);
    if (parsedDisplay === null || parsedDisplay <= 0) {
      toast.error("Informe um valor válido maior que zero.");
      return;
    }

    const goalInBRL = convertToBRL(parsedDisplay);
    const nextValidUntil = computeValidUntil(selectedRepeat);

    setLocalGoal(goalInBRL);
    setLocalRepeat(selectedRepeat);
    setLocalValidUntil(nextValidUntil);

    saveStoredGoal(goalKey, {
      goalValue: goalInBRL,
      repeatDays: selectedRepeat,
      validUntil: nextValidUntil,
    });

    onUpdateGoal?.(goalInBRL, selectedRepeat, nextValidUntil);
    toast.success("Meta diária atualizada!");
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
            onClick={handleOpen}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            className="rounded-md p-1 text-white/80 hover:bg-white/15 hover:text-white transition-colors"
            title="Configurar meta diária"
            aria-label="Configurar meta diária"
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
            {safeGoal === 0
              ? `Faltam ${fmtFull(0)} para a meta - 0,00%`
              : remaining > 0
                ? `Faltam ${fmtFull(remaining)} para a meta - ${remainingPct.toFixed(2).replace(".", ",")}%`
                : "Meta atingida!"}
          </p>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="flex flex-col justify-between w-full sm:max-w-md p-0"
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <form onSubmit={handleSave} className="flex h-full flex-col justify-between">
            <div>
              <SheetHeader className="px-6 pt-6 pb-4 border-b border-border/50">
                <SheetTitle className="text-base font-semibold">
                  Configurar Metas Diárias
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Configure o valor de {metricLabel.toLowerCase()} e a meta diária
                </SheetDescription>
              </SheetHeader>

              <div className="px-6 py-5 space-y-5">
                <div className="space-y-2">
                  <Label
                    htmlFor="daily-goal-input"
                    className="flex items-center gap-1.5 text-xs font-medium"
                  >
                    <span>{metricLabel}</span>
                    <RiInformationLine className="size-3.5 text-muted-foreground" />
                  </Label>
                  <Input
                    id="daily-goal-input"
                    type="text"
                    inputMode="decimal"
                    placeholder="Ex: 100.00"
                    value={inputGoal}
                    onChange={(e) => setInputGoal(e.target.value)}
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5 text-xs font-medium">
                    <span>Repetir meta</span>
                    <RiInformationLine className="size-3.5 text-muted-foreground" />
                  </Label>
                  <Select value={selectedRepeat} onValueChange={setSelectedRepeat}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REPEAT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="rounded-lg border border-border/50 bg-muted/30 p-3.5 space-y-1.5 text-xs">
                  <p className="font-semibold text-foreground">
                    Meta atual: {fmtFull(safeGoal)} ·{" "}
                    {displayValidUntil === "sem prazo"
                      ? "sem expiração"
                      : `válida até ${displayValidUntil}`}
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Salvar cria uma nova meta a partir de hoje. Os dias já fechados
                    continuam com a meta que valia neles.
                  </p>
                </div>
              </div>
            </div>

            <SheetFooter className="px-6 py-4 border-t border-border/50 flex-row gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="flex-1 h-10"
              >
                Cancelar
              </Button>
              <Button type="submit" className="flex-1 h-10 font-semibold">
                Salvar alterações
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
