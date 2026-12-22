# Next Generation development update (2026-12-23)
Installed and ran pinned Electron 45.7.0 successfully. Chromium and Electron tests exercised offline use; no HTTP(S) renderer requests seen. Added hash-pinned inline script CSP, sandboxed preload with narrowly validated local clipboard, exports and safe-close IPC, local PDF generation in a JavaScript-disabled isolated window. No external AI, telemetry or hidden account system. Fresh full npm audit reported 9 findings (5 high, 4 moderate) involving dev/build package paths (tar, minimatch, plist). Production-only audit reported zero, not proof of runtime safety. Withhold stable release pending dependency remediation, current embedded runtime review, and complete usability validation. See NEXT_GENERATION.md.
# ScanType security review

Windows x64 portable, 1.0.0, 2026-12-16

**Hold distribution pending a supported Electron build and a fresh online audit.**

## Electron 45 upgrade attempt

On 2026-12-16 the [release index](https://releases.electronjs.org/) listed 45.7.0 as stable and 45.8.0 as building. The manifest and lockfile now pin [45.7.0](https://releases.electronjs.org/release/v45.7.0) (Chromium 156.0.8078.129, Node 24.23.0). The tarball URL and integrity came from cached npm registry metadata. The dependency ranges, engine requirements and CLI entries matched the previous package. npm validated the lockfile offline. Installed files still contain Electron 42.11.18.

The builder's node-abi recognizes Electron 45 (ABI 150). Builder 26.18.1 accepted the target but runtime download failed. Full compatibility remains unverified. Both npm and GitHub downloads returned EACCES. The fresh online npm audit failed at the bulk endpoint. The production-only audit returned zero with no production dependencies. The current full vulnerability count is unknown. No additional advisory fixes were verified. The earlier semver override remains in place. The open build dependencies below remain locked at the same versions.

ScanType.html and main.cjs are unchanged. The mock tests passed. No new executable or checksum was produced. No runtime or security control was disabled. Run the connected build and functional checks in BUILD.md before release.

## Historical audit evidence for Electron 42

The original full npm audit reported 13 vulnerabilities. A fresh npm audit failed at the registry bulk advisory endpoint. npm audit --omit=dev returned zero before and after the change. There are no production npm dependencies. Offline installation cannot establish a clean audit.

The local npm debug log from 17:55 UTC retained the registry response. Replaying its advisory IDs, ranges and severities against the lockfiles with npm 11.20.0 Arborist and cached metadata estimated 15 affected package names before and 14 after (4 high, 10 moderate). This broader reconstruction includes parent packages and does not reproduce the original count. It is not a live audit. Individual advisories and affected package counts differ. Recheck with npm ci, npm audit and npm audit --omit=dev on a connected build host. Keep the full reports and review changes before release.

## Build dependencies

| Package | Original exposure | Decision |
| --- | --- | --- |
| semver | 7.7.4 under app-builder-lib | Fixed with 7.8.6. The override only covers app-builder-lib 26.18.1 and its ~7.7.3 request. This exceeds its minor range. Remove when upstream accepts a fixed release. Copies on 5 and 6 fall outside the reported range. |
| tar | 7.5.24, high | Open. 8.0.2 clears all listed ranges, including the advisory affecting 8.0.0 and 8.0.1. Evaluate 8.1.9 with updated parents. app-builder-lib and node-gyp require 7.x. |
| minimatch | 9.0.9 and 10.2.6, moderate | Open. Evaluate 11.0.13. Both reported ranges end before 11.0.8. @electron/universal requires 9.x and app-builder-lib requires 10.x. Copies on 3 and 5 are outside these ranges. |
| glob | 7.2.3, moderate | Open. Evaluate 14.0.9, outside the reported range through 14.0.5. @electron/asar and rimraf require 7.x. A forced replacement risks breaking callback-based callers. |

Candidates come from cached registry metadata. No compatible in-range patches were found for the three open packages. Update the consumers first, then test archive extraction, file selection and portable packaging. Restrict builds to trusted inputs and isolated workers. Review npm's install-script warning for electron-winstaller 5.4.0 before allowing that script.

The reconstructed parent findings are inherited through these paths. They do not each represent a separate advisory.

- electron-builder 26.18.1 and dmg-builder 26.18.1 depend on app-builder-lib 26.18.1, which consumes tar and minimatch directly.
- app-builder-lib also uses @electron/rebuild 4.2.1 → node-gyp 12.4.0 → tar, @electron/universal 2.0.3 → minimatch, and @electron/asar 3.4.1 → glob.
- electron-builder-squirrel-windows 26.18.1 pulls in electron-winstaller 5.4.0 → temp 0.9.4 → rimraf 2.6.3 → glob. Squirrel and macOS targets are outside this portable build.

## Runtime advisories

[Electron 42.11.18](https://releases.electronjs.org/release/v42.11.18) ships Chromium 148.0.7778.280 and Node 24.19.0. This is the final unsupported 42 line. Electron is installed as a dev dependency but its binary ships. npm audit cannot establish the security of embedded Chromium, V8 or Node. The target 45.7.0 is above the 45.x fixes for the five reviewed advisories below. This does not establish that all runtime vulnerabilities are resolved.

Review of [upstream advisories](https://github.com/electron/electron/security/advisories) published after 42.11.18:

- GHSA-jr5w-w6x2-84p9, GHSA-9qg3-w338-qgj3 and GHSA-9vrx-2w5f-5mw4 were fixed in 42.11.16 (certificate blocking, custom certificate verification and popup preferences).
- GHSA-296p-m29w-w257 concerns macOS ASAR integrity only. Windows is unaffected.
- GHSA-5q23-9fhh-mfv4 concerns newer custom protocol implementations. ScanType does not use registerSource.

The local page runs sandboxed with context isolation, web security and no Node integration. Navigation and popups are denied and requests are restricted to the page and data URLs. These controls reduce exposure but cannot replace runtime updates. Repeat the offline and accessibility checks in BUILD.md after migration.

## Historical artifact verification for Electron 42.11.18 only

The mock page suite passed. The Chrome test timed out. Interactive portable behavior remains unverified. The executable is unsigned. Verify the adjacent SHA-256 file as described in BUILD.md.

The previous ScanType.exe SHA-256 is 733c160a308b918158a3c854fced51a0601931b1cf54af89480b04708f773fec. PowerShell independently verified the checksum. The cached Electron ZIP matched electron/checksums.json. The embedded version file reads 42.11.18.

7-Zip reported trailing data when reading the embedded archive inside the NSIS executable. Extraction succeeded. The portable file list and both app.asar and default_app.asar contained no installed npm dependency trees. The embedded app.asar matched the staged archive by SHA-256. It contains only package.json, main.cjs, ScanType.html, ScanType.ico and LICENSE. The last four matched source bytes. None of the affected build packages ship as installed modules. This inspection does not rule out independently vendored code inside runtime binaries.

## Registry advisories from the original audit

### minimatch

- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) moderate — minimatch has potential denial of service via globparts amplification
- [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) moderate — minimatch: minimatch.escape() output matches more or less than the literal input

### semver

- [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) moderate — node-semver has Regular Expression Denial of Service (ReDoS) in range parsing

### glob

- [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) moderate — Glob: Absolute `ignore` pattern silently bypassed when `root`/`cwd` path contains braces

### tar

- [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm) high — node-tar UnpackSync never completes sync-stream extraction after any failing entry (PEND/UNPEND imbalance)
- [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh) high — node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes name differentials and async crashes
- [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) high — node-tar parses PAX extended headers by newline-splitting instead of length-delimiting, causing record dropping and forged-field injection
- [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27) high — node-tar: Archive framing differential from PAX size still being applied to GNU/PAX meta entries via ReadEntry and related size/precedence inconsistencies
- [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p) moderate — node-tar: ReadEntry pending PAX size reapplication permits metadata-body file smuggling 
- [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) high — node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows)
- [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) high — node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath check)
- [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) high — node-tar: Symlink linkpath containment bypass via entry paths ending in '/.'
- [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) high — node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential
- [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) high — node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive symlink creates symlinks outside the extraction directory
- [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r) high — node-tar: Nested symlink target can escape node-tar extraction root
- [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) high — node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain
- [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339) high — node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5)
- [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83) high — node-tar async extraction deadlocks permanently when an entry's linkpath is a hierarchical relative of its own path
- [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) high — node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation
- [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp) high — node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping
- [GHSA-72fp-85cc-g945](https://github.com/advisories/GHSA-72fp-85cc-g945) high — node-tar crashes the process with an uncaught exception on a 4-byte zstd magic header when the Node runtime lacks native zstd
- [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9) high — node-tar PathReservations.getDirs() quadratic memory amplification via unbounded symlink linkpath depth — uncatchable OOM process kill
- [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x) high — node-tar: Decompression within the ratio limit is buffered in memory without backpressure, and zero-size entries queue without bound
- [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f) high — node-tar: Denial of service via unbounded memory allocation bypassing maxDecompressionRatio
- [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r) high — node-tar async extract: deep symlink linkpath reaches quadratic getDirs, causing uncatchable heap-exhaustion DoS
- [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325) high — node-tar: Uncapped linkpath drives quadratic getDirs in async path reservation causing uncatchable OOM DoS


