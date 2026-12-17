import { session } from "@/lib/access";
import { POST as signedDownload } from "@/app/api/documents/[id]/download/route";
export async function GET(
	request: Request,
	context: { params: Promise<{ id: string }> },
) {
	const user = await session();
	if (!user?.verified)
		return Response.redirect(new URL("/login", request.url), 303);
	const result = await signedDownload(
		new Request(request.url, {
			method: "POST",
			headers: { authorization: "Bearer " + user.token },
		}),
		context,
	);
	if (!result.ok) return result;
	const { url } = await result.json();
	return new Response(null, {
		status: 303,
		headers: {
			Location: url + "&download=" + (await context.params).id + ".pdf",
			"Cache-Control": "private, no-store",
			"Referrer-Policy": "no-referrer",
		},
	});
}
