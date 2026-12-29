"""Read small trusted fixtures with evidence locations. Never use this as an upload sandbox."""
from datetime import datetime
import csv
import json
from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path

from fpdf import FPDF
from markdown_it import MarkdownIt
from pypdf import PdfReader


@dataclass(frozen=True)
class Passage:
    document: str
    revision: str
    place: str
    scope: str
    text: str

    @property
    def key(self):
        return (self.scope, self.document, self.revision, self.place)


def blocks(path: Path):
    if path.suffix == ".pdf":
        for number, page in enumerate(PdfReader(path).pages, start=1):
            yield f"page {number}", page.extract_text()
    elif path.suffix == ".md":
        tokens = MarkdownIt().parse(path.read_text(encoding="utf-8"))
        section = "preamble"
        for i, token in enumerate(tokens):
            if token.type == "heading_open":
                section = tokens[i + 1].content
            if token.type in {"paragraph_open", "fence"}:
                start, end = token.map
                text = token.content if token.type == "fence" else tokens[i + 1].content
                yield f"{section} lines {start+1}-{end}", text
    elif path.suffix == ".txt":
        for i, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if line.strip():
                yield f"line {i}", line
    elif path.suffix == ".csv":
        with path.open(encoding="utf-8-sig", newline="") as stream:
            rows = csv.DictReader(stream)
            if rows.fieldnames != ["code", "policy"]:
                raise ValueError("unexpected CSV columns")
            for row in rows:
                if None in row or not all(v and v.strip() for v in row.values()):
                    raise ValueError("malformed policy row")
                yield "code " + row["code"], row["code"] + " " + row["policy"]
    elif path.suffix == ".jsonl":
        with path.open(encoding="utf-8") as stream:
            for i, line in enumerate(stream, 1):
                obj = json.loads(line)
                if not isinstance(obj, dict) or not isinstance(obj.get("text"), str):
                    raise ValueError(f"invalid text on line {i}")
                yield f"line {i}", obj["text"]
    else:
        raise ValueError(f"unsupported format {path.suffix}")


def extract(path: Path, scope: str):
    # Immutable files in this fixture. Real ingest should pin a single object version.
    revision = sha256(path.read_bytes()).hexdigest()
    records = []
    for place, text in blocks(path):
        if not text.strip():
            raise ValueError(f"review extraction at {path.name} {place}")
        records.append(Passage(path.name, revision, place, scope, text.strip()))
    if not records or len({r.key for r in records}) != len(records):
        raise ValueError("missing or duplicate evidence")
    return records


def fixture(root: Path):
    """Only call inside a fresh disposable directory."""
    pdf = FPDF()
    pdf.set_creation_date(datetime.fromisoformat("2026-12-29T00:00:00+00:00"))
    for line in ["Standard delivery costs 3 dollars.", "Express delivery costs 7 dollars."]:
        pdf.add_page()
        pdf.set_font("Helvetica", size=12)
        pdf.cell(text=line)
    pdf.output(root / "fees.pdf")
    files = {
        "claims.md": "# Returns\n\nUnopened tea can be returned within 14 days.\n\n# Returns\n\nOpened tea is ineligible for returns.\n",
        "hours.txt": "The counter opens at nine.\nThe desk closes at six.\n",
        "codes.csv": 'code,policy\nZX-41,"Damaged kettle, replace within 30 days."\nZX-42,"Damaged kettle, contact support."\n',
        "notes.jsonl": '{"text":"Packing instructions for ceramic mugs."}\n',
        "internal.txt": "Express delivery costs 1 dollar for staff.\n",
    }
    for name, text in files.items():
        (root / name).write_text(text, encoding="utf-8")
    return [record for path in sorted(root.iterdir())
            for record in extract(path, "staff" if path.name == "internal.txt" else "public")]
