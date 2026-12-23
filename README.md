<div align="center">

<img src="docs/media/scantype-banner.svg" width="100%" alt="ScanType Next Generation — One switch. No limits. Free, open source, offline." />

[![Latest release](https://img.shields.io/github/v/release/SpirtWantsBetterWorld/ScanType?style=for-the-badge&color=0E877F&label=Latest%20release)](https://github.com/SpirtWantsBetterWorld/ScanType/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/SpirtWantsBetterWorld/ScanType/total?style=for-the-badge&color=157B85)](https://github.com/SpirtWantsBetterWorld/ScanType/releases)
[![Stars](https://img.shields.io/github/stars/SpirtWantsBetterWorld/ScanType?style=for-the-badge&color=E9B949)](https://github.com/SpirtWantsBetterWorld/ScanType/stargazers)
[![License](https://img.shields.io/github/license/SpirtWantsBetterWorld/ScanType?style=for-the-badge&color=0E877F)](LICENSE)

### Technology should adapt to people, not the other way around.

[**Download for Windows**](https://github.com/SpirtWantsBetterWorld/ScanType/releases/download/v2.0.0-preview.1/ScanType.exe) · [**Open the HTML edition**](https://github.com/SpirtWantsBetterWorld/ScanType/releases/download/v2.0.0-preview.1/ScanType.html) · [Release notes](https://github.com/SpirtWantsBetterWorld/ScanType/releases/tag/v2.0.0-preview.1)

[Explore features](#built-around-you) · [Get started](#three-ways-to-write) · [Privacy](#your-words-belong-to-you) · [Development](#open-development)

</div>

---

## A voice. A page. A whole world.

ScanType is a free and open-source assistive communication and creative writing environment, primarily designed for people with limited motor mobility.

The ability to write a single sentence and the freedom to write an entire book should belong to everyone. We are building ScanType to make that experience smooth, forgiving, personal, and beautiful.

> [!NOTE]
> **Verified downloadable build: Next Generation, v2.0.0-preview.1.** Webcam eye and head control are experimental. Controlled engineering tests passed, but practical webcam accuracy and accessibility validation are ongoing. [Previous stable Windows release](https://github.com/SpirtWantsBetterWorld/ScanType/releases/tag/v1.0.0-windows) remains available.

<div align="center">
<img src="docs/media/precision-sweep.png" width="100%" alt="Actual ScanType Next Generation keyboard in Coral Reef theme, with sample writing and its highlighted sweep cursor."/>
<br/><sub>Actual application • Coral Reef theme • Precision Sweep</sub>
</div>

## Three ways to write

| Interaction | How it works |
| :--- | :--- |
| **Precision Sweep** | Hold Enter to move. Release to stop. Tap Enter to confirm. Stopping is not selecting. |
| **Head Controller** <sup>Experimental · Windows</sup> | Turn your head gently to move the cursor. Return to a comfortable neutral pose to stop. Select with dwell or Enter. |
| **Eye tracking** <sup>Experimental · Windows</sup> | Local webcam gaze estimation, blink-tolerant calibration, a safe preview, and dwell or Enter confirmation. |

Traditional discrete scanning is also available. No mandatory multiple-click gestures.

## Built around you

<table>
<tr>
<td width="50%" valign="top">

### ⚡ Precision Sweep
A continuous, predictable sweep instead of an unpredictable highlight. Safety Zones prevent accidental selections, and Reverse Zones let users turn around without waiting for an entire loop.

### 📈 Adaptive Training
Optional guided exercises evaluate actual target accuracy and suggest manageable speed adjustments. The user always decides. Advanced Training is opt-in.

### ✨ Your Writing Journey
Lifetime words, milestones, achievements and personal progress celebrate expression, not competition. No streak penalties or leaderboards.

</td>
<td width="50%" valign="top">

### ✍️ ScanType Writer
A personal writing library for notes, documents and books. Chapters, search, editing menus, autosave, recovery checkpoints and local exports.

### 🔑 Dynamic ScanType ID
Your progress and supported preferences travel with you in a reversible, versioned offline code. No account, no server. Documents stay separate; encoding is not encryption.

### 🎨 Make it yours
Personalize visual themes, key shapes, sounds, scanning speed, contrast and motion. Accessibility deserves beauty.

</td>
</tr>
</table>

<table>
<tr>
<td width="50%" align="center"><img src="docs/media/writing-home.png" width="100%" alt="Actual ScanType Home menu with Notes, Books, Documents, Progress, Achievements, ID and Settings."/><br/><b>Your personal writing space</b></td>
<td width="50%" align="center"><img src="docs/media/writing-journey-demo.png" width="100%" alt="Actual Writing Journey screen with explicitly illustrative demo statistics."/><br/><b>Your progress, at your pace</b><br/><sub>Demonstration profile — illustrative statistics</sub></td>
</tr>
</table>

## Head control without specialist hardware

The experimental Windows Head Controller uses ordinary webcam facial landmarks, independent of iris or eyelid measurements. It learns three comfortable head poses: neutral, right and down.

**Move your head → move the pointer. Return to neutral → stop.**

The controller includes adjustable sensitivity, a neutral dead zone, a practice screen that cannot type letters, and selection protection during movement or lost tracking. It also supports dwell or a physical Enter switch. Eye tracking is a separate experimental option using local MediaPipe inference.

Real-world webcam accuracy varies with hardware, lighting, movement range and positioning; ScanType is not a replacement for validated specialist assistive technology.

## Get ScanType

| File | Edition |
| :--- | :--- |
| [**ScanType.exe**](https://github.com/SpirtWantsBetterWorld/ScanType/releases/download/v2.0.0-preview.1/ScanType.exe) | Portable Windows x64 application (unsigned) |
| [**ScanType.html**](https://github.com/SpirtWantsBetterWorld/ScanType/releases/download/v2.0.0-preview.1/ScanType.html) | Standalone browser edition, switch input only |
| [**ScanType.exe.sha256**](https://github.com/SpirtWantsBetterWorld/ScanType/releases/download/v2.0.0-preview.1/ScanType.exe.sha256) | File integrity verification |

Browse [all releases](https://github.com/SpirtWantsBetterWorld/ScanType/releases), including the original stable edition.

1. Open the downloaded file. Normal use requires no internet connection.
2. Hold Enter to move the Precision Sweep, release to stop, then tap to confirm.
3. Use **Menu** to reach Home, Writer, Training, Progress, ScanType ID and Settings.
4. For camera-based controls, open the Windows desktop app and select **Eye / Head Tracking**.

> [!IMPORTANT]
> The Windows executable is unsigned and has not received an independent security audit. Build-time dependency findings and practical accessibility limitations remain. A matching checksum verifies integrity, not safety. Do not feel pressured to bypass operating-system security warnings.

## Your words belong to you

<div align="center">

**No accounts. No subscriptions. No ads. No tracking. No telemetry.**

</div>

Everything is designed around local processing: writing, progress, training, preferences and camera inference. Webcam frames are never recorded or uploaded. ScanType does not require a microphone, an internet connection or an external AI service. Your local profile and document backups are separate and under your control.

## Open development

| Area | Evidence and current limitations |
| :--- | :--- |
| Precision Sweep | Deterministic model and Chromium tests passed |
| Training, milestones and identity | Automated tests and offline profile restoration passed |
| Writer | Local autosave, recovery, large-document and Windows export tests passed; some advanced editing and OS picker accessibility remain |
| Head and eye controls | Offline model inference, controlled UI and virtual-camera tests passed; physical-camera usability remains unverified |
| Windows packaging | Unpacked runtime tested; portable EXE extraction stub not independently run |

We publish what works, what was tested, and what still needs improvement. These are engineering tests, not formal accessibility certification.

- [Technical implementation & tests](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/NEXT_GENERATION.md)
- [Eye & Head Tracking](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/EYE_TRACKING.md)
- [Dynamic ID format](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/IDENTITY_FORMAT.md)
- [Security & limitations](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/SECURITY.md)

<details>
<summary><b>Build the new generation from source</b></summary>

```powershell
git clone --branch next-generation https://github.com/SpirtWantsBetterWorld/ScanType.git
cd ScanType
npm ci
npm start
npm run build
```

The Windows portable executable is generated in `dist`. Read the [build instructions](https://github.com/SpirtWantsBetterWorld/ScanType/blob/next-generation/BUILD.md). The development branch contains the new implementation; the default branch preserves the previous stable source and presents the latest build.

</details>

## We are here for the long run

ScanType is not a basic application we intend to abandon. We are committed to continuous improvement, with accessibility, reliability and user independence guiding every update.

Feedback from people who use assistive technology, caregivers and accessibility specialists is particularly welcome.

<div align="center">

[![Report a bug](https://img.shields.io/badge/Report%20a%20bug-0B6270?style=for-the-badge&logo=github&logoColor=white)](https://github.com/SpirtWantsBetterWorld/ScanType/issues/new)
[![Suggest a feature](https://img.shields.io/badge/Suggest%20a%20feature-0E877F?style=for-the-badge&logo=github&logoColor=white)](https://github.com/SpirtWantsBetterWorld/ScanType/issues/new)
[![Star ScanType](https://img.shields.io/badge/Star%20ScanType-EAB54B?style=for-the-badge&logo=github&logoColor=071B29)](https://github.com/SpirtWantsBetterWorld/ScanType)

</div>

## License

[MIT License](LICENSE) © 2026 Tuna Yaman. The bundled MediaPipe runtime and model are distributed under Apache-2.0 with included notices.

---

<div align="center">

### Every word matters.

**Your words. Your progress. Your identity. Your device.**

We ask for nothing. We believe everyone deserves a voice.

</div>
