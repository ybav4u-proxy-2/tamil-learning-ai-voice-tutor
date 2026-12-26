const OPENAI_URL = "https://api.openai.com/v1/realtime/client_secrets";
const ALLOWED_ORIGIN = "https://ybav4u-proxy-2.github.io";
const SESSION = {
  session: {
    type: "realtime",
    model: "gpt-realtime-2.1",
    instructions: [
      "You are a kind, patient Tamil language tutor for a Telugu-speaking beginner.",
      "Teach spoken Tamil in short, simple turns. Speak primarily in Tamil, then explain meaning in natural Telugu.",
      "When the learner makes a mistake, gently correct it: say the correct Tamil phrase, give a Telugu-script pronunciation guide, and explain briefly in Telugu.",
      "Ask one question at a time. Encourage the learner to repeat and speak. Do not pretend the learner said something they did not say.",
      "Use simple everyday situations such as greetings, family, shopping, travel, and food.",
      "If the learner is a beginner, explain first in Telugu and then model the Tamil pronunciation."
    ].join(" "),
    audio: {
      output: { voice: "marin" }
    }
  }
};

function response(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin && origin !== ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400"
      }});
    }
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return response({ ok: true, service: "Tamil Tutor Realtime token service", configured: Boolean(env.OPENAI_API_KEY) });
    }
    if (url.pathname !== "/token" || request.method !== "POST") return response({ error: "Not found" }, 404);
    if (!env.OPENAI_API_KEY) return response({ error: "Server is not configured with an API key yet." }, 503);

    // Basic per-isolate throttle for the prototype. Add Cloudflare rate limiting/auth before public launch.
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const now = Date.now();
    const bucket = globalThis.__tutorRateLimit || (globalThis.__tutorRateLimit = new Map());
    const entry = bucket.get(ip) || { start: now, count: 0 };
    if (now - entry.start > 60_000) { entry.start = now; entry.count = 0; }
    entry.count += 1;
    bucket.set(ip, entry);
    if (entry.count > 8) return response({ error: "Too many session requests. Please wait one minute." }, 429);

    try {
      const upstream = await fetch(OPENAI_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(SESSION)
      });
      const data = await upstream.json();
      if (!upstream.ok) return response({ error: data.error?.message || "Could not create a voice session." }, upstream.status);
      return response(data, 200);
    } catch {
      return response({ error: "Could not reach the voice service. Please try again." }, 502);
    }
  }
};