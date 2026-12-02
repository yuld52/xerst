// ── Dashboard Layout Hook ─────────────────────────────────

import { useState, useEffect, useCallback } from "react";
import { WidgetType, type WidgetConfig } from "../types/widget";
import { getWidgetMetadata } from "../config/widget-registry";

const STORAGE_KEY_V3 = "dashboard-layout-v3";

interface DashboardLayoutV3 {
  widgets: WidgetConfig[];
  version: 3;
}

// Default layout matching the main dashboard with individual resizable KPI cards
export const DEFAULT_WIDGETS: WidgetConfig[] = [
  // Row 1 of KPIs (4 cards x 3 cols = 12 cols)
  {
    id: "kpiRevenue-1",
    type: WidgetType.KPI_REVENUE,
    title: "Faturamento Líquido",
    position: { x: 0, y: 0 },
    size: { w: 3, h: 2 },
  },
  {
    id: "kpiSpend-1",
    type: WidgetType.KPI_SPEND,
    title: "Gastos com anúncios",
    position: { x: 3, y: 0 },
    size: { w: 3, h: 2 },
  },
  {
    id: "kpiRoas-1",
    type: WidgetType.KPI_ROAS,
    title: "ROAS",
    position: { x: 6, y: 0 },
    size: { w: 3, h: 2 },
  },
  {
    id: "kpiProfit-1",
    type: WidgetType.KPI_PROFIT,
    title: "Lucro",
    position: { x: 9, y: 0 },
    size: { w: 3, h: 2 },
  },
  // Row 2 of KPIs
  {
    id: "kpiSales-1",
    type: WidgetType.KPI_SALES,
    title: "Vendas",
    position: { x: 0, y: 2 },
    size: { w: 3, h: 2 },
  },
  {
    id: "kpiMargin-1",
    type: WidgetType.KPI_MARGIN,
    title: "Margem de Lucro",
    position: { x: 3, y: 2 },
    size: { w: 3, h: 2 },
  },
  {
    id: "kpiConversion-1",
    type: WidgetType.KPI_CONVERSION,
    title: "Taxa de Conversão",
    position: { x: 6, y: 2 },
    size: { w: 3, h: 2 },
  },
  {
    id: "kpiChargeback-1",
    type: WidgetType.KPI_CHARGEBACK,
    title: "Chargebacks",
    position: { x: 9, y: 2 },
    size: { w: 3, h: 2 },
  },
  // Charts Row 1
  {
    id: "revenueChart-1",
    type: WidgetType.REVENUE_CHART,
    title: "Faturamento Líquido (Gráfico)",
    position: { x: 0, y: 4 },
    size: { w: 8, h: 6 },
  },
  {
    id: "paymentMethodChart-1",
    type: WidgetType.PAYMENT_METHOD_CHART,
    title: "Meios de Pagamento",
    position: { x: 8, y: 4 },
    size: { w: 4, h: 6 },
  },
  // Charts Row 2
  {
    id: "topCampaigns-1",
    type: WidgetType.TOP_CAMPAIGNS,
    title: "Top Campanhas",
    position: { x: 0, y: 10 },
    size: { w: 4, h: 6 },
  },
  {
    id: "hourlySalesChart-1",
    type: WidgetType.HOURLY_SALES_CHART,
    title: "Vendas por Horário",
    position: { x: 4, y: 10 },
    size: { w: 4, h: 6 },
  },
  {
    id: "salesByCountry-1",
    type: WidgetType.SALES_BY_COUNTRY,
    title: "Vendas por País",
    position: { x: 8, y: 10 },
    size: { w: 4, h: 6 },
  },
];

function loadLayout(): WidgetConfig[] {
  if (typeof window === "undefined") return DEFAULT_WIDGETS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V3);
    if (raw) {
      const parsed: DashboardLayoutV3 = JSON.parse(raw);
      if (parsed.version === 3 && Array.isArray(parsed.widgets)) {
        return parsed.widgets;
      }
    }
  } catch (error) {
    console.error("Failed to load dashboard layout:", error);
  }
  return DEFAULT_WIDGETS;
}

function saveLayout(widgets: WidgetConfig[]): void {
  if (typeof window === "undefined") return;
  try {
    const layout: DashboardLayoutV3 = {
      widgets,
      version: 3,
    };
    localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(layout));
  } catch (error) {
    console.error("Failed to save dashboard layout:", error);
  }
}

export function useDashboardLayout() {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(() => loadLayout());
  const [snapshot, setSnapshot] = useState<WidgetConfig[] | null>(null);

  // Persist changes when not in draft mode, or explicitly via saveEditing
  useEffect(() => {
    if (snapshot === null) {
      saveLayout(widgets);
    }
  }, [widgets, snapshot]);

  const startSnapshot = useCallback(() => {
    setSnapshot(widgets.map((w) => ({ ...w, position: { ...w.position }, size: { ...w.size } })));
  }, [widgets]);

  const commitSnapshot = useCallback(() => {
    saveLayout(widgets);
    setSnapshot(null);
  }, [widgets]);

  const discardSnapshot = useCallback(() => {
    if (snapshot) {
      setWidgets(snapshot);
    }
    setSnapshot(null);
  }, [snapshot]);

  const addWidget = useCallback((type: WidgetType, position?: { x: number; y: number }) => {
    const metadata = getWidgetMetadata(type);
    if (!metadata) return;

    setWidgets((prev) => {
      const maxY = Math.max(...prev.map((w) => w.position.y + w.size.h), 0);
      const newWidget: WidgetConfig = {
        id: `${type}-${Date.now()}`,
        type,
        title: metadata.title,
        position: position ?? { x: 0, y: maxY },
        size: { ...metadata.defaultSize },
      };
      return [...prev, newWidget];
    });
  }, []);

  const removeWidget = useCallback((id: string) => {
    setWidgets((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const updateWidget = useCallback((id: string, updates: Partial<WidgetConfig>) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, ...updates } : w))
    );
  }, []);

  const updateAllPositions = useCallback(
    (layoutItems: readonly { i: string; x: number; y: number; w: number; h: number }[]) => {
      setWidgets((prev) =>
        prev.map((widget) => {
          const item = layoutItems.find((l) => l.i === widget.id);
          if (!item) return widget;
          if (
            widget.position.x === item.x &&
            widget.position.y === item.y &&
            widget.size.w === item.w &&
            widget.size.h === item.h
          ) {
            return widget;
          }
          return {
            ...widget,
            position: { x: item.x, y: item.y },
            size: { w: item.w, h: item.h },
          };
        })
      );
    },
    []
  );

  const resetToDefault = useCallback(() => {
    setWidgets(DEFAULT_WIDGETS.map((w) => ({ ...w, position: { ...w.position }, size: { ...w.size } })));
  }, []);

  return {
    widgets,
    addWidget,
    removeWidget,
    updateWidget,
    updateAllPositions,
    resetToDefault,
    startSnapshot,
    commitSnapshot,
    discardSnapshot,
  };
}
