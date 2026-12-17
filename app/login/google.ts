"use server";
import { verifyGmail } from "@/lib/admissions/google.mjs";
import { createRemoteJWKSet } from "jose";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { locale } from "@/lib/access-copy";
import { backend } from "@/lib/access";
import { setSession } from "@/lib/admissions/session";

const googleKeys = createRemoteJWKSet(
	new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
export async function challenge() {
	if (!process.env.GOOGLE_CLIENT_ID) throw Error("Google unavailable");
	const nonce = randomBytes(32).toString("base64url");
	(await cookies()).set("cdp_google", nonce, {
		httpOnly: true,
		sameSite: "strict",
		secure: process.env.NODE_ENV === "production",
		path: "/login",
		maxAge: 300,
	});
	return nonce;
}
export async function signInGoogle(credential: string, language: string) {
	const lang = locale(language),
		jar = await cookies(),
		nonce = jar.get("cdp_google")?.value;
	jar.set("cdp_google", "", { path: "/login", maxAge: 0 });
	const audience = process.env.GOOGLE_CLIENT_ID;
	const failed = "/login?status=google&lang=" + lang;
	if (
		!nonce ||
		!audience ||
		typeof credential !== "string" ||
		credential.length > 10000
	)
		redirect(failed);
	const grant = await (async () => {
		const account = await verifyGmail(credential, googleKeys, audience, nonce);
		if (!account) return;
		const email = account.address;
		const found = await backend(
			"/rest/v1/rpc/google_candidate",
			account,
			undefined,
			true,
		);
		const id = found.ok && (await found.json());
		if (!id) return;
		// Exchange immediately on the server. No link is sent to or exposed in the browser.
		const link = await backend(
			"/auth/v1/admin/generate_link",
			{ type: "magiclink", email },
			undefined,
			true,
		);
		if (!link.ok) return;
		const proof = await link.json();
		if (
			proof.id !== id ||
			!proof.hashed_token ||
			proof.verification_type !== "magiclink"
		)
			return;
		const verified = await backend("/auth/v1/verify", {
			type: "magiclink",
			token_hash: proof.hashed_token,
		});
		if (!verified.ok) return;
		const result = await verified.json();
		if (
			result.user?.id === id &&
			result.user.email_confirmed_at &&
			result.user.email.toLowerCase() === email
		)
			return result;
	})().catch(() => null);
	if (!grant) redirect(failed);
	await setSession(grant);
	redirect("/area?lang=" + lang);
}
