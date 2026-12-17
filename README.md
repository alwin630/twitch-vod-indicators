# Twitch VOD Indicators

A Chrome extension that shows YouTube-style feedback when you change speed, skip, or adjust volume on a Twitch VOD.

**[Download for Chrome (.zip)](https://github.com/alwin630/twitch-vod-indicators/releases/latest/download/twitch-vod-indicators.zip)** · [Installation instructions](#install) · [Release notes](https://github.com/alwin630/twitch-vod-indicators/releases/latest)

## Screenshots

| Playback speed | Volume |
| :---: | :---: |
| ![Speed increased to 1.5× with a fast-forward icon in the center](docs/screenshots/speed.jpg) | ![Volume raised to 75% with a speaker icon in the center](docs/screenshots/volume.jpg) |
| **Skip backward** | **Skip forward twice** |
| ![Left arrow showing a 10-second rewind](docs/screenshots/skip-back.jpg) | ![Right arrow showing two consecutive skips totaling 20 seconds](docs/screenshots/skip-forward.jpg) |

Captured on [NASA’s Twitch broadcast of the Roman Space Telescope’s first images](https://www.twitch.tv/videos/2952262645?t=0h15m52s).

## Install

1. [Download the latest ZIP](https://github.com/alwin630/twitch-vod-indicators/releases/latest/download/twitch-vod-indicators.zip) and extract it to a folder you’ll keep on your computer.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Refresh any open Twitch tabs and try **Shift + .** on a VOD.

**Updating:** Extract the new ZIP into the same folder, replacing the old files. Click **Reload** on the extension card at `chrome://extensions` and refresh Twitch.

## Controls

| Keys | Action |
| --- | --- |
| Shift + . or Shift + , | Increase or decrease playback speed |
| . or , | Use Twitch’s native speed shortcuts |
| ← or → | Skip backward or forward. Repeated skips add up on screen. |
| ↑ or ↓ | Raise or lower volume by 5 percentage points |

Twitch controls the skip distance and speed limits. The extension also shows speed changes made through the player settings.

## How it works

The extension runs on Twitch pages so it can detect navigation to a VOD without a page reload. It uses the player's controls and media events. There is no build step, background service, analytics, or external network request.

The bundled Roboto font subset is distributed under the [SIL Open Font License](OFL.txt).
