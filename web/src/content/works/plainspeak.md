---
title: PlainSpeak
banner: works/plainspeak/banner.jpg
year: 2026
role: Solo build
tags: [FastAPI, React, TypeScript, Gemini]
link: https://plainspeak-murex.vercel.app
repo: https://github.com/Surge77/plainspeak
---

Type any topic and PlainSpeak explains it in plain language, the way an expert from that
topic's own field would.

## Two calls instead of one

1. The first Gemini call decides who should explain the topic: "black holes" gets an
   astrophysicist.
2. The second fills a prompt template with that expert, the topic, the audience, the language
   and the length.

Choosing the speaker first keeps the explanation in one consistent voice and register, which a
single generic "explain simply" prompt doesn't do.

FastAPI backend, Vite + React frontend. In demo mode the backend serves the built frontend, so
the whole app runs from one URL.
