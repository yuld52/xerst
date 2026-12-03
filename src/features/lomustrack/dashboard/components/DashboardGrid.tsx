// ── Dashboard Grid Component ──────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ResponsiveGridLayout,
  useContainerWidth,
  noCompactor,
  type Layout,
  type LayoutItem,
  type ResponsiveLayouts,
} from "react-grid-layout";
import type { WidgetConfig, WidgetType } from "../types/widget";
import { getWidgetMetadata } from "../config/widget-registry";
import { WidgetWrapper } from "./WidgetWrapper";
import { useIsMobile } from "@/hooks/use-mobile";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "../styles/grid-overrides.css";

interface DashboardGridProps {
  widgets: WidgetConfig[];
  isEditing: boolean;
  draggingWidgetType?: WidgetType | null;
  onLayoutChange: (layout: Layout) => void;
  onDropWidget?: (type: WidgetType, position: { x: number; y: number }) => void;
  onUpdateWidgetConfig?: (id: string, config: Record<string, unknown>) => void;
  // Data props to pass to widgets
  kpis?: any;
  data?: any;
  settings?: any;
  filters?: any;
  taxEnabled?: boolean;
  taxRate?: number;
  opCostsEnabled?: boolean;
  opCostsTotal?: number;
  onRemoveWidget?: (id: string) => void;
}

export function DashboardGrid({
  widgets,
  isEditing,
  draggingWidgetType,
  onLayoutChange,
  onDropWidget,
  onUpdateWidgetConfig,
  kpis,
  data,
  settings,
  filters,
  taxEnabled,
  taxRate,
  opCostsEnabled,
  opCostsTotal,
  onRemoveWidget,
}: DashboardGridProps) {
  const { width, containerRef, mounted } = useContainerWidth();
  const isMobile = useIsMobile();
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const pointerYRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isDraggingCard) return;

    const handlePointerMove = (e: PointerEvent) => {
      pointerYRef.current = e.clientY;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let rafId = 0;
    const EDGE_THRESHOLD = 72;
    const SCROLL_STEP = 14;

    const step = () => {
      const y = pointerYRef.current;
      if (y !== null) {
        if (y < EDGE_THRESHOLD && window.scrollY > 0) {
          window.scrollBy(0, -SCROLL_STEP);
        } else if (
          y > window.innerHeight - EDGE_THRESHOLD &&
          window.scrollY + window.innerHeight < document.documentElement.scrollHeight
        ) {
          window.scrollBy(0, SCROLL_STEP);
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      pointerYRef.current = null;
    };
  }, [isDraggingCard]);

  const layouts: ResponsiveLayouts<"lg" | "md" | "sm" | "xs"> = useMemo(() => {
    const lgLayout: LayoutItem[] = widgets.map((widget) => {
      const meta = getWidgetMetadata(widget.type);
      return {
        i: widget.id,
        x: widget.position.x,
        y: widget.position.y,
        w: widget.size.w,
        h: widget.size.h,
        minW: meta?.minSize?.w ?? 2,
        minH: meta?.minSize?.h ?? 2,
      };
    });

    return {
      lg: lgLayout,
      md: lgLayout.map((l) => ({ ...l, w: Math.min(l.w, 8), x: Math.min(l.x, Math.max(0, 8 - Math.min(l.w, 8))) })),
      sm: lgLayout.map((l) => ({ ...l, w: Math.min(l.w, 6), x: Math.min(l.x, Math.max(0, 6 - Math.min(l.w, 6))) })),
      xs: lgLayout.map((l) => ({ ...l, w: 1, x: 0 })),
    };
  }, [widgets]);

  const handleLayoutChange = (_currentLayout: Layout, allLayouts: ResponsiveLayouts<string>) => {
    if (!isEditing) return;
    const lgLayout = allLayouts.lg || _currentLayout;
    onLayoutChange(lgLayout);
  };

  if (widgets.length === 0) {
    return (
      <div
        ref={containerRef}
        onDragOver={(e) => {
          if (isEditing) e.preventDefault();
        }}
        onDrop={(e) => {
          if (!isEditing) return;
          e.preventDefault();
          const type = (e.dataTransfer.getData("text/plain") || draggingWidgetType) as WidgetType;
          if (type && onDropWidget) {
            onDropWidget(type, { x: 0, y: 0 });
          }
        }}
        className="flex items-center justify-center h-[360px] rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/5 transition-colors"
      >
        <div className="text-center space-y-2 px-4">
          <p className="text-muted-foreground text-sm font-medium">
            Arraste métricas da barra lateral para começar
          </p>
          {!isEditing && (
            <p className="text-muted-foreground/70 text-xs">
              Clique no botão de editar no topo para personalizar seu dashboard
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={isEditing ? "dashboard-editing" : ""}>
      {mounted && (
        <ResponsiveGridLayout
          className="dashboard-grid"
          layouts={layouts}
          width={width}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 0 }}
          cols={{ lg: 12, md: 8, sm: 6, xs: 1 }}
          rowHeight={48}
          margin={[12, 12]}
          containerPadding={[0, 0]}
          compactor={noCompactor}
          dragConfig={{
            enabled: isEditing && !isMobile,
            handle: ".drag-handle",
          }}
          resizeConfig={{
            enabled: isEditing && !isMobile,
            handles: ["se"],
          }}
          onDragStart={(_layout, _oldItem, _newItem, _placeholder, e) => {
            pointerYRef.current = (e as MouseEvent)?.clientY ?? null;
            setIsDraggingCard(true);
          }}
          onDragStop={() => {
            setIsDraggingCard(false);
          }}
          dropConfig={{
            enabled: isEditing,
            defaultItem: { w: 4, h: 2 },
          }}
          onLayoutChange={handleLayoutChange}
          onDropDragOver={() => {
            if (!draggingWidgetType) return false;
            const meta = getWidgetMetadata(draggingWidgetType);
            return meta
              ? { w: meta.defaultSize.w, h: meta.defaultSize.h }
              : { w: 4, h: 2 };
          }}
          onDrop={(_layout, item, e) => {
            const dtType = (e as unknown as DragEvent)?.dataTransfer?.getData("text/plain") as WidgetType | undefined;
            const type = draggingWidgetType || dtType;
            if (type && item && onDropWidget) {
              onDropWidget(type, { x: item.x, y: item.y });
            }
          }}
        >
          {widgets.map((widget) => (
            <div
              key={widget.id}
              className={
                isEditing
                  ? "group rounded-lg ring-1 ring-border/70 hover:ring-primary/60 transition-shadow"
                  : ""
              }
            >
              <div className={isEditing && !isMobile ? "drag-handle h-full w-full cursor-move" : "h-full w-full"}>
                <WidgetWrapper
                  widget={widget}
                  isEditMode={isEditing}
                  onRemove={onRemoveWidget}
                  onUpdateConfig={onUpdateWidgetConfig}
                  kpis={kpis}
                  data={data}
                  settings={settings}
                  filters={filters}
                  taxEnabled={taxEnabled}
                  taxRate={taxRate}
                  opCostsEnabled={opCostsEnabled}
                  opCostsTotal={opCostsTotal}
                />
              </div>
            </div>
          ))}
        </ResponsiveGridLayout>
      )}
    </div>
  );
}
