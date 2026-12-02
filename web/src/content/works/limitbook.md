---
title: LimitBook
banner: works/limitbook/banner.jpg
year: 2026
role: Solo build
tags: [Rust, Matching engine, Order book, Real-time UI]
link: https://lmb-terminal.netlify.app
repo: https://github.com/Surge77/LimitBook_rust
---

A low-latency order-matching engine in Rust with a real-time trading-terminal UI. It accepts
buy and sell orders, matches them by price-time priority, executes trades, keeps a live order
book and streams it all to the dashboard.

## Performance

Single thread, `--release`, measured with the bundled latency harness
(`cargo run --release --example latency`):

| Metric | Measured |
| --- | --- |
| Throughput | ≈ 11.2M orders/sec |
| Match latency p50 | ≈ 0.1 µs |
| Match latency p99 | ≈ 0.2 µs |
| Match latency p99.9 | ≈ 0.4 µs |

p50 and p99 sit at the host timer's ~100 ns resolution floor, so the true per-order cost is
under 100 ns. The matching core has no garbage collector and no heap allocation on the hot path.

## Matching rules

- Price priority first, then time priority (FIFO) within a price level.
- Trades print at the maker's resting price, never the aggressor's.
