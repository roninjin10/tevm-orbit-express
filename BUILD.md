# Building Orbit Express

Own the entire product from first interaction to repeat use. Treat this as a multi-week flagship project. The first working example is the beginning. Deliver a polished tool someone would choose to use again.

## Milestone 1 · Prove the core behavior

Two dispatchers have twelve turns to supply a station before its launch window closes. Coordinate cargo swaps, reserve berths, undo a practice turn and replay a close finish from the other seat.

Implement this as an executable integration scenario first. Use real local Tevm execution for the decisive state changes, receipts and failures. Include readable contract sources and reproducible compilation for any bytecode. A simulation must expose its inputs, assumptions and exact observed outcomes. Keep modeled data separate from EVM results.

## Milestone 2 · Make the whole workflow usable

Design original orbital routes, hand-authored levels, a turn-based route planner, accessible hot-seat and asynchronous play by exported turns, a tutorial and a campaign save. Execute inventory, bookings, arrival windows and scoring in Tevm. Keep the renderer independent from the deterministic command log.

A kinetic orbital map with moving freighters and a legible dispatch desk. Every move can open its transaction receipt without interrupting play.

Support first run, meaningful edits, a repeat visit, reset, cancellation, empty data and recovery. Keep a useful sample one click away. Give the project a distinct visual identity. Include keyboard navigation, readable focus, touch layouts, screen-reader labels, clear failure messages and reduced motion. Test the principal interaction at phone and desktop widths. Remove dead controls.

## Milestone 3 · Make it trustworthy

Check simultaneous claims, a full hold, late docking, forged inventory counts and out-of-order imported turns. Replaying a saved campaign must reproduce every score and inventory. Include at least three distinct win strategies and a fully playable loss and recovery path.

Write independent expected results, negative cases, integration tests and a real browser journey. Check isolation between users and runs. Set size and execution limits on imports and background work. Use local synthetic fixtures and integer units. Never handle live funds or require secrets. Measure cold start and the largest sample. Report the environment, workload, timing and specific limitations.

## Milestone 4 · Ship responsibly

Provide pinned dependencies, reproducible builds, a CI-ready command, architecture notes, an illustrated walkthrough, troubleshooting, cleanup and a changelog. Audit dependencies before release, document remaining issues, and avoid unsupported safety claims. Maintain versioned data, an upgrade fixture and a recovery procedure as soon as state persists. Test clean installation and state migration against the exact candidate. Keep failed runs visible and correct the cause of any flaky test. Record measured evidence and remaining gaps. Keep release status accurate until independent pre-release and post-release onboarding and upgrade checks have passed.
