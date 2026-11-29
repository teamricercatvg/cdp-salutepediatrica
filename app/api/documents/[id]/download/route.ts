const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return new Response(null, { status: 401 });
  if (!uuid.test(id)) return new Response(null, { status: 404 });

  const base = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !anon || !service) return new Response(null, { status: 503 });
  const visible = await fetch(
    `${base}/rest/v1/documents?id=eq.${id}&status=eq.available&select=id`,
    { headers: { apikey: anon, authorization }, cache: "no-store" },
  );
  if (!visible.ok || !(await visible.json()).length) return new Response(null, { status: 404 });
  const signed = await fetch(`${base}/storage/v1/object/sign/cdp-documents/${id}`, {
    method: "POST",
    headers: { apikey: service, authorization: `Bearer ${service}`, "content-type": "application/json" },
    body: JSON.stringify({ expiresIn: 60 }),
    cache: "no-store",
  });
  if (!signed.ok) return new Response(null, { status: 503 });
  const { signedURL } = await signed.json();
  return Response.json({ url: `${base}/storage/v1${signedURL}`, expiresIn: 60 }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
