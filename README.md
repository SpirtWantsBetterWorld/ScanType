# ScanType — Next Generation

**One switch. No limits.**  
*Your words. Your progress. Your identity. Your device.*

ScanType is a free, open-source assistive writing environment for people with limited motor mobility. We believe communication is a right, not a transaction. We want people to choose ScanType for its experience, not because it is free.

> **Latest public build — v2.0.0-preview.1.** The new keyboard, writing library and portable profile are implemented and tested in controlled environments. Webcam eye and head tracking are experimental and need real-world accessibility testing. The existing production 1.0.0 release remains available; the camera features are experimental.

 > The default branch retains the previous stable source. The new release source is available on the [next-generation branch](https://github.com/SpirtWantsBetterWorld/ScanType/tree/next-generation).

## Download

| Edition | Download |
|---|---|
| Windows x64 Next Generation (portable EXE, unsigned) | [ScanType.exe](https://github.com/SpirtWantsBetterWorld/ScanType/releases/download/v2.0.0-preview.1/ScanType.exe) |
| Standalone HTML (switch input, no camera features) | [ScanType.html](https://github.com/SpirtWantsBetterWorld/ScanType/releases/download/v2.0.0-preview.1/ScanType.html) |
| Integrity verification | [SHA-256 checksum](https://github.com/SpirtWantsBetterWorld/ScanType/releases/download/v2.0.0-preview.1/ScanType.exe.sha256) |
| Previous stable version | [ScanType v1.0.0 Windows](https://github.com/SpirtWantsBetterWorld/ScanType/releases/tag/v1.0.0-windows) |

[Release notes and all files](https://github.com/SpirtWantsBetterWorld/ScanType/releases/tag/v2.0.0-preview.1)

## A writing experience built around you

- **Precision Sweep:** hold Enter to move the sweep, release to stop, tap Enter to confirm. Stopping is not selecting. Safety Zones prevent accidental selection; Reverse Zones let users turn around without a second switch. Traditional discrete scanning remains available.
- **Adaptive Training:** optional guided exercises, measured target accuracy, consensual scanning-speed suggestions, personal completion targets and Advanced Training.
- **Your Writing Journey:** local lifetime words, characters, writing time, milestones and achievements without leaderboards or streak penalties.
- **Dynamic ScanType ID:** portable, versioned, offline progress and preferences. No account or server. Identity codes do not include private documents and are encoded, not encrypted.
- **ScanType Writer:** local notes, documents and books with chapters, editing menus, autosave, recoverable checkpoints and exports. TXT and DOCX export locally; desktop PDF export is available on Windows. Some advanced editing and native file-picker accessibility remain incomplete.
- **Head Controller (experimental, Windows):** three comfortable head poses (neutral, right, down) calibrate a relative pointer. Small head movements steer the cursor; returning to neutral stops it. Adjustable sensitivity and dead zone, a safe practice screen, dwell and optional Enter confirmation. No iris landmarks required.
- **Gaze tracking (experimental, Windows):** optional local webcam landmark inference, blink-tolerant calibration, a non-typing calibration preview, adaptive cursor stabilization and dwell or switch confirmation. Webcam accuracy varies; dedicated infrared tracker accuracy is not claimed.
- **Personalization:** themes, key shapes, sounds and reduced-motion choices, retained from the original ScanType.

## Get started

1. Download the Windows portable executable, or open the standalone HTML file in a recent Chromium browser.
2. In Precision Sweep, **hold Enter → release to stop → tap Enter to confirm**.
3. Select **Menu** to access Home, Writer, My Progress, Training, ScanType ID or Settings.
4. For head control in the desktop app, open **Eye / Head Tracking → Head Controller (dwell)**. Follow three short pose prompts. Try moving the pointer in the practice screen; return to neutral to stop it. Use Head Controller + Switch to confirm with Enter instead.

## Your privacy comes first

- No payments, subscriptions, ads, accounts, email registration or personal information required.
- No analytics, tracking, automatic crash uploads or external AI services.
- Normal use is offline. Documents, training, statistics and settings stay local.
- Webcam processing starts only after explicit enable; camera frames are processed by the bundled MediaPipe runtime locally, not recorded or uploaded. No microphone requested.
- Portable identity and document backups are separate. Keep a local backup of important work.

## Engineering and testing

| System | Status |
|---|---|
| Deterministic sweep, reverse/safety zones, input classification | Automated and Chromium tests passed |
| Guided training, statistics, milestones, portable ID | Automated and offline restoration tests passed |
| Writer, local autosave, recovery, document export | Tested in Windows Electron and Chromium; limitations documented |
| Head Controller | Synthetic movement, neutral-stop, UI navigation and virtual camera tests passed; real webcam comfort and performance not yet validated |
| Eye tracking | Actual local MediaPipe inference and controlled UI tests passed; real-world accuracy not yet validated |
| Windows packaging | Unpacked packaged runtime tested; portable extraction stub unsigned and not independently run |

These are development tests, not formal accessibility certification. See [implementation details](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/NEXT_GENERATION.md), [eye and head tracking documentation](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/EYE_TRACKING.md), [portable identity format](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/IDENTITY_FORMAT.md) and [security findings](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/SECURITY.md).

## Build from source

```powershell
git clone --branch next-generation https://github.com/SpirtWantsBetterWorld/ScanType.git
cd ScanType
npm ci
npm start
npm run build
```

Build instructions: [BUILD.md](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/BUILD.md). The unsigned Windows portable executable is generated in `dist`. Compare its SHA-256 with the release checksum; a matching checksum establishes integrity, not safety. The application is not independently security-audited, and build-time dependency findings remain open. Do not feel pressured to bypass operating-system security warnings.

## Our commitment

We are not building a basic application and abandoning it. ScanType is an ongoing effort to improve accessibility, reliability, privacy and independent communication. Feedback from people who use assistive technology is especially valuable.

[Report a bug or suggest a feature](https://github.com/SpirtWantsBetterWorld/ScanType/issues/new) · [Source code](https://github.com/SpirtWantsBetterWorld/ScanType) · [MIT License](LICENSE)

ScanType is MIT-licensed; the bundled MediaPipe runtime and model are distributed under Apache-2.0 with their included notices.

**Every word matters.** We ask for nothing. We believe everyone deserves a voice.
