# Downtify 3.15 cold-stream fixture

Source-derived from the pinned 3.15.0 `frontend/src/model/streamResolve.js` and server streaming route. Extends the existing 3.13 fixture for unchanged client API behavior; all identities and media are fictional.

- Metadata-only discovery has multiple artist credits and a release suffix.
- Search returns an unrelated long recording followed by a duration-compatible recording with different title/credits.
- Each stream request waits 22 seconds before serving generated, range-capable PCM WAV data. This intentionally exceeds the former native readiness deadline.
- `__stream_control?delay=60000` supports cancellation testing; `__stream_state` records requests without credentials.
- No external provider calls or media downloads occur.

Run `node scripts/downtify-stream-smoke.cjs` after `npm run build`. Set `MPV_TEST_PATH` to real MPV, and optionally `MEDIA_CENTER_EXECUTABLE` to the packaged app. The script uses a fresh isolated profile, muted native audio and visible UI navigation. Postman routing configuration is in `postman/simulations/downtify-stream-315.sim.yaml`.
