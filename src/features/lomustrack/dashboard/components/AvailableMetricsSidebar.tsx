import { useState } from "react";
import {
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiSettings3Line,
  RiAddLine,
  RiDragMove2Line,
} from "@remixicon/react";
import {
  WIDGET_CATEGORIES,
  WIDGET_REGISTRY,
  getWidgetTypesByCategory,
} from "../config/widget-registry";
import type { WidgetCategory, WidgetConfig, WidgetType } from "../types/widget";

interface AvailableMetricsSidebarProps {
  activeWidgets: WidgetConfig[];
  onDragStartWidget: (type: WidgetType) => void;
  onDragEndWidget: () => void;
  onAddWidget: (type: WidgetType) => void;
}

export function AvailableMetricsSidebar({
  activeWidgets,
  onDragStartWidget,
  onDragEndWidget,
  onAddWidget,
}: AvailableMetricsSidebarProps) {
  const [openCategories, setOpenCategories] = useState<Record<WidgetCategory, boolean>>({
    metas: true,
    geral: false,
    graficos: false,
  });

  const activeTypes = new Set(activeWidgets.map((w) => w.type));

  const toggleCategory = (cat: WidgetCategory) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <aside className="w-full lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:w-[256px] shrink-0 rounded-xl lg:rounded-none border border-border/50 lg:border-y-0 lg:border-l-0 lg:border-r bg-card/95 backdrop-blur-md overflow-hidden flex flex-col max-h-[60vh] lg:max-h-screen shadow-xl">
      <div className="px-4 py-3.5 border-b border-border/50 bg-muted/20">
        <h2 className="text-sm font-semibold text-foreground">Métricas Disponíveis</h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Arraste para o dashboard
        </p>
      </div>

      <div className="overflow-y-auto flex-1 p-2 space-y-1">
        {WIDGET_CATEGORIES.map((category) => {
          const allInCat = getWidgetTypesByCategory(category.id);
          const isOpen = openCategories[category.id];

          return (
            <div key={category.id} className="border-b border-border/30 last:border-b-0 pb-1">
              <button
                type="button"
                onClick={() => toggleCategory(category.id)}
                className="flex w-full items-center justify-between px-2.5 py-2 text-xs font-semibold text-foreground hover:bg-muted/40 rounded-lg transition-colors"
              >
                <span className="flex items-center gap-2">
                  {isOpen ? (
                    <RiArrowUpSLine className="size-4 text-muted-foreground" />
                  ) : (
                    <RiArrowDownSLine className="size-4 text-muted-foreground" />
                  )}
                  {category.label}
                </span>
              </button>

              {isOpen && (
                <div className="space-y-2 px-1.5 pt-1 pb-2">
                  {allInCat.map((type) => {
                    const meta = WIDGET_REGISTRY[type];
                    const isAlreadyAdded = activeTypes.has(type);

                    return (
                      <div
                        key={type}
                        draggable={!isAlreadyAdded}
                        unselectable="on"
                        onDragStart={(e) => {
                          if (isAlreadyAdded) {
                            e.preventDefault();
                            return;
                          }
                          e.dataTransfer.setData("text/plain", type);
                          e.dataTransfer.effectAllowed = "copy";
                          onDragStartWidget(type);
                        }}
                        onDragEnd={onDragEndWidget}
                        onClick={() => {
                          if (!isAlreadyAdded) onAddWidget(type);
                        }}
                        title={
                          isAlreadyAdded
                            ? "Já adicionada ao dashboard"
                            : meta.description || meta.title
                        }
                        className={
                          isAlreadyAdded
                            ? "flex items-center justify-between gap-2 rounded-lg border border-dashed border-border/40 bg-background/20 px-3 py-2.5 opacity-40 cursor-not-allowed select-none"
                            : "group flex items-center justify-between gap-2 rounded-lg border border-dashed border-border/80 bg-background/50 px-3 py-2.5 cursor-grab active:cursor-grabbing hover:border-primary/60 hover:bg-primary/5 transition-all select-none"
                        }
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <RiDragMove2Line className="size-3.5 text-muted-foreground/60 group-hover:text-primary shrink-0" />
                          <span className="text-xs font-medium text-foreground leading-snug">
                            {meta.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 text-muted-foreground">
                          {meta.configurable && (
                            <RiSettings3Line className="size-3.5 opacity-70" />
                          )}
                          {!isAlreadyAdded && (
                            <RiAddLine className="size-3.5 opacity-0 group-hover:opacity-100 text-primary transition-opacity" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
