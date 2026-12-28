# Orbit Express

Team up as Nova and Echo to stock Halo Station in twelve turns. Take both seats on one device or exchange JSON files with a partner. A local [Tevm](https://github.com/evmts/tevm) contract settles each turn. All ships, cargo and accounts are fictional. No wallet, network RPC, keys or funds are needed.

## Play locally

Use Node.js 24, npm 11 and a current Chromium browser. Installation needs internet access. In a clean checkout run

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Open [localhost:4173](http://127.0.0.1:4173). Keep the same browser profile, host and port to resume. Pick **How to play** for the opening moves or **Play example** in the flight log for a twelve-turn replay. Scrub to turn 11, choose **Play from here**, confirm and dock Echo at Halo for a 680-point win. This replaces your First Light run and preserves your record. Exit replay to return without changing the campaign.

## Your first delivery

```text
 Glacia · ice                         Cinder · fuel
       Nova ────┐                     Echo (+1 fuel)
                │      Halo Station
                │         ▲
                ▼         │
           Verdant ───────┘
             +2 food
```

1. On First Light, select Verdant on the map or in Destination. Take two food. Nova starts with one ice and now has a full hold.
2. With Echo, choose Cinder and load one more fuel at the current port.
3. Dock Nova at Halo. You should see **300 points**, one ice and two food delivered. Open turn 03 in the log to inspect the Tevm transaction hash, gas and calldata.
4. Have Echo reserve turns 5–6. Fly Nova to Glacia for one ice, then dock Echo and finally Nova. This route earns **715 points**.

Each pair of turns shares one berth. Docking clears the entire hold and awards 100 points per requested crate. Book a future berth for 40 extra points on arrival. Finish early for 15 points per unused turn. Meet to swap cargo, fly without loading, or wait for a closed window to pass. Use **Undo** after a missed window or **Restart** to try another route. The mission selector switches among three independently saved runs.

Use Tab, Enter or Space with the map and controls. Arrow keys adjust selectors and the replay slider. Escape closes dialogs. The map follows your reduced-motion preference.

## Exchange, upgrade and recover

Use **Campaign → Export campaign** before upgrading or changing origin. A backup includes current runs and best winning runs. Import a shared campaign before starting asynchronous play. After each move, export the turn. Your partner imports it on the same mission and replies with the next turn. Turn imports must extend the exact local command history by one move. These files have no identity checks. Share only with a trusted partner.

Version 2 stores command lists in browser local storage under `orbit.campaign`. Opening a version 1 save or importing [the upgrade fixture](test/v1.json) replays its moves and migrates it to version 2. Expect 300 points at turn four. Invalid files leave the current run intact. If local data is damaged, export the temporary campaign before replacing the protected copy. If another tab has saved, close the stale tab or export its run first. Imported files are limited to 8 KiB, three missions, twelve moves per run and twelve per record. A worker gets 45 seconds per job.

If the map fails to start, serve the compiled directory via `npm start` instead of opening HTML from disk. For missing imports, reinstall using the committed lockfile. Stop the server with Ctrl+C. Remove `dist` and `node_modules` to clean generated files. Clearing site storage erases the campaign.

## Verify and inspect

```sh
npx playwright-core install chromium
npm run verify
npm audit
```

Set `CHROMIUM_PATH` to use an existing compatible Chromium. The browser journey uses synthetic data on loopback with Chromium sandboxing disabled. Use an isolated test environment. It prints the Node and Chromium versions, time from navigation to first playable board, and time to open a 12-turn replay at 1360 and 375 pixels. These are single observations including browser interaction, with separate browser contexts on the same process.

[Orbit.sol](contracts/Orbit.sol) governs inventory, arrivals and points. Run `npm run compile` after editing it. The build checks the pinned compiler output against [orbit.json](src/orbit.json). [The model](src/model.mjs) validates command lists. [The worker](src/worker.mjs) replays each job on fresh memory clients. [The engine](src/engine.mjs) reads the board and cross-checks receipt events. Map positions, suggested loads and route previews are local display choices. Every settled view comes from a replay. Receipts belong to that local execution and are not public network records.

See [the changelog](CHANGELOG.md) and [engineering brief](BUILD.md). This is a development build. Independent release rehearsals and audit review remain separate from the automated checks.
