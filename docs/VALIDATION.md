# Validation — 0.3.5

Validation date: 2026-09-08. Supported target: Windows x64.

## Automated checks

- Strict TypeScript checking and the production Electron/Vite build pass.
- 72 unit/regression tests cover domain separation, whole-book timelines, exact episode routes, provider transport, playlist duplicate ordering, catalog pagination, status filters, local metadata/path containment, queue edits, buffering-aware listening time, MPV readiness, update actions and installation preparation.
- Real NSIS updater tests verify manual downloads, matching SHA-512 checksums, corrupt-file rejection, same/older version rejection, and disabled installation on quit. Downloads use inert fixture files and never execute an installer. See `artifacts/updater-smoke.json` after running `npm run test:updater`.
- Source-build native desktop integration passes with no renderer exceptions. The test uses isolated Navidrome and Audiobookshelf fixture servers, encrypted SQLite connections, and muted real MPV.
- The complete native suite also passes against the packaged 0.3.5 Windows executable using `MEDIA_CENTER_EXECUTABLE`, with no renderer errors. Its outcome is written to `artifacts/packaged-smoke.json`; source results are in `artifacts/desktop-smoke.json`.

- Calendar regressions cover one-day activity, empty history, month boundaries, and leap years. Download regressions exercise real temporary files and controlled streaming for bulk pause, resume, active removal, and book/episode identity.
- Desktop checks cover empty/populated charts, partial/all download selection, canceled and confirmed bulk removal, and thin history rows.

## Native scenarios

The MPV test executable is `mpv-v0.41.0-dev-g989d32716-34070939881-x86_64-pc-windows-msvc`, obtained from the official mpv-player CI distribution. It is a test dependency, not bundled in the installer.

Verified against fixtures:

- Authenticated 24-bit/96 kHz stereo WAV streaming, including a 345,600,044-byte virtual file without full-file allocation.
- Episode-specific sessions; resume 450 seconds into a two-file book; seek backward to the first file while paused; server receives whole-book position.
- Raw Navidrome stream parameters and speed reset from spoken audio to music.
- Playlist creation and membership replacement preserve ordered repeated tracks.
- Episode status filtering, searching, sorting, and exact episode completion writes.
- Expanded Now Playing and queue move/remove/append controls.
- Listen Later save, reschedule, completion and restart persistence.
- Local-folder structure, 48 kHz/16-bit WAV metadata and MPV playback.
- Live ReplayGain and equalizer commands.
- Restart restores queue, roots, plans and preferences without autoplay.
- Credentials excluded from renderer settings; explicit sample/real-library distinction; minimum 1024 × 720 layout without horizontal page overflow.
- Compact Home album and Continue listening cards with long titles and sparse collections; top-right Play icons and secondary-action menus with 36-pixel hit targets; readable notes search fields at 1008, 1440, and 1920 pixels in forest and charcoal themes.
- Playlist action alignment and minimum button sizes; detail navigation resets inherited scroll; episode status and playback controls remain grouped at 1024 and 1920 pixels.

Reviewed screenshots include playlist detail, episode status controls, Now Playing, local files, listening plans, and the minimum-size window. Test artifacts and profiles are ignored by source control and excluded from releases.

## Daily-use regression coverage

The 0.3 suite additionally covers:

- Persistent podcast/Last.fm cache isolation when music libraries refresh, plus the exact 1008-pixel Windows client width seen on CI.

- Original book-file download routes versus independently identified podcast audio files, and raw Navidrome downloads.
- Offline book chapters spanning two physical files, whole-book seek conversion, paused seeks, and separate episode identity.
- Smart rewind thresholds and exact explicit positions.
- Gapless state advancement only after MPV file-loaded, with no replacement/stop between staged tracks; real MPV advances a local queue.
- A real mini BrowserWindow, default always-on-top state, pin toggle and rejection of settings IPC from that window.
- Download state/progress, saved queue restoration without autoplay, note persistence, Home and cross-show inbox.
- Offline position preview and explicit server commit, personal backup export/preview/transactional restore, and rejection of unknown backup fields.
- Listening statistics accumulation on the device.
- Discord framing with Unicode byte lengths, fragmented READY events, acknowledgements, ping/pong, privacy clearing and reconnect using a fixture transport.
- Discord per-media privacy, pause/buffering timestamps, speed-adjusted duration, and rejection of private/arbitrary artwork URLs.

Screenshots include the mini-player, Home, Downloads, queue and minimum window layout. `scripts/daily-smoke.cjs` is run by the desktop suite when `MPV_TEST_PATH` is set. GitHub's default UI jobs do not download MPV; native testing is performed with an explicitly supplied executable.

## Limits

These tests use synthetic fixtures, not the user's production accounts. Production Navidrome 0.60.3/ABS 2.35.1, the user's complete FLAC/MP3/M4B collection, DAC-specific exclusive/bit-perfect fidelity, long-duration playback, suspend/resume, and the interactive installer wizard have not been verified here. The previous release's MPV integration was reported working by the user; that does not replace regression or hardware testing of this release.

Live Discord profile display and Last.fm key validation require the user’s own Application ID/API key and have not been tested against their account. Book/podcast presence is text-only; crossfade, M3U/XSPF interoperability and automatic offline reconciliation are not implemented.

See `FEATURES.md` for substantive parity gaps. Passing tests does not certify full Feishin or Audiobookshelf feature equivalence.

## Unreleased settings and player polish — 2026-09-08

- `npm run typecheck`, `npm test` (116 tests), and `npm run build` passed.
- `npm run test:desktop` passed against the production Electron build with muted native MPV, two fixture servers, three media types, and zero renderer errors. This run used the built app, not a newly packaged installer.
- New checks cover coalesced/trailing telemetry and immediate command/error updates for both books and podcasts; bounded UTF-8 CSS import and backup validation; enhanced-LRC word boundaries, repeated timestamps, offsets, and fallback fills.
- Desktop checks cover six settings sections, manual-scroll active tracking, all 13 palette surfaces, 1024/1440/1920 layouts, shared preference saves, CSS preview/persistence/removal in both windows, mini-player fullscreen rejection, F11/Escape, and visible karaoke fill after seeking.
- Existing native checks still pass: seeking and dragging, track-change reset, gapless music, book chapter/file conversion, episode-specific progress, offline playback, safe progress synchronization, backups, and lyric binding.
- Screenshot artifacts remain in ignored `artifacts/`, including `settings-polish-*.png`, `settings-playback-final.png`, and `lyrics-synced.png`. No new GitHub release or installer was published for this change.

## Local 0.7.1 installer — 2026-09-08

- Built `release/Media-Center-0.7.1-win-x64.exe` using `npm run package:win` with publishing disabled. Version consistency and typecheck/build passed.
- The full `npm run test:desktop` suite passed against `release/win-unpacked/Media Center.exe` with muted native MPV: two fixture servers, three media types, and zero renderer errors. Settings, all palettes, CSS import/removal, mini-player restrictions, fullscreen, karaoke fill, seeking, gapless playback, offline progress, and backup checks passed.
- Installer size: 114,530,448 bytes. A SHA-256 sidecar is saved alongside the installer. Packaged validation details are in ignored `artifacts/packaged-smoke.json`.
- This is a local test release. No GitHub tag or release was pushed or published. Interactive installation into the user's normal profile is left for the user to test.


## Local 0.7.2 installer - 2026-09-09

- `npm run typecheck`, `npm test` (119 tests), `npm run build`, and `npm run release:check` passed. `npm run package:win` built the local NSIS installer with `--publish never`.
- The final packaged `release/win-unpacked/Media Center.exe` passed the complete `npm run test:desktop` suite with muted native MPV, two fixture servers, music/books/podcasts, and zero renderer errors.
- New checks cover older immersive preference migration, bounded color/font/layout settings, native popup focus containment, live preview, save/reopen, reset/cancel rollback, Escape keeping the playing screen open, narrow-popup overflow, current-word versus sung-word state/color, and actual rendered font selection. Existing reduced-motion, seeking, queue, offline, progress, theme, and mini-player checks pass.
- Visually reviewed the popup, selected Settings pills, and customized lyric view using labeled fixture music. Screenshots are in ignored `artifacts/lyrics-appearance-popup.png`, `artifacts/lyrics-focus-words.png`, and `artifacts/settings-polish-1920.png`.
- Installer: `release/Media-Center-0.7.2-win-x64.exe`, 114,534,798 bytes. SHA-256: `597267b7315737e57dbd96dd526c88f04a426cc5b29f73a7fb71b685a0739752`; a checksum sidecar is included.
- Local test release only; no GitHub push, tag, release or publication. Interactive installation into the user's normal profile remains for their testing.


## Local 0.7.3 installer - 2026-09-09

- Typecheck, build, version validation and all 122 unit tests passed. Built `release/Media-Center-0.7.3-win-x64.exe` with publishing disabled.
- The final packaged application passed the complete native MPV desktop suite with two fixture servers, all three server media types and zero renderer errors. Checked shared normal/immersive lyric typography and current-word colors, Home shelves at three sizes, shelf popovers and nested listening-plan dialogs, actual favorites-mix playback, device stats and existing playback/seek/offline/backup behavior.
- Local tests cover nested metadata indexing, album-artist identity, rescan deletion, root-scoped favorites/playlists, ordered duplicate playlist entries, path traversal rejection and junction escape/cycle handling. Desktop checks cover nine local tabs, recursive album detail, favoriting, playlist creation/reopening, search, native folder playback and favorites/playlists surviving application restart.
- Screenshots reviewed: `artifacts/normal-lyrics-custom.png`, `artifacts/home-compact-1920.png`, `artifacts/local-library-playlist.png`. Fixture content is test data, not a user's library.
- Installer size: 114,542,082 bytes. SHA-256: `c29785331c196e7113929ec7c41cab2d9fcfa20e6a8a5817582244710891ea1a`; checksum sidecar saved beside the EXE.
- No GitHub push, tag or release publication. Installation into the normal user profile remains for the user's local testing. Indexing limits and local playlist/backup limitations are documented in FEATURES and USER-GUIDE.

## Local 0.7.4 installer - 2026-09-09

- Typecheck, production build, release version validation and all 126 unit tests passed. New regressions cover visual-only word estimates, preservation of real timing, Unicode/whitespace, and invalid intervals.
- Source and final packaged Electron builds passed the complete native desktop suite with muted MPV, two fixture servers, all three server media types and zero renderer errors.
- Word-lift checks exercise actual computed displacement for successive words in normal and immersive views, seek updates, running playback, stable wrapping, enhanced-LRC timing priority, reduced motion and the Smooth motion toggle. Home checks verify hidden scrollbars and working forward/back arrows at three window sizes.
- Visually reviewed `artifacts/normal-word-lift.png`, `artifacts/immersive-word-lift.png` and Home using fixture content. Line-only word motion is an estimate for presentation, not provider-supplied timing, and is never stored in lyric records.
- Local installer: `release/Media-Center-0.7.4-win-x64.exe`, 114,544,437 bytes. SHA-256: `810ce54311aed020ea62b766d5909a6992e65569a6d78fdde79025f901b4381e`; checksum sidecar saved alongside it.
- Built with `--publish never`. No GitHub push, tag or release publication. Installation into the normal user profile remains for the user's testing.

## Local 0.7.5 installer - 2026-09-09

- Typecheck, production build, release version validation and all 126 unit tests passed.
- Source and final packaged applications passed the complete Electron/MPV desktop suite with zero renderer errors.
- Updated lyric regressions verify 18% centered word enlargement with no translation, fixed word centers across successive highlights, stable wrapping, seeking, real versus estimated timing, running playback and reduced-motion/Smooth motion behavior in both lyric views.
- Reviewed `artifacts/normal-word-emphasis.png` and `artifacts/immersive-word-emphasis.png` using fixture lyrics. The Flow appearance preview now uses centered growth as well.
- Local installer: `release/Media-Center-0.7.5-win-x64.exe`, 114,543,747 bytes. SHA-256: `731546da65eb97433c4cbc67c70e61d4cce95f790dd2198fa8ff1966bce91517`; checksum sidecar saved alongside it.
- Built with publishing disabled. No GitHub push, tag or release. Installation into the normal user profile remains for the user's testing.

## 0.7.6 release validation - 2026-09-09

- Typecheck, build, release checks and all 126 unit tests passed. Real NSIS updater tests passed, including checksum rejection and no implicit installation.
- Source and local packaged Electron applications passed the full desktop suite with muted native MPV, isolated fixture servers and zero renderer errors. Player checks cover larger square artwork at three window sizes, visible volume hit targets, no horizontal overflow, and keyboard volume changes reflected in the percentage and filled track.
- Reviewed the new Home, local library, immersive player and lyric appearance screenshots before copying them to site/assets. Older sample-library images remain identified in the asset provenance document. Website static validation checked eight gallery panels/tabs, unique IDs, anchors, local assets and JavaScript syntax; the local page returned HTTP 200.
- Local installer: release/Media-Center-0.7.6-win-x64.exe, 114,545,086 bytes, SHA-256 e6d9f617df37f7e32fc2d46fac6bb8b7ef55a06357a2026b2e97142be45ba321. GitHub Actions rebuilds public assets from the tagged source; public checksums may differ from the local build.
- GitHub publication is explicitly requested for this release. The release workflow gates publication on its own source and packaged checks; Pages deploys only site/.

## 0.7.7 publication retry - 2026-09-09

- Reproduced the 0.7.6 CI shelf timeout locally. The test expected a scroll offset strictly below 2px, but Chromium's snap can settle at exactly the 2px inset that the UI correctly recognizes as the start.
- The harness now shows source-test windows without taking focus, waits for the forward scroll to settle, uses the UI's inclusive start boundary, and waits for the disabled Previous button and rendered volume percentage. No app behavior or publication gate was bypassed.
- The no-MPV source suite and complete native packaged suite passed with zero renderer errors. Typecheck, build and release version checks passed; application logic and the 126 passing unit tests are unchanged from 0.7.6.
- Local 0.7.7 installer: 114,546,893 bytes; SHA-256 68632f41630d7e6af2cc5f4b9c66d0e7e976440804fb67ecfd4c674e302ffcfe. The failed v0.7.6 tag is preserved; no GitHub release was created for it.

## Local 0.7.8 UI refinement - 2026-09-10

- Typecheck, production build, release metadata checks and all 128 unit tests passed.
- Source and packaged Electron suites passed with muted native MPV, isolated fixture servers and zero renderer errors. No user library or settings were modified.
- Checked Solid and Gradient in all 13 palettes, live mini-player synchronization, shared saves, legacy appearance defaults and validated backup preservation.
- Layout checks cover 1008, 1440 and 1920px windows, wrapping library continuation cards, hidden horizontal scrollbar chrome, retained Home arrow navigation, and player sizing.
- Reviewed fixture screenshots for the flat Home, Black Glass Settings and the appearance editor. Functional lyric gradients, word emphasis, seeking, volume and native playback remain covered by the desktop suite.
- Local installer: release/Media-Center-0.7.8-win-x64.exe, 114,547,612 bytes. SHA-256: a1032caa2d35b2c117ff3d3a47b53b8cf32db901817004f087db88a43fa1dad1. Checksum sidecar is alongside the installer.
- Built with --publish never; no GitHub push, tag or release. Installation into the normal user profile remains for the user's testing.

## Local 0.7.9 artwork, mixes and translucency - 2026-09-10

- Typecheck, build, release metadata checks and all 131 unit tests passed. Mix regressions cover source identity, real music filtering, duration thresholds, bounded output and artwork preservation. Listening leaders retain book/episode/track identities; preference backups preserve translucency.
- Source and final packaged Electron/MPV suites passed with isolated fixture servers and zero renderer errors. Playlist thumbnails load actual PNG fixture data via the authenticated main-process cover API; local rows retain their fallback when embedded art is absent.
- Desktop checks verify narrow playlist rows, local-library layouts at 1024/1440/1920px, theme surface modes, live translucency propagation and save, plus normal/immersive lyrics, queue, offline playback, seeking and server progress regressions.
- Reviewed fixture playlist artwork and local-library screenshots. Thumbnail loading uses shared bounded caches; Home album sampling requests at most four albums with at most 25 tracks per album.
- Local installer: release/Media-Center-0.7.9-win-x64.exe, 114,549,943 bytes. SHA-256: dc756fb6c2487f68df26d4ccad4e58e93885ee4cb1d43d0d622d702c8aca6f48. Checksum sidecar saved alongside it.
- Built with --publish never. No GitHub push, tag or release. Normal-profile installation remains for user testing.

## 0.8.0 local release — 2026-09-10

- TypeScript check, all 140 unit tests, production build and release metadata check passed.
- Source and packaged Electron smoke tests passed against fixture Navidrome/Audiobookshelf servers and muted native MPV; zero renderer errors. Existing book/episode identity, cross-file seeking, themes, lyrics, fullscreen, mini-player restrictions and restart persistence remain covered.
- New UI flows covered Home order/visibility, mix preview/regeneration, unified search and its track menu, local playlist editing/M3U round-trip, per-song lyric offsets, Windows media metadata, podcast rules, remapped shortcuts, shared preference saves and density.
- Source and packaged reset tests confirmed cache/personal/full scopes, restart request and preservation of a sentinel original media file in disposable profiles. No real user data was reset.
- Native and packaged Windows SMTC checks confirmed a real OS session with artwork, metadata, paused state and timeline. The helper retains its thumbnail stream until replacement/exit; source and packaged resource paths were verified.
- Unit regressions cover exact-byte Range/If-Range resume for books and episodes, local file-identity rename matching, music-only natural-end autoplay, backup source remapping, reset scope, and automatic-download ownership.
- Local installer: `release/Media-Center-0.8.0-win-x64.exe`, 152,690,791 bytes. SHA-256: `9384ab141f7240e14c180068bdc05bbb6a575d757a9cfd30f55ab3ed90c35a69`.
- Reports/screenshots: ignored `artifacts/desktop-smoke.json`, `artifacts/packaged-smoke.json`, `artifacts/*0.8.png`, and `artifacts/windows-media-0.8.json`. Runtime license notices are included under packaged `resources/smtc/notices/`.
- Publication: no commit/tag push or GitHub release was performed. This installer is for local testing first.


## Local 0.8.1 UI refinement

Home actions remain adjacent at 1008, 1440 and 1920 pixels. Listening panels use one consistent reading and keyboard order, with aligned fields, grouped checkbox descriptions and separate action footers. Responsive Electron assertions cover panel widths, overflow, inter-panel spacing and podcast action separation. Existing theme, preference persistence, playback, download, backup and reset-cancellation checks remain in the desktop suite.


## Local 0.9.0 validation — 2026-09-10

- TypeScript checks and production build pass; 160 unit/regression tests pass.
- Source Electron integration passes with no renderer exceptions, using isolated Navidrome/Audiobookshelf fixtures and muted native MPV.
- New native checks cover profile capture/application, per-output preference restore, library health, book-series identity/order, RSS preview/search/OPML review and subscription payloads, redacted diagnostics, guarded undo, local/embedded lyrics and editing, cover design/save, and 12 distinct Recap compositions with 12 palettes.
- MPV crossfade is checked across separate queue songs, pause/resume during overlap, completion without a duplicate advance, and stop cleanup. Unit tests keep books/episodes/radio, exclusive mode, repeat-one and album-preservation boundaries separate. Audible quality still needs user listening tests on actual output hardware.
- Gallery exports are generated with clearly artificial test statistics in `artifacts/recap-0.9/`. No sample statistics enter the real application database.
- The local installer is additionally checked through the same packaged Electron/native MPV suite before handoff; its machine-readable result is `artifacts/packaged-smoke.json`.
- No GitHub release or Pages publication is part of this local preview.

- Final packaged v0.9.0 suite passed with zero renderer errors, including the full Studio checks and real MPV crossfade.
- Local installer: `release/Media-Center-0.9.0-win-x64.exe`, 152,717,305 bytes. SHA-256: `5d2a5970224116b285449a73db8edbd96c8d1061de7104605b36f80cc046f522`. Built with `--publish never`; no publication performed.

## Local 0.9.1 collection headers — 2026-09-10

- Typecheck, all 160 unit tests, production build and release metadata checks passed.
- Final packaged Electron/native MPV suite passed with zero renderer errors. Source desktop suite also passed before the final narrow-window label CSS correction.
- Playlist, album, audiobook, podcast and local-playlist headers checked at 1008, 1440 and 1920 pixels for square artwork frames, full-width action rows, visible labels, usable button targets and no horizontal overflow.
- Visually reviewed final narrow playlist and listening-summary screenshots. Statistics retain the daily goal as a percentage and identify completed items as all-time totals.
- Fixed a desktop-test wait that queried lyric styles before the current line mounted; the final suite verifies the style after it exists.
- Installer: `release/Media-Center-0.9.1-win-x64.exe`, 152,718,230 bytes. SHA-256: `f201d6e95d5c01cd580106a3af5c22c0a2924a4a85a2c2467699b1c8cc0521c2`.
- Built with `--publish never`. No GitHub publication or normal-profile installation performed.

## Local 0.9.2 artwork sizing — 2026-09-10

- Typecheck, 160 unit tests, production build, release metadata and final packaged Electron/native MPV suite passed with zero renderer errors.
- Source desktop suite passed before the final content-change observation addition; the packaged suite covers that final build.
- Collection headers and Home featured artwork are checked for square proportions, equal top/bottom padding, full inner-height coverage and separation from text/actions at 1008, 1440 and 1920 pixels.
- Reviewed fixture screenshots of the enlarged Home and playlist artwork. Collection sizing observes final content height after wrapping; exceptionally narrow layouts stack artwork above content.
- Installer: `release/Media-Center-0.9.2-win-x64.exe`, 152,720,495 bytes. SHA-256: `9049c0b9a4f22597b5b7e61a076f69922dc25ef4898155d7c34a7f036467569d`.
- Local preview only; no GitHub publication or normal-profile installation performed.

## 1.0.0 release validation — 2026-09-10

- Typecheck, all 160 unit/regression tests and the production build passed.
- Source and packaged Electron suites passed with muted native MPV and zero renderer exceptions. Checks cover music, multi-file books, independent podcast episodes, seeking, downloads, lyric editing, profiles, undo and crossfade.
- Settings search preserves unsaved drafts, focuses/highlights matching controls, handles no matches and clears with Escape. Release highlights persist dismissal across restart and reopen from Updates.
- New connection-failure fixtures verify the error state and successful retry. Library refresh preserves the selected playlist view.
- Settings, player and modal layouts passed Chromium interface-zoom checks at 100%, 125%, 150% and 200%. Actual Windows monitor/DPI combinations and audio hardware still need user testing.
- The no-MPV desktop path used by GitHub Actions passed locally. Real NSIS updater tests passed manual download and checksum rejection without installing a fixture.
- Packaged reset checks preserved the original-media sentinel while exercising cache, personal and full-reset scopes. The packaged Windows SMTC helper exposed real artwork, metadata and paused timeline state.
- Website checks passed at 1440, 768 and 390 pixels, including local assets, ten gallery tabs, keyboard navigation, image dialog/Escape and no-JavaScript access.
- Local installer: `release/Media-Center-1.0.0-win-x64.exe`. SHA-256: `4887796301f6de8969ed5d98441734d49bc2d72252f4f9a8ccbb6299bc5f2889`.
- This installer was built with `--publish never` and verified before the authorized GitHub publication. GitHub Actions builds its own installer from the tagged source; that asset has its own checksum.

## 1.0.1 window polish validation — 2026-09-10

- Typecheck, all 160 unit tests, production build and release metadata checks passed.
- Source and final packaged Electron suites passed with muted native MPV and zero renderer errors. The packaged no-MPV path used by GitHub Actions also passed.
- Native window checks cover minimize, maximize/restore, fullscreen visibility, close-to-tray and the close event lifecycle. Invalid commands and all main-window control commands from the mini player are rejected.
- The title bar follows all 13 palettes. Native drag regions exclude control buttons; interface scaling checks pass at 100%, 125%, 150% and 200%.
- Reviewed the packaged Now Playing screenshot: Back to library and the view controls share a header above the artwork and queue. Existing lyric, seeking, download, book/episode identity, persistence and crossfade checks pass.
- Local installer: `release/Media-Center-1.0.1-win-x64.exe`. SHA-256: `3c93376998f16ed2fa685d95e0f24d255799b68255fc91e7fb4050febbd5126f`.
- Built with `--publish never` and verified before the authorized GitHub publication. GitHub Actions builds a separate installer from the release tag with its own checksum.

## Unreleased collection navigation validation — 2026-09-10

- Typecheck, production build and all 163 unit tests passed, including older preference/backup defaults, invalid names/icons and navigation backup round-trips.
- The source Electron suite passed with muted native MPV and zero renderer errors. New UI checks cover all five collection labels, icon rendering, reset/save, keyboard collapse, reload persistence, invalid IPC and protection against stale preference saves.
- Collapsing Listening Space preserves unsaved listening settings. Mini-player calls cannot change main-window navigation.
- Collection editor overflow checks passed at 1008 and 1440 pixels. Reviewed the editor and collapsed sidebar screenshot after the settings jump finished.
- Existing theme, native window, lyrics, seeking, download, book/episode identity, mini-player, backup and crossfade checks passed.
- Source changes only: no version bump, installer build, commit/tag push or GitHub release was made.

### Whole-sidebar collapse

- Added an independently persisted sidebar state with backward-compatible defaults and backup coverage. The validated scoped update preserves collection customizations and Listening Space state.
- Typecheck, all 163 tests, production build and source Electron/native MPV checks passed with zero renderer errors.
- Desktop assertions cover reclaiming workspace width, hidden labels, icon tooltips, navigation/selection, keyboard expansion, independent collapse states and protection against stale preference saves. Reviewed `artifacts/sidebar-icons.png` from an isolated profile.
- Remains unreleased; no installer or GitHub publication was created.

## Unreleased personal library verification — 2026-09-10

- `npm run typecheck`, `npm test` (**176 tests**) and `npm run build` passed.
- Full `npm run test:desktop` passed using the source production build, isolated fixture servers/profile and real muted MPV (`artifacts/mpv-qa/mpv.exe`), with zero renderer errors. Existing book/episode distinction, whole-book cross-file seeking, gapless/crossfade playback, settings, themes, mini-player boundaries, backup, window controls and navigation checks also passed.
- `scripts/personal-library-smoke.cjs` verifies mixed shelf creation/reordering, device-local title/artist overrides, native artwork import, MusicBrainz search and Cover Art Archive preview/selection through controlled main-process provider responses, default image export, ready/missing local files, saved offline plans, per-show speed/order controls, shared Continue Listening subtitle/progress geometry, named column order, author profiles and the private-mode toggle.
- Unit regressions cover private music scrobble/history/stat suppression, zero spoken listening-time deltas with retained resume checkpoints for both books and episodes, no retroactive private elapsed time, podcast intro/outro/explicit seek boundaries, show versus existing profile speed precedence, source-remapped personal backups, typed media identities and artwork URL restrictions.
- Screenshots: `artifacts/personal-shelves.png`, `metadata-cover-editor.png`, `offline-preparation.png`, `podcast-preferences.png`, `continue-listening-fixed.png`, `custom-list-view.png`, `creator-profile.png` and `personal-library-narrow.png`.
- Reports: `artifacts/desktop-smoke.json` and `artifacts/personal-library-smoke.json`.
- Live third-party catalog coverage and Discord rendering of a user's uploaded fallback asset require user-side confirmation. Provider behavior is based on the official MusicBrainz/Cover Art Archive documentation; automated artwork transport tests use controlled responses.
- No version bump, installer packaging, commit, push, tag or GitHub release was performed. Version remains 1.0.1 with unreleased changes, as requested.

## 1.1.0 release validation — 2026-09-10

- All 176 unit tests, typecheck, production build, updater integration and release metadata checks passed.
- Built the local Windows installer with `npm run package:win` (`--publish never`) before publication.
- Full packaged Electron checks passed with real muted MPV, two fixture servers, all three server media types and zero renderer errors. Navigation, personal shelves, metadata/artwork, offline readiness, per-show preferences, list views, private listening, backups and shared Continue Listening geometry passed alongside the existing playback suites.
- Website checks passed at 1440, 768 and 390 pixels, including local assets, gallery keyboard access, dialogs and the no-JavaScript fallback.
- Local installer: `release/Media-Center-1.1.0-win-x64.exe`; SHA-256: `8829e5b61280a0917212a387953f547aeafcdea13a52a5772348a32755520588`.
- The user explicitly authorized GitHub publication. The tag workflow builds a separate installer from committed source, reruns its checks and publishes source, checksums and in-app update metadata.
- Earlier unreleased entries above record the development checkpoints; these changes are included in 1.1.0. Live catalog coverage and Discord fallback upload remain subject to the limitations recorded above.

## 1.1.1 local preview validation — 2026-09-10

- All 177 unit tests, typecheck, production build and release metadata checks passed.
- Source and final packaged Electron suites passed with real muted MPV and zero renderer errors. Packaged navigation checks cover hidden collapsed customization, manual order, optional queue below Home, Library tools in Listening Space, persisted preferences and preservation of unsaved collection drafts.
- Immersive checks cover a saved music Lyrics/Now Playing switch, header lyric tools, opening search without clipping, normal lyrics, appearance, queue, responsive widths and existing book/episode playback.
- Discord transport tests assert the public fallback image URL in the outgoing activity with no API key, including legacy asset settings, rejected private artwork URLs and private-listening suppression. The published PNG returned HTTP 200 with image/png; actual Discord client rendering remains a user-side check.
- Reviewed screenshots: `artifacts/immersive-lyric-tools.png`, `immersive-music-now-playing.png`, `playing-screen-starlight.png`, `collection-controls.png` and `sidebar-icons.png`.
- Installer: `release/Media-Center-1.1.1-win-x64.exe`; SHA-256: `9d7d2476465219ad118349de77a1c3c984ec5817cf6ee87fe72e41463146af0c`.
- Built locally with `--publish never`. No commit, tag, push or GitHub release was made for this preview.

## 1.1.1 release: mini-player redesign — 2026-09-10

- User authorized adding the mini-player redesign before publishing all 1.1.1 changes.
- All 177 unit tests, updater integration, typecheck, production build and release metadata checks passed.
- The final local Windows installer was built with `npm run package:win` / `--publish never`; its full packaged Electron suite passed with real muted MPV and zero renderer errors.
- Mini-player checks cover the icon-only header, elapsed/total time, centered transport and visible seek thumb at 360 × 232, 440 × 248 and 560 × 300; theme synchronization, seek/play/pause, native pin state, persistence and restricted IPC also passed.
- Reviewed `artifacts/mini-player-360.png` and `mini-player-440.png`. Website checks passed at desktop/tablet/mobile widths, including lazy-loaded images, dialogs and keyboard access.
- Final local installer SHA-256: `8f0880e9abe0b7a33531d28cf780cfa332d146e513a61d6e829e1642b176fd89`. GitHub Actions will rebuild from the committed release tag and publish separate checksums.

## 1.2.0 local release verification — 2026-09-10

- Typecheck, all 183 unit tests, production build and release metadata checks passed.
- Added rule-engine coverage for AND/OR/NOT groups, normalized metadata, unknown numeric values, favorite exclusions, identity deduplication, sorting/shuffling and artist limits. Main-process fixtures cover pagination, repeated pages, source failures, cache reuse, local favorites and metadata overrides. Recipe backup source remapping and personal reset passed.
- Real Electron fixtures verified artist-rule editing, preview, native MPV playback, saved recipes after restart, recently played album pagination from 60 to 65, and all four collection headers at 1024 and 1440 pixels.
- Built the local Windows installer using `npm run package:win` with publishing disabled. The full packaged Electron suite passed with muted native MPV, two fixture servers, three explicit media types and zero renderer errors. Existing playback/seek, offline book/episode, lyrics, settings/themes, mini-player restrictions and backup checks also passed.
- Reviewed the mix builder and music/podcast header screenshots in `artifacts/`. Build outputs, test profiles and fixture screenshots remain ignored.
- Installer: `release/Media-Center-1.2.0-win-x64.exe` (154,426,189 bytes). SHA-256: `52defc38ef70807094a127d35d85a0b3756be4749cea691f6c91a3e399fd7515`.
- This is a local test release. No GitHub push, release tag, GitHub release or Pages deployment was performed.

## 1.2.0 refreshed local build — interaction fixes, 2026-09-10

This installer supersedes the earlier 1.2.0 local build recorded above.

- Typecheck, all 187 unit tests across 31 files, production build, release metadata and diff-whitespace checks passed.
- The final Windows build passed the full packaged Electron suite with real muted MPV, two isolated fixture servers, music/books/podcasts and zero renderer errors (`artifacts/packaged-smoke.json`). This includes native playback, cross-file book seeking, independent podcast progress, downloads, settings/themes, lyric timing, mini-window restrictions, backups, studio tools and saved mixes.
- `scripts/interaction-bugs-smoke.cjs` uses real mouse and Shift+F10 gestures on track rows; plays customized tracks from People artist dialogs, main artist headers, artist albums and album context menus; saves both song and album fallback artwork; checks failed-preview clearing and saved artwork after renderer reload.
- Metadata regressions preserve strict playback schemas and identities for music, local files, audiobooks, episodes and radio. Artwork tests cover failed-primary fallback, paced requests/cache reuse and restricted public image hosts/IDs.
- Live public checks for `Sharib Sabri 1920 London` loaded a real MusicBrainz/Cover Art Archive image and a real Apple iTunes image. The optional `scripts/artwork-network-probe.cjs --fallback` simulates only an unavailable primary service and fetches the actual Apple catalog/image. These checks do not use the user's server credentials or guarantee every album edition exists.
- Layout checks verify one-row header actions and More options, full-width Settings search, aligned People controls, the saved Playlists shortcut and dedicated book/podcast continuation grids at narrow and wide sizes. A conflicting legacy carousel rule exposed by the suite was fixed; grid progress bars remain inside their cards.
- Reviewed `artifacts/library-compact.png`, `artist-playback-fixed.png` and artwork fallback screenshots. Test profiles and generated outputs stay ignored.
- Installer: `release/Media-Center-1.2.0-win-x64.exe` (154,429,821 bytes). SHA-256: `92b1d9327e9771782e17b5dfb3b0e05b1cda96816d3f81f5ada3556f4a0a8aa8`.
- Built with `npm run package:win` / `--publish never`. No GitHub commit, push, tag, release or Pages deployment was made.

## 1.2.0 local library action polish — 2026-09-10

- Typecheck, all 188 unit tests across 32 files, production build, release metadata checks and diff-whitespace validation passed.
- The final packaged Electron suite passed with muted real MPV, two fixture servers, explicit music/book/podcast identities and zero renderer errors. Existing playback, seeking, offline, backups, lyrics, settings, mini-player, mixes and interaction regressions also passed.
- `scripts/library-actions-smoke.cjs` checks a deliberately portrait-shaped image in the top square artwork preview at 1008 and 1440 pixels, preview cancellation, primary Explore artist, Download under More, grouped favorite/playback actions and modal overflow. It also checks library-scoped finished episodes, exclusion of completed books and successful Mark unfinished updates.
- A pure identity regression checks server/library scoping, legacy index entries without a library ID, and exclusion of audiobook targets. Legacy inbox caches rebuild before scoped filtering; filtering happens before pagination.
- Reviewed `artifacts/cover-preview-top-1008.png`, `track-actions-grouped-1008.png`, `library-track-toolbar.png` and `finished-podcast-episodes.png`.
- Installer: `release/Media-Center-1.2.0-win-x64.exe`, 154,432,294 bytes; SHA-256: `68d1ab2de763485393a67ab648a4b08b31802a739101eb31df8e75dcea844ff6`.
- This replaces the previous local 1.2.0 installer. Publishing was disabled; no GitHub push, release or Pages deployment was performed.


## 1.2.1 local collection consistency — 2026-09-11

- `npm run typecheck`, `npm test` (188 tests across 32 files), `npm run build`, `npm run release:check` and `git diff --check` passed.
- Built `release/Media-Center-1.2.1-win-x64.exe` with `npm run package:win` (`--publish never`), 154,434,812 bytes. SHA-256: `ecfa3db4f27dba3d79196a098bd1a9ef5a504033b20b89b641d640c5b8cfd956`.
- Full native-MPV desktop suite passed, followed by the full suite against `release/win-unpacked/Media Center.exe`: music, books, podcasts, seeking, offline progress, artwork, customization and shared UI flows, with zero renderer errors.
- New `scripts/consistency-smoke.cjs` verifies top-layer menu hit testing, monochrome opaque menu rendering with translucency disabled and missing-theme-variable fallback, playlist generation within one customization dialog, book/show header tools, episode action rows and reset confirmation, independent right-hand queue scrolling at 1008/1440px, and saved-queue save/load/delete flows.
- Reviewed screenshots from isolated fixture collections: `opaque-more-menu.png`, `playlist-customization-integrated.png`, `episode-actions-consistent-1008.png`, `collection-consistent-Podcasts.png`, and `saved-queues-consistent.png` in ignored `artifacts/`.
- This is a local installer only; no commit, tag, push or GitHub release was published for 1.2.1.

- Final visual review caught an invalid menu background when theme variables were absent. Added an unconditional opaque backing color, rebuilt the installer above, then reran the targeted packaged UI suite successfully. The full native playback suite had passed before this isolated CSS correction.


## 1.2.2 local Discord artwork fallback — 2026-09-11

- Restored the existing generated audiobook/podcast artwork inside the app and left Windows media artwork behavior unchanged. The new default cover applies only to Discord RPC.
- Typecheck, 192 unit tests across 32 files, production build, release version check and whitespace checks passed.
- Discord tests verify audiobook and podcast fallback assets in serialized IPC frames, opt-in/private-listening gates, and absence of Last.fm/network requests for spoken metadata. Live Discord profile rendering was not inspected.
- The full packaged native-MPV suite passed with zero renderer errors, including new assertions that missing book/show covers still render the generated artwork rather than the Discord fallback. The first run exposed an incorrect test selector; correcting it required no application change.
- Built `release/Media-Center-1.2.2-win-x64.exe` with `npm run package:win` (`--publish never`), 154,434,860 bytes. SHA-256: `cf4b3063b0e07a112fae00a3a3317ece8854478da11c390375d9ead3b47d3d74`.
- This corrected installer replaces the earlier local 1.2.2 preview. No GitHub tag or release was published.


## 1.2.3 local mix controls and artwork — 2026-09-11

- Typecheck, all 192 unit tests, production build, version checks and whitespace checks passed.
- Packaged Electron/native-MPV checks passed for direct Home and Library tools mix playback, rule persistence, empty-match feedback without replacing playback, visible Home card controls and rounded-square immersive artwork. The remaining playback, library, customization and offline checks also passed.
- The final collection check initially used an incorrect music fixture ID field; after correcting the fixture to the existing `trackId` contract, the targeted packaged collection suite passed. No playback API change was required.
- Verified larger Now Playing artwork at 1008/1440px with visible actions, a square frame and independent queue scrolling. Reviewed `custom-mix-direct-play.png`, `immersive-rounded-cover.png` and `now-playing-larger-cover-1440.png` in ignored `artifacts/`.
- Built `release/Media-Center-1.2.3-win-x64.exe` using `npm run package:win` (`--publish never`), 154,436,184 bytes; SHA-256: `fa9a928ef11a39e5161c38ff095f01c0e1e2b7de03c49e69fe3e902f722a7cdd`.
- Local preview only; no GitHub publication was requested for these changes.


### 1.2.3 artist pages and UI follow-up — 2026-09-11

- Typecheck, 192 unit tests, production build, release version checks and whitespace checks passed. The full native Electron suite passed with zero renderer errors, including artist-page playback and mouse/keyboard context menus.
- Rebuilt the local installer after adding artist pages, responsive track-column alignment and a single standard-lyrics toolbar. The targeted packaged suite passed for source-aware Now Playing artist links, artist/album playback, local track-artist lookup, matching column positions at 1920/1440/1008px and same-row lyric tools.
- Reviewed `artist-page.png`, `aligned-track-columns-1920.png`, `aligned-track-columns-1008.png` and `lyrics-toolbar-one-row.png`, using fixture media only.
- Updated installer: `release/Media-Center-1.2.3-win-x64.exe`, 154,439,454 bytes; SHA-256: `ed179ee4f5409ec96055f40b4038b742a98ec86721d17712e66e223190bb78e9`.
- This replaces the earlier local 1.2.3 preview. No GitHub release or push was performed.


### 1.2.3 artwork preview and lyric priority — 2026-09-11

- Typecheck, all 201 tests across 33 files, production build, release version checks and whitespace checks passed.
- Full source Electron suite passed with muted native MPV and zero renderer errors. Added checks for automatic embedded USLT lyrics without manual import, Navidrome lyrics before LRCLIB, later server lyrics outranking an existing LRCLIB cache, safe fallback when server lyrics are unavailable, preserved saved bindings, and unsupported book/podcast lyrics.
- Original nested track artwork fills the square editor preview at 650/1440px. Portrait search previews retain their square frame and uncropped image at 1008/1440px. Reviewed `artifacts/original-cover-preview-1440.png`.
- Navidrome 0.60.3 source verification: `core/lyrics/lyrics.go`, `core/lyrics/sources.go`, `model/lyrics.go`, and `conf/configuration.go`. Embedded versus sidecar priority is server-configured; the documented embedded-first setting is not applied remotely by Media Center.
- Rebuilt the local installer with `npm run package:win` (`--publish never`): `K:\media-center\release\Media-Center-1.2.3-win-x64.exe`, 154,440,158 bytes; SHA-256 `A9C673B951E3E32DEAB77C72E256E77168B00E1D00091F687397E80C0F8AF52F`.
- The full packaged Electron suite also passed with muted native MPV, both fixture servers and zero renderer errors. This installer remains a local preview; no GitHub publication was requested.


### Unreleased background, layouts, Discord and installer follow-up — 2026-09-13

- Typecheck, all 203 unit tests and the production build passed. No version bump or release build/publication was made.
- New Electron checks passed at 1440×940 and 1024×720: one artwork canvas across classic Queue/Lyrics, transparent lyric content, Studio/Minimal/Gallery layouts, queue visibility and playback, saved layout and preview cancellation.
- Broad source desktop coverage passed through playback, native MPV, book/podcast progress, settings, lyrics, local libraries, mixes, artwork and menus. Two regressions were caught: an obsolete Discord setup-text assertion, and background padding that reduced the large classic cover. Updated the assertion for optional IDs and corrected spacing. The targeted combined continuation of collection consistency, immersive layouts and installer exit checks passed after those corrections, including restored cover dimensions and independent queue scrolling.
- The installer exit request closes a tray-hidden Electron app gracefully and does not open a window when no app is running. PowerShell fixture checks cover a fresh folder, an unwritable/non-directory destination, exact executable matching, a sibling directory with the same prefix, and bounded closure without touching the sibling process.
- Discord RPC transport tests cover the shared ID and custom override. The unauthenticated public Discord application endpoint returned ID `1546622716554121296`, name `Media Center`; no live listening activity was published during verification.
- Reviewed `artifacts/artwork-background-lyrics.png`, `immersive-gallery-1440.png`, and `immersive-minimal-1024.png`. The friend's exact first-install failure remains unconfirmed on their machine: the stock installer reuses the same message for process and copy errors. These changes harden process detection and report directory-access failures earlier.
- Compiled the NSIS hook into an isolated test harness and ran it against a 64-bit fixture process. The 32-bit installer uses native PowerShell via Sysnative and excludes its own PID. Harness and process isolation checks passed; the fixture wrote only under ignored `artifacts/`.


### Unreleased application styles — 2026-09-13

- Typecheck, all 204 unit tests and the production build passed. Style validation covers legacy settings migrating to Original, invalid values, and storage of all six styles without altering theme colors.
- Focused real Electron checks passed for Original plus Soft, Precision, Outline, Bold and Retro. Removing the style attribute leaves Original's sampled navigation, main control, hero and sidebar geometry/paint identical. Each alternative has distinct control construction.
- Verified live previews and cancellation in both windows, explicit save, reload persistence, selected navigation markers, native MPV play/pause from the mini player, top-layer menu placement and opacity, dialog and field shapes, and layouts at 1024/1440 pixels.
- Reviewed the style picker, Home, library and mini-player screenshots under `artifacts/app-style-*`. All five alternatives were exercised with custom light colors and translucency disabled. Fixed an artwork favorite-overlay contrast issue for those palettes. The default artwork overlay remains unchanged.
- The final full Electron suite passed with both fixture servers, all three server media types, native MPV, progress, settings, lyrics, local files, mixes, artwork, context menus, immersive layouts, all six application styles and graceful installer exit; zero renderer errors. The immersive fixture explicitly refreshes lyrics after native playback loads to isolate it from earlier tests caching missing lyrics for shared server metadata.
- No version bump, installer release, tag or GitHub publication was made. Design references and usage are in `docs/APPLICATION-STYLES.md`.


### 1.3.0 release verification — 2026-09-13

- User explicitly requested GitHub publication after reviewing the styles work. Package, lockfile, changelog, website and in-app release highlights now identify 1.3.0.
- Typecheck, 204 unit tests, production build and updater integration passed. Updater checks exercise manual downloads and SHA-512 rejection without installing an update. Installer process fixtures passed for fresh folders, write failures, exact paths, sibling isolation and bounded closure.
- Built the local Windows installer using `npm run package:win` (`--publish never`): `K:/media-center/release/Media-Center-1.3.0-win-x64.exe`, 154,444,044 bytes. SHA-256: `2ea3d5a3f78779d40740073004098432e8d72fb0adb9363bcd4fa03024db3d5b`.
- The packaged style comparison now samples Original with and without its attribute within one frame, preventing hover/selection transitions between measurements from causing false failures.
- Full packaged Electron suite passed for 1.3.0 with both fixture servers, all three server media types, muted native MPV, all six application styles, immersive layouts and installer exit; zero renderer errors. Installer and packaged executable version resources match 1.3.0.

### Local interface redesign preview — 2026-10-25

- Typecheck, 264 unit tests and production build passed. Unit tests ran outside the sandbox because local HTTP fixtures and Windows junction tests need capabilities restricted inside it.
- Desktop regression checks passed in full and focused runs: settings/search/draft retention, customization, music/books/podcasts, local libraries, native MPV playback, queue behavior, offline progress, mixes, context menus, view pins and library persistence. The final release-UI fixture run reports zero renderer errors.
- All 140 palette/style combinations passed selected-navigation contrast, semantic controls, result-card contrast and viewport checks. Translucent contrast is measured over ancestor backgrounds rather than treating translucent white as an opaque surface.
- Studio and Lounge passed layout, queue playback, preview/save/cancel and fullscreen/control checks. Both fit 1024×720, 1440×940 and 3840×2160; switching Lounge to Up next preserves artwork bounds. All nine backgrounds were captured at 4K. Packaged listening-layout checks and graceful exit passed.
- Jellyfin fixtures passed authentication, discovered library types, native audio/video, seeking, subtitles, fullscreen, resume synchronization and next episode.
- Visually reviewed home, browsing, settings, spoken detail, Jellyfin, both listening layouts and custom light colors. The final packaged page sweep passed every sidebar destination and the regression check for unhovered favorite-button and dropdown contrast on a custom light palette. Liquid Glass now derives its background and input colors from the palette instead of fixed dark colors.
- Built with `npm run package:win -- --config.artifactName=Media-Center-2.0.0-redesign-preview-win-x64.exe`, with publication disabled. Installer: `release/Media-Center-2.0.0-redesign-preview-win-x64.exe`, 154,511,594 bytes. SHA-256: `eb71ffcbb904625f6147165b71687f605cf17a8139a68d19cfc3add3b414d3db`.
- Version remains 2.0.0 for this local preview. No GitHub publication. Fixtures verify behavior and geometry; the user's real libraries and physical high-resolution display still need acceptance testing.

## 2026-10-25 — consistency and style consolidation (unreleased)

- `npm run build` (including TypeScript checking) passed.
- `npm test`: 43 files, 269 tests passed outside the sandbox, including legacy appearance compatibility and primary/secondary palette contrast checks.
- `MEDIA_CENTER_REDESIGN_ONLY=consistency npm run test:desktop` passed with isolated fixtures: all five styles, 1008px detail layouts, Now Playing control shape and text contrast, menu keyboard navigation, contextual selection, unsaved preference recovery/discard, advanced settings search, music sort/search/scroll restoration, and independent spoken/local searches.
- `MEDIA_CENTER_REDESIGN_ONLY=1 npm run test:desktop` passed: all sidebar destinations, dark/frosted materials, narrow layouts, artwork action and custom-light-palette control contrast.
- Visually reviewed Paper home, collection details and Now Playing. Corrected the light-style foreground leaking into the dark listening canvas. No claim of testing every user-authored CSS combination.
- No installer, GitHub publication or release tag was created for this pass.

## 2026-10-26 — browsing refinement (unreleased)

- Build and TypeScript checking passed; 44 test files / 271 tests passed, including bounded artwork concurrency, stale queued work, and recovery after failed requests.
- Collection desktop checks passed at wide and laptop widths, including full-width Music/Audiobooks/Podcasts/Local/Jellyfin/Home, playlist column alignment, row-menu keyboard traversal, focus restoration, and no workspace overflow.
- Consistency desktop checks passed across all five styles, settings draft/discard and shortcut discard, advanced search, and music/spoken/local navigation restoration.
- A 3,000-track fixture rendered 100 rows: final local opening measurement 247ms; 30 scroll frames, median 9.2ms and maximum 12.5ms. These timings are machine-specific, not remote-server benchmarks.
- Removed an experimental off-screen card rendering optimization after it broke scroll restoration. The final navigation regression passed.
- Visually reviewed playlist layouts at 1440px and 1008px. No installer or GitHub release was created for this pass.

## 2026-10-26 — recap and Jellyfin presence (unreleased)

- Build/typecheck and 44 test files / 273 tests passed. Tests cover Jellyfin kind mapping, opt-in migration, timestamps, paused/buffering/idle states, foreground precedence, private listening and simulated Discord named-pipe activity/clearing.
- Existing Jellyfin recording tests verify advancing playback only, separate server/media identities, recap totals, and backup restoration. No extra recording route was introduced.
- Recap Electron checks passed at 1440px and 1008px: three design choices, PNG export dimensions, invalidation after changing dates, mixed-media canvas fixtures, and the Jellyfin sharing checkbox.
- Reviewed rendered recap UI and exported mixed-media cards. Discord desktop/account behavior has not been live-verified. No installer or publication in this pass.
- Contract reference: https://github.com/discord/discord-api-docs/blob/main/developers/topics/rpc.mdx (SET_ACTIVITY Listening 2 / Watching 3). Integration stays on the existing local named-pipe transport; no new HTTP endpoint or Postman workspace changes were needed.


## Workspace refinement — October 26, 2026
- Typecheck and production build passed; Vitest: 275 tests / 44 files passed.
- New queue tests cover mixed book/podcast bulk removal, duplicate selected indices, stale queue rejection, undo, and atomic rejection of the active item.
- Electron workspace fixture passed at 2560/1440/1008 pixels: no inset/radius/overflow, bulk remove + undo, seek hover, keyboard search and recent-query clearing.
- Native Jellyfin fixture passed after the final controls changes: authentication/edit/test, libraries, native media, seeking, CC/audio, fullscreen, resume sync, next episode, shared wheel-volume and time/chapter hover preview.
- Screenshots: artifacts/now-playing-canvas-{2560,1440,1008}.png. Fixture data only; no user servers or media included.
- No installer or GitHub release was created in this pass. Upgrade-in-place on the user's installation remains unverified.

- Five-style Electron consistency pass also passed: menus, responsive details, contrast, saved filters, scroll restoration and unsaved preference drafts.


## 2026-11-05 — 2.1.0 release validation

- TypeScript and production build passed. All 275 tests across 44 files passed with local fixture networking enabled; sandbox-only networking and junction failures were rerun outside the sandbox.
- Real NSIS updater integration passed: manual download and SHA-512 integrity rejection, without installing over the user's app.
- Native Studio/Lounge controls passed: seek, shuffle/repeat, timer popover, volume wheel, mini player, fullscreen exit and separate book/podcast skip and speed controls.
- Five-style consistency checks passed. Packaged workspace checks passed for full-width canvas, bulk queue removal/undo, keyboard search and recent-query clearing.
- Packaged Jellyfin checks passed: connection management, native media playback, seeking, subtitles, fullscreen, resume sync and next episode.
- Floating player retains rounded corners and reserved content space; the surrounding canvas has no added gradient or shadow. App identity moved into Settings.
- Fixtures use isolated profiles. Live user-server playback, physical audio fidelity and upgrade-in-place on the user's installation remain user acceptance checks.


## 2026-12-11 — Desktop 2.6.0-beta.3 compatibility checkpoint

- The connected server's public version endpoint reported Downtify 3.15.0. Matching was checked against that release's [streamResolve.js](https://github.com/henriquesebastiao/downtify/blob/3.15.0/frontend/src/model/streamResolve.js) and server streaming implementation, rather than assuming the older 3.9/3.13 behavior.
- TypeScript, production build and all 417 tests across 61 files passed. Regression coverage includes changed title/credits, primary-artist query, provider relevance and duration rejection, no permanent download during resolution, standard book/podcast deadlines, longer cold-stream readiness and intentional Stop cancellation without a playback failure.
- Full `npm run test:desktop` passed using isolated fictional Navidrome/Audiobookshelf libraries and muted real MPV. Includes book/file timelines, independent podcast episodes, original offline downloads, progress review, settings/themes, backup, restart, saved library selections, artist/album routes, gapless and crossfade, with zero renderer errors.
- Existing Downtify 3.13 native checks passed for playlists (including repeats, order and sharing), charts, metadata, replacement, server lyrics, podcasts/progress and management. The navigation helper now uses the single global breadcrumb. Expected mini-player closure is asserted independently of Playwright's closing-page click acknowledgement.
- `node scripts/downtify-stream-smoke.cjs` uses the source-derived 3.15 fixture in `postman/mocks/downtify-stream-315/`. It exercises a metadata-only discovery with different search credits/title, rejects an unrelated long result, plays the album without navigation and waits through delayed server preparation (about 45 seconds across MPV requests). It also verifies Stop cancellation, artist/album/Charts breadcrumb return and absence of permanent download calls.
- Live upstream provider availability and real-account discovery playback remain user acceptance checks. No personal profiles, media, credentials, cache files or server settings were altered; no installer was executed over the user's installation and no GitHub publication is included.

- Final packaged application checks also passed: Downtify 3.15 delayed native streaming, cancellation and 1024/1440px Listening Room layouts; Downtify 3.13 feature compatibility; and Jellyfin authentication, all media libraries, native audio/video, seeking, subtitles, fullscreen, resume and next episode. Jellyfin recorded zero renderer errors.
- Local NSIS installer: `release/Media-Center-2.6.0-beta.3-win-x64.exe` (166,271,591 bytes). SHA-256: `29d39b300370e4c8e4f9ba86040461d7f6735e5397521b78a4678da2fe83ea19`. Package/lockfile/changelog release validation passed. No tag, push, publication or installation was performed.


## 2026-12-11 — Stable desktop 2.7.0

- Promote the implemented 2.6 preview scope to stable 2.7.0 at the user's explicit request. The normal stable updater intentionally excludes prereleases; its policy remains unchanged.
- All 417 tests across 61 files and the real NSIS updater integrity checks passed. Downloads and installation remain explicit. Production typechecking/build and local Windows installer packaging passed.
- The packaged application reports `currentVersion: 2.7.0`, displays the correct four release highlights and passes the native Downtify 3.15 delayed-stream, cancellation, album Play and breadcrumb checks in an isolated fictional profile. The underlying media implementation is unchanged from the validated beta.3 base.
- Local installer: `release/Media-Center-2.7.0-win-x64.exe` (166,272,844 bytes), SHA-256 `966f980bc368f15b490b05a1f11c05021164c7c5c2e4402796b93ae4c32395ba`.
- Publication must mark this release stable/latest and expose matching updater metadata. After publication, verify discovery using the existing 2.5.0 executable with a separate empty test profile; never request a download or installation on the personal profile. No server, settings, cache or progress migration is included.


## 2026-12-13 — Jellyfin 12.4 authorization, desktop 2.7.1

- Root cause verified against pinned Jellyfin v12.4 [AuthorizationContext](https://github.com/jellyfin/jellyfin/blob/v12.4/Jellyfin.Server.Implementations/Security/AuthorizationContext.cs) and [DisableLegacyAuthorization migration](https://github.com/jellyfin/jellyfin/blob/v12.4/Jellyfin.Server/Migrations/Routines/20260531160000_DisableLegacyAuthorization.cs). The migration disables legacy authorization; the current parser always accepts the standard `Authorization: MediaBrowser ...` header and conditionally accepts `X-Emby-Authorization` only when legacy mode is enabled.
- Read-only live diagnosis found public information reachable at version 12.4.0. The same saved session returned 401 with the legacy header and 200 with the standard header. The fixed provider mapped all three supported libraries using the existing encrypted token. No token was printed or persisted in plaintext, no login session was created, and no profile/settings/cache mutation was performed. Temporary protected diagnostic context was removed.
- Two new regressions reproduced the failure before the fix, then passed for 10.11.11 and 12.4.0 with legacy authorization disabled. They cover login, reuse of an existing token, explicit library types, artwork, playback negotiation/reporting and original byte-range relay authentication without token-bearing URLs.
- All 419 tests across 61 files, typechecking/production build and real NSIS updater integrity checks passed. The full Electron interface suite passed with zero renderer errors; native 10.11.11 checks passed for connection management, all library families, original audio/video, seeking, subtitles, fullscreen, resume and next episode with legacy authentication disabled.
- Only the desktop Jellyfin request header changes. Stored connection IDs, encrypted tokens, preferences, progress and media-cache paths remain unchanged. The server's security settings are not weakened. Mobile is unchanged.

- Local installer `release/Media-Center-2.7.1-win-x64.exe` built successfully (166,273,220 bytes), SHA-256 `d57913056972535881cfe514d6063fb08ec1ac6c23d9e4f168132a68a6e6567f`.
- Final packaged 12.4.0 fixture with legacy authorization disabled passed connection management, music/movie/TV libraries, muted native original audio/video, range seeking, subtitles, fullscreen, resume reporting and next episode; zero renderer errors. Authentication stays in Electron main and the capability-protected relay; MPV receives no server token.


## Desktop 2.7.2 local player and album UI patch

- Album Play and Favorite controls now have separate 40px targets and an 8px gap. The dock seek handle is a downward pin with the existing pointer/keyboard seeking behavior; volume tracks and knobs use consistent centered geometry.
- Immersive waves use a fixed-width canvas with screen-pixel wavelengths and advancing phases, rather than stretching static paths. Both ends taper to the baseline. Animation pauses with playback, stops while hidden, respects reduced motion and the motion preference, and is capped at 30fps. These are decorative waves, not decoded audio analysis.
- Artwork color is sampled from the already-loaded cover without renderer network access. Missing or unreadable artwork falls back to theme colors.
- Typechecking/production build, all 422 tests across 62 files, and the full native Electron suite passed with zero renderer errors. New regressions cover fixed wavelength, changing phase, baseline endpoints and cover palettes. Native checks confirm moving waves, paused stability, artwork-color changes and existing book/podcast seeking behavior.
- Real Electron geometry checks passed 66 album layouts (11 styles, two palettes, three widths) and 33 volume pixel-center checks (11 styles, normal/Studio/Lounge), plus downward-pin geometry. Fixture screenshots were visually reviewed. Both geometry suites also passed against CSS extracted from the final packaged application.
- Local installer: `release/Media-Center-2.7.2-win-x64.exe`. No publication, installation or personal-profile change was performed. Servers, settings, cache and media integrations retain their existing storage and behavior.
