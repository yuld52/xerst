"""
Serviço central de moedas e conversão para Metical (MZN).
Moçambique utiliza o Metical (MZN / MT).

Cotações de conversão de referência para Metical:
- 1 USD = 63.76 MZN
- 1 BRL = 11.25 MZN
- 1 EUR = 67.95 MZN
- 1 MZN = 1 MZN
"""
import logging
from typing import Tuple

logger = logging.getLogger(__name__)

RATES_TO_MZN = {
    "USD": 63.76,
    "BRL": 11.25,
    "EUR": 67.95,
    "MZN": 1.0,
    "MT": 1.0,
    # Taxas de referência alinhadas à moeda de exibição do frontend.
    "ZAR": 11.25 / 3.15,
    "AOA": 11.25 / 161.4,
}

BASE_MZN_PER_BRL = 11.25  # Base interna do sistema alinhada com frontend (valor * 11.25)


def normalize_currency_code(currency: str | None) -> str:
    """Normaliza o código de moeda para ISO uppercase."""
    if not currency:
        return "BRL"
    c = str(currency).strip().upper()
    if c in {"USD", "$", "US$", "DOLAR", "DOLLAR"}:
        return "USD"
    if c in {"BRL", "R$", "REAL", "REAIS"}:
        return "BRL"
    if c in {"EUR", "€", "EURO"}:
        return "EUR"
    if c in {"MZN", "MT", "METICAL", "METICAIS"}:
        return "MZN"
    if c in {"ZAR", "RAND"}:
        return "ZAR"
    if c in {"AOA", "KWANZA", "KWANZAS"}:
        return "AOA"
    return c


def to_metical(amount: float, currency: str | None) -> float:
    """Converte um valor em qualquer moeda suportada diretamente para Metical (MZN)."""
    curr = normalize_currency_code(currency)
    if curr not in RATES_TO_MZN:
        raise ValueError(f"Moeda não suportada: {curr}. Use USD, BRL, EUR, MZN, ZAR ou AOA.")
    rate = RATES_TO_MZN[curr]
    return round(float(amount) * rate, 2)


def to_system_base(amount: float, currency: str | None) -> Tuple[float, float, str, float]:
    """
    Processa um valor recebido em qualquer moeda (USD, BRL, MZN, EUR) e retorna:
    (amount_base, amount_mzn, original_currency, original_amount)

    - amount_base: Valor normalizado para a base do sistema (base * 11.25 == amount_mzn)
    - amount_mzn: Valor exato em Meticais (MT)
    - original_currency: Código da moeda de origem ('USD', 'BRL', etc.)
    - original_amount: Valor original recebido na moeda de origem
    """
    curr = normalize_currency_code(currency)
    if curr not in RATES_TO_MZN:
        raise ValueError(f"Moeda não suportada: {curr}. Use USD, BRL, EUR, MZN, ZAR ou AOA.")
    orig_amt = float(amount or 0.0)
    mzn_amt = to_metical(orig_amt, curr)
    base_amt = round(mzn_amt / BASE_MZN_PER_BRL, 4)
    return base_amt, mzn_amt, curr, orig_amt


def convert_spend_to_system_base(spend: float, currency: str | None) -> float:
    """
    Converte o spend da Meta Ads (que vem na moeda da conta de anúncios, ex: USD ou BRL)
    para a base do sistema (BRL base), garantindo que ao multiplicar por 11.25 no frontend
    ou subtrair do revenue, o valor em Meticais (MT) seja matematicamente exato.
    """
    if not spend:
        return 0.0
    base_amt, _, _, _ = to_system_base(spend, currency)
    return base_amt

