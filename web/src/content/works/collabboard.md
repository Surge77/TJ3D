---
title: CollabBoard
banner: works/collabboard/banner.jpg
year: 2026
role: Solo build
tags: [Next.js 16, React 19, tldraw, Liveblocks, Yjs, Vercel AI SDK, Gemini, Prisma]
link: https://collaborative-whiteboard-ai.vercel.app
repo: https://github.com/Surge77/collabboard
---

A real-time collaborative whiteboard with an AI copilot: draw together on an infinite canvas,
generate editable diagrams from a prompt, and summarise what's on the board.

## What's in it

- **Real-time canvas.** Conflict-free multi-user sync (Liveblocks + Yjs CRDTs) with live cursors.
- **AI that edits the board.** Prompts come back as structured output mapped onto real tldraw
  shapes, so generated diagrams stay editable instead of arriving as a picture.
- **Team features.** OAuth, persistent boards on PostgreSQL, workspaces with roles, version
  history, comments, a facilitation kit, and a live AI participant.
- **Two canvases, one codebase.** A tldraw build and an Excalidraw build (MIT, no watermark),
  each auto-deploying from its own branch.

## Testing

254 tests in CI: Vitest unit and integration tests, plus Playwright end-to-end tests that drive
two clients at once to prove sync.
