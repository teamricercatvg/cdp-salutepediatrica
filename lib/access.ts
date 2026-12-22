import { cache } from "react";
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

const authenticatedUser = cache(async () => {
	const token = (await cookies()).get("cdp_session")?.value;
	if (!token) return null;
	const response = await backend("/auth/v1/user", undefined, token);
	if (!response.ok) return null;
	const { id, email, email_confirmed_at } = await response.json();
	return { id, email, verified: Boolean(email_confirmed_at), token };
});

export async function session() {
	const user = await authenticatedUser();
	if (!user) return null;
	const { id, token } = user;
	const roles = await backend(
		"/rest/v1/staff_roles?select=role&person=eq." + encodeURIComponent(id),
		undefined,
		token,
	);
	if (!roles.ok) throw Error("Roles unavailable");
	return {
		...user,
		roles: ((await roles.json()) as { role: string }[]).map((r) => r.role),
	};
}

export const accountInitials = cache(async () => {
	const user = await authenticatedUser();
	if (!user?.verified) return null;
	const profile = await backend(
		"/rest/v1/profiles?select=display_name&id=eq." +
			encodeURIComponent(user.id),
		undefined,
		user.token,
	);
	const name: string = profile.ok
		? ((await profile.json())[0]?.display_name ?? "")
		: "";
	const parts: string[] = (name.trim() || user.email.split("@")[0])
		.split(/[\s._-]+/u)
		.filter(Boolean);
	return (
		[parts[0], parts.length > 1 ? parts.at(-1) : ""]
			.map((part) => Array.from(part ?? "")[0])
			.join("")
			.toUpperCase() || "•"
	);
});
