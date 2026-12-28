const TO_ADDRESS = "hello@korsen.co.za";
const FROM_ADDRESS = "noreply@korsen.co.za";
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
    headers: { "Cache-Control": "no-store" },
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

  if (!payload.website) {
    if (!payload.name || !payload.org || !payload.email) {
      return { ok: false, error: "Name, packhouse or export desk, and email are required." };
    }
    if (!EMAIL_RE.test(payload.email)) {
      return { ok: false, error: "Enter a valid work email." };
    }
  }

  return { ok: true, payload };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function display(value: string): string {
  return value || "—";
}

function buildText(payload: IntakePayload): string {
  return [
    `ResidueGate intake — ${payload.intent || "Free 20-COA Risk Check"}`,
    "",
    `Name: ${payload.name}`,
    `Role: ${display(payload.role)}`,
    `Packhouse / export desk: ${payload.org}`,
    `Email: ${payload.email}`,
    `Phone: ${display(payload.phone)}`,
    `Commodity: ${display(payload.commodity)}`,
    `Target markets / retailers: ${display(payload.markets)}`,
    `Sample lot viewed: ${display(payload.lot)}`,
    `Notes: ${display(payload.notes)}`,
  ].join("\n");
}

function buildHtml(payload: IntakePayload): string {
  const rows: Array<[string, string]> = [
    ["Intent", payload.intent || "Free 20-COA Risk Check"],
    ["Name", payload.name],
    ["Role", display(payload.role)],
    ["Packhouse / export desk", payload.org],
    ["Email", payload.email],
    ["Phone", display(payload.phone)],
    ["Commodity", display(payload.commodity)],
    ["Target markets / retailers", display(payload.markets)],
    ["Sample lot viewed", display(payload.lot)],
    ["Notes", display(payload.notes)],
  ];

  const body = rows
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:8px 12px;border-bottom:1px solid #d5cfc2;color:#5a655e;font-weight:600;width:38%;">${escapeHtml(label)}</th><td style="padding:8px 12px;border-bottom:1px solid #d5cfc2;color:#14201c;white-space:pre-wrap;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f6f3ec;font-family:Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#fffcf7;border:1px solid #d5cfc2;border-radius:12px;">
      <tr>
        <td style="padding:20px 20px 8px;font-size:20px;font-weight:700;color:#0d2e26;">ResidueGate intake</td>
      </tr>
      <tr>
        <td style="padding:0 20px 16px;color:#5a655e;">A website form was submitted to ${escapeHtml(TO_ADDRESS)}.</td>
      </tr>
      <tr>
        <td style="padding:0 12px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${body}</table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function subjectFor(payload: IntakePayload): string {
  const intent = payload.intent || "Free 20-COA Risk Check";
  return `ResidueGate — ${intent} — ${payload.org}`;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return json(405, { ok: false, error: "Use POST to submit this form." });
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return json(415, { ok: false, error: "Send the form as JSON." });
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

    if (result.payload.website) {
      return json(200, { ok: true });
    }

    try {
      const sendResult = await env.EMAIL.send({
        to: TO_ADDRESS,
        from: { email: FROM_ADDRESS, name: "ResidueGate by Korsen" },
        replyTo: { email: result.payload.email, name: result.payload.name },
        subject: subjectFor(result.payload),
        text: buildText(result.payload),
        html: buildHtml(result.payload),
      });

      console.log(
        JSON.stringify({
          message: "risk-check email sent",
          messageId: sendResult.messageId,
          intent: result.payload.intent,
        }),
      );

      return json(200, { ok: true });
    } catch (error) {
      const code = error instanceof Error && "code" in error ? String(error.code) : undefined;
      const message = error instanceof Error ? error.message : String(error);
      console.error(JSON.stringify({ message: "risk-check email failed", code, error: message }));
      return json(502, {
        ok: false,
        error: "Could not send your request. Please try again or email hello@korsen.co.za.",
      });
    }
  },
} satisfies ExportedHandler<Env>;
