---
title: DevTrends
banner: works/devtrends/banner.jpg
year: 2025 – 2026
role: Solo build · data pipeline + full stack
tags: [Next.js, TypeScript, Python, Supabase, Gemini, Groq, Mistral]
link: https://www.devtrends.pro
repo: https://github.com/Surge77/DevTrends
---

Developers make career bets on scattered signals: GitHub says one thing, job boards another,
community buzz a third. DevTrends pulls them into one daily score per technology, so
"should I learn Go or Rust?" gets an answer backed by data.

## How it works

- A daily pipeline pulls from 14+ REST sources (GitHub, package registries, job postings,
  Reddit, Dev.to, Hacker News, YouTube) into 15 PostgreSQL tables.
- Each technology gets a weighted trend score. The weights adapt to the technology's category,
  and every score carries a 0–1 confidence based on how much data backs it.
- An AI layer writes summaries, comparisons and weekly digests. It falls back across 7 LLM
  endpoints from 3 vendors with circuit breakers and key rotation, so one provider's outage
  or rate limit doesn't take the product down.

## Numbers

| | |
| --- | --- |
| Data sources | 14+ |
| API routes | 76 |
| Unit tests in CI | 277 |
| Time to first byte | ~110 ms |
