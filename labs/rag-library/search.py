"""Inspect every ranking step without an external API, credentials or model download."""
from collections import Counter
from math import log, sqrt
from pathlib import Path
import re
from tempfile import TemporaryDirectory

from intake import fixture


def terms(text):
    return re.findall(r"\w+(?:-\w+)*", text.casefold())


def lexical(query, docs):
    if not docs:
        return {}
    counts = [Counter(terms(d.text)) for d in docs]
    n = len(docs)
    average = sum(c.total() for c in counts) / n or 1
    scores = dict.fromkeys(docs, 0.0)
    for word in set(terms(query)):
        df = sum(word in c for c in counts)
        idf = log(1 + (n - df + 0.5) / (df + 0.5))
        for d, c in zip(docs, counts):
            tf = c[word]
            norm = 1.2 * (0.25 + 0.75 * c.total() / average)
            scores[d] += idf * (tf * 2.2) / (tf + norm)
    return scores


# Explicit concept dimensions so the lab can expose a similarity collision.
GROUPS = [
    {"express", "rush", "priority"}, {"standard", "regular"},
    {"delivery", "courier", "shipping"}, {"costs", "fee", "price", "cost"},
    {"kettle", "boiler"}, {"tea"}, {"returned", "return", "returns", "sendback"},
    {"opens", "opening"}, {"closes", "closing"}, {"desk", "counter"},
]


def vector(text):
    words = set(terms(text))
    return [int(bool(group & words)) for group in GROUPS]


def cosine(a, b):
    dot = sum(x*y for x, y in zip(a, b, strict=True))
    norm = sqrt(sum(x*x for x in a) * sum(y*y for y in b))
    return dot / norm if norm else 0.0


def rank(scores, k):
    return sorted((d for d in scores if scores[d] > 0),
                  key=lambda d: (-scores[d], d.key))[:k]


def fuse(lists, constant=60):
    score = Counter()
    for hits in lists:
        for position, doc in enumerate(hits, 1):
            score[doc] += 1 / (constant + position)
    return score


def search(query, corpus, *, staff=False, k=4):
    if k < 1:
        raise ValueError("candidate depth must be positive")
    # In a real service derive the scope from trusted server identity.
    docs = [d for d in corpus if d.scope == "public" or (staff and d.scope == "staff")]
    sparse = rank(lexical(query, docs), k)
    dense = rank({d: cosine(vector(query), vector(d.text)) for d in docs}, k)
    combined = fuse([sparse, dense])
    pool = rank(combined, 2*k)
    # A transparent domain reranker. Exact product IDs and qualifiers matter.
    wanted = {w for w in terms(query) if re.fullmatch("zx-[0-9]+", w)
              or w in {"unopened", "opened", "standard", "express"}}
    final = [d for d in pool if wanted.issubset(terms(d.text))]
    final.sort(key=lambda d: (-cosine(vector(query), vector(d.text)), -combined[d], d.key))
    return {"lexical": sparse, "concepts": dense, "fusion": pool, "final": final}


def pack(docs, limit):
    result = []
    used = 0
    for d in docs:
        if used + len(d.text) <= limit:
            result.append(d)
            used += len(d.text)
    return result


if __name__ == "__main__":
    with TemporaryDirectory() as td:
        corpus = fixture(Path(td))
        for q in ["rush shipping fee", "ZX-42 kettle", "unopened tea returns", "ZX-99 kettle"]:
            print(q)
            stages = search(q, corpus)
            for name, docs in stages.items():
                print(name, [(d.document, d.place) for d in docs])
            selected = pack(stages["final"][:1], 100)
            if selected:
                doc, = selected
                print(doc.text, doc.key)
            else:
                print("No matching passage")
