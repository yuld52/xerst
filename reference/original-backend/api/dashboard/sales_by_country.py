"""
Sales aggregation by buyer country endpoint.
"""
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from api.auth.deps import get_company_id
from database.core.connection import get_db
from database.models.transaction import PaymentPlatform, Transaction, TransactionStatus

router = APIRouter(tags=["dashboard"])

COUNTRY_NAMES = {
    "BR": "Brasil",
    "PT": "Portugal",
    "AO": "Angola",
    "MZ": "Moçambique",
    "ZA": "África do Sul",
    "US": "Estados Unidos",
    "DE": "Alemanha",
    "FR": "França",
    "ES": "Espanha",
    "GB": "Reino Unido",
    "AR": "Argentina",
    "CO": "Colômbia",
    "MX": "México",
}


@router.get("/dashboard/sales-by-country")
def sales_by_country(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    platform: Optional[str] = Query(None),
    product_id: Optional[int] = Query(None),
    account_slug: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    company_id: int = Depends(get_company_id),
):
    """
    Returns approved sales aggregated by buyer country for the authenticated company.
    If Transaction.customer_country is not present on the schema, returns an empty list
    so dashboard widgets degrade gracefully instead of failing with HTTP 404/500.
    """
    country_col = getattr(Transaction, "customer_country", None)
    if country_col is None:
        return []

    q = (
        db.query(
            country_col.label("country_code"),
            func.count(Transaction.id).label("sales"),
            func.coalesce(func.sum(func.coalesce(Transaction.amount_mzn, Transaction.amount)), 0).label("revenue"),
        )
        .filter(
            Transaction.company_id == company_id,
            Transaction.status == TransactionStatus.APPROVED,
            country_col.isnot(None),
        )
    )
    if start_date:
        q = q.filter(Transaction.created_at >= start_date)
    if end_date:
        q = q.filter(Transaction.created_at <= end_date)
    if platform and platform != "all":
        try:
            q = q.filter(Transaction.platform == PaymentPlatform(platform.lower()))
        except ValueError:
            return []
    if product_id is not None:
        q = q.filter(Transaction.product_id == product_id)
    if account_slug:
        q = q.filter(Transaction.webhook_slug == account_slug)

    q = q.group_by(country_col).order_by(func.count(Transaction.id).desc())

    return [
        {
            "country_code": row.country_code,
            "country_name": COUNTRY_NAMES.get(row.country_code, row.country_code),
            "sales": int(row.sales or 0),
            "revenue": float(row.revenue or 0),
        }
        for row in q.all()
        if row.country_code
    ]
