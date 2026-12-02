---
title: strata
year: 2026
role: Solo build · 16-phase roadmap
tags: [C++20, LSM-tree, Write-ahead log, Fuzzing, Sanitizers]
repo: https://github.com/Surge77/strata
---

An embeddable LSM-tree key-value storage engine, written from first principles in C++20.

```cpp
strata::DB db;
strata::DB::Open({.path = "./data"}, &db);
db.Put("user:101", "rahul");
auto value = db.Get("user:101");
db.Delete("user:101");
```

## Inside

- Write-ahead log with crash recovery, immutable SSTables and background compaction.
- Optional block compression: on half-compressible values snappy cut the footprint by 34% for
  14–18% of throughput, zstd by 43% for 44–52%.
- A live dashboard: LSM levels, compaction progress, latency percentiles.

## Release gates for v1.0.0-rc.1

- Zero sanitizer findings under GCC and clang.
- 96.8% line coverage, 100% on the log and the manifest.
- Every `fsync` proven load-bearing; each fuzz target clean for an hour.
- Reported honestly: benchmark variance isn't yet ≤ 5% on a quiet host, and the soak ran for one
  hour rather than 24. Both are why this is a release candidate.
