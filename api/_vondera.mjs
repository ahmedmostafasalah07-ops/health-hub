import crypto from "node:crypto";

/**
 * Verifies Vondera's HMAC-SHA256 webhook/lifecycle signature using
 * process.env.VONDERA_CLIENT_SECRET and the signed payload `${timestamp}.${rawBody}`.
 *
 * If VONDERA_CLIENT_SECRET is not configured yet, verification is skipped with a warning
 * so initial connectivity tests can succeed before secrets are provisioned.
 */
export function verifyVonderaSignature(request, rawBody) {
  const secret = process.env.VONDERA_CLIENT_SECRET;
  if (!secret) {
    console.warn(
      "[vondera] VONDERA_CLIENT_SECRET is not set; skipping signature verification."
    );
    return true;
  }

  const timestamp = request.headers.get("x-vondera-timestamp");
  const sigHeader =
    request.headers.get("x-vondera-signature") ||
    request.headers.get("x-vondera-signature-256") ||
    "";

  if (!timestamp || !sigHeader) {
    return false;
  }

  const received = sigHeader.replace(/^sha256=/i, "").trim();
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(received, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Reads the raw request body, verifies Vondera's signature, and parses JSON.
 */
export async function parseVonderaRequest(request) {
  const rawBody = await request.text();

  if (!verifyVonderaSignature(request, rawBody)) {
    return {
      ok: false,
      response: Response.json(
        { success: false, error: "Invalid Vondera signature" },
        { status: 401 }
      ),
    };
  }

  if (!rawBody.trim()) {
    return { ok: true, payload: {} };
  }

  try {
    return { ok: true, payload: JSON.parse(rawBody) };
  } catch (err) {
    console.error("[vondera] Failed to parse JSON payload:", err);
    return {
      ok: false,
      response: Response.json(
        { success: false, error: "Invalid JSON payload" },
        { status: 400 }
      ),
    };
  }
}

/**
 * Optionally persists Vondera store installation state to Supabase when
 * SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are configured in Vercel.
 */
export async function syncInstallationToSupabase(action, record) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey || !record?.store_id) {
    return;
  }

  const base = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/vondera_installations`;
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=minimal",
  };

  try {
    if (action === "upsert") {
      const res = await fetch(`${base}?on_conflict=store_id`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...record,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!res.ok) {
        console.error(
          "[vondera] Supabase upsert failed:",
          res.status,
          await res.text()
        );
      }
    } else if (action === "delete") {
      const res = await fetch(
        `${base}?store_id=eq.${encodeURIComponent(record.store_id)}`,
        {
          method: "DELETE",
          headers,
        }
      );
      if (!res.ok) {
        console.error(
          "[vondera] Supabase delete failed:",
          res.status,
          await res.text()
        );
      }
    } else if (action === "update_form") {
      const res = await fetch(
        `${base}?store_id=eq.${encodeURIComponent(record.store_id)}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            setup_form_data: record.setup_form_data,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (!res.ok) {
        console.error(
          "[vondera] Supabase form update failed:",
          res.status,
          await res.text()
        );
      }
    }
  } catch (err) {
    console.error("[vondera] Supabase sync error:", err);
  }
}
