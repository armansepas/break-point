# The evidence library

Follow [Document Ingestion](../../content/notes/Document%20Ingestion/_Document%20Ingestion.mdx) and [RAG](../../content/notes/RAG/_RAG.mdx). Run from this directory.

```sh
python3.13 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python search.py
python evaluate.py
python -m unittest -v
```

- intake.py builds six synthetic files in a fresh temporary directory, including a real two-page PDF. Its readers cover a deliberately small trusted subset. Never run this fixture generator against existing files. Never use these parsers as a public upload service.
- search.py shows BM25-style word scores, exhaustive cosine on ten hand-defined concepts, reciprocal rank fusion, explicit qualifier rules and a character budget. The concept vectors teach similarity without a neural model. A rule-based reranker cannot infer arbitrary language.
- evaluate.py prints one-based ranks in case order. None means the labeled passage did not enter the candidate list. Count negative cases separately. All five answerable fixtures finish at rank one. The parking question still retrieves irrelevant desk hours. Keep that failure visible.
- answer.py optionally asks an installed local Ollama model with structured output support to choose an excerpt. The model cannot supply its own source location. A valid selection can still be wrong.

```sh
python answer.py YOUR_INSTALLED_MODEL "rush shipping fee"
```

Only use synthetic questions. The tests simulate the local HTTP call and require no running server. No live inference quality is claimed. The full file revision and location identify an excerpt in this fixture, where names are unique, files are immutable during each read, and only one version is searched. Real ingestion needs trusted object IDs, resource isolation, deletion handling, and a current authorization check at every disclosure.

## Optional OCR branch

With Poppler's pdftoppm and Tesseract plus English data on the path, run `python scan.py`. If your system lacks English data, set TESSDATA_PREFIX to a directory containing an approved eng.traineddata file from [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast/blob/4.1.0/eng.traineddata). The script renders the second page and constructs a new image-only PDF. Ordinary extraction gives empty text. OCR should read “Express delivery costs 7 dollars.” The program rejects a mismatch for review. This is a clean artificial scan, not an OCR benchmark.
