import { NextResponse, type NextRequest } from "next/server";
import { locale } from "./lib/access-copy";

export function proxy(request: NextRequest) {
	const selected = request.nextUrl.searchParams.get("lang");
	const preferred = locale(request.cookies.get("cdp_lang")?.value);
	const lang = selected && selected === locale(selected) ? selected : preferred;
	const headers = new Headers(request.headers);
	headers.set("x-cdp-lang", lang);
	const response = NextResponse.next({ request: { headers } });
	// Only a page visit can change the preference, never a link prefetch.
	if (
		selected === lang &&
		lang !== preferred &&
		request.method === "GET" &&
		request.headers.get("sec-fetch-dest") === "document"
	) {
		response.cookies.set("cdp_lang", lang, {
			path: "/",
			maxAge: 60 * 60 * 24 * 180,
			sameSite: "lax",
			httpOnly: true,
			secure: request.nextUrl.protocol === "https:",
		});
	}
	return response;
}
export const config = {
	matcher: [
		"/",
		"/corsi/:path*",
		"/ammissioni/:path*",
		"/chi-siamo",
		"/news",
		"/anteprima-m5",
		"/contatti",
		"/informazioni",
		"/login",
		"/area/:path*",
	],
};
