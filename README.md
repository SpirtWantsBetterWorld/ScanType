> **Next Generation development branch (unreleased):** See [NEXT_GENERATION.md](NEXT_GENERATION.md) for verified behavior, testing, and open release issues. [ST2 portable identity format](IDENTITY_FORMAT.md) documents offline recovery. The original stable release links below have not been updated.
<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:07351f,100:238549&height=280&section=header&text=ScanType&fontSize=75&fontColor=ffffff&fontAlignY=35&desc=Accessibility%20without%20barriers.&descSize=20&descAlignY=57" width="100%" alt="ScanType — Accessibility without barriers."/>
<p>
<a href="LICENSE"><img src="https://img.shields.io/github/license/SpirtWantsBetterWorld/ScanType?style=for-the-badge&color=238549" alt="MIT License"/></a>
<a href="https://github.com/SpirtWantsBetterWorld/ScanType/releases/latest"><img src="https://img.shields.io/github/v/release/SpirtWantsBetterWorld/ScanType?style=for-the-badge" alt="Latest release"/></a>
<a href="https://github.com/SpirtWantsBetterWorld/ScanType/releases"><img src="https://img.shields.io/github/downloads/SpirtWantsBetterWorld/ScanType/total?style=for-the-badge&color=238549" alt="Total downloads"/></a>
<a href="https://github.com/SpirtWantsBetterWorld/ScanType/stargazers"><img src="https://img.shields.io/github/stars/SpirtWantsBetterWorld/ScanType?style=for-the-badge&color=gold" alt="GitHub stars"/></a>
</p>
<h3>Technology should adapt to people, not the other way around.</h3>
<p><b>Free · Open Source · Private · Offline</b></p>
<p>
<a href="https://github.com/SpirtWantsBetterWorld/ScanType/releases/latest/download/ScanType.exe"><img src="https://img.shields.io/badge/Download-Windows-238549?style=for-the-badge&logo=windows&logoColor=white" alt="Download Windows Edition"/></a>
<a href="https://github.com/SpirtWantsBetterWorld/ScanType/releases/latest/download/ScanType.html"><img src="https://img.shields.io/badge/Download-HTML-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="Download HTML Edition"/></a>
</p>
<p><a href="#features">Features</a> · <a href="#usage">Usage</a> · <a href="#security--transparency">Security</a> · <a href="#roadmap">Roadmap</a> · <a href="#contributing">Contributing</a></p>
</div>

---

## About ScanType

ScanType is a free and open-source scanning keyboard designed to help people with limited mobility communicate using minimal physical input. Our goal is to make assistive technology accessible, customizable and enjoyable without expensive hardware, subscriptions or mandatory internet connections.

**Accessibility should be available to everyone.**
## Preview
<img width="1919" height="1079" alt="ScanType 1 0 0" src="https://github.com/user-attachments/assets/a4a574f7-f019-4ce4-ab18-fe2e3cf03a54" />

## Features

| Feature | Status |
|---|---|
| Single-switch text entry | ✅ Available |
| Automatic keyboard scanning | ✅ Available |
| Forward and backward scanning | ✅ Available |
| Adjustable scanning speeds | ✅ Available |
| Customizable visual themes and key shapes | ✅ Available |
| Sound effects and silent mode | ✅ Available |
| Undo and clipboard support | ✅ Available |
| Locally saved preferences | ✅ Available |
| Offline functionality | ✅ Available |
| Portable Windows application | ✅ Available |
| Complete single-switch navigation | Planned |
| Multilingual keyboard layouts | Planned |
| Text-to-speech | Planned |
| Eye tracking | Research goal |

## Personalization

| Theme | Description |
|---|---|
| Christmas & New Year | Festive lights and falling snow |
| Neon Coast | Vibrant sunset and retro atmosphere |
| Star Garden | Space-inspired visual experience |
| Coral Reef | Underwater-inspired environment |

- 4 visual themes and 6 keyboard button shapes
- 5 locally generated sound effects and silent mode
- 8 scanning speeds, ranging from 0.5 to 8 seconds
- Reduced-motion support and locally saved preferences

## Usage

Download `ScanType.exe` for Windows x64 or `ScanType.html` for use in a modern browser from [GitHub Releases](https://github.com/SpirtWantsBetterWorld/ScanType/releases/latest). Open the downloaded file. No installation or internet connection is required during normal use. The HTML edition has no external dependencies.

| Input | Action |
|---|---|
| Enter | Select highlighted key |
| Hold Enter for 1 second | Open or close settings |
| Backspace | Reverse scanning direction |
| Mouse or touch | Direct selection |

> [!NOTE]
> The current release supports single-switch text entry, but reversing direction and some secondary functions require additional input. Complete single-switch navigation is a priority.

## How It Works

<p align="center"><img src="how-it-works.svg" width="100%" alt="Automatic scanning highlights a key; pressing Enter selects it and updates the message."/></p>

ScanType automatically highlights keyboard buttons one at a time. Press Enter to select the highlighted button and compose your message.

## Privacy

ScanType is designed to process user input locally.

- No advertisements, analytics, telemetry or user tracking
- No mandatory accounts
- No transmission or cloud storage of typed messages
- Preferences stored locally

**Your words belong to you.**

## Security & Transparency

> [!IMPORTANT]
> The Windows executable is not digitally signed. Windows SmartScreen or other security software may display a warning. If you are uncomfortable running unsigned software, use the HTML edition instead. Do not feel pressured to bypass security warnings.

<details>
<summary><b>Security information</b></summary>

Source code, dependency configuration, build instructions and SHA-256 checksums are publicly available. Some known build-time dependency vulnerabilities remain unresolved; see [SECURITY.md](SECURITY.md) for findings and limitations. The application has undergone local testing and checksum verification, but not an independent security audit. A checksum verifies file integrity, not safety.

</details>

<details>
<summary><b>Build from source</b></summary>

```bash
git clone https://github.com/SpirtWantsBetterWorld/ScanType.git
cd ScanType
npm ci
npm run build
```

See [BUILD.md](BUILD.md) for complete requirements. The executable is generated in `dist`.

</details>

<details>
<summary><b>Verify the executable</b></summary>

```powershell
Get-FileHash .\ScanType.exe -Algorithm SHA256
```

Compare the hash against the checksum supplied with the corresponding release.

</details>

[Build instructions](BUILD.md) · [Security documentation](SECURITY.md) · [MIT License](LICENSE)

---

## Roadmap

<p align="center"><img src="roadmap.svg" width="100%" alt="Foundation released; accessibility next; communication planned; hands-free input research."/></p>

<details>
<summary><b>✅ Phase 1 — Foundation</b></summary>

- [x] Automatic scanning keyboard
- [x] Adjustable scanning speed
- [x] Custom visual themes, key shapes and sounds
- [x] Offline HTML edition
- [x] Portable Windows edition
- [x] Public source code and build documentation
- [x] SHA-256 verification

</details>

<details open>
<summary><b>Phase 2 — True Single-Switch Accessibility</b></summary>

- [ ] Complete single-switch navigation
- [ ] Customizable input controls
- [ ] Single-switch copy, undo and direction control
- [ ] Adjustable gesture timing
- [ ] External accessibility switch support
- [ ] Row-column scanning
- [ ] Adjustable keyboard and font sizes
- [ ] High-contrast mode
- [ ] Improved screen reader compatibility

</details>

<details>
<summary><b>Phase 3 — Communication</b></summary>

- [ ] Text-to-speech
- [ ] Offline word prediction and completion
- [ ] Multilingual keyboard layouts (Turkish, French, German)
- [ ] Custom vocabulary and quick communication phrases
- [ ] Text file export

</details>

<details>
<summary><b>Phase 4 — Personalization</b></summary>

- [ ] Additional visual themes and dark mode
- [ ] Custom color palettes and sound effects
- [ ] Custom keyboard layouts
- [ ] Import and export of preferences

</details>

<details>
<summary><b>Phase 5 — Advanced Accessibility</b></summary>

- [ ] Eye tracking
- [ ] Camera-based head tracking
- [ ] Blink-to-select and facial gesture recognition
- [ ] Adaptive scanning speed
- [ ] Alternative hands-free input methods
- [ ] System-wide keyboard integration

</details>

<details>
<summary><b>Phase 6 — Platform Expansion</b></summary>

- [ ] macOS and Linux applications
- [ ] Improved mobile and tablet support
- [ ] Progressive Web App

</details>

<details>
<summary><b>Security & Reliability</b></summary>

- [ ] Independent security review
- [ ] Digital code signing
- [ ] Expanded automated testing
- [ ] Dependency security improvements
- [ ] Accessibility testing with real users
- [ ] Cross-platform compatibility testing

</details>

All planned features are subject to feasibility, development and testing. Future camera-based features will aim to process images locally without transmitting camera footage to external servers.

## Technology

<p align="center">
<img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5"/>
<img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3"/>
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
<img src="https://img.shields.io/badge/Electron-47848F?style=for-the-badge&logo=electron&logoColor=white" alt="Electron"/>
<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"/>
</p>

## Accessibility Statement

ScanType aims to reduce physical barriers to digital communication. It has not undergone formal accessibility certification or clinical validation. Feedback from people with disabilities, caregivers and assistive technology specialists is especially welcome.

## Contributing

Everyone is welcome to contribute through bug reports, accessibility feedback, translations, documentation, testing and pull requests. You do not need to be a developer to contribute.

<p align="center">
<a href="https://github.com/SpirtWantsBetterWorld/ScanType/issues/new"><img src="https://img.shields.io/badge/Report_a_Bug-DC3545?style=for-the-badge&logo=github&logoColor=white" alt="Report a bug"/></a>
<a href="https://github.com/SpirtWantsBetterWorld/ScanType/issues/new"><img src="https://img.shields.io/badge/Suggest_a_Feature-238549?style=for-the-badge&logo=github&logoColor=white" alt="Suggest a feature"/></a>
<a href="https://github.com/SpirtWantsBetterWorld/ScanType/fork"><img src="https://img.shields.io/badge/Fork_Project-354B65?style=for-the-badge&logo=github&logoColor=white" alt="Fork project"/></a>
</p>

## Project Statistics

<p align="center">
<img src="https://img.shields.io/github/stars/SpirtWantsBetterWorld/ScanType?style=for-the-badge&color=gold" alt="Stars"/>
<img src="https://img.shields.io/github/forks/SpirtWantsBetterWorld/ScanType?style=for-the-badge" alt="Forks"/>
<img src="https://img.shields.io/github/issues/SpirtWantsBetterWorld/ScanType?style=for-the-badge" alt="Issues"/>
<img src="https://img.shields.io/github/contributors/SpirtWantsBetterWorld/ScanType?style=for-the-badge" alt="Contributors"/>
<img src="https://img.shields.io/github/last-commit/SpirtWantsBetterWorld/ScanType?style=for-the-badge" alt="Last commit"/>
<img src="https://img.shields.io/github/repo-size/SpirtWantsBetterWorld/ScanType?style=for-the-badge" alt="Repository size"/>
</p>

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=SpirtWantsBetterWorld/ScanType&type=Date)](https://star-history.com/#SpirtWantsBetterWorld/ScanType&Date)

## Our Commitment

| Free | Open Source | Private |
|---|---|---|
| No subscriptions or paid accessibility features | Public source code and community contributions | Local processing, no tracking |
| **Transparent** | **Offline** | **Accessible** |
| Public security findings and build instructions | No mandatory internet or accounts | Continuous accessibility improvement |

**Accessibility should never be locked behind a paywall.**

## License

Released under the [MIT License](LICENSE). You are free to use, modify and distribute the software in accordance with its terms.

---

<div align="center">
<h2>Always free. Always open-source.</h2>
<p>Developed by <b>Tuna Yaman</b></p>
<p>Copyright © 2026 Tuna Yaman.</p>
<p>If you believe in this project, consider giving it a star.</p>
<h3>ScanType — Accessibility without barriers.</h3>
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:07351f,100:238549&height=120&section=footer" width="100%" alt=""/>
</div>
