// ── Widget Type System ────────────────────────────────────

import type React from "react";

export enum WidgetType {
  // Individual KPIs
  KPI_REVENUE = "kpiRevenue",
  KPI_GROSS_REVENUE = "kpiGrossRevenue",
  KPI_SPEND = "kpiSpend",
  KPI_ROAS = "kpiRoas",
  KPI_PROFIT = "kpiProfit",
  KPI_SALES = "kpiSales",
  KPI_MARGIN = "kpiMargin",
  KPI_CONVERSION = "kpiConversion",
  KPI_CHARGEBACK = "kpiChargeback",
  KPI_TICKET = "kpiTicket",
  KPI_CPA = "kpiCpa",
  KPI_PENDING_SALES = "kpiPendingSales",
  // Daily Goals
  GOAL_REVENUE = "goalRevenue",
  GOAL_PROFIT = "goalProfit",
  // Legacy combined KPI grid
  KPI = "kpi",
  // Charts & Rankings
  REVENUE_CHART = "revenueChart",
  PAYMENT_METHOD_CHART = "paymentMethodChart",
  HOURLY_SALES_CHART = "hourlySalesChart",
  HOURLY_PROFIT_CHART = "hourlyProfitChart",
  DAILY_SALES_CHART = "dailySalesChart",
  HOURLY_COMPARISON_CHART = "hourlyComparisonChart",
  SALES_BY_COUNTRY = "salesByCountry",
  SALES_BY_COUNTRY_LIST = "salesByCountryList",
  SALES_BY_PRODUCT = "salesByProduct",
  CONVERSION_FUNNEL = "conversionFunnel",
  TOP_CAMPAIGNS = "topCampaigns",
  PLATFORM_CHART = "platformChart",
}

export interface WidgetPosition {
  x: number;
  y: number;
}

export interface WidgetSize {
  w: number; // width in grid columns
  h: number; // height in grid rows
}

export interface WidgetConfig {
  id: string;
  type: WidgetType;
  title: string;
  position: WidgetPosition;
  size: WidgetSize;
  config?: Record<string, unknown>;
}

export type WidgetCategory = "metas" | "geral" | "graficos";

export interface WidgetMetadata {
  title: string;
  category: WidgetCategory;
  icon?: string;
  defaultSize: WidgetSize;
  minSize?: WidgetSize;
  description?: string;
  configurable?: boolean;
  component?: React.ComponentType<any>;
}

export interface WidgetProps {
  widget: WidgetConfig;
  isEditMode?: boolean;
  onRemove?: (id: string) => void;
  onConfigure?: (id: string) => void;
  data?: any;
  settings?: any;
  filters?: any;
}
