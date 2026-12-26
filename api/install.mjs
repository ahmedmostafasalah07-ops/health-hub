import { parseVonderaRequest, syncInstallationToSupabase } from "./_vondera.mjs";

export async function POST(request) {
  try {
    const parsed = await parseVonderaRequest(request);
    if (!parsed.ok) {
      return parsed.response;
    }

    const payload = parsed.payload;
    console.log("[vondera] install received:", {
      store_id: payload.store_id || null,
      installation_id: payload.installation_id || null,
      scopes: payload.scopes || [],
    });

    if (payload.store_id) {
      await syncInstallationToSupabase("upsert", {
        store_id: payload.store_id,
        installation_id: payload.installation_id || null,
        access_token: payload.access_token || null,
        refresh_token: payload.refresh_token || null,
        expires_at: payload.expires_at || null,
        scopes: payload.scopes || [],
        status: "installed",
      });
    }

    return Response.json({
      success: true,
      has_ui: true,
      ui_path: "/",
    });
  } catch (err) {
    console.error("[vondera] install handler error:", err);
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
