"use server";
import { verifyGoogle } from "@/lib/admissions/google.mjs";
import { createRemoteJWKSet } from "jose";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { locale } from "@/lib/access-copy";
import { backend } from "@/lib/access";
import { register, validName } from "@/lib/admissions/registration";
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
export async function signInGoogle(
	credential: string,
	language: string,
	signup = false,
	names?: { first: string; last: string },
) {
	const lang = locale(language),
		jar = await cookies(),
		nonce = jar.get("cdp_google")?.value;

	const audience = process.env.GOOGLE_CLIENT_ID;
	const base = "/login?lang=" + lang;
	const failed = base + "&status=google" + (signup ? "&mode=register" : "");
	if (
		!nonce ||
		!audience ||
		typeof credential !== "string" ||
		credential.length > 10000
	)
		redirect(failed);
	const account = await verifyGoogle(
		credential,
		googleKeys,
		audience,
		nonce,
	).catch(() => null);
	if (!account) redirect(failed);
	const { address: email, subject, authoritative } = account;
	const lookup = () =>
		backend(
			"/rest/v1/rpc/google_account",
			{ address: email, subject_id: subject, authoritative },
			undefined,
			true,
		);
	const found = await lookup();
	if (!found.ok) redirect(failed);
	let id = await found.json();
	const pending = async () => {
		const response = await backend(
			"/rest/v1/rpc/pending_google_candidate",
			{ address: email, subject_id: subject },
			undefined,
			true,
		);
		if (!response.ok) redirect(failed);
		return response.json();
	};
	let candidate = !id ? await pending() : null;
	if (!id && !candidate && signup === true) {
		const first = String(names?.first ?? account.first).trim(),
			last = String(names?.last ?? account.last).trim();
		if (!validName(first) || !validName(last)) return { first, last };
		const ok = await register({
			email,
			first,
			last,
			lang,
			googleSubject: subject,
			authoritative,
		}).catch(() => false);
		if (!ok || !authoritative) {
			jar.set("cdp_google", "", { path: "/login", maxAge: 0 });
			redirect(
				base + (ok ? "&status=verify" : "&mode=resend&status=mailError"),
			);
		}
		candidate = await pending();
	}
	jar.set("cdp_google", "", { path: "/login", maxAge: 0 });
	if (candidate) {
		if (!authoritative) redirect(base + "&status=verify");
		// Also covers Google registrations left pending before immediate sign-in.
		const confirmed = await backend(
			"/auth/v1/admin/users/" + encodeURIComponent(candidate),
			{ email_confirm: true },
			undefined,
			true,
			"PUT",
		);
		if (!confirmed.ok) redirect(failed);
		const activated = await lookup();
		if (!activated.ok) redirect(failed);
		id = await activated.json();
		if (id !== candidate) redirect(failed);
	}
	if (!id) redirect(failed);
	const grant = await (async () => {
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
