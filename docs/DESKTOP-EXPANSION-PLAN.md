# Desktop expansion after 2.5.0

Approved 2026-11-26. Desktop only. Existing server identities, credentials, settings, cache, progress and original files must remain intact. No publication is authorized by the implementation request.

| Workstream | Status / acceptance |
| --- | --- |
| Persistent library index and Explore pagination | Implemented in local preview; SQLite and Electron acceptance passed. Separate metadata database; per-source snapshots, account isolation, cancelled/failed refresh preservation, real database pagination, restart and large-catalog regression checks. |
| Deeper artist/creator browsing | Implemented paginated Explore releases/tracks and creator books. Original source pages and playback targets remain available; legacy source-page limits are documented separately. |
| Recommendations | Implemented bounded indexed audio ranking and viewing suggestions with separate media-family signals, available genre/favorite metadata, explanations, variety and daily rotation. Existing audio hide/reduce feedback is retained. This remains an explainable local system, not a trained model; further preference controls are pending. |
| Offline/reconnect | Partial: resumable original-file transfers and connection guidance already exist. Beta.2 adds explicit device/server checkpoint choices, pending review filtering, account/state/playback guards, single-use uncertain-write handling and retained local checkpoints. Automatic position reconciliation and broader session recovery remain pending; uncertain deltas are never replayed. |
| Navidrome extras | Artist information, album ratings and radio CRUD implemented and accepted against a source-derived native/API simulation. Advanced filters, smart-playlist editing and additional interoperability remain. Unsupported server mutations must not be invented. |
| Audiobookshelf management | Book metadata/chapter editor and native cover upload implemented; model, native/API, layout and cover cancellation/upload checks passed. Author/collection administration, matching, supplementary reading and complete retention remain. Pinned 2.35.1 controller/router contracts were inspected. |
| Jellyfin extras | Partial: beta.2 adds reviewed music playlist creation/name/membership/order editing for 10.11+, with permissions, observed-conflict checks and sharing preservation. Original-file offline support, video playlists and trickplay remain pending. |
| Accessibility/localization | Pending; keyboard and screen-reader review, translation infrastructure and locale formatting. |
| Windows code signing | Optional per user clarification on 2026-11-26; existing unsigned installers continue working. External prerequisite: a trusted Authenticode certificate or signing service. An Android key or self-signed certificate cannot remove Windows reputation warnings. Do not buy/enroll without user authorization. |

Hardware-specific transitions and bit-perfect output require real-device verification. macOS/Linux packaging is outside the Windows-first implementation until supported/testable targets are available.


## Local preview acceptance — 2.6.0-beta.1

- Typecheck, production build and local NSIS packaging pass; installer `release/Media-Center-2.6.0-beta.1-win-x64.exe`.
- Full unit suite: 376 tests. Includes 20,000-track SQLite indexing, failed-refresh preservation, changed-account isolation, bounded creator replies, snapshot-safe pagination and book/podcast distinctions.
- Packaged desktop checks pass, including 1024/1600px book editor draft/discard and whole-book chapter fields. Native Jellyfin regression passes after preserving authoritative live artist relationships when album credits are omitted.
- Packaged large-catalog fixture: 183 tracks, 123 releases and 780 books; creator paging beyond the old ten-page bound, release pagination, failed refresh and restart reuse pass.
- Local source-derived Postman simulations verify real native HTTP radio edits, album rating and artist information; reviewed book metadata/chapter mutations and cover-picker/review cancellation plus one multipart upload. Permissions, stale edits and uncertain-write non-retry are checked. All identities, credentials and libraries are fictional.
- Final credential invalidation hashes encrypted credential revisions; the metadata database does not persist a password-derived verifier. A packaged restart check verifies that encryption-backed account revisions remain stable across processes.
- Updater integrity checks pass without installation. No personal profile was opened, no original media was moved/deleted, and no personal server management mutation occurred. Mobile is unchanged.
- No GitHub publication or installation is performed. Broader expansion remains unfinished in the rows above. Code signing is optional and no certificate/service was purchased or enrolled.

Known preview limits: cached audiobook manifests retain their existing chapter metadata until refreshed; server edits do not rewrite or remove cached original files. Dedicated source pages retain their existing queue/paging safety limits. Only the implemented scope above is accepted; queued parity work is not implied complete.

## Prerelease publication — 2026-11-29

The user requested publication of the tested update. Publish the existing 2.6.0-beta.1 scope as a GitHub prerelease; the unfinished work above remains pending. The stable updater excludes prereleases, so the beta is a manual installer download and 2.5.0 remains stable. No personal profile or mobile installation is changed by publication.

## Local beta.2 completion work — 2026-11-29

The stable release is still blocked by unfinished functionality, not by paid Windows signing. This checkpoint is a local candidate, not authorization to publish another release.

- Offline progress decisions are scoped to the exact server/book or server/show/episode. Server choice changes local resume only. Device choice makes one position write after fresh checks. A lost response consumes the review token and retains pending local work; reload before deciding again. No listening-time deltas are replayed. Account revisions hash encrypted stored credentials rather than plaintext passwords.
- The prior local checkpoint is retained in a bounded ten-entry per-target archive. Cached original files, connection identities and preferences are untouched. Reviews are ephemeral and must be regenerated after restart.
- Jellyfin playlist edits use 10.11.11's versioned PlaylistsController/UpdatePlaylistDto contract. Existing Users and IsPublic fields are omitted. Name-only edits keep repeated occurrences; a changed replacement containing repeated IDs is rejected because the server deduplicates it. This editor supports music playlists up to 1,000 tracks, with 60 initially displayed rows. Older servers report the unsupported contract explicitly.
- Both upstream APIs lack a conditional mutation contract. Fresh review detects observed conflicts, but concurrent cross-client changes cannot be made atomic. No stronger guarantee is claimed.

Remaining before the full approved stable scope can be marked complete:

1. Automatic offline reconciliation, cached source/account-version review and broader reconnect/session recovery with per-source failure isolation.
2. Advanced Navidrome native filters, smart-playlist rules and M3U/XSPF interoperability.
3. Dedicated Audiobookshelf authors/collections administration, metadata matching, supplementary reading and complete podcast retention controls.
4. Jellyfin original-file offline playback, remaining playlist scope and trickplay previews.
5. Accessibility review and localization infrastructure/locale formatting with representative desktop runtime checks.
6. A fresh local Windows installer and full packaged regression pass covering the final implemented scope. Stable publication is a separate explicit user action.

Hardware transitions and bit-perfect claims retain their real-device verification requirements. Optional Windows signing and non-Windows packaging do not block the existing Windows distribution model.

### Beta.2 acceptance

- `npm run typecheck` (through build), `npm test` and `npm run build` pass: 411 tests in 61 files.
- Full real-Electron and full packaged desktop suites pass with native muted MPV, including original book/episode caching, cross-file seeking, device-position commit, server-position adoption without a remote mutation, pending-review flags, restart persistence, source failure recovery and existing layouts/controls. Both finish with zero renderer errors.
- Packaged source-derived Jellyfin playlist HTTP checks pass create/reorder/rename, sharing-field omission, stale and permission rejection, no retry after an applied-but-failed response, read-back confirmation, modal save, keyboard focus trap and 1024/1600px containment. The final portal dialog was visually inspected.
- Packaged Jellyfin native audio/video, seek/drag/keyboard, subtitles, fullscreen, progress and next-episode regression passes. Updater integrity passes without installation.
- Local installer: `K:\media-center\release\Media-Center-2.6.0-beta.2-win-x64.exe`. No personal profile was opened or migrated; no personal server management mutation or GitHub publication occurred.
- These checks accept this checkpoint only. The five unfinished workstreams above still prevent claiming the full requested stable scope is complete.


## Stable publication scope — 2026-12-11, 2.7.0

The user explicitly requested a full stable 2.7.0 release because stable 2.5.0 correctly excludes the 2.6 prereleases. Publish the implemented, tested preview scope on the stable channel. The unfinished parity items above remain roadmap work; their earlier blocking statements applied to completion of the entire approved expansion, not to this newly authorized stable release of the working subset.

Keep the existing app identity, server records, settings, progress keys and original-media cache. No reset or migration is part of this promotion. Validate the normal stable updater after publication without downloading or installing over the personal profile. Mobile is unchanged.
