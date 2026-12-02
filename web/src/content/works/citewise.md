---
title: Citewise
year: 2026
role: Solo build
tags: [Python, FastAPI, Chroma, BM25, Cross-encoder, Gemini]
repo: https://github.com/Surge77/citewise
---

Answers questions from your PDFs, with the page to prove it. Answers cite the document and
page they came from, and when your documents don't contain the answer, it says so instead of
guessing.

```
question ─┬─▶ meaning search (Chroma, top 20) ─┐
          └─▶ keyword search (BM25, top 20) ───┴─▶ rank fusion ─▶ cross-encoder rerank ─▶ top 4
          best similarity < 0.15 ─▶ "I couldn't find this in your documents." (no LLM call)
          otherwise ─▶ Gemini with numbered sources ─▶ answer with [n] citations
```

## Decisions

- **Page-bounded chunks.** Chunks split on sentence boundaries and never cross a page, so a
  citation always points at one exact page.
- **Hybrid search.** Meaning search handles paraphrases; BM25 handles exact terms like `HAVING`.
  Results merge by rank, so the two scoring scales never need to agree.
- **Refuse before the LLM.** Off-topic questions are rejected by a similarity gate. They cost
  nothing and can't produce a made-up answer.
- **Whole-library mode.** When every page fits in one prompt, search is skipped, so "summarise
  this PDF" or "compare these two documents" still work, with page citations.
