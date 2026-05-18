# YouTube DJ Mixer Userscript

A Tampermonkey userscript that turns YouTube tabs into a browser-based two-deck DJ mixer.

The mixer opens a separate control tab and controls two normal YouTube video tabs as Deck A and Deck B. It supports TXT-based DJ sets, automatic BPM sync, crossfader automation, cue points, loops, drop transitions, beat loops and beat juggling.

This project is not affiliated with YouTube, Google or Tampermonkey.

## Features

- Two-deck YouTube mixer
- Deck A and Deck B as real YouTube tabs
- Separate mixer tab with large controls
- Mini video preview using YouTube thumbnails
- Play, pause, stop and seek controls
- Crossfader with automatic movement
- Master volume
- Per-deck volume
- Pitch / playback speed control
- BPM display
- Manual BPM tap
- Automatic BPM sync before AutoMix transitions
- Cue points H, J and K
- Loop start / loop end
- Beat loops: 1, 2, 4 and 8 beats
- TXT DJ set import
- Scripted AutoMix
- Transition buttons:
  - AUTO
  - LONG
  - SMOOTH
  - SHORT
  - CUT
  - DROP
  - JUGGLE
  - JUGGLE 4
  - JUGGLE 8
  - JUGGLE 16
- Previous transition
- Next transition
- Drop mix
- Beat juggling
- Instrument, vocal and energy metadata display from TXT files
- Loudness and gain metadata support for better level planning

## Important Limitations

This is a browser userscript, not a professional DJ audio engine.

The script can control YouTube playback, volume, pitch, time position and tabs. It cannot fully analyze YouTube audio like professional DJ software.

The following values should be prepared inside the TXT set file:

- BPM
- Start point
- Fader point
- Drop point
- Cue points
- Vocal level
- Instrument tags
- Loudness / gain values
- Beat-juggling points

Real stem separation, true vocal removal, real-time spectral analysis and perfect beatgrid detection are not available in this userscript.

## Installation

See [INSTALL.md](INSTALL.md).

## TXT DJ Set Format

See [DJ_SET_FORMAT.md](DJ_SET_FORMAT.md).

## Quick Start

1. Install Tampermonkey in Microsoft Edge.
2. Create a new Tampermonkey userscript.
3. Paste the full code from `youtube-dj-mixer.user.js`.
4. Save the script.
5. Open YouTube.
6. Open any YouTube music video.
7. Click `DJ MIXER TAB`.
8. Open or load Deck A and Deck B.
9. Import a TXT DJ set or control both decks manually.

## Recommended Repository Structure

```text
youtube-dj-mixer-userscript/
|-- README.md
|-- INSTALL.md
|-- DJ_SET_FORMAT.md
|-- CHANGELOG.md
|-- LICENSE
|-- youtube-dj-mixer.user.js
`-- examples/
    |-- minimal-set.txt
    `-- smart-set.txt
```

## Controls

| Key | Action |
|---|---|
| `M` | Open mixer tab on normal YouTube pages |
| `1` | Select Deck A |
| `2` | Select Deck B |
| `Q` | Play/Pause Deck A |
| `W` | Play/Pause Deck B |
| `Left Arrow` | Seek active deck -10 seconds |
| `Right Arrow` | Seek active deck +10 seconds |
| `Shift + Left Arrow` | Seek active deck -1 second |
| `Shift + Right Arrow` | Seek active deck +1 second |
| `S` | Set loop start |
| `E` | Set loop end |
| `L` | Toggle loop |
| `R` | Reset loop |
| `H` | Jump to Cue H |
| `J` | Jump to Cue J |
| `K` | Jump to Cue K |
| `Shift + H` | Set Cue H |
| `Shift + J` | Set Cue J |
| `Shift + K` | Set Cue K |
| `B` | Tap BPM |
| `[` | Pitch down |
| `]` | Pitch up |
| `,` | Move crossfader toward Deck A |
| `.` | Move crossfader toward Deck B |
| `Z` | Crossfader full Deck A |
| `C` | Crossfader center |
| `M` | Crossfader full Deck B inside the mixer |

## Recommended Workflow

1. Prepare a TXT set file.
2. Add real YouTube URLs.
3. Add BPM values.
4. Use `pitch=auto`.
5. Set `start`.
6. Set `faderStart`.
7. Set `drop` where useful.
8. Set `mixType`.
9. Import the TXT file in the mixer.
10. Start the DJ set.
11. Use the transition buttons to choose the next mix style.

## Safety and Legal Notice

This tool does not download, rip or extract YouTube audio.

It only controls normal YouTube playback inside browser tabs. You are responsible for respecting YouTube terms, copyright law and all applicable local rules.

## License

MIT License. See [LICENSE](LICENSE).
