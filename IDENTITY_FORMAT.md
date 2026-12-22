# ST2 Dynamic ScanType ID — format v2

ST2 is reversible local progress, not an account or encrypted secret. No server is involved. On import, decode and validate, preview the comparison, then require replacement confirmation and back up the current profile. Documents, notes, names, precise location, device data and daily history are never included.

Text: `ST2-` followed by groups of up to five Crockford Base32 symbols (alphabet 0123456789ABCDEFGHJKMNPQRSTVWXYZ). Accept lowercase and O→0, I/L→1; hyphens and whitespace may be removed after the prefix. Limit input to 1024 characters. Trailing padding bits must be zero.

Binary:
1. Version byte 2.
2. Unsigned canonical LEB128 fields, in order: words, characters, active milliseconds, notes created, documents created, books created, chapters created, best WPM ×100.
3. Start, current, previous and target velocity ×10,000 (positive 0.1–10x).
4. Interval, correct, attempts, intervals, accepted changes, streak, cooldown, guided cursor, advanced intervals.
5. Standard status and advanced status, enum paused=0, active=1, completed=2.
6. Flags: collect statistics bit 0, achievement popups bit 1, training notifications bit 2.
7. Achievement bitfield: ordered word thresholds 1/50/100/500/1000/5000/10000/25000/50000/100000/250000/500000/1000000, then training-first, training-comfort, training-flash, advanced-first, first-note, first-document, first-book, first-chapter.
8. Preference enumerations in exact order in `ID_PREFS` in ScanType.html: mode, threshold, safety, reverse, trail, contrast, reduced, speed, theme, shape, sound, snow. Zero means not encoded; values 1..N index the corresponding ordered list.
9. CRC-32 IEEE over all preceding bytes, little-endian 4-byte integer.

Compact serialization quantizes speed to 4 decimals and best WPM to 2. Local daily activity and document accounting are not portable. Missing optional preferences preserve the local settings. Old IDs are snapshots; replacement may lose newer portable progress but never deletes documents. No merge or automatic synchronization. Codes are not secret: anyone who obtains one can decode or change statistics and recalculate CRC. Future versions must maintain this decoder. Tests in test-progress.cjs run without network.

Project backup: UTF-8 JSON format `scantype-project` version 1, array of meta/content records, separate from ID. Import validates fields and remaps IDs and chapter parents, then stores new copies transactionally. Private writing remains in the project file; import never increments lifetime counters.


## ST3 extension (gaze, development)

ST3 uses prefix ST3-, version byte 3, same fields as ST2, then appends gaze direct and gaze switch counters (characters, words, selections, correct, attempts, intervals, streak, fixationMs, intervalCorrect, intervalAttempts, cooldown, acquisitionMs, acquisitions, validationErrorPPM) in that order for each mode, followed by dwell milliseconds, smoothing x1000, target tolerance px, cursor flag, cursor size px, target scale x100. All unsigned canonical LEB128. The achievement bitfield appends gaze-first-direct, gaze-first-switch, gaze-training-direct, gaze-training-switch. CRC32 follows the extension. ST2 codes decode with default gaze values; unchanged legacy profiles still encode ST2. Calibration coefficients, device identifiers and camera imagery never enter either code.\n