from pathlib import Path
from tempfile import TemporaryDirectory
from search import search
from intake import fixture

# Exactly one relevant public location per positive question in this tiny corpus.
CASES = [
    ("rush shipping fee", ("fees.pdf", "page 2")),
    ("regular courier price", ("fees.pdf", "page 1")),
    ("ZX-42 kettle", ("codes.csv", "code ZX-42")),
    ("unopened tea returns", ("claims.md", "Returns lines 3-3")),
    ("opened tea returns", ("claims.md", "Returns lines 7-7")),
    ("ZX-99 kettle", None),
    ("desk parking policy", None),
]


def score(corpus):
    for stage in ("lexical", "concepts", "fusion", "final"):
        ranks, wrong = [], []
        for question, expected in CASES:
            docs = search(question, corpus)[stage]
            refs = [(d.document, d.place) for d in docs]
            if expected:
                ranks.append(refs.index(expected) + 1 if expected in refs else None)
            elif docs:
                wrong.append(question)
        yield stage, ranks, wrong


if __name__ == "__main__":
    with TemporaryDirectory() as td:
        for stage, ranks, wrong in score(fixture(Path(td))):
            print(stage, ranks, "negative cases with candidates:", wrong)
