---
title: Atelier
year: 2026
role: Solo build
tags: [Python, FastAPI, Streamlit, Multi-agent, DOCX, PPTX]
repo: https://github.com/Surge77/atelier
---

A multi-agent chatbot that reads your Word and PowerPoint templates, researches a topic on the
web and in your own knowledge base, and writes **editable DOCX and PPTX files in your
template's own style**, then keeps editing them in conversation without losing formatting.

## The one idea

Every artifact is a typed content plan; the Office file is only a rendering of it. Renderers
open the uploaded template itself, clear its body and write through its own style names, so
theme, fonts and masters are inherited, never rebuilt. An edit patches the plan and re-renders,
which makes formatting loss impossible by construction. Turning a document into a deck is a
pure plan transform.

## Agents without a framework

A supervisor routes each turn with one structured call. Research, retrieval, document and
deck generation, and a validator that checks every citation resolves then run as plain
sequential code: a ~150-line orchestrator, no LangGraph.

## Quality bar

368 tests at 92% coverage, ruff and pyright clean, every file under 300 lines, released as
`v0.1.0`.
