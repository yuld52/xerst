// ── Grid Layout Hook ──────────────────────────────────────

import { useCallback } from "react";
import type { Layout } from "react-grid-layout";
import { useDashboardLayout } from "./useDashboardLayout";
import type { WidgetType } from "../types/widget";
import { getWidgetMetadata } from "../config/widget-registry";

export function useGridLayout() {
  const {
    widgets,
    addWidget,
    removeWidget,
    updateWidget,
    updateAllPositions,
    resetToDefault,
    startSnapshot,
    commitSnapshot,
    discardSnapshot,
  } = useDashboardLayout();

  const handleLayoutChange = useCallback(
    (layout: Layout) => {
      updateAllPositions(layout);
    },
    [updateAllPositions]
  );

  const findFirstAvailablePosition = useCallback(
    (width: number, height: number): { x: number; y: number } => {
      if (widgets.length === 0) {
        return { x: 0, y: 0 };
      }

      const maxY = Math.max(...widgets.map((w) => w.position.y + w.size.h));
      const gridMap: boolean[][] = Array(maxY + height + 5)
        .fill(null)
        .map(() => Array(12).fill(false));

      widgets.forEach((w) => {
        for (let y = w.position.y; y < w.position.y + w.size.h; y++) {
          for (let x = w.position.x; x < w.position.x + w.size.w; x++) {
            if (gridMap[y] && gridMap[y][x] !== undefined) {
              gridMap[y][x] = true;
            }
          }
        }
      });

      for (let y = 0; y < gridMap.length; y++) {
        for (let x = 0; x <= 12 - width; x++) {
          let fits = true;
          for (let dy = 0; dy < height && fits; dy++) {
            for (let dx = 0; dx < width && fits; dx++) {
              if (gridMap[y + dy] && gridMap[y + dy][x + dx]) {
                fits = false;
              }
            }
          }
          if (fits) {
            return { x, y };
          }
        }
      }

      const maxYPos = Math.max(...widgets.map((w) => w.position.y + w.size.h), 0);
      return { x: 0, y: maxYPos };
    },
    [widgets]
  );

  const handleAddWidgetFromSidebar = useCallback(
    (type: WidgetType, dropPosition?: { x: number; y: number }) => {
      const metadata = getWidgetMetadata(type);
      if (!metadata) return;

      const position = dropPosition || findFirstAvailablePosition(metadata.defaultSize.w, metadata.defaultSize.h);
      addWidget(type, position);
    },
    [addWidget, findFirstAvailablePosition]
  );

  const handleUpdateWidgetConfig = useCallback(
    (id: string, config: Record<string, unknown>) => {
      updateWidget(id, { config });
    },
    [updateWidget]
  );

  return {
    widgets,
    handleLayoutChange,
    handleAddWidgetFromSidebar,
    handleUpdateWidgetConfig,
    removeWidget,
    resetToDefault,
    startSnapshot,
    commitSnapshot,
    discardSnapshot,
  };
}
