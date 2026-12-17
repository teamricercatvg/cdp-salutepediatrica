import { cookies } from "next/headers";
export async function setSession(grant: {
	access_token: string;
	expires_in: number;
}) {
	(await cookies()).set("cdp_session", grant.access_token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: grant.expires_in,
	});
}
