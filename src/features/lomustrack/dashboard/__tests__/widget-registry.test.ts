// ── Widget Registry Tests ─────────────────────────────────

import { describe, it, expect } from "vitest";
import { WIDGET_REGISTRY, getWidgetMetadata, getWidgetTypesByCategory } from "../config/widget-registry";
import { WidgetType, type WidgetCategory } from "../types/widget";

describe("Widget Registry", () => {
  it("contains all expected widget types", () => {
    const widgetTypes = Object.keys(WIDGET_REGISTRY);
    expect(widgetTypes.length).toBeGreaterThanOrEqual(19);

    expect(widgetTypes).toContain(WidgetType.GOAL_REVENUE);
    expect(widgetTypes).toContain(WidgetType.GOAL_PROFIT);
    expect(widgetTypes).toContain(WidgetType.KPI_REVENUE);
    expect(widgetTypes).toContain(WidgetType.KPI_SPEND);
    expect(widgetTypes).toContain(WidgetType.KPI_ROAS);
    expect(widgetTypes).toContain(WidgetType.KPI_PROFIT);
    expect(widgetTypes).toContain(WidgetType.KPI);
    expect(widgetTypes).toContain(WidgetType.REVENUE_CHART);
    expect(widgetTypes).toContain(WidgetType.PAYMENT_METHOD_CHART);
    expect(widgetTypes).toContain(WidgetType.HOURLY_SALES_CHART);
    expect(widgetTypes).toContain(WidgetType.SALES_BY_COUNTRY);
    expect(widgetTypes).toContain(WidgetType.TOP_CAMPAIGNS);
    expect(widgetTypes).toContain(WidgetType.PLATFORM_CHART);
  });

  it("each widget has valid metadata with required fields", () => {
    Object.entries(WIDGET_REGISTRY).forEach(([_type, metadata]) => {
      expect(metadata).toHaveProperty("title");
      expect(metadata).toHaveProperty("category");
      expect(metadata).toHaveProperty("defaultSize");
      expect(metadata).toHaveProperty("component");

      expect(metadata.title).toBeTruthy();
      expect(typeof metadata.title).toBe("string");

      expect(metadata.category).toBeTruthy();
      expect(typeof metadata.category).toBe("string");

      expect(metadata.defaultSize.w).toBeGreaterThan(0);
      expect(metadata.defaultSize.h).toBeGreaterThan(0);
      expect(metadata.component).toBeDefined();
    });
  });

  it("default sizes are reasonable grid dimensions", () => {
    Object.entries(WIDGET_REGISTRY).forEach(([type, metadata]) => {
      const { w, h } = metadata.defaultSize;
      expect(w).toBeGreaterThanOrEqual(1);
      expect(w).toBeLessThanOrEqual(12);
      expect(h).toBeGreaterThanOrEqual(1);
      expect(h).toBeLessThanOrEqual(10);

      if (type === WidgetType.KPI) {
        expect(w).toBe(12);
      }
    });
  });

  it("widgets are correctly categorized", () => {
    expect(WIDGET_REGISTRY[WidgetType.GOAL_REVENUE].category).toBe("metas");
    expect(WIDGET_REGISTRY[WidgetType.GOAL_PROFIT].category).toBe("metas");
    expect(WIDGET_REGISTRY[WidgetType.KPI_REVENUE].category).toBe("geral");
    expect(WIDGET_REGISTRY[WidgetType.KPI].category).toBe("geral");
    expect(WIDGET_REGISTRY[WidgetType.REVENUE_CHART].category).toBe("graficos");
    expect(WIDGET_REGISTRY[WidgetType.TOP_CAMPAIGNS].category).toBe("graficos");
  });

  it("getWidgetMetadata returns correct metadata for valid type", () => {
    const kpiMetadata = getWidgetMetadata(WidgetType.KPI);
    expect(kpiMetadata).toBeDefined();
    expect(kpiMetadata?.title).toBe("Resumo Completo (KPIs)");
    expect(kpiMetadata?.category).toBe("geral");
  });

  it("getWidgetMetadata returns undefined for invalid type", () => {
    const invalidMetadata = getWidgetMetadata("invalid-type" as WidgetType);
    expect(invalidMetadata).toBeUndefined();
  });

  it("getWidgetTypesByCategory returns correct widgets for each category", () => {
    const metasWidgets = getWidgetTypesByCategory("metas");
    expect(metasWidgets).toHaveLength(2);
    expect(metasWidgets).toContain(WidgetType.GOAL_REVENUE);
    expect(metasWidgets).toContain(WidgetType.GOAL_PROFIT);

    const geralWidgets = getWidgetTypesByCategory("geral");
    expect(geralWidgets).toContain(WidgetType.KPI);
    expect(geralWidgets).toContain(WidgetType.KPI_REVENUE);

    const graficosWidgets = getWidgetTypesByCategory("graficos");
    expect(graficosWidgets).toHaveLength(12);
    expect(graficosWidgets).toContain(WidgetType.REVENUE_CHART);
    expect(graficosWidgets).toContain(WidgetType.PAYMENT_METHOD_CHART);
    expect(graficosWidgets).toContain(WidgetType.HOURLY_SALES_CHART);
    expect(graficosWidgets).toContain(WidgetType.HOURLY_PROFIT_CHART);
    expect(graficosWidgets).toContain(WidgetType.DAILY_SALES_CHART);
    expect(graficosWidgets).toContain(WidgetType.HOURLY_COMPARISON_CHART);
    expect(graficosWidgets).toContain(WidgetType.SALES_BY_COUNTRY);
    expect(graficosWidgets).toContain(WidgetType.SALES_BY_COUNTRY_LIST);
    expect(graficosWidgets).toContain(WidgetType.SALES_BY_PRODUCT);
    expect(graficosWidgets).toContain(WidgetType.CONVERSION_FUNNEL);
    expect(graficosWidgets).toContain(WidgetType.TOP_CAMPAIGNS);
    expect(graficosWidgets).toContain(WidgetType.PLATFORM_CHART);
  });

  it("getWidgetTypesByCategory returns empty array for non-existent category", () => {
    const noWidgets = getWidgetTypesByCategory("non-existent" as WidgetCategory);
    expect(noWidgets).toHaveLength(0);
  });

  it("all widgets have descriptions", () => {
    Object.entries(WIDGET_REGISTRY).forEach(([_type, metadata]) => {
      expect(metadata.description).toBeDefined();
      expect(typeof metadata.description).toBe("string");
    });
  });
});
