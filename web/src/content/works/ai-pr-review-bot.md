---
title: AI PR Review Bot
year: 2026
role: Solo build
tags: [Java 21, Spring Boot, Spring AI, Kafka, Redis, PostgreSQL]
repo: https://github.com/Surge77/ai-pr-review-bot
---

An event-driven pipeline that reviews GitHub pull-request diffs with an LLM and posts inline
comments back on the PR. Modelled on the core of tools like CodeRabbit.

```
PR opened ─▶ webhook (HMAC-SHA256 verified, 401 otherwise, 200 immediately)
          ─▶ Kafka topic pr.review.requested
          ─▶ consumer: retry ×3 with backoff, then dead-letter topic
          ─▶ fetch + chunk the diff, skip files already reviewed (Redis)
          ─▶ LLM review per file (Groq or Gemini, structured JSON)
          ─▶ inline PR comments + PostgreSQL audit trail + live progress over WebSocket
```

## Why it's built this way

- The webhook acknowledges immediately and hands off to Kafka, so GitHub never times out on a
  slow model call.
- Providers are swapped by config; output is structured JSON, so comments map to exact lines.
- Failures land on a dead-letter topic instead of disappearing.

## Testing

104 tests with Testcontainers and WireMock behind an 80% coverage gate.
