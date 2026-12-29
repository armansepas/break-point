from pathlib import Path
from tempfile import TemporaryDirectory
import json
import unittest

import httpx
from fpdf import FPDF

from answer import read
from evaluate import score
from intake import fixture, extract
from search import pack, search, cosine, terms


class Library(unittest.TestCase):
    def setUp(self):
        td = TemporaryDirectory()
        self.addCleanup(td.cleanup)
        self.root = Path(td.name)
        self.docs = fixture(self.root)

    def test_intake(self):
        self.assertEqual(len(self.docs), 10)
        self.assertEqual(len({d.key for d in self.docs}), 10)
        self.assertIn("Damaged kettle, contact support.", search("ZX-42", self.docs)["final"][0].text)
        self.assertEqual(terms("ZX-41 and ZX-42"), ["zx-41", "and", "zx-42"])

    def test_blank_pdf(self):
        pdf = FPDF()
        pdf.add_page()
        path = self.root / "blank.pdf"
        pdf.output(path)
        with self.assertRaisesRegex(ValueError, "page 1"):
            extract(path, "public")

    def test_new_version(self):
        path = self.root / "hours.txt"
        old = extract(path, "public")[0]
        path.write_text("The counter opens at ten.", encoding="utf-8")
        new = extract(path, "public")[0]
        self.assertEqual(old.place, new.place)
        self.assertNotEqual(old.key, new.key)

    def test_bad_records(self):
        for name, data in (("bad.csv", "code,policy\nA,x\nA,y"), ("bad.jsonl", '{"text":42}'),
                           ("empty.txt", "  "), ("bad.csv", "code,policy\nA,x,y")):
            path = self.root / name
            path.write_text(data, encoding="utf-8")
            with self.assertRaises(ValueError):
                extract(path, "public")

    def test_visibility(self):
        for docs in search("staff express delivery", self.docs).values():
            self.assertTrue(all(d.scope == "public" for d in docs))
        self.assertEqual(search("staff", self.docs, staff=True)["final"][0].scope, "staff")

    def test_vectors(self):
        self.assertEqual(cosine([0], [1]), 0)
        with self.assertRaises(ValueError):
            cosine([1, 2], [1])

    def test_candidate_metrics(self):
        results = list(score(self.docs))
        self.assertEqual(results[0][1], [None, None, 1, 2, 1])
        self.assertEqual(results[-1], ("final", [1]*5, ["desk parking policy"]))

    def test_budget(self):
        self.assertFalse(pack(self.docs, 2))
        self.assertEqual(pack(self.docs, len(self.docs[0].text)), [self.docs[0]])

    def ask(self, choice):
        def provider(request):
            payload = json.loads(request.content)
            passages = json.loads(payload["messages"][1]["content"])["passages"]
            self.assertTrue(passages)
            self.assertFalse(any("for staff" in text for text in passages))
            return httpx.Response(200, json={"done": True, "message": {
                "content": json.dumps({"choice": choice})}})
        with httpx.Client(base_url="http://fixture", transport=httpx.MockTransport(provider)) as client:
            return read(client, "fixture", "rush shipping fee", self.docs)

    def test_generated_choice(self):
        self.assertEqual(self.ask(1).place, "page 2")
        self.assertIsNone(self.ask(0))
        for invalid in (3, -1, True, "1"):
            with self.assertRaises(ValueError):
                self.ask(invalid)

    def test_valid_but_wrong(self):
        self.assertEqual(self.ask(2).place, "page 1")

    def test_missing_product_never_calls_provider(self):
        self.assertIsNone(read(None, "fixture", "ZX-99 kettle", self.docs))
