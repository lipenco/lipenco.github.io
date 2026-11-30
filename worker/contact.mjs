export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowed = env.CONTACT_ORIGINS.split(",").map(value => value.trim());
    if (!allowed.includes(origin)) {
      return Response.json({ error: "Origin not allowed." }, { status: 403 });
    }

    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    const reply = (body, status) => Response.json(body, { status, headers });
    if (new URL(request.url).pathname !== "/contact") {
      return reply({ error: "Unknown endpoint." }, 404);
    }
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return reply({ error: "Use POST." }, 405);
    if (request.headers.get("Content-Type")?.split(";")[0].trim() !== "application/json") {
      return reply({ error: "Expected JSON." }, 415);
    }

    const { success } = await env.CONTACT_LIMIT.limit({
      key: request.headers.get("CF-Connecting-IP") || "unknown",
    });
    if (!success) return reply({ error: "Too many requests. Try again in a minute." }, 429);

    let data;
    try {
      const reader = request.body.getReader();
      const decoder = new TextDecoder();
      let size = 0;
      let body = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 32768) {
          await reader.cancel();
          return reply({ error: "Message is too large." }, 413);
        }
        body += decoder.decode(value, { stream: true });
      }
      data = JSON.parse(body + decoder.decode());
    } catch {
      return reply({ error: "Invalid request." }, 400);
    }

    const name = typeof data?.name === "string" ? data.name.trim() : "";
    const email = typeof data?.email === "string" ? data.email.trim() : "";
    const message = typeof data?.message === "string" ? data.message.trim() : "";
    if (!name || name.length > 120 || email.length > 254 ||
        !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(email) ||
        !message || message.length > 4000) {
      return reply({ error: "Check your name, email address, and message." }, 400);
    }

    try {
      const sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.CONTACT_FROM,
          to: [env.CONTACT_TO],
          reply_to: email,
          subject: "Artwork / studio inquiry",
          text: `${message}\n\n${name}\n${email}`,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (sent.ok) return reply({ ok: true }, 200);
      console.error("Resend rejected the inquiry", sent.status);
    } catch {
      console.error("Resend request failed");
    }
    return reply({ error: "The studio could not receive your inquiry. Please try again." }, 502);
  },
};
