from .models import Destination, Transaction, Merchant, CreditProfile

merchant = Merchant(
    name="Amina Bello",
    business="Bello General Trading",
    location="Balogun Market, Lagos",
    currency="NGN",
    balance=1284500,
)

destinations: list[Destination] = [
    Destination(id="kwame", name="Kwame Owusu", place="Kantamanto Market, Accra", country="Ghana", currency="GHS"),
    Destination(id="fatou", name="Fatou Diallo", place="Grand Marche, Cotonou", country="Benin", currency="XOF"),
    Destination(id="yaw", name="Yaw Mensah", place="Makola Market, Accra", country="Ghana", currency="GHS"),
]

transactions: list[Transaction] = [
    Transaction(id="t1", counterparty="Kwame Owusu", place="Kantamanto Market, Accra", direction="out",
                amount=210000, date="2026-07-30", status="settled", invoice_no="INV-0148"),
    Transaction(id="t2", counterparty="Fatou Diallo", place="Grand Marche, Cotonou", direction="in",
                amount=96000, date="2026-07-29", status="settled", invoice_no="INV-0147"),
    Transaction(id="t3", counterparty="Yaw Mensah", place="Makola Market, Accra", direction="out",
                amount=358200, date="2026-07-28", status="settled", invoice_no="INV-0146"),
    Transaction(id="t4", counterparty="Chidi Okafor", place="Balogun Market, Lagos", direction="in",
                amount=145000, date="2026-07-27", status="pending", invoice_no="INV-0145"),
    Transaction(id="t5", counterparty="Abena Asante", place="Kejetia Market, Kumasi", direction="out",
                amount=67500, date="2026-07-25", status="settled", invoice_no="INV-0144"),
]

credit_profile = CreditProfile(
    score=712,
    score_label="Good standing",
    tier="Silver Trader",
    months_active=8,
    on_time_rate=0.97,
    total_settled=42,
    volume_last_90_days=3120000,
    next_tier="Gold Trader",
    next_tier_progress=0.64,
)

_invoice_counter = {"n": 149}


def peek_invoice_no() -> str:
    """The invoice number the next settled payment will get, without consuming it."""
    return f"INV-{_invoice_counter['n']:04d}"


def next_invoice_no() -> str:
    invoice_no = peek_invoice_no()
    _invoice_counter["n"] += 1
    return invoice_no
