# Feature inventory

The target is a full desktop replacement for Feishin and Audiobookshelf's web client. **Full parity is not complete.** This inventory distinguishes working behavior from remaining work.

## Available

Desktop 2.7.1 uses standard Jellyfin authorization for 12.4 (legacy authorization disabled) and 10.11.11, including authenticated original-file relays. Existing connection IDs, stored tokens and cached media are retained.

Stable desktop 2.7.0 includes the tested preview changes and follows the pinned Downtify 3.15.0 discovery resolver contract, including primary-artist matching, duration checks and a cancellable cold-stream loading deadline. Music, local albums, Downtify, Jellyfin music, artist discographies and Explore offer cover Play actions. The top breadcrumb carries provider/library/media hierarchy; no server, settings or media-cache migration is involved. This does not complete the broader desktop parity backlog.

| Area | Working behavior |

|---|---|

| Desktop | Independently saved pinned/reordered tabs in Music, Local music and Library tools; Windows installer; external MPV picker; output devices; exclusive output; media keys; optional close to tray |

| Music | Per-page library/source choices persist across navigation and restart (Music, Playlists, local folders, books and podcasts), including Combined; named server/library picker; combined Navidrome browsing with per-server pagination, source identities and partial-failure retry; libraries, albums, songs, artists and artist albums, recently added/played, most played, random albums, genres, favorites, radio playback |

| Search/order | Songs/artists/albums search, paginated catalog, album title/artist/year/rating ordering, playlist/artist/genre/favorite search |

| Library changes | Favorite/unfavorite songs, albums, artists; song ratings |

| Playlists | List/create/rename/describe/public/private/delete; play; add/remove/reorder tracks; preserve duplicates; respect server read-only flags |

| Selection | Select tracks/all shown; play; play next; append queue; add to playlist; plan later |

| Books | Separate book libraries; details, author/narrator/series metadata; standard book-library sorts; status filters; chapters distinct from files; whole-book resume and cross-file seeks |

| Bookmarks | Add/list/jump/edit title/delete Audiobookshelf book bookmarks |

| Podcasts | Show libraries and independent episodes; title/description/filename search; date/title/season/episode/filename/duration/progress sort; ascending/descending; downloaded-only filter |

| Status | Finished/unfinished/in-progress/not-started filters; exact-item finished/unfinished/reset writes; Continue Listening books and episodes |

| Server tracking | Navidrome now-playing/completion scrobbles; ABS sessions, periodic progress, pause/seek/exit flush; visible failures and local checkpoints |

| Local music | Multiple selected roots; persistent recursive collection with nine tabs, source-specific favorites/playlists and library search; original Folders view; cached tags/format/size; lazy embedded artwork; native playback. See 0.7.3 limits below. |

| Player/queue | Cover opens expanded player and queue; seek/volume/speed/repeat/shuffle; insert/append/move/remove/jump/clear; restore queue after restart without autoplay |

| Personal | SQLite Listen Later dates, notes, rescheduling, completion/reopening/removal; recent device listening history |

| Audio | ReplayGain off/track/album; clipping prevention; ten-band EQ; per-book/episode speed; timed and chapter-end sleep |

| Appearance | Five curated styles (Original, Slate, Paper, Frosted, Liquid Glass) with default palettes and editable colors; legacy palettes remain compatible; consistent action buttons, distinct navigation tabs and listening segments; color-contrast feedback; keyboard focus; reduced-motion support; responsive layouts; settings draft save/discard and session recovery |

| Open source | GPL-3.0-only; user/developer/security/API documentation; model, provider, local-file, playback and desktop tests |

| Lyrics | On-demand LRCLIB for music/tagged local files; synced-line highlighting and seeking; plain/instrumental/missing states; cache and rate-limit handling. Manual search and persisted per-song bindings; enhanced-LRC karaoke in the 0.7.1 changes below. Local LRC/TXT import, embedded lyric extraction and per-song text/line timing editing are available in 0.9. |

| Updates | Settings check/download/restart-to-install; stable GitHub releases; verified download integrity; explicit user actions |

| Releases | Version-tagged GitHub Actions Windows builds; packaged integration checks; GitHub CLI publication; corresponding source and SHA-256 checksums |

Audiobookshelf search follows its relevance-ranked endpoint, capped at 100 matches; clear search for full server-sorted pagination. Continue Listening requests up to 100 recent server items. Podcast statuses belong to episodes, never to a synthesized book-like show.

## Daily-listening additions in 0.3

| Selected feature | Implemented scope |

|---|---|

| 1 â€” Discord Rich Presence | Optional own Application ID; local Windows IPC, reconnect, music/book/episode/local privacy switches, pause and speed-adjusted timestamps. Requires live Discord setup to verify a real profile. |

| 2 â€” Last.fm artwork | Encrypted user key; album lookup with track fallback; seven-day positive and one-hour negative cache; bounded responses; transient retries and manual refresh; separate artwork diagnostics; per-track artist/album correction; only public Last.fm CDN URLs. Books/podcasts use validated chosen public artwork or the branded default; spoken metadata is never looked up as music. |

| 3 â€” Home | Server Continue Listening with equal-sized fluid cards, recent albums, newest unfinished indexed episodes, Listen Later plans. |

| 4 â€” Offline audio | Original music/book/episode files, sequential download queue, quota, pause/resume, bulk pause/resume, item/all selection and confirmed removal, cached covers, offline MPV, retained checkpoints, explicit conflict-checked position sync. Range and If-Range resume preserve partial bytes when the server supports validators; changed or unsupported representations restart safely. |

| 6 â€” Gapless | Prepares the next music/local track in MPV's internal playlist; waits for its file-loaded event; format changes may reopen the device. Optional shared-output music crossfade is available in 0.9. |

| 7 â€” Smart rewind | Configurable short/long rewind after 10 seconds / 5 minutes away; explicit chapter/seek positions remain exact. |

| 9 â€” Podcast inbox | Expanded show indexing, independent progress, title/show search, newest/oldest/show sorting, all/unfinished/in-progress/finished, bulk status writes and partial failure reporting. |

| 13 â€” Mini-player | Separate frameless always-on-top window, native pin state and persisted pin choice, cover, transport, seek, return to main window. |

| 14 â€” Saved queues | Named mixed/music/spoken sessions with index/position; load without autoplay, resume, replace, delete; drag-and-drop and keyboard-accessible arrow ordering. |

| 15 â€” Playlists | Local favorite/rating/genre/artist/year/unplayed rules; ordered results; same-server JSON import/export preserving duplicates. Navidrome smart playlists remain server managed. |

| 16 â€” Large collections | 30-second music-page cache, request deduplication, 100-row queue/track pages, 60-row episode pages, bounded show expansion, cached inbox with background refresh. |

| 17 â€” Notes/bookmarks | Timestamped searchable local notes for playable media; exact-position playback; note editing/deletion; server book bookmark title editing. |

| 18 â€” Listening habits | Device listening time on a fixed 30-day chart with date labels and zero-day slots, a recent-first daily table with optional quiet days and media totals, top listens, completion counts, configurable daily goal. Custom inclusive date-range recap with 12 layouts and 12 palettes, preview and 1080 Ã— 1440 PNG export. No imported server history. |

| 20 â€” Personal backups | Native file export/preview, server/root matching, transactional replacement of preferences/queues/notes/plans/rules, strict validation; local playlists/favorites, lyric bindings and offsets, history, stats and daily-use preferences included; credentials, downloads and server progress excluded. |

The inbox indexes up to 100,000 episodes and displays refresh warnings rather than pretending a partial index is complete. Rule evaluation is capped at 100,000 tracks and 5,000 selected results. Downloads are capped at 1,000 entries, named queues at 100, and notes at 10,000. Initial inbox indexing requires expanded show requests and may take time.

## Remaining parity work

- Hardware-specific transition quality across unlike formats and a broader accessibility audit.

- Automatic offline reconciliation, broader reconnect/session recovery and token refresh. Resumable downloads and scoped podcast retention are implemented; full server-side retention management remains incomplete. Offline checkpoints require a preview and explicit position sync.

- Native Navidrome smart-playlist rule editor, server music-folder tree, advanced native filters, server-side playlist artwork uploads and Navidrome M3U/XSPF interoperability. Artist information, album ratings and radio management are implemented in beta.1. Local M3U import/export and device-local playlist covers are implemented.

- Dedicated ABS author/collection management, server-side series editing, all personalized shelves/statistics, and complete podcast download/retention management parity.

- ABS metadata matching, supplementary files and ebook/PDF reading (basic book metadata/chapter/cover editing is implemented in beta.1); library/user/server administration, scans, backups, logs, permissions and sharing.

- Complete accessibility audit and localization. Trusted Windows signing remains optional; macOS/Linux testing and packaging are outside the current Windows-first stable scope.

MPV is user-supplied. Hardware bit-perfect output and production server compatibility need testing on the actual device/server combination.

Research references: [Feishin](https://github.com/jeffvli/feishin), [Navidrome 0.60.3](https://github.com/navidrome/navidrome/tree/v0.60.3), [Audiobookshelf 2.35.1](https://github.com/advplyr/audiobookshelf/tree/v2.35.1). Upstream code informed the contract/feature audit; Feishin application source and artwork were not copied. See [API contracts](API-CONTRACTS.md).

## Immersive player (0.6.0)

- Optional large-lyrics playing screen with artwork/transport at upper right and a paginated, playable current queue below; classic layout stays available.

- Five background presets, adjustable lyric text, saved appearance, smooth following/background motion, and system reduced-motion support. No duplicate lyric panel.

- Spoken media retains explicit audiobook chapter vs. podcast episode behavior; no spoken-media lyric lookups.

- Main/mini scrubber supports first click, captured drag/release, keyboard changes, cancellation and track-change reset. Main-process seek guards include media identity and queue position.

- Does not include user-uploaded/video backgrounds, imported font files, or waveform visualization.

## Personalization (0.7.0)

- Manual LRCLIB search, preview, and persistent per-source/song lyric binding for music and local audio. Saved content bypasses automatic network lookups and cache expiry, including offline use. Clear/replace controls are in the lyrics panel. Search displays up to 20 results; no search pagination or LRCLIB upload is provided. Local lyric editing is available.

- Five optional color overrides and six system font choices for interface, headings, and lyrics. In-app preview, reset, persistence, validated preference backups, and live mini-player synchronization. Local CSS import is included in the 0.7.1 changes below; font file imports remain unsupported.

- Lyric bindings and timing offsets are included in personal backups; they are not synchronized to media servers.

## 0.7.1 settings and player polish

- MPV telemetry broadcasts are coalesced to one per 250 ms, with a guaranteed trailing snapshot; urgent state changes remain immediate.

- Settings have a sticky six-section navigation rail and theme-aware panels. Theme and audio saves share a complete preferences draft.

- Custom CSS import is local, UTF-8, and bounded to 512 KB. It supports preview, removal, mini-player synchronization, and validated backups.

- Lyrics support real enhanced-LRC word timing when available. Line-only records use presentation-only word estimates for Flow, or an approximate line sweep for other styles; cached or saved records without word data retain the fallback until refreshed or rebound.

- True fullscreen is available in the main window (F11/header toggle; Escape exits). Mini-player requests are rejected.

- Chapter seek markers, persistent seek thumbs, expanding volume, and consistent themed controls.

## 0.7.2 immersive appearance

- Settings navigation uses the same rounded buttons and active treatment as the app.

- Immersive lyrics: live-preview appearance popup, bounded persistent typography/colors/layout, word glow and lift, focus/fade/still modes, cancel/reset and older-preference migration. Real word timing remains dependent on the lyric record.

## 0.7.3 Home and local collection

- Normal and immersive lyric panels share the appearance popup and saved settings, including real word timing where available, estimated word-emphasis/line-sweep fallbacks, focus/centered growth/fade modes and reduced motion.

- Home offers horizontal shelves, a featured continuation, up-to-50-track favorites/recent/local-history mixes and a live device statistics widget. Mixes use existing collections/history, not recommendation models.

- Local music is a persistent indexed collection with nine tabs, source-scoped search/favorites/playlists, recursive tag scanning, paginated tracks, lazy covers and explicit rescans. The original folder browser remains available.

- Limits: 100 displayed results per page; complete local collection playback is available in 1.5.0 below; 50,000 indexed tracks / 5,000 folders / 100,000 entries per source. Local playlists support create/play/rename/reorder/remove/delete, M3U import/export and backup inclusion. Automatic folder watching follows unique file identities within a source; metadata editing remains unsupported. Local genres display the file's combined genre tags.

- Compact artwork across track lists, queues and listening records; lazy loading with bounded cover caches. Home offers conditional duration and artist mixes plus a bounded album sampler.

## 0.8 daily-use additions

- Track context menus, details, favorite and playlist actions; accessible through right-click or Shift+F10 on a focused track control.

- Global search groups Navidrome music, local tracks, Audiobookshelf books and indexed episodes by source. Results remain bounded; unavailable episode audio cannot be played.

- Home section order/visibility, playlist pins, mix visibility and previews with artist exclusions, track limits, shuffled regeneration and playlist saving. Cross-source mixes save as named queues.

- Compact density, configurable in-app shortcuts, optional music-only queue-end autoplay, per-song lyric timing offsets and Windows SMTC metadata/artwork/transport integration.

- Per-show automatic offline downloads check every ten minutes. They use episodes already downloaded on Audiobookshelf; retention cleans only copies owned by the rule and preserves the playing episode and manual downloads.

- Scoped cache, personal-data and full application reset with native confirmation; no original local media or server-side content is removed.

Limits: local watching requires an available source; identity matching is strongest on NTFS and does not infer moves between different roots. Autoplay selects up to 20 unqueued tracks from the same source; it does not invent recommendations. Metadata/track identity remains explicit for each media type.

## Library tools and Recap (included in 1.0)

| Feature | Working scope and limits |

|---|---|

| Command palette | Ctrl+Shift+P; filter navigation/library, theme, playback, timer, undo and diagnostics commands; keyboard navigation. |

| Undo | Last 20 queue, playlist and favorite edits in the running session. A snapshot guard refuses to overwrite newer edits. Restoring removed queue entries preserves the currently playing item when it remains in the restored queue. Reset/backup restore clears the journal. |

| Listening profiles | Up to 30 named snapshots of saved theme/appearance, lyrics, volume, EQ and spoken speed. Capture saved settings before creating a profile; profiles and output memory are included in validated personal backups. |

| Output memory | Remember volume and EQ for an MPV device identifier. Restored when that output is selected; device changes take effect on the next playback start. |

| Lyric editing | Native UTF-8 LRC/TXT picker up to 200 KB; embedded tags from canonical local music paths; per-song text/timestamp editor. Existing enhanced timing survives unchanged edits; timing a line converts that line to line timing. MPEG-frame-based embedded timestamps fall back to plain text instead of guessed timing. |

| Playlist covers | Grid or stacked-record collage, PNG/JPEG import, title/color/size controls, PNG export. Covers are device-local overrides (up to 100), not server uploads, and are not included in personal backups. |

| Library health | Read-only rescan/report for missing artwork/tags, unavailable indexed files and likely duplicates. Similar title/artist/duration is a review hint, not proof of identical audio. Existing local index bounds apply; at most 10,000 issues displayed. |

| Rediscovery | Forgotten server/local favorites, older artists from retained history and unfinished server albums, with reasons. No invented recommendations or external recommendation service. Retained device history is limited to 500 items. |

| Series | Audiobookshelf book-library series identity/order, completed counts and next unfinished book; up to 10,020 books per library with a visible limit warning. No server-side series metadata editing. |

| Podcast subscriptions | Audiobookshelf 2.35.1 server search, RSS preview, reviewed OPML import/export and up to 100 selected subscriptions per request. Server management permission required; background subscription requests disable automatic audio download. |

| Crossfade | Optional 0â€“12 second shared-output MPV music/local-music overlap. Album neighbors can retain gapless playback. Disabled for exclusive output, spoken media, radio and repeat-one; transitions at the queue-end repeat wrap use the existing normal path. Format/hardware transition quality needs listening verification. |

| Recovery / diagnostics | Connection checks/retry, current-playback retry, link to offline checkpoint review. Exported JSON contains allowlisted technical state, not paths, addresses, credentials, track/source names or raw errors. |

| Recap | Spotlight, Festival ticket, Editorial, Record sleeve, Control room, Day by day, Orbit, Mixtape, The Listening Post, Signal map, Color blocks and Gallery wall. 12 separate palettes; custom title; 7/30/90/365-day presets or custom dates. Totals, rankings, media mix, activity/streaks, busiest day, averages and previous-period artist comparison. Different designs emphasize different metrics. Heatmap caps at the first 364 days (clearly labeled); totals use the complete range. Data comes from device listening, not imported server history. |


## 1.0 release polish

- Settings search indexes labels and section topics, never entered credentials or values. Search results reveal, focus and highlight a setting while preserving mounted preference drafts.
- Consistent focus indicators, wrapped action groups and responsive Settings/player/modal layouts. Automated Chromium interface-zoom checks cover 100%, 125%, 150% and 200%; actual Windows monitor/DPI combinations still benefit from user testing.
- Home, server libraries and the local collection distinguish loading, empty and failed requests. Connection retries preserve existing views during successful refreshes; missing-source screens link to setup.
- What's new opens once for each app version, persists dismissal locally and can be reopened from Updates. Feature links navigate within the app; the changelog opens a fixed GitHub URL from the main process. Mini-player IPC cannot invoke this route.

## 1.0.1 window polish

- Main-window-only validated controls for minimize, maximize/restore and close; native close/tray lifecycle preserved.
- Theme-aware frameless title bar with a native draggable area and explicit non-draggable controls. Fullscreen hides the title bar and restores it on exit.
- Classic Now Playing uses a compact, wrapping header for Back to library and Queue/Lyrics/Immersive navigation.

## 1.1.0 navigation improvements

- Local collection labels and a curated icon picker for the five collection navigation entries, with reset and explicit save in Appearance settings.
- Listening Space is a keyboard-accessible disclosure that persists its expanded/collapsed state.
- MPV configuration status is shown in Playback settings instead of occupying sidebar space.
- Navigation changes use a scoped validated IPC update, preserve unrelated settings drafts and are included in validated personal backups.
- The whole sidebar can collapse to a 76-pixel icon rail using the top-bar toggle. Collection icons, navigation tooltips, keyboard activation and selected-page highlights remain available; its saved state is independent of Listening Space.

## 1.1.0 personal library and listening improvements

- **Personal shelves:** locally saved, named shelves with descriptions, custom covers and manual item order. Albums, server playlists, artists, audiobook items, podcast shows and individual playable items can coexist. Duplicate identities are removed. Shelves resolve current server contents when played; shows resolve playable, unfinished episodes in their saved order. Up to 100 shelves, 500 references per shelf and 1,000 resolved playable items. Artist resolution is bounded to 50 albums.
- **Show preferences:** independent speed, intro/outro seconds and newest/oldest order, scoped by server and show ID. Explicit start positions and seeks are preserved. Intro skips do not rewind resumed episodes; outro skips are disabled when they would consume a very short episode. Applies to online and downloaded episodes; books retain their separate timeline behavior. An explicit per-episode speed override takes priority over the show default.
- **Offline preparation:** named plans from selections or shelves, original-file size where available, local-file/managed-download integrity checks, missing-file messages, download budget and download/retry actions. Sizes may be unavailable for music or partially reported by a server; there is no invented bitrate estimate. A plan is a saved selection, not an automatic background rule. Managed copies with missing files can be downloaded again. Local files must be restored by their owner; live radio is not downloadable.
- **People:** cross-library artist, author and narrator discovery, artist collection playback and book profiles, creator shortcuts from books/albums/track menus. Author/narrator searches inspect up to 10 book-library pages and show a limit warning. Uses collection metadata; no invented biographies or external author-photo service.
- **Metadata and cover customization:** validated device-local title, creator, album, author, narrator, genre, year and description overrides. Original audio/tags/server records are not written. Local library searches/grouping use the edited metadata. Server searches still use server metadata. Custom PNG/JPEG import is capped at 5 MB and 4096 pixels per side, decoded and normalized by the main process. Stored custom covers are capped at 18 MB total / 250 images.
- **Cover discovery:** user-initiated MusicBrainz release search, with paced requests and a contact User-Agent; user-selected Cover Art Archive previews and matches, with Apple iTunes album artwork fallback for failed or empty searches. Network requests remain in main, redirects are restricted to provider hosts, and image bytes/dimensions are bounded. A saved match is retained locally. Album searches may not find every edition; local image import remains available.
- **Missing artwork:** branded peach/forest vinyl artwork is bundled for music covers that cannot be loaded. Selected public Cover Art Archive or Apple iTunes artwork can also be used in Discord. Version 1.1.1 sends the already-published default image URL automatically when music artwork is missing; no per-user asset upload is required.
- **Saved list views:** named column visibility/order for music collection and indexed local track lists. Title/cover and essential playback controls remain available. Artist, album, duration, format, year, genre, rating and favorite columns are selectable; unsupported local rating controls are omitted. Server catalog sorting remains separate from presentation column order.
- **Private listening:** session-only toggle suppresses new device history, local stats, music scrobbles and Discord presence. Private elapsed time is not counted after disabling the mode. Book/episode resume checkpoints and server position sync remain available with zero listening-time delta; server-side streaming logs are outside the client's control. Explicit saves/downloads remain user-directed actions. Private mode starts off after relaunch.
- **Continue Listening:** Home, audiobook and podcast libraries share one responsive arrow slider and card component. Separate title, creator and progress rows prevent clipped creator text; horizontal scrollbar chrome is hidden while keyboard/trackpad scrolling remains available.
- Personal shelves, offline plans, metadata, show preferences, list views and custom covers are included in validated, source-remapped personal backups and the personal-data reset. Available in version 1.1.0.

## 1.1.1

- Ordered collection navigation with validated backward-compatible preferences, optional queue below Home, Library tools in Listening Space and a hidden Customize shortcut when collapsed.
- Saved music-only immersive Lyrics/Now Playing switch; lyric tools grouped in the header alongside Fullscreen and Appearance. Books and podcasts retain their existing stage.
- Public branded Discord fallback, independent of the legacy uploaded-asset preference. All opted-in music, book, podcast and local media; private listening and media-sharing gates remain enforced.

- Refreshed mini player with icon branding, larger square art, two-line titles, centered main-style transport and seek controls, elapsed/total time and theme synchronization.

## 1.2.0 â€” Custom mixes and collection navigation

- Custom mix recipes support up to eight condition groups (outer AND/OR; group AND/OR/NOT), with up to twelve conditions per group. Text: title, artist, album, genre and format. Numbers: year, duration in seconds, Navidrome rating and play count. Favorite and non-favorite rules work for Navidrome and local folders.
- Select up to ten music servers/folders, preview artwork and duration, then play, queue or save for later. Recipes save separately from the generated queue; preview again to regenerate. Sort by title/artist/album/year/duration/play count or shuffle, with a 1â€“1,000 track limit and optional limit per artist.
- Saved recipes appear on Home and in Library tools â†’ Custom mixes, with editing, duplication and deletion. Personal backups remap source identities; personal-data reset removes recipes.
- Catalog scans are cached for two minutes; Refresh sources forces a rescan. Navidrome scans stop at 15,000 songs per selected server/library; local indexing retains its 50,000-file bound; a preview evaluates at most 100,000 songs overall. Warnings identify partial scans and source failures. Unknown numeric metadata does not satisfy numeric comparisons. BPM analysis, arbitrary-depth rule trees and scheduled regeneration are not implemented.
- Home's recently played albums loads 60 per server per page (or all returned if fewer) with incremental loading, identity deduplication and retryable source failures. It is no longer limited to eight. These are Navidrome recent albums, not fabricated local album history.
- Shared headers follow collection names/icons and active themes across Music, Local music, Audiobooks, Podcasts and Library tools. Underlined navigation replaces pill tabs. Dedicated spoken Continue listening views preserve explicit audiobook/episode targets.

### 1.2.0 interaction refinements

- Collection headers keep primary actions on one row; secondary actions are available from More options.
- Book/podcast Continue listening tabs use grids; Home retains its continuation slider.
- Optional Playlists shortcut below Home includes server and local playlists. Settings search fills the content width and People search controls align.
- Artist collection playback resolves its albums in main. Metadata display overrides preserve the strict playback request shape. Context menus support mouse right-click and Shift+F10 on track rows and collection cards; dialog errors remain visible inside dialogs.

- Podcast libraries now include a Finished episodes tab, backed by the existing expanded-show podcast index with library filtering before pagination. Missing audio is shown as unavailable; completion actions retain show/episode identity. Index refresh warnings remain visible.
- Artwork selections preview in a contained square at the top of the editor. Library action toolbars and track menus group related controls; album Explore artist is a primary action and Download is in More options.

### 1.2.1 local UI follow-up

Collection and episode controls share compact playback rows with personal/progress tools under More options. Dropdowns use an opaque top-layer surface. Playlist customization includes cover generation. Saved queues use a dedicated panel; desktop Now Playing scrolls the right-hand queue independently of artwork.


### 1.2.3 local listening polish

- Saved custom mixes have direct Play controls on Home and in Library tools, with fresh rule evaluation and empty-match feedback that preserves the current queue.
- Immersive artwork uses a rounded square. Now Playing artwork uses the available panel height while preserving independent queue scrolling.

- Artist pages provide source-aware music lookup, albums, filtered tracks and playback. Local artist links use the current root. Server track overviews cover up to 50 albums / 1,000 tracks, with albums still individually accessible; local overviews cap at 1,000 tracks and disclose limits.
- Track metadata uses consistent column widths, with a shared wrapped layout in narrow collections. Standard lyric actions share the appearance toolbar.

### Automatic lyric sources (1.2.3)

- Saved/imported/edited lyrics retain priority. Otherwise local music reads embedded tags from its approved folder; Navidrome music requests `getLyricsBySongId` before LRCLIB. Existing LRCLIB cache entries do not bypass this order. Books, podcast episodes and radio never request song lyrics.
- Navidrome 0.60.3 chooses embedded versus sidecar lyrics on the server. For embedded-first selection, set `LyricsPriority = "embedded,.lrc,.txt"` in Navidrome (environment equivalent: `ND_LYRICSPRIORITY=embedded,.lrc,.txt`) and restart the server. Its default is `.lrc,.txt,embedded`; Media Center does not change the server configuration or download remote audio to inspect tags. Verified against [v0.60.3 configuration](https://github.com/navidrome/navidrome/blob/v0.60.3/conf/configuration.go) and [source selection](https://github.com/navidrome/navidrome/blob/v0.60.3/core/lyrics/lyrics.go).
- The lyric panel labels embedded, Navidrome, LRCLIB and saved lyrics. An unavailable preferred source falls back with a visible message. Structured server timestamps/offsets use milliseconds and convert to MPV seconds; plain lyrics remain untimed.


### 1.3.0 styles, listening view and installer

- Blurred artwork fills the complete classic and immersive listening surface, with one shade layer. Artwork colors are preserved; the queue and lyrics no longer receive separate dark artwork panels.
- Immersive layouts: Studio retains lyrics on the left and artwork, transport and queue on the right. Lounge pairs large artwork on the left with lyrics or Up next on the right and a full-width transport below. Layout selection supports live preview, cancellation and persistence; saved Minimal/Gallery selections migrate to Lounge, preserving all other appearance preferences.
- Discord Rich Presence uses public Media Center application ID `1546622716554121296` when the optional custom ID is blank. A valid custom ID overrides it. Presence stays opt-in; per-media and private-listening restrictions still apply. No bot token is required.
- Installer preparation checks exact executable paths, handles clean installs separately, probes folder write access and asks the app to quit gracefully before a bounded fallback for older versions. It no longer treats sibling folders or unrelated executables under the chosen directory as Media Center. The first-install screenshot can also indicate copying/permission errors; the user's original machine is needed to confirm its exact cause.
- Application styles: Original preserves the existing design; Soft, Precision, Outline, Bold and Retro change controls, panels, navigation, menus and both players. Themes, font overrides and density remain independent. Styles preview live, revert on leaving Settings without saving, and persist with Save theme.

### 1.3.1 style and action cleanup

- Selected buttons in alternative styles update their background and text together, including hover states. Original retains its existing visual styling. Preview cards keep their own selection treatment.
- Editorial, Neon and Ribbon bring the style total to nine. Settings uses compact 80-pixel miniatures in a responsive grid.
- Collection headers keep Play and Play next visible; compact rows use Play and More options. Queue, Listen later, downloads and management remain available in grouped menus. Existing card menus use a flat list.
- Music, local music and Library tools show four views and More views. Choosing an overflow view promotes it into the visible row and preserves keyboard focus.
- Verified with typecheck, 204 unit tests, production build and the full Electron/MPV fixture suite (three media types, zero renderer errors). Style checks cover dark/light contrast, cross-window preview/save/reload, menus, dialogs and responsive layouts.


### 1.3.2 listening refinements

- More options triggers use larger targets, including compact listening rows. Now Playing leaves room around its artwork and controls at desktop and narrow widths.
- Album favorite overlays stay inside the artwork; mini-player header dividers stay below controls across all nine application styles.
- Library tools uses More tools. Custom mixes share style-aware cards, aligned Play/Open mix actions and a management menu.
- Normal lyrics have one reading scrollbar, sharp surrounding lines, a compact follow control and a timing dialog. Import/edit/refresh actions are grouped in Lyric tools. Immersive animation remains separately presented.
- Installed Windows builds check once on startup and show a dismissible available-update notice. Development and smoke runs skip automatic network checks. Offline failures stay in Settings; downloading and installing require user actions.
- Verified with typecheck, 206 unit tests, production build, real NSIS updater fixture checks and the full Electron/MPV suite with zero renderer errors. Layout checks cover favorite/header containment in nine styles and classic lyrics at 1024, 1440 and 1920 pixels.


### 1.3.3 typography and control consistency

- Both lyric views use the shared, style-aware Lyrics tools popover. The title, source/status, follow control and utility actions are inside it; lyric text remains the main reading surface.
- Saved queues opens as a dialog from the queue toolbar. Compact playback icons use equal dimensions; Now Playing and navigation overflow controls use their natural content widths. Foreground cover shadows are removed.
- Immersive controls and the lyric appearance dialog inherit application theme tokens instead of a hard-coded local palette. The view-switch command no longer reports an unrelated pressed state.
- Fourteen preset font families and a read-only Windows installed-family list are available for interface, heading and lyric fonts. Main uses the Windows [InstalledFontCollection API](https://learn.microsoft.com/en-us/dotnet/api/system.drawing.text.installedfontcollection?view=windowsdesktop-10.0) through a fixed, hidden PowerShell query with bounded output/time. The bridge returns validated names only; it cannot install fonts, read arbitrary font paths or run renderer-supplied commands. The list is cached for the current app session. Other platforms retain preset choices.
- Word spacing supports -0.15em to 0.60em. Line spacing supports 0.8 to 2.0 with proportional row padding. Older saves default word spacing to zero, while saved font choices and previews work across normal/immersive players and the mini player.
- Verified with typecheck, 209 unit tests, production build and the full Electron/MPV suite with zero renderer errors. Checks include the real Windows font query, saved typography across players, compact controls, the Saved queues dialog and matching control colors/shapes across nine styles in two themes.


### 1.3.4 Frosted style and artwork blur

- Tenth application style: Frosted uses translucent pill controls, theme-aware fine borders, rounded panels and opaque menus. It shares the existing preview, save, cancel and mini-player synchronization; Original remains the default.
- Lyric toolbar portal slots remove inherited row margins and use flex layout so their controls align with adjacent buttons in both listening views.
- Verified with typecheck, 209 unit tests, production build and the full Electron/MPV suite with zero renderer errors. Desktop checks cover ten styles, dark/light contrast, translucent controls, preview/save/cancel/reload, both player windows and equal toolbar geometry in two themes.
- Artwork blur is adjustable from 0 to 100px in Lyrics appearance when Blurred artwork is selected. Existing saves retain the 48px background blur; live previews, cancellation and saved choices apply across both player views without blurring foreground artwork.


### 1.3.5 immersive transport and wheel volume

- Immersive view occupies the space previously reserved for the bottom player and hosts a complete transport under the cover. Studio and Lounge retain queue access; exiting restores the footer and keyboard access. Shared utilities preserve sleep/volume behavior, and the existing identity-safe SeekBar handles seeking. Audiobooks and podcast episodes have speed and separate 15/30-second skip controls.
- Main and immersive volume controls accept mouse-wheel input over the icon, slider and percentage. Wheel input accumulates in 100-pixel (or three-line) increments for five-point changes, clamps at 0/100, and does not scroll the page. Ctrl+wheel remains available for zoom; slider/keyboard changes use the same bounded, serialized main-process command path.
- Verified with typecheck, 209 unit tests, production build and the full Electron/MPV suite with zero renderer errors. New native checks cover footer hide/restore, all three immersive layouts at 1440Ã—940 and 1024Ã—720, seek/shuffle/repeat/sleep/mini controls, bounded and rapid wheel input, and skip/speed for both audiobooks and podcast episodes.

- The first pinned view opens when entering Music, Local music or Library tools, even when the old default is still pinned. Explicit links and returning from detail keep their intended view.
- Album/playlist track tables offer original order, title Aâ€“Z/Zâ€“A, artist, album, date added, release year, duration and disc/track sorting. Header playback, Play next, Add to queue and play-from-row follow the display order without rewriting a server playlist. Manual playlist reordering uses Original order. Duplicate track occurrences remain distinct. Standalone server song searches sort the loaded page; local sorting runs before pagination (complete local queue resolution is available in 1.5.0 below).
- Navidrome date sorting uses its optional `created` field ([0.60.3 response source](https://github.com/navidrome/navidrome/blob/v0.60.3/server/subsonic/responses/responses.go)); this is a library date, not an insertion date within a playlist. Unknown dates sort last. Local date added records first indexing and survives rescans and identified renames; legacy files without a recorded date remain unknown.
- Now Playing places view switches and lyrics tools/appearance in one responsive header. All 13 themes and 10 application styles share restrained navigation, consistent utility controls and a compact Settings layout, with separate palette and style choices.

### Version 1.4.0 interface refinements

- Normal and immersive queues follow the current item across pages and when reopened.
- Page guidance can be hidden through Appearance; the default remains on. Status, errors and metadata remain visible.
- Export the current app CSS and computed palette/font tokens through a native save dialog; edit locally and re-import (512 KB maximum). The snapshot identifies the theme/style selections to use.
- Tabs, segmented choices, action buttons, headings and selectable results have distinct treatments across the theme/style system.
- Snowfall, Rain, Deep Ocean and Ember Glow backgrounds support saved preview/cancel and reduced motion.

### Version 1.5.0 consistency and recovery

- Fixed neutral Queue, Lyrics and Immersive view pills, quiet Frosted navigation, readable artwork overlays, distinct result rows/cards, consistent keyboard focus, fewer Appearance dividers and tighter track columns at desktop widths. The immersive tagline is removed.
- Local Play, Play next, Queue and play-from-row resolve the full filtered/sorted collection, independent of the 100-row display page. Original playlist order and duplicate occurrences are preserved. The existing 5,000-item queue bound remains: oversized selections fail explicitly and can be narrowed with search. Personal selection tools still operate on the displayed/selected rows.
- Known server libraries remain in the picker during a failed refresh, with named connection errors and retry. Current music/book/podcast results remain visible on same-view refresh failures. Online/wake events refresh library reads; sleep pauses audio and saves local position. Failed playback can be retried with the existing play control, keeping queue order and correct whole-book/episode position. Writes are not automatically replayed, and offline progress reconciliation still requires review.
- Natural track sorting reuses an Intl.Collator and server track-list ordering is memoized. A synthetic 15,000-title comparison is available with `node scripts/sort-benchmark.cjs`; timings depend on the machine.
- Appearance recovery is available from Settings, the native tray menu, Ctrl+Shift+F9 and `--safe-appearance`. It retains a saved theme/appearance/CSS snapshot across restarts. Restore changes only appearance, preserving audio preferences changed during recovery.


## Jellyfin local preview (1.6.0-beta.4)

Jellyfin 10.11.11 contract support: encrypted account connections; explicit music/movie/TV library discovery; albums, songs, artists, playlist contents, seasons and episodes; search, pagination, server ordering, favorites and watched status. One Jellyfin sidebar destination contains server-provided music, movie and TV library names. Its overview has a featured artwork slider, Continue watching, recently added shelves and library shortcuts. Server/library selection and library-specific browsing preferences are retained. Unknown library types, Jellyfin box sets, books/comics, Live TV and other services are not yet supported.

Original-file playback is provided by MPV in an embedded native child window, with audio-only playback remaining windowless. A loopback relay keeps the Jellyfin token in main, rejects redirects, forwards byte ranges, and streams with backpressure. PlaybackInfo disables transcoding and remuxing; no HLS fallback or browser decoder exists. Supported external text subtitles are fetched through the same relay; embedded tracks are selected locally. Remote bandwidth and client decoding speed still bound playback performance.

The Jellyfin playback dock supports pause, seek, next/previous, volume, fullscreen, audio/subtitle tracks, chapters, and automatic episode advance. Jellyfin sessions receive DirectPlay progress. Uncertain progress remains visible with a local checkpoint; fresh server resume is the default, with an explicit Resume saved session action. Media switching pauses the other engine. Queue identity includes server, explicit item kind and item ID.

Known gaps: Jellyfin has a dedicated queue, not a unified Navidrome/Jellyfin queue. No Jellyfin playlist editing, downloads, Live TV, intro/credits skipping, source-version picker, or immersive music lyrics in this preview. Video is embedded into the Windows app; MPV retains local decoding. HDR/Dolby Vision, bit-perfect output and specific GPU/codec combinations are not verified by synthetic fixture tests. Real JellyBean server acceptance testing is still needed.

Saved Jellyfin, Navidrome and Audiobookshelf servers support Edit and Test connection. Failed validation preserves the saved configuration; successful edits retain the server ID. Passwords/tokens are never prefilled in the renderer.

Jellyfin music, movies and TV contribute separate local statistics categories. Playback sampling excludes paused, buffering, private and skipped time; personal backups preserve this history. Fullscreen follows the window chrome height, with visible CC/audio controls and an aligned full-width seeker.

Movie, series and episode detail pages now have cinematic backdrops, optional title logos, metadata and cast shelves. Series use Jellyfin NextUp and season discovery; More like this uses server recommendations. Absent metadata is omitted. Cast biographies, external-provider links, trailers and media-source selection are not part of this preview.


## 2.0.0

- Liquid Glass palette with restrained translucent surfaces, readable menus, shared focus treatment and reduced-motion support. All existing palettes keep distinct colors and application styles keep their control shapes; tabs, cards and action buttons have separate roles.
- Home gains configurable source shortcuts, Jellyfin Continue watching and recently added shelves. Existing Home ordering and hidden sections migrate without being discarded.
- Search adds Jellyfin music, albums, artists, movies and series beside Navidrome, Audiobookshelf and local results, with source and media-type filters. Opening a Jellyfin result goes directly to its detail/library page.
- Jellyfin queue inspection, current-item following and direct queue selection; playback shortcuts and command-palette transport use the explicitly selected engine. Pausing music after switching from Jellyfin keeps music controls active.
- Fullscreen video controls hide after inactivity and return on pointer movement or keyboard input. Left/right and skip buttons seek five seconds. Preferred languages, text subtitle size/background, and optional next-video countdown are saved on this device.
- Downloads show storage usage, status/search filters and explicit offline capability information. Existing pause, resume, retry and position-reconciliation behavior is retained.
- Connection health overview with Test all servers and first-run source guidance, alongside existing connection editing, backups and recovery.
- Diagnostics include credential-free Jellyfin playback/track-count status. Personal backups include video preferences.

Jellyfin still uses its own queue and requires a network connection. Spotify, Plex, manga, Jellyfin offline downloads/playlist editing, and unsupported Jellyfin library types are not implemented. Hardware HDR/codec behavior and the user's real servers require acceptance testing.

Video controls overlay a stable full-window playback surface. Showing bars or opening options does not resize the picture; five-second skips use serialized native playback positions.

## Unreleased interface redesign

- Shared browsing design: quieter sidebar, restrained action buttons, underline tabs, unboxed artwork cards, less visual separation between track rows, and consistent settings groups and menus. Existing collections, media types, tools and library selections remain available.
- Theme palettes, custom colors/fonts/CSS, density, solid/gradient finishes and translucent materials remain configurable. New profiles use Segoe UI headings; saved font choices are preserved.
- Studio retains lyrics on the left and artwork, transport and queue on the right. Lounge replaces Minimal and Gallery with large artwork on the left, lyrics/Up next on the right and shared playback controls across the bottom. Legacy layout values migrate without resetting other appearance preferences.
- Lyric backgrounds use canvas-scaled artwork blur, vector gradients, and independent snow/rain particles instead of repeating weather tiles. Motion respects the existing setting and system reduced-motion preference.
- Reusable design guidance lives in `docs/skills/media-center-design/SKILL.md`. This is a local redesign, not a published release.

## Unreleased consistency pass

- Audio collection headers and track/episode lists share a stable artwork-led layout. Studio has a frosted queue panel.
- Music, spoken-library and local browsing retain session search, sorting, view and page choices. Scroll positions restore when returning to loaded pages. Library selection remains independently persisted.
- Track selection actions appear when tracks are selected. Shared menus, loading/empty/error surfaces and keyboard focus use the common design system.
- Appearance combines style and palette selection. Advanced playback and CSS settings are expandable and searchable. Settings preference drafts survive page navigation within the current session; changes still require Save.
- Original-resolution Navidrome artwork replaces the 400px request, with bounded high-resolution fallback.

## Unreleased browsing refinement

- Home and library pages (including Jellyfin) use the workspace width with shared gutters.
- Music rows have visible action menus, optional ratings in saved columns, and server-aware current-track highlighting. Playlist management and rating actions remain available in row menus.
- Cards use consistent two-line titles, keyboard focus and compact book progress indicators; toolbars wrap at narrow widths.
- Library loading uses artwork-shaped placeholders. Existing inline retry/empty states remain available.
- Scroll identities distinguish music sort/genre and spoken sort/status/view. Existing search, library, view and page restoration is retained.
- Daily-use settings add Discard and collapse keyboard customization under an expandable section.
- Artwork work is limited to six concurrent requests, skips unmounted queued work, and uses asynchronous image decoding. Sorted playback queues are memoized; track selection uses set membership.
- Performance verification uses a 3,000-track isolated fixture, not the user's remote libraries. Remote latency and much larger libraries still need real-world profiling.

## Unreleased recap and Jellyfin presence

- Stats and recap now share the app typography and card system. Recap offers Overview, Cinema and Journal designs, visual style choices, compact date controls, and 1080 x 1440 PNG export.
- Recap makes existing Jellyfin music, movies and TV activity explicit, separating listening from watching. Stats add movie and TV hour cards. Totals use playback recorded on this device; no server history import or duplicate event recording was added.
- Discord has a separate opt-in Jellyfin setting. Foreground Jellyfin music uses Listening; movies and episodes use Watching. Paused preferences and private listening apply. Private Jellyfin artwork URLs are never shared; presence uses the public app cover.


### Workspace and playback refinement (2.2.0)
- Regular Now Playing fills its workspace edge to edge; artwork and queue keep internal gutters.
- Queue has Now playing / Up next / Previously played headings, existing drag reorder, and atomic multi-remove with one-step undo. A changed queue invalidates a pending bulk selection; active media cannot be removed.
- Global search retains the last eight submitted/used queries for this app session only, with Clear, and arrow-key navigation between results. Existing media/source grouping remains.
- Jellyfin detail rails display watched and resume indicators; the next-episode countdown includes artwork. Existing seasons and automatic next-episode playback remain.
- Recovery shows Jellyfin alongside music/book servers and supports individual connection retries. A failed Jellyfin refresh keeps previously discovered libraries; switching queries clears old items to avoid misleading results.
- Music/book seek previews display time and chapter names. Jellyfin has time/chapter previews and uses the shared keyboard/wheel volume control; CC shows On/Off.
- Video thumbnail seek previews are not implemented. Server-provided trickplay integration would be separate work. No installer upgrade or live homelab/Discord verification is claimed by fixture tests.


### Native Downtify integration (2.2.0)
- Added an independent Downtify source with local-account login, encrypted session storage, connection testing, name/session editing and removal. Different servers/accounts use separate identities.
- Version 3.9.0 source contracts: discovery charts, song search, albums, artists, similar tracks, saved music and saved playlists. Native track rows are virtualized; browsing and scroll state survive navigation within the session.
- Playback uses native MPV through a capability-protected loopback relay. Remote authentication stays in the main process. Byte ranges and seeking are forwarded without permanent download requests.
- Discovery playback uses Downtify's temporary stream cache. Save to library explicitly queues a server download; a Downloads tab displays the latest 100 jobs visible to the connected account. Navidrome must already scan that server-side destination; Media Center does not change Docker mounts or move server files.
- Queue, saved queues, Listen later, history, LRCLIB lyrics, Studio/Lounge, global search, music statistics and opt-in Discord music presence accept the new source. Discord uses the public fallback cover; private artwork URLs are never published.
- Local authentication is supported; OIDC-only login, Downtify administration, playlist editing, automatic Navidrome scanning, gapless prefetch/crossfade for discoveries and server trickplay thumbnails are not implemented. Downtify 3.7 compatibility and real-account playback are not claimed by 3.9 fixtures.
- Seek motion now interpolates native samples with bounded drift, and Jellyfin seek handling uses one pointer coordinate system with native acknowledgements. Jellyfin offers chapter ticks and total/remaining time; subtitle/audio menus are separate and typography follows the app font.
- Verification uses labeled local fixtures. The actual homelab account, upstream music providers, download destination and live Discord client still require user testing.
# Explore and discovery workspace (2.2.0)

- Explore now has a manually controlled artwork-backed featured carousel, restrained glass controls, horizontal music shelves, compact discovery cards, a books/podcasts shelf, and a dedicated viewing section when video libraries exist. Quiet media filtering replaces the tab strip. Motion respects reduced-motion preferences. Per-item Show less is device-local and reversible; it does not train an artist-dislike model.

- Explore is a top-level destination for existing libraries. Global search now queries saved Downtify tracks, never its external discovery catalog. Existing Navidrome, local, Audiobookshelf and Jellyfin search remains available; podcast results cover indexed inbox episodes.
- Explore music ranking uses recorded listening time, a 30-day recency half-life, and artist/source diversity. Candidates come from connected Navidrome libraries (including recent listening artist searches), local indexed music, and saved Downtify tracks. Results preserve server/media identity and show their recommendation reason. Audiobooks and downloaded podcast episodes are also browsable; Jellyfin has continue-watching and recently-added shelves.
- Downtify Discover separately offers grouped remote song/album/artist search, recent searches, server-generated artist suggestions with reasons, and trending albums/tracks. Saving remains explicit. Artist profile/discography APIs were checked against the local upstream 3.9.0 source.
- Saved Downtify Songs, Albums, Artists and Playlists use local-library-style cards and detail views. Playlist selection is a card grid rather than a dropdown. Large track lists remain virtualized; sorted playback queues follow the visible order.
- Navidrome/local artist pages and Downtify artist pages share a discography component with filtering, sorting and source-provided release type filters. Artist artwork uses a circular profile treatment.
- Limits: this is an initial explainable recommendation system, not a trained cross-media recommender. Video uses resume/recent shelves, not personalized genre ranking. Candidates and search results are bounded per source; no full-library index is claimed. Downtify's saved audio remains music unless its API supplies an explicit alternative media kind. Chart playlist discovery and artist watches are covered by the desktop 2.3.0 checkpoint below; general provider-link resolution and advanced negative feedback remain incomplete. No automatic download or watch is enabled by discovery.

### Collection browsing and search consistency (2.2.0)

- Saved-library search groups songs, artists, and albums by connected source. Navidrome, indexed local music, and saved Downtify collections open from search with their real track lists. Results and the query remain available on Back. Source searches are bounded by their existing catalog page limits.
- Explore retains its carousel, filter, shelf positions, and originating keyboard focus while a detail page is open. Downtify playlist cards restore focus after Back. The playlist title, metadata and playback actions share one header.
- Music collection actions identify albums and playlists, books offer Play or Resume according to progress, and podcast actions reflect episode ordering. Queue additions, downloads for offline use and saves to Downtify have distinct labels.
- Explore groups recorded plays, artist matches and items absent from this deviceâ€™s listening history. Recently added albums use Navidromeâ€™s newest-album listing. Jellyfin viewing shelves continue to use resume and date-added data.

### Explore album links, feedback and source loading (2.2.0)

- Featured recommendations and music cards open their source album when an actual Navidrome album ID or a saved local/Downtify album group is available. Returning preserves the carousel selection.
- Visible Downtify tracks can offer **Also in Navidrome**. Media Center compares complete title, artist, album and duration (within two seconds), retains edition qualifiers, and declines ambiguous or truncated results. A user chooses a server copy to play. Lookups are bounded and successful results are cached briefly.
- Explore feedback distinguishes hiding one title from reducing suggestions for its credited artist. Reduced artists move behind other suggestions and are capped at one music recommendation each. The last change has immediate Undo, and all choices can be restored on this device.
- Audio recommendations, recent albums, and Jellyfin video shelves appear as their sources finish. Source-specific failures expose retry controls while available content stays usable. Podcast inbox results are still gathered by the existing shared inbox service.

## Mobile development (unreleased)

- SDK-free mobile design preview with fictional catalog and silent simulated playback.
- Separate React Native / Expo Android foundation in `mobile-native/`, with bundled DM Sans/Sora, demo browsing, library views and player layout. TypeScript and Android Hermes bundle checks pass. An ARM64 preview APK is built and installed on a physical S23 Ultra (Android 16); launch, Explore rendering and Settings were observed. Full interaction and playback testing remain pending.
- Tested portable UTF-8 M3U8 generator preserves order and repeated tracks, references relative completed files and rejects stream URLs. Android storage publication and other-player import verification remain unimplemented.
- Pending: embedded libmpv/FFmpeg, foreground playback service, DAC negotiation and validation, secure server accounts, original streaming, persistent downloads, shared-folder sync, complete native UI parity and device tests.
- See `docs/mobile/AUDIO-OFFLINE-REQUIREMENTS.md`. Mobile is a full streaming/offline player with optional portable library sync, not an offline-only utility.

### Android preview 0.1.1 (local, unreleased)

- Floating icon navigation, side menu, vector favorites/player icons, and grouped settings. Bundled fonts retained.
- Native Navidrome connection add/edit/test/remove; encrypted Android Keystore credentials, HTTPS by default and explicit per-account HTTP opt-in. Native allowlisted library requests; credentials and authenticated URLs are not returned to the UI.
- Real album, artist, playlist and track browsing, music-folder selection and search, with loading/error/empty states. Separate labeled demo library and persisted account selection/preferences.
- Still incomplete: native MPV playback, background audio, DAC validation, downloads/shared-folder writing and other mobile providers. This APK is a connection/browsing preview, not a working audio player.

### Android preview 0.1.2 (local, unreleased)

- Detail pages hide root title/menu and bottom tabs, with their own back header. Removed repeated connection/preview strip; refresh moved to the side menu.
- Android Back closes track/detail levels first, restores the parent list page, and returns root tabs to Home before allowing exit.
- Native playback remains incomplete.

### Android candidate 0.2.0 (local, unreleased)

- Replaces track paging buttons with virtualized incremental lists and preserves
  duplicate playlist entries. Uses Expo Router detail screens and Back navigation.
- Embedded MPV original audio, background media service, MediaSession transport,
  playback clock, pause and five-second seek verified on an S23 Ultra/Android 16.
- User-selected shared folder downloads preserve original audio bytes and export
  relative UTF-8 M3U8 playlists. Offline MPV playback verified with the fixture
  server disconnected; other-player import and persistent sync remain pending.
- Adds native Downtify connection/library/streaming code, lyrics, favorites,
  queue controls, sleep timer, palettes and surface styles. These need broader
  real-server/interaction coverage before release.
- This supersedes the earlier browsing-only playback limitation, but **is not
  mobile 1.0.0 or full feature parity**. See the mobile implementation ledger for
  missing providers, video, resumable jobs, DAC verification and distribution gates.


### Mobile 0.3.1 preview

Provider-aware Explore now includes music mixes, Audiobookshelf books/shows and Jellyfin resume/unplayed shelves. Jellyfin native original-file playback, browsing/search and session progress are implemented. Liquid Glass navigation now uses Android shader-based edge refraction separately from Frosted blur. This remains a preview with explicit offline, DAC and parity gaps in `docs/mobile/V1-IMPLEMENTATION.md`.

### Mobile Library refinement (unreleased)

Artwork-led provider/detail views, cross-provider pins, dedicated Downtify external discovery, adjustable glass tint/refraction, persistent music cache jobs and foreground auto-offline rules are implemented. Interrupted cache jobs require explicit resume and restart the unfinished file. Background rule scheduling and audiobook/podcast/video offline support remain incomplete; see `docs/mobile/V1-IMPLEMENTATION.md`.


### Android phone candidate 1.0.0-rc.1

Mobile now includes desktop-equivalent track sorting, ordered playback, Downtify discovery save/cache/similar actions, queue editing, original-file book and episode caching, local audio/radio, and custom/timed lyrics. See [the mobile implementation ledger](mobile/V1-IMPLEMENTATION.md) for acceptance evidence and remaining release gates. This is a local test-signed candidate; full desktop parity, background sync after termination, video caching, offline spoken progress reconciliation, USB-exclusive output and production publishing remain incomplete.


### Mobile expansion scope

The approved feature expansion is tracked individually in [the mobile expansion ledger](mobile/EXPANSION-PLAN.md). Android Auto is deferred and device handoff is excluded. This is ongoing work, not a completed release.


### Mobile expansion development status (2026-11-07)

The approved mobile expansion is tracked individually in `docs/mobile/EXPANSION-PLAN.md`. New development includes tonal EQ profiles, cross-provider mix/app-playlist tools, collection search and bulk actions, portable settings backups, native playback policies, cache conditions/budgets, and expanded Jellyfin controls. These changes are not a claim of completed mobile parity. Gapless/crossfade, USB-exclusive output, scheduled background caching, full progress reconciliation, and other queued work remain outstanding. Android Auto remains deferred and cross-device handoff excluded.


### Android custom media and discovery batch (unreleased)

- Source-scoped custom covers use the native system picker, copy and normalize the selected image privately, refresh artwork thumbnails and support restoring the server image. Server media and originals are not changed.
- Music lyrics support native LRCLIB search and explicit match download, UTF-8 LRC/text import, export, device-local editing, timing offsets and a bounded automatic-lyrics offline cache. Books, podcast episodes and radio never request song lyrics.
- Optional native music queue continuation uses connected saved-music sources and cached music, honors recommendation feedback and queue identity, and stays disabled by default. Clearing upcoming tracks suppresses continuation; spoken items, repeat and sleep sessions are excluded. Background/runtime acceptance remains open.
- A Discovery inbox retains tracks, albums and artists saved from Explore or Downtify Discover for later review, with search and removal. It does not automatically download media.
- Balanced custom mixes now use favorites and artist listening history alongside variety. Saved recipe validation isolates malformed entries.
- Mobile typecheck/lint, 56 JavaScript tests, 71 native tests and local emulator packaging pass. Desktop typecheck/build and all 300 tests pass. This does not complete the remaining mobile feature ledger or authorize calling the build stable.

### Android verification checkpoint (2026-11-08)

- Custom music lyrics: exact native-picker LRC import/export round-trip passed; automatic lyrics restored after testing. Custom-cover import and private persistence remain implemented, with earlier emulator rendering evidence.
- Spoken transcripts: user-imported VTT/SRT/plain text, offline word search, guarded whole-book/episode jumps, control-lock enforcement and removal. Emulator forward/reverse jumps crossed a physical book-file boundary correctly.
- Optional spoken silence skipping: gentle/balanced/strong modes, original source timestamps, music excluded. Bundled Android MPV runtime check passed on a generated 12-second episode containing eight seconds of silence. Default remains Off.
- Paused-process regression: same process survived a 45-second picker hold and two-minute background check; physical Samsung long-background acceptance is still required.
- Current mobile checks: TypeScript/lint, 61 JS tests, 113 native unit tests. Desktop typecheck/build and 300 tests pass. This is not full mobile feature parity or a stable-release claim; remaining scope and acceptance are tracked in docs/mobile/EXPANSION-PLAN.md and RELEASE-GATES.md.


### Android public links and library radio (unreleased)

- Android text sharing and pasted public music links open an explicit Downtify source/preview workflow. Receiving a share does not automatically play or download media. Plain shared titles can prefill central search.
- Artist/track radio uses saved Navidrome, Downtify, Jellyfin music and device tracks. Similarity metadata can supply related artists; unsaved discovery IDs never enter these queues. Source timeouts, feedback, bounds, stale-playback checks and conservative recording duplicate filtering are included.
- Fixed malformed playback JSON before the first native playback session. Current model checks: 67 JS and 121 native tests, with mobile typecheck/lint passing. Final preview builds and runtime evidence are recorded in the mobile release gates. Outstanding scope remains in the expansion ledger; this is not a stable 1.0 release.

- Final checkpoint also corrects Home music-history navigation and palette-aware Liquid Glass dialog/menu backgrounds with the light Editorial style. Mobile checks pass 70 JS and 121 native tests; desktop typecheck/build, 300 tests and the full Electron integration suite pass. Scope and physical-device gates remain unfinished.

- Android podcast inbox rules now support show-scoped episode filters, paged SQLite search/review, opt-in foreground checking and original-file caching through Cache transfers. Source-derived emulator acceptance covers failure recovery, cancellation and restart persistence; native checks total 131. Background scheduling and physical Samsung reliability remain separate open gates.

- Android Audiobookshelf book pages now expose series membership and an ordered, paged series screen with completion status and explicit continuation to the first known unfinished book. Read-only emulator acceptance and native wrong-media/identity regression tests pass.

- Android can opt into upcoming saved-music caching for the next 1/3/5 tracks, with mandatory unmetered/budget controls and a 50-new-track per-app-session bound. Native transfer events now update the focused Cache screen when downloads start elsewhere. Off/paused safety, exact upcoming downloads and open-screen completion updates passed emulator acceptance. Current native regression total: 142.


Mobile development checkpoint (2026-11-08): podcast inbox rules, audiobook series continuation, opt-in bounded upcoming-music caching and original Jellyfin video caching have source-derived fixture/emulator acceptance. Video originals play offline in native MPV with local resume and embedded tracks. The expansion ledger still records unfinished work and physical-device/release gates; this is not a feature-complete public mobile release.


Android development checkpoint (2026-11-08): saved-music offline collection rules support opt-in bounded WorkManager checks with native execution checkpoints, mandatory unmetered/budget gates and ownership-scoped pause/cancel behavior. Generated-fixture cold-process download/reuse passes on the emulator. Completed transfer history is separated and paged. This remains unreleased; it does not establish full mobile parity, overnight background reliability, gapless/crossfade or USB-exclusive output.


Android emulator development checkpoint (2026-11-10): spoken multi-item queue/position restoration, bounded foreground daily/weekly mix snapshots, and permission/revision-checked Jellyfin music playlist editing now have generated-fixture runtime acceptance. Mobile TypeScript/lint, 76 JS tests and 192 native tests pass. This remains an unreleased preview; see the mobile expansion ledger and release gates for supported scope still unfinished.

Android cached-video progress review (2026-11-10): explicit Jellyfin source-version/credential/revision checks, preserved checkpoints on rejected or uncertain writes, and use-phone/use-server choices pass generated emulator acceptance. Queued native reports must finish before applying a choice. Final mobile checks: 76 JS tests and 199 native tests, typecheck/lint and development APK build passing. Unfinished mobile scope remains recorded in the expansion ledger.

## November 19 local fixes (verified local candidates)

- Android cache staging now retains the original media suffix so Storage Access Framework providers do not rename a `.partial` file behind the transfer journal. Recovery recognizes only the exact journal-owned legacy token and suffix; unknown shared files remain untouched.
- Android notices expire and can be dismissed without shifting page content. Playlist editing sits beside playback/cache actions instead of above the collection hero. Cache badges refresh on focus and use constant-time membership lookup.
- Pointer interaction no longer leaves keyboard focus frames on desktop cards/sliders; keyboard navigation retains its focus indicator. Android text inputs suppress the default accent underline.
- Desktop Jellyfin seeking uses the dock top edge, with compact elapsed/remaining time beside fullscreen. Native seek/chapter behavior is preserved.
- Native unit suite: 253 passed; disposable SAF transfer/recovery and book/podcast/backup cases passed. Dedicated Electron Jellyfin checks verify top-edge geometry, compact dock height, pointer/keyboard focus and native playback. No publication is authorized by this local-fix request.
- Desktop verification: TypeScript, 300 unit tests, production build and full Electron integration passed. The local Windows installer was rebuilt; its packaged Jellyfin/focus checks passed with zero renderer errors. Android TypeScript/lint (one existing refresh-dependency warning) and 76 JS tests passed.
- Samsung acceptance uncovered a fatal unbound imperative-router exception on Library navigation. Navigation now uses mounted-context `useRouter` instances, including pinned-item helpers. The first signed local candidate was superseded by the corrected, tested APK and must not be distributed.
- Final corrected Android 1.0.1 (code 10) was signed with the existing permanent certificate and installed in place on Samsung. All four connections remained present. Navidrome and saved Downtify single-track original downloads completed with portable playlist exports; integrity reported two verified, zero changed, zero unavailable. Direct cached native playback advanced without error. Notice timeout/manual dismissal, compact playlist edit control, Back and Home/Explore/Library/Search navigation passed. Existing failed large playlist jobs were left untouched; no airplane-mode or prolonged large-library/background reliability claim is made. Broader performance profiling remains separate from the cache-index and navigation fixes. No GitHub publication occurred.

### Desktop focus follow-up (local 2.2.2 candidate)

- Per user request, focus outlines are disabled for both pointer and keyboard interaction. Focus and keyboard controls remain functional; click-to-arrow-key transitions no longer restore green frames.
- Jellyfin's seek handle stays fully inside the overlay so the native video surface cannot cover its upper half. Browsing and video use compact controls, quiet secondary actions and a circular play button.
- Updated real-Electron regression checks cover normal/video dock height, handle geometry, cards/search after clicks/Tab/arrows, and fullscreen-button click followed by keyboard seeking. TypeScript, 300 unit tests, production build, the dedicated packaged Jellyfin checks and the full packaged desktop suite passed with zero renderer errors. Both dock previews were visually inspected. Local installer: `release/Media-Center-2.2.2-win-x64.exe`; no new GitHub publication occurred.

### Flush Jellyfin seek strip (local 2.2.3 candidate)

- The user requested removal of the seek ball and the black band above the rail. The seek rail is aligned exactly with the dock top edge in browsing, video and fullscreen; the invisible native thumb retains click/drag geometry and keyboard seeking.
- TypeScript, all 300 unit tests, the production build and packaged Jellyfin integration passed. Exact rail geometry is verified in browsing/video views; browsing and fullscreen previews were visually inspected with no handle or top band. Native pointer/drag/keyboard seeking, subtitles, fullscreen and source switching passed. Local installer: `release/Media-Center-2.2.3-win-x64.exe`. No new publication occurred.


## Desktop 2.3.0 — Downtify expansion (2026-11-22)

- Current API foundation is pinned to upstream **3.13.0**. Public product/API/server identity and advertised capabilities are checked; existing web sessions remain valid. Device-token sign-in and pairing are optional. Legacy 3.9 read/stream routes remain a fallback when the modern API is absent.
- Cursor/ETag catalogs retain previously assigned local track IDs, including legacy references matched during initial sync. Catalog writes are atomic; unchanged records are reused. Failed/malformed syncs retain the prior catalog. Central search and Explore use the same client. No connection IDs, settings, history, queues, media cache or original files are reset.
- Server playlists support create/rename, ordered repeated occurrences, add/remove one occurrence, shared-editor permission checks, public follow/unfollow, imported-song hide/restore, server custom covers and owner sharing controls. Fresh-state revisions reject stale edits without blind write retries. There is no current v1 whole-playlist delete endpoint, so one is not invented.
- Charts show tracks, albums, artists and playlist summaries; chart playlists open their Deezer source because the upstream API does not resolve their tracks. Monitor supports artist/playlist watches, release types, future-only artist rules, interval/pause/stop controls, release inventory/choices and Wanted checks/download requests. Explicit actions may download to the server; browsing does not.
- Downtify podcast search, feed preview, subscriptions, retention/interval controls, keep-files unsubscribe, saved episode downloads/playback and played status are available. An explicit `downtify-episode` target retains server/show/episode identity, separate from Audiobookshelf. Native MPV receives a short-lived authenticated loopback stream. Conflicting unsynced progress requires a resume choice. Only episodes already saved by the server can play; no undocumented remote enclosure-stream fallback is used.
- Saved song lyrics prefer Downtify's timed/plain text after any custom binding, then fall back to LRCLIB. Podcast text is never song lyrics. Server likes use stable IDs. Metadata changes retain per-track revision/error results instead of claiming batch atomicity.
- Administrator web-session controls expose Library Doctor checks, selected playlist/duplicate/Navidrome/Soulseek repairs, selective artwork/lyrics/metadata upgrade jobs, replacement recording candidates and native-selected audio uploads. Device tokens cannot administer the server. Retention/deletion/replacement/download changes require review; unsubscribe always keeps server files. Upgrades accept only the live server's advertised categories.
- Acceptance uses fictional source-derived fixtures and isolated profiles; no maintenance, watch, download or retention mutation has been run against the user's configured servers. See [Downtify desktop acceptance](DOWNTIFY-DESKTOP-UPGRADE.md) for checks and remaining real-server limitations. Mobile files remain untouched by this work.


## Desktop 2.4.0 — Downtify Listening Room

- Artwork-led home with featured playback, discovery album/artist shelves, saved-collection destinations, same-server recent music/podcast shortcuts and followed-item summaries. No fabricated release counts or recommendations are introduced.
- Contextual breadcrumbs replace the flat ten-view navigation. Collection opens albums, artists, playlists and songs; Tools retains server downloads, administrator library care and connections.
- Playlist creation, follow creation and podcast subscription/settings use compact drawers. Podcast search and feed drafts are independent. Retention changes require explicit save and confirmation; unsubscribe continues to keep files.
- Compact checkbox sizing, refresh without clearing current content, dismissible errors and expiring success notices address the reported management-screen defects. Doctor playlist previews retain the selected findings for the subsequent repair.
- Existing main-process APIs, authentication, stable media identities, server configuration, settings and cache are unchanged. No live-server maintenance mutation is part of design verification. Mobile is unchanged.

- Deezer chart playlists resolve through Downtify’s read-only `/api/song/url` route into an in-app track view. Source order and repeated songs are retained; native playback and queueing use existing discovery streaming. Open on Deezer remains an explicit overflow action. A malformed or unavailable resolver fails without browser fallback or download.


## Desktop 2.4.1 — Playlist controls and update identification

- Settings → Updates displays a compile-time source revision; modified local builds carry a local suffix. Stable 2.4.1 supersedes the earlier same-version 2.4.0 preview.
- Chart and saved playlists support title/artist/album search, duplicate-preserving Shuffle play and whole-list Play next. Filtered playback uses the matching occurrences; saved edits still use original membership/occurrence positions. Reorder arrows are disabled during a filtered saved view to avoid an ambiguous move.
- Playlist loading, empty/search-empty, unavailable and explicit retry states stay inside the app. Chart back navigation retains page position/card focus using media-kind-specific page keys.
- Existing main-process playback, queue semantics and credentials/cache storage remain unchanged. Verification uses fictional isolated profiles rather than user-server mutations.


## Desktop 2.5.0 — Connected Explore

- Existing central library search now presents a deterministic best title match and content groups rather than a wall of source sections. Source badges and source/media filters remain. Matching result names never merge stable media IDs or progress identities. Duplicate Jellyfin results from parallel views are collapsed by kind/server/item ID.
- Music artist profiles show matching source entries and available discographies from Navidrome, saved Downtify, local folders and Jellyfin. Native artist source pages remain available. Navidrome track samples cover up to four albums; local/Jellyfin release lists are bounded to their first source page and say so. Same-name people are not asserted to be the same identity. Album/source navigation preserves original provider playback routes; Jellyfin retains its own queue.
- Authors and narrators have separate grouped book pages backed by the existing typed People APIs. Audiobook detail/playback uses the original book target. Podcasts remain individual indexed inbox episodes, and shows are not made playable. Creator scans share a bounded, 30-second in-memory page cache keyed to the account configuration, library and page. Failed reads are evicted for retry. They inherit the existing ten-page per-library bound and warnings; complete large-library creator indexing is not claimed.
- Results arrive independently, preserve partial-source warnings, ignore stale query responses, and offer explicit retry. Search/detail navigation retains query and result focus/scroll. The explicit Downtify-discovery action carries the query; ordinary central search never asks for external discovery.
- Home weekly statistics now use the same rounded surface as the listening hero, including stacked layouts.
- Public documentation identifies Media Center as an independent unofficial Downtify client and explains original stored-file transport versus M4A-preferred unsaved discovery streaming. Hardware bit-perfect and universal hi-res claims remain unverified.


## Desktop 2.6.0-beta.1 — expansion in progress (2026-11-26)

Beta.1 was published as a prerelease on November 29; it is not completed parity. The full approved scope and outstanding work are tracked in [the desktop expansion plan](DESKTOP-EXPANSION-PLAN.md).

- Persistent metadata lives in a separate `library-index.sqlite` in the app profile. Per-source staging generations become visible only after a complete successful scan; interrupted/failed scans preserve the old generation. Account configuration/encrypted-credential revision changes hide old results immediately; no password-derived digest is persisted in the metadata database. Removed sources are excluded from queries. Metadata clearing cancels staging and clears only this rebuildable index, not downloaded media.
- SQLite token-prefix search is portable across Node/Electron without FTS extensions. Results, artist releases and creator books are paginated. Query/source filters run in SQL; a changed snapshot rejects continuation instead of silently skipping rows. Search emits up to 100 results per call, creator search includes 24 initial books, and subsequent book requests are bounded. Index refreshes are checked on use with a one-hour freshness interval and explicit refresh/pause controls. Failing sources require explicit retry; a changed account can retry independently.
- Safety limits: 250,000 scan records per source and 10,000 provider pages; existing local indexing limits still apply (50,000 tracks / 5,000 folders / 100,000 directory entries). Sources above these bounds keep their previous snapshot and show a warning. Podcast candidates inherit the inbox indexing limits. Catalog changes during a multi-request scan may require another refresh; no upstream transactional snapshot is claimed. A persistent-index open failure uses an explicitly warned temporary in-memory index while preserving the original file and user data.
- Audio recommendations use bounded windows from the persistent index, rotating windows daily and adding candidates for observed creators/genres. Music, book, podcast and video taste signals stay separate. Available favorites and genres influence ranking; absent metadata is not guessed. The engine is deterministic and explainable, not a trained model or an exhaustive ranking of every library item. Jellyfin TV episodes are indexed explicitly and viewing suggestions retain the Jellyfin details/player route.
- Navidrome 0.60.3 biographies/similar artists, album ratings and radio CRUD use pinned Subsonic contracts. Radio stream addresses remain in main; editing can retain the existing address without exposing it. Observed stale edits are rejected; server permission failures and uncertain writes are surfaced without automatic mutation retries.
- Audiobookshelf 2.35.1 book metadata/chapter/cover controls are native-reviewed server operations. Podcast shows are explicitly rejected by book editing. Chapters are whole-book seconds, independent of physical files. Cover files use the native picker with PNG/JPEG/size/dimension validation. Metadata and chapter edits are saved separately with a fresh revision check; unsupported conditional writes mean cross-client changes cannot be made atomic. Uncertain writes require reloading/reviewing. No personal server management writes were run during acceptance.
- Remaining scope is not closed by this checkpoint: automatic offline reconciliation/session recovery; advanced Navidrome filters/smart-playlist editing/interoperability; dedicated ABS author/collection administration, matching, supplementary reading and complete retention; Jellyfin offline/playlist/trickplay; full accessibility/localization review. Signing is optional per the user's clarification.


## Desktop 2.6.0-beta.2 — local completion checkpoint

- Offline Audiobookshelf progress review offers device/server position choices, account and full snapshot guards, playback-change checks, single-use expiring reviews and a ten-checkpoint local archive. Server choice makes no remote write; uncertain device writes keep local pending work. Pending-position filtering and reconnect refresh are available on the offline collection page.
- Jellyfin 10.11+ music playlists can be created privately and edited with name, add/remove and order controls. Current sharing is preserved, observed conflicts and permission changes are rejected, and failed writes require reload. Existing repeated songs survive name-only changes; replacement edits with repeated IDs are refused to avoid the upstream API silently dropping occurrences. The editor is bounded to 1,000 tracks and initially renders 60.
- Broader expansion remains incomplete: see the current status and release blockers in [the desktop plan](DESKTOP-EXPANSION-PLAN.md). No stable publication, personal-profile migration or mobile change is implied.
