# Changelog

## 2.7.2

Stable desktop player and album UI fixes.

- Align album-cover Play and Favorite buttons with matching 40px targets, a consistent artwork inset and an 8px gap across appearance styles. Keep both actions separate and keyboard accessible.
- Replace the clipped main seek knob with a downward pin, center volume knobs on their tracks, and generate immersive wave contours in screen pixels instead of stretching a fixed shape. Waves freeze on pause, respect reduced motion and use colors sampled from displayed artwork.
- Existing servers, settings, playback and cache behavior are unchanged.

## 2.7.1

Stable desktop Jellyfin compatibility fix.

- Use the standard `Authorization: MediaBrowser ...` header for Jellyfin login, browsing, artwork, playback reports, playlist requests and original-file media/subtitle relays. Jellyfin 12 disables the legacy `X-Emby-Authorization` header by default.
- Keep compatibility with Jellyfin 10.11.11. Add regressions and a strict native fixture that reject legacy authorization, including login, existing-session browsing, artwork and byte-range streaming.
- Reuse existing tokens, connection IDs, preferences and media-cache paths. No reconnection, profile migration, cache cleanup or server setting changes are required when the saved token remains valid. Mobile is unchanged.

## 2.7.0

Stable desktop release of the implemented and tested 2.6 preview changes. Available through the normal stable updater, including installations on 2.5.0.

- Fix Downtify 3.15 discovery playback, duration-compatible matching and cold-stream loading. Pending stream loads can be stopped without a playback error.
- Consolidate the top breadcrumb, remove duplicate Downtify navigation/headings and add album-cover Play actions throughout music browsing.
- Include persistent library indexing, paginated Explore search, artist/creator browsing and indexed recommendations from the preview series.
- Include reviewed Audiobookshelf offline-position choices and Jellyfin music playlist editing, plus the previously tested artist information, album ratings, radio and book editing tools.
- Preserve existing application identity, server records, settings, original cached files and progress. No profile reset, cache cleanup or data migration is performed. Mobile is unchanged.
- Remaining feature-parity work stays documented in docs/FEATURES.md and docs/DESKTOP-EXPANSION-PLAN.md; stable publication does not mark that roadmap complete.

## 2.6.0-beta.3

Local desktop compatibility and navigation checkpoint; not a stable publication.

- Follow Downtify 3.15.0 discovery-stream matching: primary artist search, provider relevance order and a ten-second duration guard. Different artist credits and release suffixes no longer reject otherwise playable matches.
- Allow cold Downtify stream preparation beyond the standard MPV readiness timeout; Stop cancels pending loading without reporting a playback failure. Saved original-file playback and explicit Save to library remain separate.
- Move provider, collection and media navigation into the top application breadcrumb across music, local folders, Audiobookshelf, Jellyfin, artist pages and Explore search. Remove the redundant Downtify breadcrumb/back rows, repeated Listening Room heading and repeated saved-collection section heading.
- Add accessible album-cover Play actions in music, local albums, Downtify, Jellyfin music, artist discographies and Explore. The full album queues without opening its details.
- Give Downtify saved-collection filters consistent sizing and keep the top navigation opaque and readable over scrolling content. Existing servers, cache and settings are not migrated or reset. No mobile changes.

## 2.6.0-beta.2

Local desktop completion checkpoint; stable 2.6.0 is not ready yet.

- Add explicit device/server offline-position choices for Audiobookshelf books and individual podcast episodes. Reviews expire, bind to the account and complete progress snapshots, reject playback changes, serialize decisions, consume uncertain-write tokens and preserve ten previous local checkpoints per target. Listening-time deltas are never replayed.
- Identify cached spoken items whose positions need review, with a dedicated filter and read-only refresh on reconnect/resume. Server position selection performs no remote mutation. Download files, connection records and settings are not migrated or reset.
- Add Jellyfin 10.11 music playlist creation, rename, add/remove and reorder. New playlists are private; existing sharing fields are omitted from updates. Fresh account/permission/state checks reject observed conflicts, and failed writes require reloading. Existing repeats survive name-only edits; replacements that would silently remove repeats are refused.
- Bound playlist editor rows, fit the dialog above the player and retain keyboard focus trapping. Correct the full desktop test selector to distinguish Explore from the global search dialog.
- Broader desktop scope remains tracked in docs/DESKTOP-EXPANSION-PLAN.md. No stable publication or mobile changes are included.

## 2.6.0-beta.1

Desktop expansion prerelease; the broader expansion is not complete.

- Add a separate persistent SQLite metadata index with atomic source generations, account isolation, background refresh/pause, previous-snapshot preservation and restart reuse. No settings, credentials, progress or original-media cache migration is performed.
- Paginate central search, artist releases/tracks and creator book lists in the database. Reject mixed-generation pagination. Author/narrator scans no longer stop after ten pages; creator search replies contain a bounded first book page.
- Feed audio recommendations from indexed catalogs with media-specific creator affinity, available genre/favorite signals, daily candidate rotation and explanations. Add indexed Jellyfin viewing suggestions and TV episode indexing while retaining native queues.
- Add Navidrome artist biographies/similar artists, album rating controls and reviewed radio CRUD with private stream addresses, fresh revision checks and no uncertain-write replay.
- Add book-only Audiobookshelf metadata, whole-book chapter and native-selected cover editing, with server review, observed-conflict rejection and permission errors. Server file identities and listening progress remain separate.
- Keep incomplete work explicit in docs/DESKTOP-EXPANSION-PLAN.md, including deeper server management, Jellyfin offline/playlist/trickplay, broader recovery and accessibility/localization. Windows trusted signing remains optional and requires an external certificate/service.

## 2.5.0

- Add connected Explore search with ranked title matches and content-grouped artists, tracks, albums, authors/narrators, audiobooks, indexed podcast episodes, movies and shows. Keep source/type filters, partial-failure messages and explicit retry.
- Add cross-source artist discography browsing for matching names, with source identities and editions kept separate. Open source artists, albums and typed audiobook creator details without losing the search query.
- Keep unsaved Downtify discovery outside central library search, with an explicit handoff that carries the query into Downtify.
- Match the Home listening and weekly-stat card corners across desktop widths and materials.
- Refresh the public GitHub Pages site and README for current Windows/Android and Downtify capabilities, with reviewed fictional screenshots and documented audio-quality limits.
- Preserve existing server credentials, source IDs, cache, progress and settings; no user-profile migration or mobile change is included.

## 2.4.1

- Give the fixed desktop release a new version so installations of the earlier 2.4.0 local preview receive it through the updater.
- Show the compiled source build ID in Settings → Updates, marking locally modified builds separately.
- Add clear playlist loading, empty and unavailable states with explicit in-app retry and no browser fallback.
- Search tracks by title, artist or album in chart and saved playlists, preserving repeated occurrences and saved membership/order.
- Add Shuffle play and whole-playlist Play next alongside Play all and Add to queue. Search scopes the displayed playback actions to matches.
- Keep chart scroll position and card focus when returning from a playlist; separate collection identities in saved page positions.
- Preserve existing servers, settings, media identities and cache. No application-profile migration or mobile change is included.

## 2.4.0

- Give desktop Downtify an artwork-led Listening Room with a featured listen, collection destinations, discovery shelves, recent listening and followed items. Replace the long top tab strip with contextual navigation.
- Move playlist creation, follow setup, podcast subscriptions and podcast retention settings into compact drawers. Keep downloads, library care and connections under Tools.
- Fix oversized checkboxes, stretching forms, podcast search sharing the subscription field, persistent success notices and refresh flicker. Keep Doctor selections when previewing a playlist merge.
- Open Deezer chart playlists inside the app with ordered tracks, native playback and queue controls. Keep Open on Deezer as an optional playlist-menu action; browsing does not download the collection.
- Retain existing playback, search, server playlists, sharing, metadata, following, podcasts and maintenance actions. No server, cache or settings migration is performed; mobile is unchanged.

## 2.3.1

- Include the desktop Downtify expansion from 2.3.0, whose initial release workflow stopped before publication.
- Update release-screen validation to follow the new Downtify entry point.

## 2.3.0

- Add Downtify 3.13 server identity, capability checks, optional device sign-in/pairing, incremental library sync and ticketed change notifications while retaining existing sessions and local track references.
- Add server playlist creation, rename, ordering, repeated occurrences, shared editor permissions, follow/unfollow, imported-song hiding/restoration and sharing controls; retain collection artwork and bounded track rendering.
- Add Charts, artist/playlist Monitor, Wanted releases, server podcast subscriptions and original native episode playback with independent progress and resume conflict choices.
- Prefer Downtify song lyrics before LRCLIB, add idempotent server likes, batch metadata editing, recording replacement and native audio uploads.
- Add administrator Library Doctor and selective artwork/lyrics/metadata upgrades with explicit server-change confirmation. No automatic cleanup, watch or download is enabled.
- Reuse stable catalog identities in central search and Explore, use atomic catalog writes and preserve existing connections, settings, queues, history and cache. Mobile changes are deferred.

## 2.2.3

- Make the Jellyfin seek strip flush with the playback bar in browsing, video and fullscreen views, without a seek ball or extra top band.

## 2.2.2

- Remove desktop focus outlines for mouse and keyboard interaction, including click-to-arrow-key seeking.
- Keep the full Jellyfin seek handle inside the overlay and use a consistent compact browsing/video playback bar.

## 2.2.1

- Remove click-triggered focus frames on cards, search fields and sliders while retaining keyboard focus feedback.
- Compact Jellyfin playback controls with a top-edge seek strip and elapsed / remaining time beside fullscreen.
- Verify native Jellyfin playback, seeking, fullscreen and source switching in the packaged Windows application.

## Android 1.0.1

- Fix original-file caching on Android storage providers that append media extensions to temporary files; preserve journal-scoped recovery.
- Fix a navigation crash using mounted-context routers throughout the mobile app.
- Make notices expire and dismiss without shifting content, replace oversized playlist editing with a compact action, and refresh cache badges efficiently.
- Verify Navidrome and saved Downtify downloads, file integrity, portable playlist exports and direct cached playback on Samsung.

## 2.2.0

- Connect Downtify, discover artists and albums, stream through MPV, browse saved playlists, and download tracks explicitly. When a recording confidently matches a Navidrome copy, choose which server to play it from.
- Explore your connected libraries with an artwork-backed carousel, album links, source-specific retry, and listening-based suggestions. Hide a track or reduce suggestions for an artist, with Undo.
- Search saved songs, albums, artists, and spoken media across sources. Preserve your place when returning from an artist or album and use clearer queue and download actions.
- Bundle DM Sans and Sora for offline typography, update dark styles with charcoal panels and green controls, and use abstract cover prints when artwork is unavailable in the app or Discord presence.
- Smooth the audio playhead and improve Jellyfin seeking, keyboard controls, playback options, and font consistency.

## 2.1.0

- Redesign the desktop interface with consistent controls, full-width library and Now Playing pages, cleaner collection headers, and refined Home shelves.
- Consolidate appearance into professional styles with editable colors, preserving existing preferences and custom CSS.
- Refine Studio and introduce Lounge listening layouts, frosted queues, high-resolution backgrounds, colored decorative wave seekers, and compact playback utilities.
- Add a floating player with an edge-aligned progress bar; move app branding into Settings.
- Request original Navidrome artwork and bound artwork loading concurrency for sharper covers and smoother browsing.
- Preserve browsing filters, sorting and scroll positions; improve keyboard menus, search history, queue selection/removal and undo.
- Refresh listening recap designs with Jellyfin viewing statistics and add opt-in Jellyfin Discord presence.
- Improve Jellyfin browsing recovery, watched/resume indicators, playback volume and seek previews.

## 2.0.0

- Stable release of the 2.0 media center experience: Jellyfin libraries and embedded video, Liquid Glass, unified search, customizable Home, server health and download improvements.
- Includes the full-size video overlays, compact playback controls and five-second button/keyboard skips verified in 2.0.0-beta.1.
- Jellyfin requires a network connection and retains its own queue. See the feature inventory for remaining integration capabilities.

## 2.0.0-beta.1

- Liquid Glass palette with restrained translucent surfaces, readable menus, shared focus treatment and reduced-motion support. All existing palettes keep distinct colors and application styles keep their control shapes; tabs, cards and action buttons have separate roles.
- Home gains configurable source shortcuts, Jellyfin Continue watching and recently added shelves. Existing Home ordering and hidden sections migrate without being discarded.
- Search adds Jellyfin music, albums, artists, movies and series beside Navidrome, Audiobookshelf and local results, with source and media-type filters. Opening a Jellyfin result goes directly to its detail/library page.
- Jellyfin queue inspection, current-item following and direct queue selection; playback shortcuts and command-palette transport use the explicitly selected engine. Pausing music after switching from Jellyfin keeps music controls active.
- Video stays full-window when controls are shown or hidden, with compact left-aligned transport, right-aligned options, and a full-width timeline.
- Video option panels cover the native picture without shifting or resizing it. Five-second back/forward controls match the arrow-key shortcuts.
- Fullscreen video controls hide after inactivity and return on pointer movement or keyboard input. Left/right and skip buttons seek five seconds. Preferred languages, text subtitle size/background, and optional next-video countdown are saved on this device.
- Downloads show storage usage, status/search filters and explicit offline capability information. Existing pause, resume, retry and position-reconciliation behavior is retained.
- Connection health overview with Test all servers and first-run source guidance, alongside existing connection editing, backups and recovery.
- Diagnostics include credential-free Jellyfin playback/track-count status. Personal backups include video preferences.

This is a prerelease for testing, not a stable release. Jellyfin still uses its own queue and requires a network connection. Spotify, Plex, manga, Jellyfin offline downloads/playlist editing, and unsupported Jellyfin library types are not implemented. Hardware HDR/codec behavior and the user's real servers require acceptance testing.


## 1.6.0-beta.5 — cinematic Jellyfin detail pages

- Redesign movie, series and episode details with large backdrops, server logo artwork or a title fallback, centered metadata and restrained translucent icon controls.
- Add server-provided ratings, studios, directors, cast and similar titles. Series pages include Next up and seasons.
- Simplify detail-page navigation and preserve themed colors, accessible actions and reduced-motion support.

## 1.6.0-beta.4 — a dedicated Jellyfin home

- Replace fixed Movies/TV sidebar entries and the Music source switch with one Jellyfin destination.
- Discover and display each server's own music, movie and TV library names, with remembered server/library selection and separate browsing preferences.
- Add a featured artwork carousel, Continue watching, recently added shelves and library shortcuts. Use theme-aware surfaces, restrained motion and reduced-motion support.
- Keep native original-file playback, fullscreen, subtitle/audio controls and statistics from beta.3.

## 1.6.0-beta.3 — fullscreen and playback polish

- Remove the exposed app strip above fullscreen Jellyfin video and follow the actual window title-bar height.
- Give the seek bar a full-width aligned row and expose CC, audio tracks and playback options directly in the player.
- Include Jellyfin music, movies and TV in local listening statistics and personal backups. Exclude paused, buffering, private and skipped time.


## 1.6.0-beta.2 — embedded video and server management

- Play movies and TV inside Media Center through a native child video surface, with app fullscreen, responsive resizing, browsing return and accessible playback controls.
- Edit and test saved Jellyfin, Navidrome and Audiobookshelf servers. Changes are tested before saving; IDs and saved credentials are retained when appropriate.
- Require credentials again when changing an endpoint or username. Failed edits keep the previous working connection.


## 1.6.0-beta.1 — local Jellyfin preview

- Connect multiple Jellyfin accounts/servers using encrypted access tokens; target the 10.11.11 API.
- Browse Jellyfin music from Music, with albums, songs, artists, playlists and favorites; add Movies and TV shows with seasons, episodes, search, sorting and Continue watching.
- Play original media through native MPV with an authenticated local relay, byte-range seeking and no server transcoding fallback.
- Add a native video window with fullscreen, subtitles, audio tracks, chapters, hardware decoding when supported, and controls in Media Center.
- Report playback and watched/favorite changes to Jellyfin, preserve local session checkpoints, and offer explicit saved-session recovery.
- Play complete music collections, retain playlist duplicates, and advance through episodes with an automatic-next switch.
- Route media keys/Windows media controls to the active player and pause other playback when switching sources.

This preview uses a dedicated Jellyfin queue and native video window. Jellyfin playlist editing, a combined Navidrome/Jellyfin queue, Live TV, downloads, intro skipping and embedded video inside the browsing window are not included. HDR/Dolby Vision and hardware-specific formats require testing on the user's display and GPU.


## 1.5.0

- Restore fixed neutral pill controls for Queue, Lyrics and Immersive view across every theme and style.
- Give Frosted the simpler sidebar navigation, remove the immersive tagline, and reduce duplicate Appearance dividers.
- Keep artwork play, favorite and menu icons readable with explicit contrasting overlay colors. Refine result rows, keyboard focus, Frosted fields and track-column alignment using the existing visual hierarchy.
- Play and queue complete local collections in the chosen sort order across page boundaries, preserving duplicate playlist entries and the saved playlist order. Selections over the existing 5,000-track queue limit produce a clear message.
- Retain known libraries and current results during connection failures, refresh after reconnect/wake, pause on system sleep, and retry failed playback from the correct position without replacing the queue.
- Speed up large track sorts with a reused natural-sort collator and memoized displayed ordering.
- Add recoverable default appearance in Settings, the tray menu, Ctrl+Shift+F9 and the --safe-appearance launch option. Previous themes and imported CSS remain available to restore.

## 1.4.0

- Remember library and combined-library selections across navigation and restarts; open the first pinned view by default.
- Sort album and playlist tracks by title, artist, date added, duration and more. Play, Play next and Queue follow the displayed sort without rewriting saved playlists.
- Refine all themes and styles, Settings, tab navigation, track alignment, single-row player controls and mix actions. Keep the Original sidebar selection dot without the left ribbon.
- Follow the current track in normal and immersive queues and place compact page controls alongside the queue heading.
- Export the current application CSS, palette and fonts for local editing and re-import.
- Add a saved Show page guidance setting, enabled by default, and consistent context-menu surfaces.
- Add Snowfall, Rain, Deep Ocean and Ember Glow lyric backgrounds, respecting motion and reduced-motion preferences.

## 1.3.5

- Automatically exit fullscreen when leaving immersive view, including navigation to an artist.

- Replace More views/More tools with a right-aligned Customize control in Music, Local music and Library tools. Pin, unpin and reorder tabs with independently saved choices, the original four defaults, and homepage-style previous/next controls instead of a scrollbar.

- Name music libraries by server and add an All music libraries combined picker. Keep playback, artwork, favorites, ratings and playlist edits tied to each item’s original server. Report unavailable servers while showing healthy results.

- Hide the bottom player in immersive view and expand the existing cover controls with seeking, shuffle/repeat, sleep timer, volume and mini-player access. Spoken media also has speed and 15/30-second skips.
- Adjust volume with the mouse wheel over its icon, slider or percentage; clamp levels to 0–100 and keep page scrolling separate.

## 1.3.4

- Add a live artwork blur control (0–100px) for the normal and immersive backgrounds, preserving the sharp foreground cover and saved preferences.

- Add Frosted, an application style with translucent pill controls, fine borders and softly rounded surfaces that follows the selected theme.
- Align Lyrics tools with neighboring controls in normal and immersive playback.

## 1.3.3

- Label the color selection section Themes, keeping application styles separate.

- Move lyric titles, source/status, follow controls, search and timing tools into a shared Lyrics tools menu in normal and immersive views.
- Open Saved queues from a button at the right of the queue action row.
- Keep compact play targets square, reduce stretched playback/navigation overflow controls, and remove the cover shadow in Now Playing.
- Use the selected application style and theme for immersive controls and lyric appearance dialogs.
- Add eight font presets and Windows installed-font selection for interface, headings and lyrics. Keep saved family choices across sessions and player windows.
- Add lyric word spacing and lower the line-spacing minimum to 0.8, with live previews and persisted settings.

## 1.3.2

- Enlarge More options controls and give Now Playing artwork, buttons and lyrics more breathing room.
- Keep album favorite buttons inside their artwork and mini-player header dividers below the controls across application styles.
- Refine custom mix cards with aligned Play/Open mix actions and management under More options; label the Library tools overflow More tools.
- Simplify normal lyrics to one scrolling reading area, keep surrounding lines sharp, and move timing/import/edit commands into Lyric tools.
- Check for updates once when the installed Windows app starts and show a dismissible notice when a newer version is available. Download and installation remain user actions.

## 1.3.1

- Fix selected and hovered button contrast across alternative application styles, including Settings, navigation and players.
- Add Editorial, Neon and Ribbon styles, refine existing alternatives, and reduce the size of Settings style previews. Original remains the default design.
- Consolidate secondary listening and management actions under More options, with compact playback controls on item rows.
- Reduce music, local music and Library tools navigation to four visible views plus More views, keeping the selected view visible.

## 1.3.0

- Add five application styles—Soft, Precision, Outline, Bold and Retro—with the current design preserved as Original, live previews, saved choices and mini-player synchronization.
- Share one colorful blurred-artwork background across the listening view, with consistent shading behind the queue and lyrics.
- Add Minimal and Gallery immersive layouts with an optional queue, alongside Studio.
- Use Media Center's shared Discord application when the custom Application ID is empty, while keeping presence opt-in.
- Harden installer process detection and folder checks, and support graceful shutdown of a running or tray-hidden app.

## 1.2.3

Artist pages, clearer artwork and smarter lyric lookup.

- Play saved custom mixes directly from Home and Library tools, with loading feedback and a clear message when no tracks match.
- Keep custom mix actions visible within their Home cards.
- Show immersive artwork as a rounded square and enlarge Now Playing artwork while keeping the queue independently scrollable.
- Align saved track columns with consistent spacing and responsive metadata rows.
- Open a dedicated artist page from Now Playing, artist cards and Explore artist, with albums, playable tracks and local-artist support.
- Group lyric tools on the same row as Lyrics appearance.
- Fill the artwork editor preview with the original track cover instead of a tiny nested thumbnail.
- Automatically read embedded lyrics for local music and Navidrome lyrics for server tracks before trying LRCLIB; preserve manually saved lyrics and show the active source.

## 1.2.2

Discord artwork for every shared listen.

- Use the branded default cover for every enabled Discord media type, including audiobooks and podcast episodes. Keep private listening and individual media-sharing preferences enforced.
- Allow already-selected, validated public artwork for spoken Discord presence without sending book or episode metadata to Last.fm.
- Preserve the generated audiobook and podcast covers inside the app.

## 1.2.1

Consistent library controls and a calmer listening workspace.

- Consolidate album, playlist, audiobook and podcast actions in their collection headers; show selection tools only for selected tracks.
- Keep More options menus opaque and above surrounding controls, with keyboard navigation and viewport-aware placement.
- Integrate playlist cover generation into customization and fix generated-cover preview proportions.
- Use one playback row per podcast episode, with progress and personal actions in More options.
- Redesign Saved queues with a named save form and organized resume, load, replace and delete actions.
- Keep Now Playing artwork stationary while its queue scrolls independently on desktop layouts.

## 1.2.0

Custom mixes and collection refresh.

- Create saved music mixes using artist, genre, album, title, format, release year, duration, favorite status, and available Navidrome ratings/play counts. Combine AND/OR/NOT condition groups, choose multiple music sources, sort or shuffle, limit tracks per artist, and preview before playing or queueing.
- Manage and duplicate mixes from Library tools; open saved mixes directly on Home. Recipes are included in validated personal backups with source remapping.
- Remove the eight-album limit on Home. Load a full page per Navidrome server and request more without replacing the albums already shown.
- Refresh music, local music, audiobook, podcast and Library tools headers with collection icons, custom names, compact actions and underlined navigation. Books and podcasts have dedicated Continue listening views; books also have a Finished view.
- Keep mix scans in the main process, with bounded catalogs, explicit partial-result warnings and no writes to original music files or server tags.
- Keep collection header actions in one row with a More options menu. Show Continue listening as a dedicated book/podcast grid, widen Settings search, align People search controls, and optionally pin Playlists directly below Home.
- Fix artist playback in the music browser and playback/queue actions after local metadata edits. Show action errors within dialogs instead of hiding them behind overlays.
- Enable mouse and keyboard context actions on artist, album and playlist cards and missing track rows, including People results. Keep actions bound to the correct item.
- Add paced, cached Apple iTunes artwork search when MusicBrainz cannot connect or returns no releases. Save selected covers for tracks/albums and retain validated public image sources in personal backups and Discord.
- Reset track pagination when the displayed collection changes to avoid empty later pages. Clear stale artwork previews on failed requests and keep continuation progress bars inside their grid cards.
- Preview selected artwork in the original square cover box above search, with contained portrait images and an explicit Cancel preview action.
- Group library selection/view tools and separate right-click playback, customization and playlist actions. Favorite joins playback actions; Explore artist joins album header actions; Download moves into More options.
- Browse Finished episodes in each podcast library, with search, sorting, playback and Mark unfinished. Completion is scoped to server, library, show and episode.

## 1.1.1

- Redesign the mini player with the app icon, larger square artwork, clear song details, centered transport controls and the main player’s themed seek bar with elapsed/total time.
- Automatically send the published Media Center default cover to Discord when music artwork is unavailable. No manual Discord asset upload or Last.fm key is needed for the fallback.
- Hide collection customization when the sidebar is collapsed. Move Library tools into Listening Space, add manual collection ordering and an option to place Play queue directly below Home.
- Music can switch between lyrics and the same immersive Now Playing layout used for books and podcasts. The choice is saved.
- Move immersive lyric search, import, editing, refresh and timing/follow options into a header popup beside Fullscreen and Appearance. The lyric stage keeps the track title and lyrics.

## 1.1.0

- Create personal shelves combining albums, playlists, artists, books, podcast shows and tracks, with custom covers and manual ordering.
- Edit titles and metadata on this device, import artwork, or search MusicBrainz and Cover Art Archive without an additional API key. Original files and server metadata stay untouched.
- Explore artist, author and narrator pages; save track-list column layouts.
- Prepare named offline plans with readiness, file-integrity, storage estimates and download/retry actions.
- Save podcast speed, intro/outro skips and episode order per show.
- Enable session-only private listening to pause history, stats, music scrobbling and Discord sharing while retaining spoken resume positions.
- Customize collection names and icons, collapse Listening Space or the full sidebar, and find MPV status in Settings.
- Fix clipped Continue Listening subtitles and use consistent arrow-controlled shelves on Home, audiobooks and podcasts.
- Add branded fallback music artwork and a Discord fallback export/setup option. Discord requires uploading the asset to your own application.
- Include personal library settings and artwork in validated personal backups and data removal.

Windows x64; MPV is installed separately. Artwork availability depends on the public catalog. Metadata edits are device-local.

## 1.0.1

- Replaced the native main-window title bar with theme-aware minimize, maximize/restore and close controls, plus a draggable title region. Fullscreen hides the title bar; close-to-tray retains its existing behavior.
- Moved the floating Now Playing close icon into a compact header with a labeled Back to library action and the Queue, Lyrics and Immersive controls.
- Window operations use a validated main-window-only IPC route; the mini player cannot control the main window.

## 1.0.0

The first major Media Center release brings together music, audiobooks, podcasts and local libraries.

- Search Settings by name or topic, jump to the relevant control and highlight it without losing unsaved preferences.
- A compact What’s new screen opens once per version, with feature shortcuts and a full changelog link. Reopen it from Updates.
- Consistent controls, focus indicators, spacing, responsive dialogs and layouts for smaller effective viewports and display scaling.
- Clear loading, empty and failure states with useful retry, connection and folder actions.
- Includes the local-preview improvements since 0.7.7: library tools, profiles, queue/playlist undo, local and embedded lyrics, lyric timing editing, custom playlist covers, optional native crossfade, and 12 Recap layouts with 12 palettes.
- Refreshed documentation, project website and repository artwork.

Windows x64. MPV is supplied separately; the installer is unsigned. Server feature parity remains an ongoing goal.

## 0.9.2

- Collection artwork now grows to match the complete header content height while remaining square, with equal top and bottom padding.
- Home featured artwork fills the inner card height rather than using a small fixed thumbnail.
- Narrow detail headers keep readable, wrapping action rows beside the larger cover; exceptionally narrow layouts stack the square above the content.
- Local Windows preview only.

## 0.9.1

Local preview.

- Consistent square cover frames across playlist, album, artist, audiobook, podcast and local collection detail headers. Portrait book artwork remains fully visible inside its square frame.
- Full-width action rows with equal button sizing, responsive wrapping, and a separate management row.
- Local collection headers now include artwork and grouped playback controls.
- Listening summary cards share aligned labels and contextual footers; daily goal progress is a percentage instead of a lone slider-like bar.
- Local Windows release only; no GitHub publication.

## 0.9.0



Local preview; not published to GitHub.



- Rebuild Recap with 12 distinct poster compositions, 12 independent palettes, editable titles and 1080 × 1440 PNG exports. Add artist rankings, streaks, busiest day, daily average and comparison with the preceding equal-length period.

- Add a searchable command palette (Ctrl+Shift+P), guarded undo for queue/playlist/favorite edits, saved listening profiles and per-output volume/EQ memory.

- Import local LRC/TXT and embedded song lyrics, edit text and line timestamps, and retain per-song bindings in personal backups.

- Design local playlist covers from album collages or imported pictures; customize title/colors and export PNG.

- Add Library tools: explainable rediscovery, ordered audiobook series, local-library health checks, podcast search/RSS subscriptions/OPML, connection retry and redacted diagnostics.

- Add optional MPV music crossfade in shared-output mode, with an album gapless preference. Books, podcast episodes and radio keep their distinct playback behavior.

- Expand desktop checks for the new workflows, native overlap/pause/stop, embedded lyrics and all Recap styles.



## 0.8.1



Local preview; not published to GitHub.



- Keep Customize Home and Refresh Home together in a responsive header action group.

- Arrange Listening settings in a consistent sequence with aligned fields, grouped toggles and separate save footers.

- Refine podcast rule controls, shortcut labels, backup and reset rows, Discord artwork actions, appearance controls and playlist dialogs.

- Add responsive layout checks for Home action spacing and Settings panel alignment.



## 0.8.0



Local preview; not published to GitHub.



- Customizable Home sections, pinned playlists, mix previews with exclusions and length controls.

- Unified collection search, track context menus, configurable shortcuts and compact density.

- Local playlist editing and M3U import/export; watched folders preserve favorites and playlists across renames within a source.

- Optional music-only queue-end autoplay and per-show automatic offline podcast retention.

- Validated HTTP range download resume and per-song lyric timing offsets.

- Windows media controls with artwork, playback metadata, seeking and transport commands.

- Expanded personal backups and scoped cache, personal-data and full application reset controls.





## 0.7.9



- Add lazy-loaded cover thumbnails to music and local track lists, playlists, normal and immersive queues, downloads, history, listen-later plans, notes, podcast inbox and listening leaders. Share bounded in-flight artwork caches and retain source-specific identities.

- Expand Home with an album sampler, a combined mix, short/long track mixes and up to three artist spotlights, generated only from available music. Mix cards include artwork.

- Add optional translucent panels in Appearance, independently of Solid / Gradient, with live main/mini preview, saved preferences and backup support. This is an in-app effect, not desktop wallpaper transparency.





## 0.7.8



- Add a live Solid / Gradient surface toggle in Appearance, saved with theme preferences, synced to the mini player and included in preference backups. Solid is the default; Glass keeps its blur and lyrics backgrounds remain independently configurable.

- Unify cards, borders, fields, tabs, dialogs and hover/focus states across all 13 palettes. Reduce decorative gradients and accent glow.

- Hide horizontal scrollbar chrome throughout the desktop UI while retaining scrolling. Library continuation cards wrap into a responsive grid; Home shelves retain their arrows.





## 0.7.7



Public rollout of the 0.7.1–0.7.6 improvements: Home shelves and mixes, the tagged local music library, shared lyric appearance and centered word emphasis, theme-aware Settings and CSS import, larger player artwork and clearer volume controls.



- Correct the desktop validation harness on Windows runners: show test windows without taking focus and wait for scrolling to settle before testing the reverse arrow, using the UI's two-pixel start boundary. Version 0.7.6 stopped at its validation gate and was not published as a GitHub release.

- Refresh README and website release links for the successful rollout. See 0.7.6 below for the full feature summary.



## 0.7.6



Prepared after 0.7.0, including the locally tested 0.7.1–0.7.5 improvements below; publication was stopped by a desktop validation timeout and superseded by 0.7.7.



- Make volume easier to see and adjust with a wider, filled track, larger thumb, keyboard focus ring and percentage. Enlarge bottom-player artwork to 72px (64px on narrower windows).

- Add a new Home with continuation shelves, favorites/recent-music mixes and device listening stats. Give local music a persistent tagged library with albums, songs, artists, genres, favorites, recents, playlists and folders.

- Share lyric appearance controls across normal and immersive views, including fonts, colors, backgrounds and centered word emphasis. Use enhanced-LRC word timestamps when available and clearly described visual estimates for line-only records.

- Group and theme Settings, add custom CSS import with preview and backup support, and polish fullscreen, seek controls and accessibility. Coalesce high-frequency MPV telemetry to reduce renderer churn.

- Refresh the README and GitHub Pages feature guide with current, reviewed screenshots. Earlier local versions were not published separately.



## 0.7.5



- Replace Flow's upward word lift with smooth enlargement from each word's center in normal and immersive lyrics. Reserve room for the larger word so neighboring text does not jump or overlap.

- Rename the choice to Flow · word emphasis and match the appearance preview. Existing Flow preferences carry over automatically; reduced-motion and Smooth motion settings remain respected.



## 0.7.4



- Fix Flow word lift in normal and immersive lyrics. Line-timed records now get presentation-only word estimates; real enhanced-LRC timestamps retain priority. Increase the visible lift and keep wrapping stable as lines change. Respect Smooth motion and system reduced-motion settings.

- Hide horizontal Home shelf scrollbars while retaining previous/next arrows, keyboard access and horizontal gestures.



## 0.7.3



- Share lyric appearance, word colors, typography and animation styles between the normal and immersive players, with the customization popup available in both.

- Redesign Home with a featured continuation, horizontal shelves, shuffled favorites/recent-music mixes, and a live device listening widget with daily goal and seven-day activity.

- Move Local music into Your collection. Add a persistent recursive metadata index and Albums, Songs, Artists, Genres, Favorites, Recently added, Recently played, Playlists and Folders tabs, search, rescan, source-specific favorites and playlist creation.

- Bound indexing and paginated results, keep media read-only, guard junction/traversal access, and defer local artwork reads until tiles approach the viewport. Shelf action menus use native popovers to escape scrolling containers.



## 0.7.2



- Match Settings navigation to the app's pill buttons with a filled active state.

- Add an immersive lyrics appearance popup with live preview, save/cancel/reset, six system fonts plus the theme font, size/weight/spacing/alignment, upcoming/sung/current-word colors, dimming, glow and background shade.

- Add Flow word lift, Focus soft blur, Gentle fade and no-animation choices with reduced-motion support. Keep native word timing and the line-sweep fallback; retain the current queue beside the lyrics.

- Preserve older immersive preferences during migration. Validate every saved appearance value in the main process.



## 0.7.1



- Coalesce MPV position, buffering, and codec telemetry before cloning/broadcasting state, with a 250 ms interval and trailing delivery. Commands, errors, and status transitions publish immediately.

- Group Settings into Updates, Servers, Playback, Appearance, Listening, and Sharing with a sticky section rail, active tracking, and compact navigation chips. Apply the active theme to every settings surface, including translucent Glass panels.

- Separate Save theme from Save audio preferences while sharing one complete draft. Add validated local UTF-8 CSS import (512 KB limit), preview, removal, mini-player synchronization, and preference-backup support.

- Render enhanced-LRC word timestamps as karaoke fills, with a line-sweep fallback and reduced-motion support. Add main-window fullscreen using F11, Escape, or the immersive header.

- Polish controls with custom checkboxes, themed hover feedback, consistent form heights, chapter seek markers, a visible seek thumb, and an expanding volume control.



## 0.7.0



- Add manual LRCLIB search with result metadata, synced/plain indicators, lyric previews, and a per-song saved match. Store the selected lyrics in SQLite outside the expiring cache, so reopening the song needs no provider or LRCLIB request. Replace or clear a match from the lyrics panel.

- Guard manual binding against track changes and keep music/local identities distinct. Books, podcasts, and radio do not use lyric search. Share bounded, sequential requests and rate-limit handling across automatic lookup, search, and record retrieval.

- Add theme customization in Settings: background, panel, accent, main/secondary text colors, and interface, heading, and lyric fonts. Include preview, per-color defaults, reset, persistent preferences, and live mini-player updates. Font choices use local system families with fallbacks.

- Include the Last.fm image host and verified image fallback fixes from 0.6.2, plus the structured HTTP error handling from 0.6.1.



## 0.6.2



- Accept Last.fm's current `lastfm-img.freetls.fastly.net` artwork CDN. Valid covers from this host were incorrectly reported as missing and omitted from Discord presence.

- Check image responses before sending artwork to Discord. When a current-CDN image returns 404/410, try the same public image path on Last.fm's older CDN; keep image service failures distinct from missing matches.

- Invalidate earlier artwork lookup caches so a cached miss does not hide a newly supported cover. Preserve HTTPS, exact-host, placeholder, and credential checks.

- Add regressions for the corrected Pritam album response, old cached misses, and Discord artwork URL validation.



## 0.6.1



- Read structured Last.fm API errors on HTTP 400/403/404 responses. A missing-album API error can now continue to track matching instead of stopping with a generic HTTP 404 error.

- Keep invalid-key, rate-limit, malformed/proxy response, and server failures distinct; never cache those failures as missing artwork.

- Remove the speculative rate-limit message from the artwork refresh acknowledgement. Add four regressions covering non-2xx Last.fm responses.



## 0.6.0



- Add an optional immersive playing screen: large synchronized lyrics on the left, artwork and playback controls above the current queue on the right. Open it from Now playing > Immersive view; Classic view returns to the existing layout.

- Add five background styles (Aurora, blurred artwork, Midnight glass, Sunset, Starlight), saved 24-64px lyric sizes, smooth lyric/background motion, and reduced-motion support. Books retain chapter navigation; podcasts and radio never request song lyrics.

- Replace main and mini-player seek handling with captured pointer drags, first-click seeking, keyboard controls, cancelled-drag cleanup, and track-scoped preview state. Validate queued seek identity in the main process so an old drag cannot seek a different track or episode.

- Include the Discord artwork improvements prepared for 0.5.1. Add native screen/seek checks and book/podcast seek regressions.



## 0.5.1



- Add Last.fm track matching when an album lookup has no usable cover, including music without an album tag. Preserve explicit album corrections and reject placeholder/private artwork URLs.

- Retry transient artwork errors on the same track, provide a Retry artwork control, and show connection and artwork status separately so acknowledgements and saved-preference notices do not hide failures.

- Explain how to rename the Discord application to Media Center in the Developer Portal; the Discord heading is controlled by that application name.

- Add artwork fallback, cache, privacy, authentication, retry, response-size and Discord acknowledgement regressions.



## 0.5.0



- Fix nested search-field backgrounds and constrain window scrolling to the content pane, keeping the player anchored at the bottom.

- Add Black Glass: black/grey blurred panels and neutral accents, bringing the theme count to 13.

- Add on-demand LRCLIB lyrics in the expanded player: synced lines, click-to-seek, follow playback, plain text, instrumental and missing-match states. Music and tagged local files are supported; spoken media and radio are excluded.

- Keep lyric requests in the main process with bounded responses, exact metadata/duration lookup, caching, request deduplication/spacing and Retry-After handling. Add LRC, response, privacy and native seek regressions.

- Update the former no-lyrics requirement following the user’s explicit request.



## 0.4.0



- Add ten themes: Glass, Midnight, Ocean, Rose, Lavender, Ember, Coffee, Nord, Monochrome, and Aubergine. A visual palette picker preserves Forest and Charcoal; saved themes update both player windows.

- Add a date-range listening recap with three poster styles, a preview, and native PNG export at 1080 × 1440. Totals, top listens, unique items, active days, media mix, and completions use locally recorded listening within the inclusive date range.

- Read the actual mini-player pin state, persist pin choice across reopenings, synchronize native state changes, and surface pin failures. Add focus/reopen regression checks.

- Add calendar validation, book/episode aggregation tests, theme persistence checks, and real PNG export coverage.



## 0.3.6



- Apply an explicit Windows mini-player pin level so taskbar repositioning does not clear always-on-top; verify pin, unpin, and re-pin in the native desktop suite.



- Replace the plain daily listening list with a readable table, recent active days first, media totals, weekday labels, and an optional quiet-day view.

- Fill the Continue Listening grid with evenly sized responsive cards, removing the unused right-hand gutter on full rows.

- Move episode status and playback controls into a dedicated right-hand column on wide windows; keep the stacked layout on smaller windows.

- Add desktop layout coverage for a populated Home grid, daily table filtering, and episode controls at three window widths.



## 0.3.5



- Resolve the configured download storage root before checking child paths, allowing valid Windows short paths and folder aliases without allowing redirected download directories.

- Add regression tests for normal storage, aliased storage, and refusal to remove a directory redirected outside the storage root.

- Includes the 0.3.3 UI/download changes and 0.3.4 stream-close handling. Neither earlier tag was published: Windows CI blocked them before release while the cleanup issue was investigated.



## 0.3.4



- Wait for the download output stream to close before deleting partial files after cancellation; retry transient Windows file locks during cleanup.

- Includes the chart, selection, pause/resume, and simplified-card changes listed under 0.3.3. The v0.3.3 tag remains an implementation snapshot; its release stopped at a Windows cancellation regression before publication.



## 0.3.3



- Fix the listening graph with 30 calendar-day slots, zero-activity days, date and time labels, hover values, and an empty state. One listening day is now one narrow bar.

- Add download checkboxes, Select all with partial-selection state, confirmed bulk removal, Pause all, Resume all, and clearly labeled individual pause/resume controls. Resume restarts the item from the beginning.

- Serialize download controls, await active cancellation before removal/resume, and hold the worker during bulk changes. Failed removals retain their entries; playing downloads are protected.

- Simplify Home and library resume cards with a top-right Play icon and a More actions menu. Album Play moves onto the artwork; title and creator rows stay aligned.

- Reduce listening-history row height and balance Home navigation spacing.

- Add regression coverage for chart calendars, active/queued book and episode downloads, selection/removal, and simple card layouts.



## 0.3.2



- Shrink Home album cards to a bounded 180-pixel width and keep long titles and fallback artwork compact. Sparse sections no longer expand their cards to fill the window.

- Make Home and library Continue listening cards shorter, with aligned progress and one row of accessible icon actions. Play remains visually prominent.

- Reduce collection header artwork and spacing; group Export, Edit, and Delete playlist controls together.

- Fix undersized listening-note search fields and allow long introductory copy to wrap.

- Add Electron layout coverage for long titles, sparse collections, control hit areas, and search fields at 1008, 1440, and 1920 pixels across both themes.



## 0.3.1



- Keep playlist playback actions aligned at the smallest Windows content width by showing Download as an accessible icon button there.

- Exercise that exact viewport in the desktop regression suite, independent of the runner's display size.

- Preserve the podcast index and Last.fm artwork cache across library refreshes and app restarts; invalidate the podcast index after manual status changes.

- Includes the 0.3.0 daily-listening feature set. The v0.3.0 tag is retained as the first implementation snapshot; its release workflow stopped at the small-window layout check before publication.



## 0.3.0



- Added Home with Continue Listening, recent albums, fresh episodes, and upcoming listening plans.

- Added a cross-show podcast inbox with search, ordering, status filters, pagination, and bulk completion updates.

- Added original-audio downloads with queue status, a configurable disk quota, interruption/retry handling, and native offline playback. Multi-file book timelines remain separate from chapter markers and episode identities.

- Added offline position previews and explicit server updates with a second conflict check. Offline listening-time deltas are never replayed.

- Added an always-on-top mini-player with pinning, seeking, and shared playback controls, plus a restricted IPC allowlist for that window.

- Added MPV gapless preparation for adjacent music/local tracks, smart spoken rewind, named saved queues, and queue drag-and-drop.

- Added timestamped listening notes, book bookmark title editing, device listening statistics and daily goals.

- Added local rule playlists and credential-free Media Center JSON playlist import/export for the same Navidrome server.

- Added personal backup preview/restore with source matching, schema validation and transactional writes; no credential or media import.

- Added optional Discord presence with per-media privacy switches, reconnect, speed-aware progress and pause handling. Last.fm keys are encrypted; public album artwork is cached and can be corrected per track. Application setup remains optional.

- Refreshed icon controls and main buttons, preserved themes/fonts and focus visibility, bounded long queue/track/episode rendering, and added a short-lived catalog cache.

- Added offline/timeline/privacy/backup regressions and a native daily-use Electron smoke suite. Full Feishin/ABS parity, crossfade, automatic offline conflict resolution, M3U interoperability, and public book/podcast artwork remain future work.



## 0.2.3



- Added a dedicated `npm run release:preview` command so npm on Windows cannot swallow the preview flag and publish a version accidentally.

- Retains the in-app GitHub updater introduced in 0.2.2.



## 0.2.2



- Added Settings → App updates: check GitHub stable releases, download with progress, and restart to install.

- Download and installation are explicit actions; ordinary exit never installs. Playback sessions and queues are saved before installation.

- Added restricted update IPC, retryable errors, SHA-512 verification, corrupt-download and downgrade regression checks.

- GitHub releases now include verified updater metadata and remain drafts until every asset has uploaded.

- Version 0.2.1 and earlier need one manual installer upgrade to receive the in-app updater.



## 0.2.1



- Improved control contrast, readable text, larger buttons and visible seek/volume handles.

- Aligned playlist playback actions, grouped episode status/actions into readable cards, and improved small-window layouts.

- Fixed inherited scroll positions when opening details or changing screens, stale detail requests, and stretched queue action columns.

- Added version-tagged GitHub Actions Windows builds, packaged smoke checks, source archives, SHA-256 checksums, and release publication using GitHub CLI.

- Centralized the UI/server client version on package.json.



## 0.2.0



- Navidrome albums/songs/artists/favorites/genres/recent/most-played/radio views, playlists and track selection, ordered duplicates, favorites and ratings writes.

- Audiobookshelf Continue Listening, independent episode statuses, completion/reset, library and episode sorts/search, server book bookmarks.

- Local-folder browser, cached tags/formats, embedded artwork, native playback.

- Expanded player, editable persistent queue, Listen Later plans, device history, ReplayGain, ten-band EQ, themes and optional tray behavior.

- Preserved raw playback and whole-book seeking. Listening time excludes MPV buffering; manual status writes flush active playback first.

- GPL-3.0-only licensing, user/developer/security/API documentation and expanded regression/native integration checks.



## 0.1.0



First Windows desktop preview with separate music/book/podcast domains, encrypted connections, SQLite checkpoints, native MPV, covers, browsing and sample previews.
