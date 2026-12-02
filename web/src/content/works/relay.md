---
title: Relay
year: 2026
role: Solo build
tags: [Go, Redis Streams, PostgreSQL, WebSockets, Next.js]
repo: https://github.com/Surge77/relay
---

A horizontally scalable real-time messaging backend. The chat UI is the easy 10%. The hard part
is keeping one message correct and fast when sender and receiver sit on different machines:
cross-node fan-out, per-conversation ordering, at-least-once delivery, gap-free reconnects.

## Two invariants

1. **Durable before live.** A message is appended to the durable log before anyone sees it.
2. **One sequencer per conversation.** Every message gets a strictly increasing, gap-free
   sequence number, so clients can detect and refill gaps on reconnect.

## Architecture

Any Go gateway node can hold any client socket. Redis pub/sub carries messages between nodes,
Redis Streams give durable persistence and offline queues, and Postgres holds metadata and
partitioned history.

## Measured so far

Local load runs: send→ack p95 of 28 ms, 52.6k msgs/sec fan-out, 0 failed connections. The
50k-connection, 5-node targets stay open until they run on real multi-node hardware.
