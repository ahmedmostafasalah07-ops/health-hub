import { parseVonderaRequest, syncInstallationToSupabase } from "./_vondera.mjs";

export async function POST(request) {
  try {
    const parsed = await parseVonderaRequest(request);
    if (!parsed.ok) {
      return parsed.response;
    }

    const payload = parsed.payload;
    console.log("[vondera] uninstall received:", {
      store_id: payload.store_id || null,
      installation_id: payload.installation_id || null,
      app_id: payload.app_id || null,
    });

    if (payload.store_id) {
      await syncInstallationToSupabase("delete", {
        store_id: payload.store_id,
      });
    }

    return Response.json({ success: true });
  } catch (err) {
    console.error("[vondera] uninstall handler error:", err);
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
