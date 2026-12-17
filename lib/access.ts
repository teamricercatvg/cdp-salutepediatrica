import { cookies } from "next/headers";

export async function backend(
	path: string,
	body?: object,
	token?: string,
	admin = false,
	method?: string,
) {
	const key = admin
		? process.env.SUPABASE_SERVICE_ROLE_KEY
		: process.env.SUPABASE_ANON_KEY;
	if (!key || !process.env.SUPABASE_URL) throw Error("Backend unavailable");
	return fetch(process.env.SUPABASE_URL + path, {
		method: method ?? (body ? "POST" : "GET"),
		cache: "no-store",
		headers: {
			apikey: key,
			Authorization: `Bearer ${token || key}`,
			"Content-Type": "application/json",
		},
		body: body ? JSON.stringify(body) : undefined,
	});
}

export async function session() {
	const token = (await cookies()).get("cdp_session")?.value;
	if (!token) return null;
	const response = await backend("/auth/v1/user", undefined, token);
	if (!response.ok) return null;
	const { id, email, email_confirmed_at } = await response.json();
	const roles = await backend(
		"/rest/v1/staff_roles?select=role&person=eq." + encodeURIComponent(id),
		undefined,
		token,
	);
	if (!roles.ok) throw Error("Roles unavailable");
	return {
		verified: Boolean(email_confirmed_at),
		token,
		id,
		email,
		roles: ((await roles.json()) as { role: string }[]).map((r) => r.role),
	};
}
