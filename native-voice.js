import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";

window.NativeVoice = {
  isNative: () => Capacitor.isNativePlatform(),
  speak: async (text) => {
    if (!Capacitor.isNativePlatform()) return false;
    await TextToSpeech.speak({ text, lang: "ta-IN", rate: 0.82, pitch: 1.0, volume: 1.0, queueStrategy: 0 });
    return true;
  },
  listen: async () => {
    if (!Capacitor.isNativePlatform()) return null;
    const permission = await SpeechRecognition.requestPermissions();
    if (permission.speechRecognition !== "granted") throw new Error("మైక్రోఫోన్ అనుమతి ఇవ్వలేదు. App Settingsలో Microphone అనుమతి ఇవ్వండి.");
    const result = await SpeechRecognition.start({
      language: "ta-IN",
      maxResults: 3,
      partialResults: false,
      popup: true
    });
    return (result.matches || []).join(" ").trim();
  },
  checkTamilVoice: async () => {
    if (!Capacitor.isNativePlatform()) return { supported: null };
    return await TextToSpeech.isLanguageSupported({ lang: "ta-IN" });
  }
};

// Handle Android hardware Back so it navigates through app screens instead of
// closing the activity while the student is inside a lesson or course list.
if (Capacitor.isNativePlatform()) {
  App.addListener("backButton", () => {
    const visible = (id) => {
      const el = document.getElementById(id);
      return !!el && !el.classList.contains("hidden");
    };
    const drawer = document.getElementById("profileDrawer");
    if (drawer && drawer.classList.contains("open")) {
      document.getElementById("drawerBackdrop")?.click();
      return;
    }
    if (visible("lesson")) {
      document.getElementById("backBtn")?.click();
      return;
    }
    if (visible("levelView")) {
      document.getElementById("levelBackBtn")?.click();
      return;
    }
    if (visible("complete")) {
      document.getElementById("homeBtn")?.click();
      return;
    }
    // At the home screen, the Android system may now close the app normally.
    App.exitApp();
  }).catch((error) => console.warn("Android Back handler could not be registered", error));
}
