export const config = { runtime: 'edge' };

export default async function handler(request) {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ status: false, error: "POST only" }), {
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const body = await request.text();
    const params = new URLSearchParams(body);

    const base64Image = params.get("base64_image");
    const caption = params.get("caption");

    // FIXED VALUES - GANTI DISINI
    const botToken = "8649584279:AAHOWRKF6KHGwr5kYKXXEKSpYNeRfpoFYRY";
    const chatId = "1160418392";

    if (!base64Image) {
      return new Response(JSON.stringify({ status: false, error: "Missing image" }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    const decoded = decodeURIComponent(base64Image)
      .replace(/%2B/g, "+")
      .replace(/%2F/g, "/")
      .replace(/%3D/g, "=");
    const binaryString = atob(decoded);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const formData = new FormData();
    formData.append("chat_id", chatId);
    formData.append("caption", decodeURIComponent(caption || "Screenshot"));
    formData.append("parse_mode", "HTML");
    formData.append("photo", new Blob([bytes], { type: "image/jpeg" }), "screenshot.jpg");

    const tgResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
      method: "POST",
      body: formData
    });

    const tgResult = await tgResponse.json();

    return new Response(JSON.stringify({
      status: tgResult.ok,
      result: tgResult
    }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ status: false, error: e.message }), {
      headers: { "Content-Type": "application/json" }
    });
  }
}
