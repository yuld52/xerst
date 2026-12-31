import { describe, expect, it } from "vitest";
import { formatMZN } from "@/lib/currency";
import { calcCompanyKpis } from "@/utils/company-kpis";
import { buildFunnelGeometry } from "@/features/lomustrack/funnel/components/funnelGeometry";

import { fmtCompact, fmtNumber } from "@/utils/format";

describe("calculation & formatting fixes", () => {
  it("formats MZN and numbers in full without abbreviations even when compact is passed", () => {
    expect(formatMZN(-5000, { compact: true })).toBe(`MT ${(-5000).toLocaleString("pt-MZ")}`);
    expect(formatMZN(-1_500_000, { compact: true })).toBe(
      `MT ${(-1_500_000).toLocaleString("pt-MZ")}`,
    );
    expect(formatMZN(2500, { compact: true })).toBe(`MT ${(2500).toLocaleString("pt-MZ")}`);
    expect(formatMZN(-120, { compact: true, showSymbol: false })).toBe(
      (-120).toLocaleString("pt-MZ"),
    );

    const compactValue = fmtCompact(1_250_000);
    expect(compactValue).not.toMatch(/\b(k|M|B|mil)\b/i);
    expect(fmtNumber(1_250_000)).toBe((1_250_000).toLocaleString("pt-BR"));
  });

  it("includes spend-only months in operating costs and calculates purchaseFrequency", () => {
    const result = calcCompanyKpis(
      [
        { month: "2026-01", revenue: 0, spend: 500 } as never,
        { month: "2026-02", revenue: 2000, spend: 500 } as never,
      ],
      {
        tax_rate: 10,
        operational_costs: [{ name: "Tool", amount: 100 }],
      } as never,
      10,
      4,
    );

    expect(result.currentMonth).toBe(2);
    expect(result.totalOpCosts).toBe(200);
    expect(result.taxAmount).toBe(200);
    expect(result.totalProfit).toBe(1000);
    expect(result.netProfit).toBe(600);
    expect(result.purchaseFrequency).toBe(2.5);
    expect(result.repurchaseRate).toBe(2.5);
    expect(result.aov).toBe(200);
  });

  it("handles empty funnel values safely and produces valid SVG path without duplicate coords", () => {
    const empty = buildFunnelGeometry([], 3);
    expect(empty.pathD).toBe("");

    const valid = buildFunnelGeometry([100, 50, 10], 3);
    expect(valid.pathD.startsWith("M ")).toBe(true);
    expect(valid.pathD.endsWith(" Z")).toBe(true);
    expect(valid.pathD).toMatch(/ L \d+(\.\d+)? \d+(\.\d+)? C /);
  });
});
