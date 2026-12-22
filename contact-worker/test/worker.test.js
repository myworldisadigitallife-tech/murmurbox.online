import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/index.js";

const origin = "https://murmurbox.online";
const env = {
  DEVICE_NOTIFICATION_DEVICE_ID: "murmurbox.online-contact-form",
  DEVICE_NOTIFICATION_DEVICE_SECRET: "test-secret-that-is-not-for-deployment",
  DEVICE_NOTIFICATION_DEVICE_NAME: "MurmurBox website contact form",
};
const payload = {
  name: "Sam",
  email: "sam@example.com",
  subject: "Accessibility",
  message: "Can you confirm the compatibility details?",
};

test("forwards valid inquiry JSON to the device activity API", async (t) => {
  const originalFetch = globalThis.fetch;
  let upstreamRequest;
  globalThis.fetch = async (url, options) => {
    upstreamRequest = { url, options };
    return new Response(null, { status: 201 });
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const request = new Request("https://api.murmurbox.online/", {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const response = await worker.fetch(request, env);

  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(upstreamRequest.url, "https://www.paratara.com/device/api/captures/");
  assert.equal(upstreamRequest.options.headers["X-Device-ID"], env.DEVICE_NOTIFICATION_DEVICE_ID);
  assert.equal(upstreamRequest.options.headers["X-Device-Secret"], env.DEVICE_NOTIFICATION_DEVICE_SECRET);
  assert.deepEqual(JSON.parse(upstreamRequest.options.body), {
    source: "contact_form",
    ...payload,
  });
});

test("rejects requests from other origins without calling the activity API", async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => {
    assert.fail("unexpected activity API request");
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const request = new Request("https://api.murmurbox.online/", {
    method: "POST",
    headers: {
      Origin: "https://unrelated.example",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  assert.equal((await worker.fetch(request, env)).status, 403);
});

test("rejects invalid inquiry fields", async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => {
    assert.fail("unexpected activity API request");
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const request = new Request("https://api.murmurbox.online/", {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ...payload, subject: "Unexpected topic" }),
  });

  assert.equal((await worker.fetch(request, env)).status, 400);
});
