# Tamil Learning AI Voice Tutor

A mobile-friendly Telugu-to-Tamil learning app. This is the first frontend/PWA milestone.

## Included
- Beginner, Intermediate and Advanced learning modes.
- Telugu explanations and Tamil phrases with pronunciation hints.
- Tamil speech playback using the device/browser speech synthesis voice (when installed).
- Lesson navigation and simple XP/completion progress saved in this browser.
- Installable PWA shell and basic offline caching.

## Run
Open the site through GitHub Pages or a static web server. For PWA installation and service-worker support, use HTTPS (GitHub Pages provides HTTPS).

## Current limitations
- Speech playback depends on a Tamil voice being available on the device.
- Repeat Practice is currently a self-practice prompt; microphone capture and automatic pronunciation assessment are not implemented yet.
- This is not yet a live AI conversation tutor. A secure backend and AI voice service integration are a later milestone; API keys must never be placed in browser code.
- Progress currently uses localStorage on this browser/device and is not synced between devices.
