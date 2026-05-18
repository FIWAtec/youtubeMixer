# DJ Set TXT Format

The mixer can import TXT files in this format:

```text
# YT_DJ_SET_V1
name=My DJ Set
segment=180
fade=18
startOffset=45
shuffle=false
autoLevel=true
targetLoudness=-14

TRACK 1
title=
url=
bpm=
pitch=auto
start=00:45
faderStart=03:45
fade=18
mixType=smooth
volume=100
instruments=kick,bass,synth
vocal=low
energy=7
drop=
juggleA=
juggleB=
juggleBeats=16
loudness=
gain=0
cueH=00:45
cueJ=03:45
cueK=
```

## Global Fields

| Field | Example | Meaning |
|---|---:|---|
| `name` | `Minimal Set` | Name of the DJ set |
| `segment` | `180` | Default play length in seconds |
| `fade` | `18` | Default transition length |
| `startOffset` | `45` | Default start offset |
| `shuffle` | `false` | Reserved |
| `autoLevel` | `true` | Uses loudness and gain metadata |
| `targetLoudness` | `-14` | Target loudness reference |

## Track Fields

| Field | Example | Meaning |
|---|---:|---|
| `title` | `Artist - Track` | Track name |
| `url` | YouTube URL | YouTube link |
| `bpm` | `128` | Original BPM |
| `pitch` | `auto` | Auto pitch or manual percent |
| `start` | `00:45` | Where playback starts |
| `faderStart` | `03:45` | Where transition begins |
| `fade` | `18` | Transition duration |
| `mixType` | `smooth` | Transition style |
| `volume` | `100` | Base track volume |
| `instruments` | `kick,bass,synth` | Display metadata |
| `vocal` | `low` | Vocal amount |
| `energy` | `7` | Energy level 1 to 10 |
| `drop` | `01:24` | Drop point |
| `juggleA` | `01:00` | Beat-juggle point A |
| `juggleB` | `01:08` | Beat-juggle point B |
| `juggleBeats` | `16` | Number of beat-juggle jumps |
| `loudness` | `-11` | Loudness metadata |
| `gain` | `-2` | Manual gain correction |
| `cueH` | `00:45` | Cue H |
| `cueJ` | `03:45` | Cue J |
| `cueK` | `01:24` | Cue K or drop |

## Supported Time Formats

```text
45
00:45
03:30
01:02:15
```

## Supported Transition Types

```text
mixType=auto
mixType=long
mixType=smooth
mixType=short
mixType=cut
mixType=drop
mixType=beatjuggle
mixType=beatjuggle4
mixType=beatjuggle8
mixType=beatjuggle16
```

## Recommended Minimal Track Block

```text
TRACK 1
title=Artist - Track
url=https://www.youtube.com/watch?v=XXXXXXXXXXX
bpm=128
pitch=auto
start=00:45
faderStart=03:45
fade=18
mixType=smooth
volume=100
cueH=00:45
cueJ=03:45
cueK=
```

## Recommended Smart Track Block

```text
TRACK 1
title=Artist - Track
url=https://www.youtube.com/watch?v=XXXXXXXXXXX
bpm=128
pitch=auto
start=00:45
faderStart=03:45
fade=24
mixType=long
volume=100
instruments=kick,bass,synth,lead
vocal=low
energy=7
drop=01:24
juggleA=01:00
juggleB=01:08
juggleBeats=16
loudness=-11
gain=-2
cueH=00:45
cueJ=03:45
cueK=01:24
```

## Quality Rules

- Use real YouTube URLs.
- Use correct BPM values.
- Use `pitch=auto` for AutoMix.
- Set `start` after long intros or talking.
- Set `faderStart` near a useful outro or transition section.
- Set `drop` only if the drop point is known.
- Use `mixType=long` for similar BPM and instrumental tracks.
- Use `mixType=short` for vocal-heavy tracks or less compatible BPM.
- Use `mixType=cut` for hard switches.
- Use `mixType=drop` when the next track has a known drop point.
- Use `beatjuggle4`, `beatjuggle8` or `beatjuggle16` for rhythmic transition effects.
