import type { APIRoute } from "astro";
export const prerender = false;
export const POST: APIRoute = async ({ request, url }) => {
  const fail = (status: number) => new Response(null, { status });
  if (request.headers.get("origin") !== url.origin) return fail(403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return fail(415);
  if (Number(request.headers.get("content-length")) > 4096) return fail(413);
  const data = await request.json().catch(() => null);
  if (!data || data.fax) return fail(400);
  const keys = ["name", "email", "company", "trade", "area"];
  for (const key of keys) {
    const value = data[key];
    if (
      typeof value !== "string" ||
      !value.trim() ||
      value.length > 150 ||
      /[\r\n]/.test(value)
    )
      return fail(400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return fail(400);
  const { RESEND_API_KEY, LEAD_FROM, LEAD_TO } = process.env;
  if (!RESEND_API_KEY || !LEAD_FROM || !LEAD_TO) return fail(503);
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: LEAD_FROM,
        to: [LEAD_TO],
        subject: "Margn permitting inquiry",
        reply_to: data.email,
        text: keys.map((k) => k + " — " + data[k].trim()).join("\n"),
      }),
    });
    if (result.ok) return Response.json({ ok: true });
  } catch {}
  return fail(502);
};
