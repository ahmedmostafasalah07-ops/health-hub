import { parseVonderaRequest, syncInstallationToSupabase } from "./_vondera.mjs";

export async function POST(request) {
  try {
    const parsed = await parseVonderaRequest(request);
    if (!parsed.ok) {
      return parsed.response;
    }

    const payload = parsed.payload;
    const formData = payload.form_data || payload.data || payload;

    console.log("[vondera] form update received:", {
      store_id: payload.store_id || null,
      installation_id: payload.installation_id || null,
    });

    if (payload.store_id) {
      await syncInstallationToSupabase("update_form", {
        store_id: payload.store_id,
        setup_form_data: formData,
      });
    }

    return Response.json({ success: true });
  } catch (err) {
    console.error("[vondera] form-update handler error:", err);
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
