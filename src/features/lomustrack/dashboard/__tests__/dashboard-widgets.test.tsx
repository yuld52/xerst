import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ValueDisplayProvider } from "@/contexts/ValueDisplayContext";
import { WidgetWrapper } from "../components/WidgetWrapper";
import { WidgetType, type WidgetConfig } from "../types/widget";
import { setCurrency } from "@/lib/currencySettings";

// Polyfill ResizeObserver for Recharts ResponsiveContainer in jsdom
globalThis.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock API services used by self-fetching cards
vi.mock("@/services/dashboard", () => ({
  fetchSalesByCountry: vi.fn().mockResolvedValue([
    { country_code: "BR", country_name: "Brasil", sales: 12, revenue: 1200 },
  ]),
}));

vi.mock("@/services/sales", () => ({
  fetchTransactions: vi.fn().mockResolvedValue({
    total: 3,
    page: 1,
    per_page: 200,
    items: [
      { id: 1, amount: 150, product_name: "Produto A" },
      { id: 2, amount: 250, product_name: "Produto B" },
    ],
  }),
}));

vi.mock("@/services/funnel", () => ({
  fetchFunnelData: vi.fn().mockResolvedValue([
    {
      productId: "1",
      productName: "Produto A",
      stages: [
        { name: "Cliques", value: 100 },
        { name: "Vis. Página", value: 80 },
        { name: "ICs", value: 20 },
        { name: "Vendas Inic.", value: 10 },
        { name: "Vendas Apr.", value: 5 },
      ],
    },
  ]),
}));

const sampleKpis = {
  total_revenue: 1000,
  total_spend: 200,
  profit: 800,
  total_sales: 10,
  average_ticket: 100,
  cpa: 20,
  roas: 5,
  profit_margin: 80,
  conversion_rate: 4.5,
  total_clicks: 220,
  chargeback_amount: 0,
  chargeback_rate: 0,
  refunded_count: 0,
  chargeback_count: 0,
};

const sampleData = {
  kpis: sampleKpis,
  daily_revenue: [
    { date: "2026-12-01", revenue: 500, spend: 100, profit: 400, sales: 5 },
    { date: "2026-12-02", revenue: 500, spend: 100, profit: 400, sales: 5 },
  ],
  platform_distribution: [{ name: "Hotmart", value: 1000, sales: 10, fill: "#0b63e5" }],
  payment_distribution: [{ name: "Pix", value: 700 }, { name: "Cartão", value: 300 }],
  top_campaigns: [
    { name: "Campanha 1", spend: 200, revenue: 1000, sales: 10, profit: 800, roas: 5, cpa: 20 },
  ],
  hourly_sales: [
    { hour: "10:00", sales: 4, revenue: 400 },
    { hour: "11:00", sales: 6, revenue: 600 },
  ],
};

const sampleFilters = {
  datePreset: "today" as const,
  dateStart: "",
  dateEnd: "",
  product: "all",
  platform: "all",
  accountSlug: "all",
  taxEnabled: false,
  opCostsEnabled: false,
};

function renderWidget(type: WidgetType, config?: Record<string, unknown>) {
  const widget: WidgetConfig = {
    id: `test-${type}`,
    type,
    title: type,
    position: { x: 0, y: 0 },
    size: { w: 4, h: 4 },
    config,
  };
  return render(
    <TooltipProvider>
      <ValueDisplayProvider>
        <WidgetWrapper
          widget={widget}
          kpis={sampleKpis}
          data={sampleData}
          filters={sampleFilters}
          taxEnabled={false}
          taxRate={0}
          opCostsEnabled={false}
          opCostsTotal={0}
        />
      </ValueDisplayProvider>
    </TooltipProvider>,
  );
}

describe("Dashboard Widgets", () => {
  beforeEach(() => {
    setCurrency("BRL");
  });

  it("renders all individual KPI widgets with real KPI values", () => {
    const kpiWidgets: [WidgetType, string][] = [
      [WidgetType.KPI_REVENUE, "Faturamento Líquido"],
      [WidgetType.KPI_GROSS_REVENUE, "Faturamento Bruto"],
      [WidgetType.KPI_SPEND, "Gastos com anúncios"],
      [WidgetType.KPI_ROAS, "ROAS"],
      [WidgetType.KPI_PROFIT, "Lucro"],
      [WidgetType.KPI_SALES, "Vendas"],
      [WidgetType.KPI_MARGIN, "Margem de Lucro"],
      [WidgetType.KPI_CONVERSION, "Taxa de Conversão"],
      [WidgetType.KPI_CHARGEBACK, "Chargebacks"],
      [WidgetType.KPI_TICKET, "Ticket Médio"],
      [WidgetType.KPI_CPA, "CPA"],
    ];

    for (const [type, expectedTitle] of kpiWidgets) {
      const { unmount } = renderWidget(type);
      expect(screen.getByText(expectedTitle)).toBeTruthy();
      unmount();
    }
  });

  it("renders Daily Goal widgets at 0,00% before being configured", () => {
    renderWidget(WidgetType.GOAL_PROFIT);
    expect(screen.getByText("Meta Diária / Lucro")).toBeTruthy();
    expect(screen.getByText("0,00%")).toBeTruthy();
  });

  it("renders all chart widgets without errors", () => {
    const chartWidgets: [WidgetType, string][] = [
      [WidgetType.REVENUE_CHART, "Performance Diária"],
      [WidgetType.PAYMENT_METHOD_CHART, "Vendas por Pagamento"],
      [WidgetType.HOURLY_SALES_CHART, "Vendas por Hora"],
      [WidgetType.HOURLY_PROFIT_CHART, "Lucro / Horário"],
      [WidgetType.DAILY_SALES_CHART, "Vendas / Dia"],
      [WidgetType.HOURLY_COMPARISON_CHART, "Faturamento x Investimento x Lucro por Hora"],
      [WidgetType.TOP_CAMPAIGNS, "Top Campanhas"],
      [WidgetType.PLATFORM_CHART, "Vendas por Plataforma"],
    ];

    for (const [type, expectedTitle] of chartWidgets) {
      const { unmount } = renderWidget(type);
      expect(screen.getByText(expectedTitle)).toBeTruthy();
      unmount();
    }
  });

  it("fetches real data for async widgets (Country List, Pending Sales, Product Sales, Funnel)", async () => {
    const { unmount: u1 } = renderWidget(WidgetType.SALES_BY_COUNTRY_LIST);
    await waitFor(() => expect(screen.getByText("Brasil")).toBeTruthy());
    u1();

    const { unmount: u2 } = renderWidget(WidgetType.KPI_PENDING_SALES);
    await waitFor(() => expect(screen.getByText("3 pedidos")).toBeTruthy());
    u2();

    const { unmount: u3 } = renderWidget(WidgetType.SALES_BY_PRODUCT);
    await waitFor(() => expect(screen.getByText("Produto A")).toBeTruthy());
    u3();

    const { unmount: u4 } = renderWidget(WidgetType.CONVERSION_FUNNEL);
    await waitFor(() => expect(screen.getByText("Cliques")).toBeTruthy());
    u4();
  });
});
