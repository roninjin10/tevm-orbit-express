# Orbit Express

Build an original cooperative logistics game where a Tevm contract settles every orbital delivery.

**In development.** This initial commit contains the product brief and an executable [Tevm](https://github.com/evmts/tevm) smoke test. The experience described below is the build target.

## The first minute

Two dispatchers have twelve turns to supply a station before its launch window closes. Coordinate cargo swaps, reserve berths, undo a practice turn and replay a close finish from the other seat.

## Run the engine check

Use Node.js 24 and npm 11 in a fresh checkout. Installing dependencies requires network access. The test runs locally without a wallet, RPC endpoint, login or API key.

```sh
npm ci --ignore-scripts
npm test
```

Expect one passing test. In one Tevm client a contract returns 42. A second client has no contract at that address. Replacing the first contract with reverting bytecode must make the call reject. See [the runnable example](test/baseline.test.mjs).

Keep the lockfile and the pinned Tevm, EthereumJS and viem versions together. If an import fails after dependencies change, restore the committed manifests and run a clean `npm ci --ignore-scripts`. Removing `node_modules` cleans up the install. This initial check saves no user state.

## Product scope

Design original orbital routes, hand-authored levels, a turn-based route planner, accessible hot-seat and asynchronous play by exported turns, a tutorial and a campaign save. Execute inventory, bookings, arrival windows and scoring in Tevm. Keep the renderer independent from the deterministic command log.

## Interaction design

A kinetic orbital map with moving freighters and a legible dispatch desk. Every move can open its transaction receipt without interrupting play.

## Acceptance scenarios

Check simultaneous claims, a full hold, late docking, forged inventory counts and out-of-order imported turns. Replaying a saved campaign must reproduce every score and inventory. Include at least three distinct win strategies and a fully playable loss and recovery path.

Read the [engineering brief](BUILD.md) for milestones and release criteria. This is a simulated environment for local fixtures. Never supply keys, personal data or funds.
