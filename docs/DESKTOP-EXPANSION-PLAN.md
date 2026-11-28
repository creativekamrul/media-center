# Desktop expansion after 2.5.0

Approved 2026-11-26. Desktop only. Existing server identities, credentials, settings, cache, progress and original files must remain intact. No publication is authorized by the implementation request.

| Workstream | Status / acceptance |
| --- | --- |
| Persistent library index and Explore pagination | Implemented in local preview; SQLite and Electron acceptance passed. Separate metadata database; per-source snapshots, account isolation, cancelled/failed refresh preservation, real database pagination, restart and large-catalog regression checks. |
| Deeper artist/creator browsing | Implemented paginated Explore releases/tracks and creator books. Original source pages and playback targets remain available; legacy source-page limits are documented separately. |
| Recommendations | Implemented bounded indexed audio ranking and viewing suggestions with separate media-family signals, available genre/favorite metadata, explanations, variety and daily rotation. Existing audio hide/reduce feedback is retained. This remains an explainable local system, not a trained model; further preference controls are pending. |
| Offline/reconnect | Pending; resumable recovery and account/session guidance, conflict-safe progress review; never blindly overwrite server progress. |
| Navidrome extras | Artist information, album ratings and radio CRUD implemented and accepted against a source-derived native/API simulation. Advanced filters, smart-playlist editing and additional interoperability remain. Unsupported server mutations must not be invented. |
| Audiobookshelf management | Book metadata/chapter editor and native cover upload implemented; model, native/API, layout and cover cancellation/upload checks passed. Author/collection administration, matching, supplementary reading and complete retention remain. Pinned 2.35.1 controller/router contracts were inspected. |
| Jellyfin extras | Pending; original-file offline support, playlist editing and server trickplay contracts. |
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
