"""Synthetic receipts. Run with Python 3.13 and pandas 3.1.2."""
import pandas as pd

def report(orders, events):
    if orders.order_id.isna().any() or orders.order_id.duplicated().any():
        raise ValueError("one receipt per known order")
    if events[["event_id", "order_id"]].isna().any().any():
        raise ValueError("missing event identity")
    distinct = events.drop_duplicates().reset_index(drop=True)
    if distinct.event_id.duplicated().any():
        raise ValueError("same event ID, different contents")
    if not distinct.order_id.isin(orders.order_id).all():
        raise ValueError("event without receipt")
    starts = pd.to_datetime(orders.placed, utc=True, errors="raise")
    ends = pd.to_datetime(distinct["at"], utc=True, errors="raise")
    if starts.isna().any() or ends.isna().any():
        raise ValueError("missing timestamp")
    delivered = distinct.loc[distinct.kind.eq("delivered"), ["order_id"]].copy()
    delivered["end"] = ends.loc[delivered.index]
    joined = orders.assign(start=starts).merge(
        delivered, on="order_id", how="left", validate="one_to_one"
    )
    joined["minutes"] = (joined.end - joined.start).dt.total_seconds() / 60
    if joined.minutes.lt(0).any():
        raise ValueError("delivery before checkout")
    done = joined.dropna(subset=["end"])
    return {
        "orders": len(joined),
        "delivered": len(done),
        "cents": int(done.total_cents.sum()),
        "p90": float(done.minutes.quantile(.9)) if len(done) else None,
    }

def example():
    orders = pd.DataFrame([
        (42, 2000, "2026-12-20T18:00Z"),
        (43, 1100, "2026-12-20T18:10Z"),
        (44, 900, "2026-12-20T18:20Z"),
    ], columns=["order_id", "total_cents", "placed"])
    events = pd.DataFrame([
        ("a", 42, "accepted", "2026-12-20T18:03Z"),
        ("b", 42, "delivered", "2026-12-20T18:20Z"),
        ("b", 42, "delivered", "2026-12-20T18:20Z"),
        ("c", 43, "delivered", "2026-12-20T18:50Z"),
    ], columns=["event_id", "order_id", "kind", "at"])
    return orders, events

if __name__ == "__main__":
    print(report(*example()))
