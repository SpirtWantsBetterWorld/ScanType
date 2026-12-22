# ScanType Eye Tracking — development preview

This is a genuine local MediaPipe inference pipeline with calibrated screen gaze estimation, integrated into the existing single-switch keyboard, Smart Menu, Writer and settings. It is not yet a validated assistive eye tracker. A physical webcam and the user's gaze are required for accuracy testing. No physical camera was opened during engineering QA.

## Try on Windows

Open `ScanType Next.cmd` (or `npm.cmd start`); use **Settings → Eye Tracking → Enable Gaze Direct (camera)** or **Enable Gaze + Switch (camera)**. The model loads locally, then the app requests video only. No audio, camera recording, frame storage or uploads. A visible Camera on status and Turn camera off control are present. The first camera activation must be explicitly performed using an existing input method (one switch, mouse, OS accessibility, or initial setup assistance). After activation, calibration targets advance automatically when the user has held a stable gaze, and the rest of the interface can be operated by gaze; physical Enter in calibration cancels. A prolonged tracking loss turns the camera off. No camera auto-start. Standalone HTML remains fully functional in switch mode; gaze requires the local Windows application and bundled runtime assets.

- Gaze Direct uses a configured dwell duration, a stability gate, confidence from detected eye geometry and target hysteresis. A target cannot repeat until the user moves their gaze away. Gaze + Switch uses actual Enter release on a fresh stable target; dwell alone does not type.
- 5-, 9- and 14-point calibration, individual point retake within the active session, validation on three separate points, unstable-point retries, local device-specific model coefficient profiles. Calibration does not store images, raw facial landmarks or identifying data. Recalibrate after large viewport/camera changes, glasses or lighting shifts.
- Configurable dwell, smoothing, target tolerance, cursor visibility/size and key height/width scale. Optional gaze pause, local guided practice and separate gaze performance statistics. On long dialog pages, dwell at the top/bottom edge to scroll.
- Real face/iris estimates are processed by a local WebAssembly worker, one in-flight frame; latest-frame scheduling prevents backlog. The app uses a regular built-in or external webcam through getUserMedia and never requests a microphone. A restricted Electron protocol serves only the allowlisted bundled model/runtime files. No remote URLs at runtime, no network permissions for arbitrary origins. The MIT application remains MIT; the vendor runtime/model carry their Apache-2.0 license and notices.

## Sources and redistribution

- MediaPipe Tasks Vision SDK pinned **1.5.0**, Apache-2.0. npm integrity SHA-512: `xO/MMBsBGxJAdFMWOh4B95tPC4sP1p7qIYL3M3Is69r/h7/Vc0dfYAj4+MQRXQDG8TwwPzflgldiH/2FGrX6EQ==`.
  https://www.npmjs.com/package/@mediapipe/tasks-vision
- Google Face Landmarker 3.76 MB weights, official model binary from https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task ; SHA-256 verified `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`. License Apache-2.0 verified at https://huggingface.co/litert-community/MediaPipe-FaceLandmarker . Model documentation https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker .
- `gaze-assets/LICENSE` and `gaze-assets/NOTICE` included. Bundled assets roughly 33.6 MB. Only selected vision files and model are shipped (no other model or auxiliary trackers). No OpenCV/Python/remote service runtime.
- Public QA image source https://storage.googleapis.com/mediapipe-assets/business-person.png , used only in local QA and excluded from distribution. Test-generated Y4M is a virtual device stream made from the same public still, not a recording of the user. Run `test-gaze.cjs --unit` without this file; for actual inference and virtual-device QA, download the public image into `.gaze-assets-stage/public-test-person.png` beforehand. No automatic download in the app.

## Engineering results (2026-12-23)

- Actual Windows Electron 45.7.0, offline: real MediaPipe inference in its worker detected **478 face/iris landmarks**, non-null features. Five-frame timings: approximately 96.6 ms first, then 20.5, 20.4, 16.2, 17.1 ms. This is model processing only on the public image, not webcam-to-display latency.
- Deterministic gaze regression fit, dwell, repeated activation lock, tracking loss and switch confirmation passed. Actual UI (controlled feature inputs, not webcam gaze) selected Q and W exactly once, prevented repeated fixation and brief loss from duplicating Q, opened Smart Menu and Home, and kept direct/switch metrics distinct.
- Actual virtual webcam pipeline: permission denied before explicit enable; after explicit activation one video track and zero audio tracks, five local inference frames, visible status, calibration opened, ended track and null stream after stopping. No physical camera opened.
- Dynamic ID ST3 restores gaze-specific statistics and preferences and excludes camera calibration, faces, recordings, and documents. ST2 remains compatible. Current calibration error is a screen-normalized validation metric, not a clinically validated gaze accuracy indication.

## Release blockers

Real users and actual webcam calibration are **not yet validated**. Test low/high-resolution webcams, glasses, illumination, posture, head movement, fatigue, tracking loss, DPI/resolution, long-session reliability, calibration accuracy, end-to-end latency, accidental selection rates, and comfort. Calibration thresholds and smoothing are prototypes; do not claim infrared tracker accuracy. The first permission dialog and system file pickers may need OS-level accessibility or assistance. Local gaze results support only simple regression with head compensation, not a medical device. Advanced user-specific automatic personalization of spacing/smoothing, fuller fixation/acquisition analysis, and verified real-world usability remain. Engineering test status does not justify publication. Full packaging dependency audit remains open; see SECURITY.md. No release or remote push.


## Packaged Windows QA

Portable binary assembled locally (unsigned), 409,357,056 bytes, SHA-256 e04cd448b9e4eb5b2132017cd4ebcc930b6c85b7fa117f310f8665f9007b915e. The staged unpacked Windows executable's HTML, main/preload, model and both WASM binaries matched source byte-for-byte. Actual unpacked Electron app passed the full native document/recovery/identity check and offline model inference (478 landmarks, roughly 15.1–18.7 ms after warmup) plus deterministic gaze UI. The outer portable extraction stub was built, not independently launched. Safe recommended test entry is ScanType Next.cmd or dist/win-unpacked/ScanType.exe. Do not distribute publicly yet.

## Blink-tolerant quick calibration (2026-12-23)

Real user feedback: blinking reset the prior 1.7 s per-point hold, and validation was repeatedly difficult. Quick default now uses 5 workspace-centered calibration targets and 2 independent validation targets. The capture accumulates 360 ms of valid observations (at least 7 frames) after a short 180 ms settling interval; invalid/blink timing pauses instead of discarding captured samples. A stable majority is required; unstable observations use a bounded rolling window. The deterministic test completed a clean point in 600 ms, preserved 67% across a simulated 360 ms blink/loss, and rejected consistently low confidence. The model fits with stronger regularization of head features. If validation fails, only one calibration target is recollected, followed by two validation targets; the user is not trapped in full automatic retries. A moderately inaccurate result explicitly offers confirmation-only Gaze + Switch instead of unsafe direct dwell. New models are stored as calibration version 2; older calibration coefficients are not reused. Physical webcam confirmation is still needed.

Quick-calibration portable package rebuilt locally after the fix; current SHA-256 db78f45f502421977a9d64cb819fc3fc398370c8479f547e2747eb5f51165621. The packed HTML matches the new source byte-for-byte. The package is still unsigned and its extraction stub has not been independently launched.
