# Tamil Learning AI Voice Tutor

Telugu-first Tamil learning PWA. The GitHub Pages frontend is separate from the original Tamil Learning School repository.

## Frontend
- Beginner, Intermediate and Advanced learning modes.
- Tamil alphabet, vocabulary and sentence practice.
- Telugu-script pronunciation is hidden until Show is tapped.
- Browser Tamil speech playback when a Tamil TTS voice is installed.
- Local XP and lesson progress.
- Installable PWA shell.

## Live AI voice tutor backend (prototype scaffold)
The `backend/worker.js` file is a Cloudflare Worker that creates short-lived OpenAI Realtime client secrets. The permanent OpenAI API key stays in the Worker environment and must never be put in frontend JavaScript.

### Configure and deploy
1. Create a Cloudflare account and a Worker named `tamil-tutor-realtime`.
2. Deploy the code in `backend/worker.js` (or use Wrangler with `backend/wrangler.toml` adjusted to your project layout).
3. In Worker Settings -> Variables and Secrets, add secret `OPENAI_API_KEY`. Never paste this key into GitHub or this chat.
4. Deploy and test `/health`; it should return `configured: true`.
5. Set up production rate limiting and user authentication before sharing publicly. The included in-memory throttle is only a prototype safeguard.
6. Configure the frontend with the deployed Worker URL before enabling live sessions.

The voice service uses OpenAI Realtime over WebRTC. API usage may incur charges; set project usage limits before testing.

## Android
This is an installable PWA, not yet a Play Store APK. On Android Chrome, open the GitHub Pages site and choose Install app / Add to Home screen. A Play Store release or signed APK needs a later Android packaging and signing step.

## Limitations
- Live AI voice is not activated until the Worker is deployed and its secret is configured.
- Microphone use requires HTTPS and explicit browser permission.
- Tamil speech synthesis depends on the device's installed Tamil voice.
- Student progress is currently stored only in the same browser/device.

## Free speaking practice (no paid AI API)
The home screen includes a small phrase-based Tamil speaking practice module. It uses browser speech synthesis and browser Speech Recognition where available, plus a local phrase matcher. It does not call OpenAI or another paid AI API and is not a generative AI tutor. Browser speech recognition may rely on the browser/device's own online speech service; it may be unavailable on some devices. A text-entry fallback is provided.
