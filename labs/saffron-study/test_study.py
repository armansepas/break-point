import unittest
import pandas as pd
from pydantic import ValidationError
from support import tools_for, evidence
from report import example, report

class Study(unittest.TestCase):
    def test_report(self):
        orders, events = example()
        self.assertEqual(report(orders, events), dict(orders=3, delivered=2, cents=3100, p90=38))
        self.assertIsNone(report(orders, events.iloc[:0])["p90"])

    def test_inconsistent_event(self):
        for k, v in [("order_id", 999), ("order_id", None), ("at", "2026-12-20T18:21Z"),
                     ("event_id", "second-delivery")]:
            o, e = example()
            e.loc[2, k] = v
            with self.assertRaises((ValueError, pd.errors.MergeError)):
                report(o, e)

    def test_tool(self):
        read = tools_for("mina")
        self.assertEqual(read.invoke({"order_id": 42}), "accepted")
        for n in [43, 99]:
            self.assertEqual(read.invoke({"order_id": n}), "unavailable")
        for args in [{"order_id": 43, "customer_id": "ali"}, {"order_id": "42"}, {"order_id": 0}]:
            with self.assertRaises(ValidationError):
                read.invoke(args)

    def test_scope(self):
        row = dict(restaurant=7, subject="pickup", start="2026-12-01", end="2027-01-01",
                   id="R7-v2", text="Bring the order number.")
        for shop, day, policies, want in [(7, "2026-12-01", [row], "quote"),
                (7, "2027-01-01", [row], "review"), (8, "2026-12-12", [row], "review"),
                (7, "2026-12-12", [row, row], "review")]:
            self.assertEqual(evidence(shop, "pickup", day, policies)["decision"], want)
