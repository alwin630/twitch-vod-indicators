# Twitch VOD Indicators

A Chrome extension that shows YouTube-style feedback when you change speed, skip, or adjust volume on a Twitch VOD.

## Install

1. Clone this repository or download and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the folder containing `manifest.json`.
4. Refresh any open Twitch VOD tabs.

After updating the files, click **Reload** on the extension card and refresh Twitch.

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
