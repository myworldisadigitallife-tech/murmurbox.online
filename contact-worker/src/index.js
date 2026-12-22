const ALLOWED_ORIGIN = "https://murmurbox.online";
const CAPTURE_URL = "https://www.paratara.com/device/api/captures/";
const MAX_BODY_LENGTH = 10_000;
const MAX_MESSAGE_LENGTH = 4_000;
const SUBJECTS = new Set([
  "Product details",
  "Accessibility",
  "Ordering",
  "Other",
]);

function response(body, status, origin) {
  const headers = { "Content-Type": "application/json; charset=utf-8" };
  if (origin === ALLOWED_ORIGIN) {
    headers["Access-Control-Allow-Origin"] = ALLOWED_ORIGIN;
    headers.Vary = "Origin";
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function validPayload(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const { name, email, subject, message } = value;
  return (
    (typeof name === "string" && name.trim().length <= 100) &&
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    typeof subject === "string" &&
    SUBJECTS.has(subject) &&
    typeof message === "string" &&
    message.trim().length > 0 &&
    message.length <= MAX_MESSAGE_LENGTH
  );
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (origin !== ALLOWED_ORIGIN) {
      return response({ error: "Origin not allowed." }, 403, origin);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          Vary: "Origin",
        },
      });
    }

    if (request.method !== "POST") {
      return response({ error: "Method not allowed." }, 405, origin);
    }

    if (!request.headers.get("Content-Type")?.includes("application/json")) {
      return response({ error: "Expected a JSON request." }, 415, origin);
    }

    if (!env.DEVICE_NOTIFICATION_DEVICE_ID || !env.DEVICE_NOTIFICATION_DEVICE_SECRET) {
      console.error("Device notification credentials are not configured.");
      return response({ error: "Inquiry service is not configured." }, 503, origin);
    }

    const body = await request.text();
    if (body.length > MAX_BODY_LENGTH) {
      return response({ error: "Inquiry is too long." }, 413, origin);
    }

    let payload;
    try {
      payload = JSON.parse(body);
    } catch {
      return response({ error: "Invalid JSON request." }, 400, origin);
    }

    if (!validPayload(payload)) {
      return response({ error: "Please check the inquiry fields." }, 400, origin);
    }

    const capture = {
      source: "contact_form",
      name: payload.name.trim(),
      email: payload.email.trim(),
      subject: payload.subject,
      message: payload.message.trim(),
    };

    const upstreamResponse = await fetch(CAPTURE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Device-ID": env.DEVICE_NOTIFICATION_DEVICE_ID,
        "X-Device-Secret": env.DEVICE_NOTIFICATION_DEVICE_SECRET,
        "X-Device-Name": env.DEVICE_NOTIFICATION_DEVICE_NAME,
      },
      body: JSON.stringify(capture),
    });

    if (upstreamResponse.status === 201) {
      return response({ ok: true }, 201, origin);
    }

    if (upstreamResponse.status === 429) {
      const retryAfter = upstreamResponse.headers.get("Retry-After");
      const result = response({ error: "Please wait before trying again." }, 429, origin);
      if (retryAfter) {
        result.headers.set("Retry-After", retryAfter);
      }
      return result;
    }

    console.error(`Device activity API returned HTTP ${upstreamResponse.status}.`);
    return response({ error: "Could not save your inquiry." }, 502, origin);
  },
};
