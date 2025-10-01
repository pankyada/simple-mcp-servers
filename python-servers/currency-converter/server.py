"""Streamable HTTP MCP server that performs quick currency conversions."""

from __future__ import annotations

import os
from decimal import Decimal, ROUND_HALF_UP

from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Currency Converter", stateless_http=True)

_RATES = {
    "USD": Decimal("1.00"),
    "EUR": Decimal("0.92"),
    "GBP": Decimal("0.79"),
    "JPY": Decimal("157.34"),
    "AUD": Decimal("1.52"),
    "CAD": Decimal("1.37"),
    "INR": Decimal("83.10"),
    "BRL": Decimal("5.42"),
    "ZAR": Decimal("18.22"),
    "SGD": Decimal("1.35")
}


def _normalize(code: str) -> str | None:
    code_upper = code.strip().upper()
    return code_upper if code_upper in _RATES else None


@mcp.tool()
def convert(amount: float, from_currency: str, to_currency: str) -> str:
    """Convert an amount from one currency to another using static sample rates."""

    if amount < 0:
        return "Amount must be non-negative."

    source = _normalize(from_currency)
    target = _normalize(to_currency)

    if not source:
        return f"Unsupported source currency '{from_currency}'."

    if not target:
        return f"Unsupported target currency '{to_currency}'."

    usd_amount = Decimal(str(amount)) / _RATES[source]
    converted = (usd_amount * _RATES[target]).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

    return (
        f"{amount:.2f} {source} ≈ {converted} {target} "
        "(training rates – update for production)."
    )


@mcp.tool()
def list_currencies() -> str:
    """List supported ISO currency codes."""

    codes = sorted(_RATES)
    return ", ".join(codes)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "3052"))
    host = os.environ.get("HOST", "0.0.0.0")
    mcp.run(transport="streamable-http", host=host, port=port)
