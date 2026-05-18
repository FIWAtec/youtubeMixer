# Installation Guide - YouTube DJ Mixer Userscript

This guide explains how to install the YouTube DJ Mixer userscript in Microsoft Edge with Tampermonkey.

## Official Links

- Tampermonkey for Microsoft Edge: https://www.tampermonkey.net/index.php?browser=edge&locale=en
- Tampermonkey in Microsoft Edge Add-ons: https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd
- YouTube: https://www.youtube.com/
- GitHub: https://github.com/
- GitHub Docs - Create a repository: https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository

## 1. Install Tampermonkey

### Option A - Microsoft Edge Add-ons

1. Open Microsoft Edge.
2. Open this link:
   https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd
3. Click `Get`.
4. Confirm the installation.
5. After installation, the Tampermonkey icon should appear in Edge.
6. Pin Tampermonkey to the toolbar if you want quick access.

### Option B - Tampermonkey Website

1. Open this link:
   https://www.tampermonkey.net/index.php?browser=edge&locale=en
2. Choose Microsoft Edge.
3. Follow the installation link.
4. Install the extension.

## 2. Create the Userscript

1. Click the Tampermonkey icon in Edge.
2. Click `Dashboard`.
3. Click `+` or `Create a new script`.
4. Delete the example code completely.
5. Paste the complete content of `youtube-dj-mixer.user.js`.
6. Save with `Ctrl + S`.

## 3. Install From GitHub Raw File

If the script is uploaded to GitHub, it can be installed directly from the raw `.user.js` file.

Example:

```text
https://raw.githubusercontent.com/YOUR-USER/youtube-dj-mixer-userscript/main/youtube-dj-mixer.user.js
```

Replace `YOUR-USER` with your GitHub username.

Important:

- The file should end with `.user.js`.
- Tampermonkey usually detects `.user.js` files automatically.
- The script must be enabled in the Tampermonkey Dashboard.

## 4. Check the Script Header

The script must contain these lines at the top:

```javascript
// ==UserScript==
// @name         YouTube DJ Mixer Real Tabs v14 Button Transitions BPM Sync
// @match        https://www.youtube.com/*
// @match        https://m.youtube.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
```

## 5. Start the Mixer

1. Open YouTube:
   https://www.youtube.com/
2. Open a normal YouTube music video.
3. Wait until the page is loaded.
4. Click `DJ MIXER TAB`.
5. A new mixer tab opens.
6. Deck A should connect to the current YouTube video.
7. Use Deck B input to open another video.

## 6. Allow Popups

The mixer opens deck tabs with `window.open`.

If nothing opens:

1. Check the Edge address bar.
2. Click the popup icon.
3. Allow popups for YouTube.
4. Reload YouTube with `Ctrl + F5`.
5. Try again.

## 7. Import a DJ Set TXT

1. Open the mixer.
2. Scroll to `Smart DJ Set TXT Import`.
3. Click `Import TXT`.
4. Select your `.txt` DJ set file.
5. Click `START DJ SET`.

## 8. Troubleshooting

### Button does not appear

Check this:

- Tampermonkey is installed.
- The userscript is enabled.
- You are on `https://www.youtube.com/`.
- Reload YouTube with `Ctrl + F5`.
- The userscript contains the correct `@match` lines.

### Deck does not connect

Try this:

1. Click `Open or reconnect video tab`.
2. Allow popups.
3. Click Play manually once in the YouTube deck tab.
4. Click `Allow Audio` in the deck tab.
5. Return to the mixer.

### Video is unavailable

Some YouTube videos are restricted, deleted, private or region blocked.

Use a normal public YouTube video link:

```text
https://www.youtube.com/watch?v=VIDEO_ID
```

### AutoMix sounds wrong

Check the TXT file:

- `bpm` must be correct.
- `pitch=auto` should be set.
- `start` should be a useful musical entry point.
- `faderStart` should be near a transition or outro section.
- `drop` should only be set if the drop really starts there.
- `mixType` should fit the track.

Recommended defaults:

```text
pitch=auto
mixType=smooth
fade=18
```

For similar tracks:

```text
mixType=long
fade=32
```

For hard cuts:

```text
mixType=cut
fade=2
```

For drop mixes:

```text
mixType=drop
drop=01:24
fade=12
```

## 9. Update the Script

1. Open Tampermonkey.
2. Open the existing script.
3. Select all with `Ctrl + A`.
4. Delete the old code.
5. Paste the new complete script.
6. Save with `Ctrl + S`.
7. Reload YouTube with `Ctrl + F5`.

## 10. Uninstall

1. Open Tampermonkey.
2. Open the Dashboard.
3. Find the YouTube DJ Mixer script.
4. Disable or delete it.

Tampermonkey itself can be managed in Edge here:

```text
edge://extensions/
```
