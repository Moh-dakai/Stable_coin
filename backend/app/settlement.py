import random
import time

from .models import SettlementStep


def score_risk(amount: int, destination_currency: str) -> float:
    """Toy risk-scoring stand-in: larger, unusual transfers score slightly
    higher risk. Real version would weigh trader history, velocity, device
    signals, etc. Kept deterministic-ish for demo stability."""
    base = 0.04
    size_component = min(amount / 5_000_000, 0.5)
    jitter = random.uniform(-0.01, 0.01)
    score = round(base + size_component + jitter, 3)
    return max(0.01, min(score, 0.95))


def run_settlement(amount: int, destination_currency: str) -> tuple[list[SettlementStep], float]:
    """Simulates the invisible stablecoin settlement rail: local currency
    in, stablecoin hop, local currency out. The steps here are for internal
    logging / a 'how it settled' expansion in the UI -- the merchant-facing
    flow never surfaces the word 'stablecoin'."""
    start = time.monotonic()

    steps = [
        SettlementStep(label="Received", detail="Local currency debited from sender balance"),
        SettlementStep(label="Converted", detail="Routed through stablecoin settlement layer"),
        SettlementStep(label="Delivered", detail=f"Converted to {destination_currency} at destination"),
    ]

    # simulate processing latency for the settlement (kept short for demo)
    time.sleep(random.uniform(0.05, 0.15))
    elapsed = round(time.monotonic() - start + random.uniform(1.2, 3.5), 1)

    return steps, elapsed


def compute_fee(amount: int) -> int:
    return round(amount * 0.012)
