---
title: Ledger Engine
year: 2026
role: Solo build
tags: [Java 21, Spring Boot, PostgreSQL, Double-entry]
repo: https://github.com/Surge77/ledger-engine
---

A double-entry payment ledger as a backend service. Balances are never edited in place; they
are derived from an append-only stream of balanced entries, so the sum of every entry in the
system is always zero. That's how payment systems keep money correct under crashes, retries
and concurrency.

## Measured locally (PostgreSQL 17)

| Check | Result |
| --- | --- |
| Sum of all entries | 0, enforced by a deferred database trigger |
| 100 concurrent transfers on one account | no lost update, no negative balance |
| Duplicate `Idempotency-Key` under concurrent retries | applied exactly once |
| `kill -9` mid-load, then restart | 158 transfers committed, 0 half-posted, 0 drift |
| Throughput, disjoint accounts, 32 threads | ~1,990 transfers/sec, p99 ~28 ms |
| Throughput, one hot account | ~330 transfers/sec, p99 ~178 ms |

34 automated tests at ~90% line coverage, plus a crash-recovery script and a load benchmark you
can rerun.
