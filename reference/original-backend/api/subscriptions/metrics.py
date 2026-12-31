"""
Internal LomusTrack SaaS subscription plan endpoints.
"""
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from api.auth.deps import get_company_id, get_current_user
from database.core.connection import get_db
from database.models.admin import Admin, UserRole
from database.models.facebook_account import FacebookAccount
from database.models.subscription_plan_request import SubscriptionPlanRequest
from database.models.transaction import Transaction, TransactionStatus
from database.models.webhook_endpoint import WebhookEndpoint
from services.subscription_limits import LOMUS_PLANS

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


class PlanUpgradeRequest(BaseModel):
    plan_id: Literal["premium", "monster"]


@router.get("/current")
def get_current_subscription(
    db: Session = Depends(get_db),
    company_id: int = Depends(get_company_id),
):
    """Return the current LomusTrack plan, usage counters, and any pending upgrade request."""
    owner = (
        db.query(Admin)
        .filter(Admin.company_id == company_id, Admin.role == UserRole.owner)
        .order_by(Admin.id)
        .first()
    )
    if not owner:
        owner = (
            db.query(Admin)
            .filter(Admin.company_id == company_id)
            .order_by(Admin.id)
            .first()
        )

    plan_id = (
        owner.subscription_plan
        if owner and owner.subscription_plan in LOMUS_PLANS
        else "free"
    )
    plan_data = LOMUS_PLANS[plan_id]

    month_start = (
        datetime.now(timezone.utc)
        .replace(day=1, hour=0, minute=0, second=0, microsecond=0, tzinfo=None)
    )
    approved_sales_this_month = (
        db.query(func.count(Transaction.id))
        .filter(
            Transaction.company_id == company_id,
            Transaction.status == TransactionStatus.APPROVED,
            Transaction.created_at >= month_start,
        )
        .scalar()
        or 0
    )
    ad_accounts = (
        db.query(func.count(FacebookAccount.id))
        .filter(FacebookAccount.company_id == company_id)
        .scalar()
        or 0
    )
    webhooks = (
        db.query(func.count(WebhookEndpoint.id))
        .filter(WebhookEndpoint.company_id == company_id)
        .scalar()
        or 0
    )

    pending = (
        db.query(SubscriptionPlanRequest)
        .filter(
            SubscriptionPlanRequest.company_id == company_id,
            SubscriptionPlanRequest.status == "pending",
        )
        .order_by(SubscriptionPlanRequest.created_at.desc())
        .first()
    )

    return {
        "plan_id": plan_id,
        "plan": {
            "name": plan_data["name"],
            "monthly_price": plan_data["monthly_price"],
            "sales_limit": plan_data["sales_limit"],
            "ad_account_limit": plan_data["ad_account_limit"],
            "webhook_limit": plan_data["webhook_limit"],
        },
        "started_at": (
            owner.subscription_started_at.isoformat()
            if owner and owner.subscription_started_at
            else None
        ),
        "expires_at": (
            owner.subscription_expires_at.isoformat()
            if owner and owner.subscription_expires_at
            else None
        ),
        "usage": {
            "approved_sales_this_month": int(approved_sales_this_month),
            "ad_accounts": int(ad_accounts),
            "webhooks": int(webhooks),
        },
        "available_plans": [
            {"id": pid, **pdata} for pid, pdata in LOMUS_PLANS.items()
        ],
        "pending_plan_request": (
            {
                "id": pending.id,
                "plan_id": pending.requested_plan,
                "created_at": (
                    pending.created_at.isoformat() if pending.created_at else None
                ),
            }
            if pending
            else None
        ),
    }


@router.post("/requests")
def create_plan_request(
    payload: PlanUpgradeRequest,
    db: Session = Depends(get_db),
    current_user: Admin = Depends(get_current_user),
    company_id: int = Depends(get_company_id),
):
    """Create a pending internal upgrade request for the company's LomusTrack plan."""
    if current_user.role not in (UserRole.owner, UserRole.admin, UserRole.superadmin):
        raise HTTPException(
            status_code=403,
            detail="Apenas proprietários ou administradores podem solicitar mudança de plano.",
        )

    owner = (
        db.query(Admin)
        .filter(Admin.company_id == company_id, Admin.role == UserRole.owner)
        .order_by(Admin.id)
        .first()
    )
    current_plan = (
        owner.subscription_plan
        if owner and owner.subscription_plan in LOMUS_PLANS
        else "free"
    )
    if current_plan == payload.plan_id:
        raise HTTPException(
            status_code=400,
            detail="Sua empresa já está neste plano.",
        )

    existing = (
        db.query(SubscriptionPlanRequest)
        .filter(
            SubscriptionPlanRequest.company_id == company_id,
            SubscriptionPlanRequest.status == "pending",
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=409,
            detail="Já existe uma solicitação de plano pendente para esta empresa.",
        )

    req = SubscriptionPlanRequest(
        company_id=company_id,
        requested_by_admin_id=current_user.id,
        requested_plan=payload.plan_id,
        status="pending",
    )
    db.add(req)
    db.commit()
    db.refresh(req)

    return {
        "id": req.id,
        "plan_id": req.requested_plan,
        "status": req.status,
    }
