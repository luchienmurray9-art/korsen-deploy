const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 16_384;

const LIMITS = {
  intent: 80,
  name: 120,
  role: 120,
  org: 160,
  email: 254,
  phone: 40,
  commodity: 80,
  markets: 240,
  notes: 4000,
  lot: 80,
  website: 200,
} as const;

type IntakePayload = {
  intent: string;
  name: string;
  role: string;
  org: string;
  email: string;
  phone: string;
  commodity: string;
  markets: string;
  notes: string;
  lot: string;
  website: string;
};

function json(status: number, body: { ok: true } | { ok: false; error: string }): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function asString(value: unknown, max: number): string | null {
  if (value == null) return "";
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length > max) return null;
  return trimmed;
}

function parsePayload(input: unknown): { ok: true; payload: IntakePayload } | { ok: false; error: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Send the form as JSON." };
  }

  const raw = input as Record<string, unknown>;
  const payload = {} as IntakePayload;

  for (const key of Object.keys(LIMITS) as Array<keyof typeof LIMITS>) {
    const value = asString(raw[key], LIMITS[key]);
    if (value == null) {
      return { ok: false, error: "One or more fields are too long or invalid." };
    }
    payload[key] = value;
  }

  if (payload.website) {
    return { ok: true, payload };
  }

  if (!payload.name || !payload.org || !payload.email) {
    return { ok: false, error: "Name, packhouse or export desk, and email are required." };
  }

  if (!EMAIL_RE.test(payload.email)) {
    return { ok: false, error: "Enter a valid work email." };
  }

  return { ok: true, payload };
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        Allow: "POST, OPTIONS",
        "Cache-Control": "no-store",
      },
    });
  }

  if (request.method !== "POST") {
    return json(405, { ok: false, error: "Use POST to submit this form." });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json(415, { ok: false, error: "Send the form as JSON." });
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return json(413, { ok: false, error: "The form submission is too large." });
  }

  let parsed: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return json(413, { ok: false, error: "The form submission is too large." });
    }
    parsed = JSON.parse(text) as unknown;
  } catch {
    return json(400, { ok: false, error: "Send the form as JSON." });
  }

  const result = parsePayload(parsed);
  if (!result.ok) {
    return json(400, result);
  }

  // Hidden honeypot: pretend success so basic bots do not retry.
  if (result.payload.website) {
    return json(200, { ok: true });
  }

  if (!env.MAILER) {
    console.error(JSON.stringify({ message: "MAILER service binding is missing" }));
    return json(503, { ok: false, error: "Email delivery is not configured yet." });
  }

  try {
    const mailerResponse = await env.MAILER.fetch("https://korsen-risk-check-mailer/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(result.payload),
    });

    let mailerBody: { ok?: boolean; error?: string } = {};
    try {
      mailerBody = (await mailerResponse.json()) as { ok?: boolean; error?: string };
    } catch {
      mailerBody = {};
    }

    if (!mailerResponse.ok || mailerBody.ok !== true) {
      console.error(
        JSON.stringify({
          message: "mailer worker rejected submission",
          status: mailerResponse.status,
          error: mailerBody.error || "unknown",
        }),
      );
      const status = mailerResponse.status >= 400 && mailerResponse.status < 600 ? mailerResponse.status : 502;
      return json(status === 400 ? 400 : 502, {
        ok: false,
        error: mailerBody.error || "Could not send your request. Please try again or email hello@korsen.co.za.",
      });
    }

    return json(200, { ok: true });
  } catch (error) {
    console.error(
      JSON.stringify({
        message: "mailer worker request failed",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return json(502, {
      ok: false,
      error: "Could not send your request. Please try again or email hello@korsen.co.za.",
    });
  }
};
