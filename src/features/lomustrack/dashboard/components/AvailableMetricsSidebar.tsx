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
    geral: true,
    graficos: true,
  });

  const activeTypes = new Set(activeWidgets.map((w) => w.type));

  const toggleCategory = (cat: WidgetCategory) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <aside className="w-full lg:w-64 xl:w-72 shrink-0 rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden flex flex-col self-start lg:sticky lg:top-4 max-h-[calc(100vh-2rem)]">
      <div className="px-4 py-3 border-b border-border/50 bg-muted/20">
        <h2 className="text-sm font-semibold text-foreground">Métricas Disponíveis</h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Arraste ou clique para adicionar ao dashboard
        </p>
      </div>

      <div className="overflow-y-auto p-2 space-y-1">
        {WIDGET_CATEGORIES.map((category) => {
          const allInCat = getWidgetTypesByCategory(category.id);
          const availableInCat = allInCat.filter((type) => !activeTypes.has(type));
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
                <span className="text-[10px] font-medium text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded-full">
                  {availableInCat.length}
                </span>
              </button>

              {isOpen && (
                <div className="space-y-2 px-1.5 pt-1 pb-2">
                  {availableInCat.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground/70 px-2 py-2 text-center">
                      Todas as métricas desta categoria já estão no dashboard
                    </p>
                  ) : (
                    availableInCat.map((type) => {
                      const meta = WIDGET_REGISTRY[type];
                      return (
                        <div
                          key={type}
                          draggable
                          unselectable="on"
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", type);
                            e.dataTransfer.effectAllowed = "copy";
                            onDragStartWidget(type);
                          }}
                          onDragEnd={onDragEndWidget}
                          onClick={() => onAddWidget(type)}
                          title={meta.description || meta.title}
                          className="group flex items-center justify-between gap-2 rounded-lg border border-dashed border-border/80 bg-background/50 px-3 py-2.5 cursor-grab active:cursor-grabbing hover:border-primary/60 hover:bg-primary/5 transition-all select-none"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <RiDragMove2Line className="size-3.5 text-muted-foreground/60 group-hover:text-primary shrink-0" />
                            <span className="text-xs font-medium text-foreground leading-snug truncate">
                              {meta.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0 text-muted-foreground">
                            {meta.configurable && (
                              <RiSettings3Line className="size-3.5 opacity-70" />
                            )}
                            <RiAddLine className="size-3.5 opacity-0 group-hover:opacity-100 text-primary transition-opacity" />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
