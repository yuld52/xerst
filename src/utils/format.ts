import { convertFromBRL, withSymbol } from "@/lib/currencySettings";

// Valores do sistema estão em BRL; são convertidos para a moeda escolhida nas configurações.
function convert(brlValue: number): number {
  return convertFromBRL(brlValue);
}

/** Formata um valor já convertido com o símbolo da moeda escolhida */
export function formatMZN(value: number, decimals: number = 2): string {
  return withSymbol(
    value.toLocaleString("pt-BR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }),
  );
}

/** Converte BRL para a moeda escolhida e formata */
export function convertAndFormatMZN(brlValue: number, decimals: number = 2): string {
  return formatMZN(convert(brlValue), decimals);
}

export function fmtCompact(value: number): string {
  const v = convert(value);
  return withSymbol(
    v.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
  );
}

export function fmtFull(value: number): string {
  return withSymbol(
    convert(value).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  );
}

export function fmtNumber(value: number): string {
  return value.toLocaleString("pt-BR");
}
