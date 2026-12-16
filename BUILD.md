# ScanType 1.0.0 for Windows x64

## Upgrade status on 2026-12-16

The manifest and lockfile target Electron 45.7.0 and lock electron-builder
26.18.1. The builder accepted the explicit 45.7.0 target and completed the
native dependency step. The npm tarball and GitHub runtime downloads failed
with EACCES. Only Electron 42.11.18 was installed and cached. The existing
dist files belong to that old release. Do not distribute them as Electron 45.
The mock test and main process syntax check passed. Packaging, launch,
feature tests and checksum generation for Electron 45 remain pending.
Use a clean checkout without prior build output on a connected Windows host.
The start and build scripts check the installed version against both manifests.
The checksum script checks the staged runtime version before writing.

## Build

Use a standard Windows x64 account, Node.js 24 LTS with npm, and PowerShell.
Work in a writable folder. The initial build needs access to the npm registry
and GitHub release downloads for Electron and electron-builder tools including
NSIS. End users need neither Node.js nor a network connection.

Open PowerShell in the folder containing package.json. Use a clean environment
without signing credentials, including CSC_LINK or WIN_CSC_LINK.

```powershell
$ErrorActionPreference = 'Stop'
$env:CSC_IDENTITY_AUTO_DISCOVERY = 'false'
npm.cmd ci
if ($LASTEXITCODE) { throw 'Dependency installation failed' }
node verify-electron.cjs
if ($LASTEXITCODE) { throw 'Electron version mismatch' }
npm.cmd audit
$fullAudit = $LASTEXITCODE
npm.cmd audit --omit=dev
$productionAudit = $LASTEXITCODE
Write-Host "Audit exit codes (full, production) $fullAudit, $productionAudit"
# Review both reports and any endpoint failures before distribution.
node test-page.cjs --mock
if ($LASTEXITCODE) { throw 'Page logic test failed' }
npm.cmd run build
if ($LASTEXITCODE) { throw 'Portable build failed' }
```

Keep package-lock.json with the source. Review resolved dependency versions and security advisories
before distributing. To preview locally use npm.cmd start. The multi-size
icon is included and can be regenerated with node icon.cjs.

The portable target embeds the app and Electron runtime in dist\ScanType.exe.
It extracts runtime files to temporary storage on launch. The executable
uses the current user's privileges. Keep resource editing enabled for the
icon and version metadata. No certificate is supplied. No updater is included.

## Verify the release

```powershell
$file = '.\dist\ScanType.exe'
$expected = (Get-Content "$file.sha256" -Raw).Split(' ')[0]
if ((Get-FileHash $file -Algorithm SHA256).Hash -ne $expected) { throw 'Hash mismatch' }
if ((Get-AuthenticodeSignature $file).Status -ne 'NotSigned') { throw 'Check signing status' }
(Get-Item $file).VersionInfo | Format-List ProductName,ProductVersion,FileVersion
```

Distribute ScanType.exe and ScanType.exe.sha256 together. Disclose that
the executable is unsigned. Leave SmartScreen and antivirus enabled.
A checksum verifies file integrity and does not authenticate the publisher.
Retain the MIT license and applicable Electron and Chromium notices.

## Functional checks

Run node test-page.cjs with Chrome installed, or pass the path to chrome.exe
as its first argument. It tests a temporary copy in a separate profile.
The --mock option instead uses simulated DOM, storage and timers in Node.
Neither mode tests the packaged runtime.

1. On a standard Windows x64 account, disconnect the network and launch
   dist\ScanType.exe from a folder containing only that file. Check the icon,
   title, absence of a menu, and layout against ScanType.html at matching sizes.
2. Check forward scanning, wraparound, Backspace reversal, pause and resume.
   Tap Enter near a transition and confirm the highlighted key stays locked.
   Hold Enter for one second to open and close settings. Check Backspace,
   Escape, Done, focus loss during a hold, and minimization and restoration.
3. Test clicks and Enter selection, Caps, both layouts, punctuation, spaces,
   line breaks, manual input, selection replacement, Unicode deletion, undo
   and Copy followed by paste in a text editor.
4. Try every speed, theme, key shape and sound including silent mode.
   Check snow animation and its toggle, settings scanning and sound previews.
5. Change all preferences, exit fully, move the executable and reopen it.
   Preferences use Electron local storage under %APPDATA%\ScanType for the
   same Windows user. Existing browser profiles are separate. The original
   page does not persist typed text.
6. Check Windows Resource Monitor for unexpected ScanType network activity.
   Repeat the launch with no development files present.
