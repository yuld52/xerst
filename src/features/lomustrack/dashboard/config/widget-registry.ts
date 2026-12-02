// ── Widget Registry ────────────────────────────────────────

import { WidgetType, type WidgetCategory, type WidgetMetadata } from "../types/widget";
import { KpiGrid } from "../components/KpiGrid";
import { KpiCard } from "../components/KpiCard";
import { DailyGoalCard } from "../components/DailyGoalCard";
import { RevenueChart } from "../components/RevenueChart";
import { PaymentMethodChart } from "../components/PaymentMethodChart";
import { HourlySalesChart } from "../components/HourlySalesChart";
import { SalesByCountryCard } from "../components/SalesByCountryCard";
import { TopCampaigns } from "../components/TopCampaigns";
import { PlatformChart } from "../components/PlatformChart";
import { PendingSalesCard } from "../components/PendingSalesCard";
import { SalesByCountryListCard } from "../components/SalesByCountryListCard";
import { SalesByProductCard } from "../components/SalesByProductCard";
import { ConversionFunnelCard } from "../components/ConversionFunnelCard";
import { HourlyProfitChart } from "../components/HourlyProfitChart";
import { DailySalesChart } from "../components/DailySalesChart";
import { HourlyComparisonChart } from "../components/HourlyComparisonChart";

export const WIDGET_CATEGORIES: { id: WidgetCategory; label: string }[] = [
  { id: "metas", label: "Metas" },
  { id: "geral", label: "Geral" },
  { id: "graficos", label: "Gráficos Avançados" },
];

export const WIDGET_REGISTRY: Record<WidgetType, WidgetMetadata> = {
  // ── Metas ────────────────────────────────────────────────
  [WidgetType.GOAL_REVENUE]: {
    title: "Metas Diárias / Faturamento Líquido",
    category: "metas",
    defaultSize: { w: 4, h: 2 },
    minSize: { w: 3, h: 2 },
    description: "Acompanhe sua meta diária de faturamento líquido",
    configurable: true,
    component: DailyGoalCard,
  },
  [WidgetType.GOAL_PROFIT]: {
    title: "Metas Diárias / Lucro",
    category: "metas",
    defaultSize: { w: 4, h: 2 },
    minSize: { w: 3, h: 2 },
    description: "Acompanhe sua meta diária de lucro líquido",
    configurable: true,
    component: DailyGoalCard,
  },

  // ── Geral (Individual KPIs) ──────────────────────────────
  [WidgetType.KPI_REVENUE]: {
    title: "Faturamento Líquido",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Faturamento líquido total no período",
    component: KpiCard,
  },
  [WidgetType.KPI_GROSS_REVENUE]: {
    title: "Faturamento Bruto",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Faturamento bruto total antes de impostos e custos",
    component: KpiCard,
  },
  [WidgetType.KPI_SPEND]: {
    title: "Gastos com anúncios",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Total investido em anúncios e CPA",
    component: KpiCard,
  },
  [WidgetType.KPI_ROAS]: {
    title: "ROAS",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Retorno sobre gastos com anúncios",
    component: KpiCard,
  },
  [WidgetType.KPI_PROFIT]: {
    title: "Lucro",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Lucro líquido final",
    component: KpiCard,
  },
  [WidgetType.KPI_SALES]: {
    title: "Vendas",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Total de pedidos aprovados e ticket médio",
    component: KpiCard,
  },
  [WidgetType.KPI_MARGIN]: {
    title: "Margem de Lucro",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Margem percentual de lucro",
    component: KpiCard,
  },
  [WidgetType.KPI_CONVERSION]: {
    title: "Taxa de Conversão",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Taxa de conversão de cliques para vendas",
    component: KpiCard,
  },
  [WidgetType.KPI_CHARGEBACK]: {
    title: "Chargebacks",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Total e taxa de chargebacks",
    component: KpiCard,
  },
  [WidgetType.KPI_TICKET]: {
    title: "Ticket Médio",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Valor médio por venda aprovada",
    component: KpiCard,
  },
  [WidgetType.KPI_CPA]: {
    title: "CPA",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Custo por aquisição de cliente",
    component: KpiCard,
  },
  [WidgetType.KPI_PENDING_SALES]: {
    title: "Vendas Pendentes",
    category: "geral",
    defaultSize: { w: 3, h: 2 },
    minSize: { w: 2, h: 2 },
    description: "Valor e quantidade de pedidos pendentes no período",
    component: PendingSalesCard,
  },
  [WidgetType.KPI]: {
    title: "Resumo Completo (KPIs)",
    category: "geral",
    defaultSize: { w: 12, h: 4 },
    minSize: { w: 6, h: 4 },
    description: "Bloco completo com todos os 8 indicadores principais",
    component: KpiGrid,
  },

  // ── Gráficos Avançados ───────────────────────────────────
  [WidgetType.REVENUE_CHART]: {
    title: "Faturamento Líquido (Gráfico)",
    category: "graficos",
    defaultSize: { w: 8, h: 6 },
    minSize: { w: 4, h: 5 },
    description: "Gráfico de evolução diária de faturamento, investimento e lucro",
    component: RevenueChart,
  },
  [WidgetType.PAYMENT_METHOD_CHART]: {
    title: "Meios de Pagamento",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 5 },
    description: "Distribuição de vendas por método de pagamento",
    component: PaymentMethodChart,
  },
  [WidgetType.TOP_CAMPAIGNS]: {
    title: "Top Campanhas",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 5 },
    description: "Campanhas com melhor desempenho no período",
    component: TopCampaigns,
  },
  [WidgetType.HOURLY_SALES_CHART]: {
    title: "Vendas por Horário",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 5 },
    description: "Horários de pico de vendas no período",
    component: HourlySalesChart,
  },
  [WidgetType.SALES_BY_COUNTRY]: {
    title: "Vendas por País",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 5 },
    description: "Mapa e ranking de vendas por país",
    component: SalesByCountryCard,
  },
  [WidgetType.PLATFORM_CHART]: {
    title: "Vendas por Plataforma",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 5 },
    description: "Distribuição de faturamento por plataforma",
    component: PlatformChart,
  },
  [WidgetType.SALES_BY_COUNTRY_LIST]: {
    title: "Vendas / País",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 4 },
    description: "Lista detalhada de vendas e percentual por país",
    component: SalesByCountryListCard,
  },
  [WidgetType.SALES_BY_PRODUCT]: {
    title: "Vendas / Produto",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 4 },
    description: "Ranking de vendas e participação por produto",
    component: SalesByProductCard,
  },
  [WidgetType.CONVERSION_FUNNEL]: {
    title: "Funil de Conversão",
    category: "graficos",
    defaultSize: { w: 6, h: 5 },
    minSize: { w: 4, h: 4 },
    description: "Funil visual de cliques, visitas, ICs e vendas",
    component: ConversionFunnelCard,
  },
  [WidgetType.HOURLY_PROFIT_CHART]: {
    title: "Lucro / Horário",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 5 },
    description: "Lucro estimado por hora do dia",
    component: HourlyProfitChart,
  },
  [WidgetType.DAILY_SALES_CHART]: {
    title: "Vendas / Dia",
    category: "graficos",
    defaultSize: { w: 4, h: 6 },
    minSize: { w: 3, h: 5 },
    description: "Quantidade de vendas aprovadas por dia",
    component: DailySalesChart,
  },
  [WidgetType.HOURLY_COMPARISON_CHART]: {
    title: "Faturamento x Investimento x Lucro por Hora",
    category: "graficos",
    defaultSize: { w: 6, h: 6 },
    minSize: { w: 4, h: 5 },
    description: "Comparativo por hora de faturamento, investimento e lucro",
    component: HourlyComparisonChart,
  },
};

export function getWidgetMetadata(type: WidgetType): WidgetMetadata | undefined {
  return WIDGET_REGISTRY[type];
}

export function getWidgetTypesByCategory(category: WidgetCategory): WidgetType[] {
  return (Object.entries(WIDGET_REGISTRY) as [WidgetType, WidgetMetadata][])
    .filter(([_, metadata]) => metadata.category === category)
    .map(([type]) => type);
}
