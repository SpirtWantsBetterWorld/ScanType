# ScanType Next Generation — development preview (2026-12-23)

**Status:** experimental development preview branch `next-generation`, based on the unchanged stable commit `7e46c3f`. Not a completed accessibility validation, medical device, or independently audited release. Published as an explicitly labeled preview, not a stable release.

## Run

- Standalone, open `ScanType.html` locally in a recent Chromium browser. No runtime dependencies.
- Windows developer: `npm.cmd ci`, then `npm.cmd start`. Electron 45.7.0 is pinned and verified. The development application uses a separate `%APPDATA%\ScanType-Next-Development` profile, not the stable ScanType profile. The portable test build, when present and confirmed current, is `dist\ScanType.exe`; it is unsigned.
- After editing the inline script, run `node seal-csp.cjs` to update the script hash in the Content Security Policy before browser or Electron tests.
- `npm.cmd test`: original discrete mock + 9 deterministic sweep tests + 7 progression tests. `npm.cmd run test:browser`: real Chrome and IndexedDB, structured files, profile and document reopen. `npm.cmd run test:electron`: isolated native app, PDF/DOCX, crash recovery and cross-profile identity. Tests create only their own temporary profiles.

## Implementation phases and status

| Phase | Implemented in this preview | Evidence and limitations |
|---|---|---|
| 1. Precision | Hold-to-move, release-to-stop, separate short confirmation, configurable 180–700 ms threshold, deterministic event-time motion and repeat/blur cancellation; serpentine cached geometry, ordinary gaps and 7 narrow reverse zones on QWERTY; region-aware 0.75 speed multiplier; Smart Menu, legacy mode, pause | Nine model tests + headless Chromium actual page. Mathematical paths match 30/60/144/240 simulated refresh rates; no physical 240 Hz or switch timing study. |
| 2. Training | Optional guided sequence, measured target accuracy, configurable 25/50/100/150 target-character intervals, two stable intervals before increase, explicit consent and cooldown, adjustable speed and prior comfortable speed, personal goal/voluntary completion, Advanced opt-in, 2.5% advanced increase | Model thresholds and whole-profile persistence tested, no clinical claims. Full guided end-to-end menu/hardware usability needs human QA. |
| 3. Progress | Lifetime authored words/characters, active time, best WPM, daily bins, noncompetitive achievements/word progression, optional collection, general literary comparisons, dashboard and popups | Model tests for Unicode segmentation, duplicate counting and multi-unlock. General literary comparisons only, no invented counts of named books. Free writing does not infer intent from Backspace. |
| 4. Identity | ST2 binary LEB128 + flags + Crockford Base32 + CRC32, version/range/alphabet/checksum validation, preview/confirmation and backup, local clipboard/file/manual input | 109-character sample code (length varies with data), independent decoding and fresh Electron profile restored 5,000 words, 1.50x, theme and achievement. Documents stay separate. No claims of encryption or online sync. |
| 5. Writer | Home; notes, documents, books and independent chapter records; title search/rename, chapter order, recently deleted notes/documents; accessible editing menu (character, word, line, start/end, selections, undo/redo, find and replace-selection), focus mode, verified-local voice filtering; IndexedDB revisions, backup import copies, local TXT/DOCX, Windows PDF | 360,000-character chapter and second chapter saved/reopened; quota error visible and retry successful; standalone DOCX content and native PDF/DOCX created; forced exit recovered committed note and portable profile. Standalone PDF and OS file-picker accessibility not complete. |
| 6. Polish | Existing themes/shapes/sounds, selection contrast/trail/reduced-motion, existing discrete mode, English menus, no remote dependencies; CSS and visual screenshot checked | Further human testing and release audit are required. Not all 90 requested acceptance criteria verified. |

## Reliability and accounting policy

- Only newly appended, newly authored text tokens completed by a delimiter are credited as lifetime words. Edits, imports, paste, reopen, Undo/Redo and previously traversed append frontiers are excluded; this conservative policy can undercount corrections, mid-document new words, and a final undelimited word. The separate document count uses Intl.Segmenter (Unicode regex fallback). This is a prototype policy, not a comprehensive linguistic or assistive-technology benchmark.
- Word/character counters, training and preferences live in a single profile; a bounded small profile cache plus an IndexedDB transaction snapshot protect against abrupt exit. Current saved profile revision takes precedence; up-to-date ID is serialized on demand. Documents, chapter text, local revisions and write accounting are separate. A checksum is not encryption or authentication.
- The document queue debounces writes 160 ms, serializes transactions, marks Saved only after successful commit and exposes storage failure; Electron's normal close waits for pending commits. Unexpected process termination can still lose uncommitted recent edits; storage hardware failure, quota, browser eviction and power-loss cases are not guaranteed. Preserve local exports.
- A worker calculates larger document word counts; revisions retain up to five checkpoints with a 5-minute spacing for prior text up to 4 million characters. Each document/chapter limit is 20 million UTF-16 code units, and project import is capped at 50 MiB for safety. No cloud storage or telemetry. Browser permission and native picker restrictions may require an accessible system file picker; clipboard/manual alternatives exist for identity. Windows exports use a local folder, not a service.
- Everyday library navigation lists pages of 20. Writer is plain text; DOCX is minimal Unicode paragraphs and PDF uses system fonts. Advanced layout/formatting, paragraph-level navigation, book deletion/recovery workflow, complete chapter-deletion library navigation, accessible file chooser replacement, reliable offline speech testing with installed voices, and assistive switch usability studies remain release work. Native file imports depend on platform file-picker accessibility. No macOS/Linux runtime verification.

## Measured development tests

- Baseline mock: PASS; deterministic models: **16/16 PASS**.
- Actual headless Chrome default QWERTY: 7 reverse zones; hold/release not typing, short tap confirms; reverse confirm, safety stop, Smart Menu, Settings and return. Network emulated offline; no HTTP(S) page request observed.
- 360,000 characters / 72,000 words test chapter: worker word count about 17.5 ms; save about 72.5 ms in one measured run. Synthetic in-renderer confirmation processing p95 about 0.30 ms, mean 0.19 ms (not physical latency, display FPS or accessibility benchmark).
- Actual Windows Electron 45.7.0: context isolation, no renderer require/process, offline test passed; produced 19,215-byte PDF and 1,328-byte DOCX, validated PDF header and DOCX Unicode text. Visually checked the HTML keyboard screenshot. Force-terminated the isolated QA app after transaction commit, reopened and recovered exact note, 5,000 words, and 1.50x. Second fresh local profile restored those portable values, reef theme, achievement and backup; the private note did not transfer. No HTTP(S) renderer requests observed.
- Online audit 2026-12-23: `npm audit --omit=dev`: 0 reported, there are no production npm dependencies. Full audit: **9 (5 high, 4 moderate)** in packaging/dev dependency paths involving tar, minimatch and plist; do not run blind `npm audit fix --force`. No independent security audit. Resolve build dependencies, rerun full audit and verify embedded packaged runtime before release.

## Remaining release validation

Run real users' single-switch accessibility and fatigue evaluations; complete all 90 acceptance criteria including focus/window/missing event, sequential actual guided dialogs and preferences, reverse boundary/resize, large novel performance, offline/export/backup edge cases, complete navigation and recovery paths. Measure real frame pacing, CPU/RAM and actual switch-to-display delay; compare effective WPM/accuracy only with user consent. Review current advisories and local read-aloud availability. Stable release requires further validation.

See IDENTITY_FORMAT.md for portable format and SECURITY.md for baseline findings.


## Eye tracking development extension

See [EYE_TRACKING.md](EYE_TRACKING.md) for model provenance, actual offline inference, controlled UI tests, virtual camera permission testing, ST3 ID extension and physical webcam validation blockers. The runtime includes local MediaPipe assets; the original stable version remains available.

Local final Windows build was assembled including the gaze assets; see EYE_TRACKING.md for the package hash and unpacked runtime tests. The outer portable stub is unsigned and remains a development artifact. The original stable application and remote main branch were not modified.
