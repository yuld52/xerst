import {
  RiEditLine,
  RiComputerLine,
  RiRefreshLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";

interface DashboardEditBannerProps {
  onReset: () => void;
  onCancel: () => void;
  onSave: () => void;
}

export function DashboardEditBanner({
  onReset,
  onCancel,
  onSave,
}: DashboardEditBannerProps) {
  return (
    <>
      <div className="sticky top-2 z-40 rounded-xl bg-background/95 backdrop-blur-md shadow-md animate-in fade-in duration-200">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-foreground">
            <RiEditLine className="size-4 text-primary shrink-0" />
            <span className="text-muted-foreground">
              Você está editando esse dashboard para:
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <RiComputerLine className="size-4 text-muted-foreground" />
              Desktop
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <RiRefreshLine className="size-3.5" />
              <span className="hidden sm:inline">Redefinir configurações</span>
              <span className="sm:hidden">Redefinir</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              className="h-8 text-xs"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onSave}
              className="h-8 text-xs font-semibold"
            >
              Salvar
            </Button>
          </div>
        </div>
      </div>

      <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-50 flex items-center gap-2 rounded-full border border-primary/40 bg-card/95 backdrop-blur-md px-3 py-2 shadow-xl">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="h-8 rounded-full text-xs"
        >
          Cancelar
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onSave}
          className="h-8 rounded-full px-4 text-xs font-semibold shadow-sm"
        >
          Salvar
        </Button>
      </div>
    </>
  );
}
