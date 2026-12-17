import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { backend } from "../access";
import type { Language } from "../site";

export function validAddress(address: string) {
	return address.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
}
export function validName(name: string) {
	return name.trim().length > 0 && name.length <= 100 && !/\p{Cc}/u.test(name);
}
async function requestNetwork() {
	const h = await headers();
	return createHash("sha256")
		.update(
			h.get("x-vercel-forwarded-for")?.split(",")[0] ||
				h.get("x-real-ip") ||
				"local",
		)
		.digest("hex");
}
async function sendConfirmation(email: string) {
	const response = await backend(
		"/auth/v1/resend",
		{ type: "signup", email },
		undefined,
		true,
	);
	return response.ok;
}
export async function resendRegistration(email: string) {
	const result = await backend(
		"/rest/v1/rpc/resend_registration",
		{ address: email, network: await requestNetwork() },
		undefined,
		true,
	);
	if (!result.ok) return false;
	// Always return the same response for existing accounts and unknown addresses.
	return !(await result.json()) || sendConfirmation(email);
}
type Registration = {
	email: string;
	first: string;
	last: string;
	lang: Language;
} & (
	| { googleSubject: string; authoritative: boolean; password?: never }
	| { googleSubject?: never; authoritative?: never; password: string }
);
export async function register({
	email,
	first,
	last,
	lang,
	googleSubject,
	authoritative,
	password,
}: Registration) {
	if (!validAddress(email) || !validName(first) || !validName(last))
		return false;
	const reservation = await backend(
		"/rest/v1/rpc/reserve_candidate",
		{
			address: email,
			given_name: first,
			family_name: last,
			lang,
			network: await requestNetwork(),
		},
		undefined,
		true,
	);
	if (!reservation.ok) return false;
	const action = await reservation.json();
	if (action === "skip") return !authoritative;
	if (action !== "create") return false;
	// Password handling and confirmation tokens belong to Auth. Google-only accounts have
	// an unknown random password, and can later opt into a password via recovery.
	const created = await backend(
		"/auth/v1/admin/users",
		{
			email,
			password: password ?? randomBytes(36).toString("base64url"),
			email_confirm: false,
			user_metadata: { language: lang },
			app_metadata: {
				cdp_signup: true,
				...(googleSubject ? { cdp_google_sub: googleSubject } : {}),
			},
		},
		undefined,
		true,
	);
	if (!created.ok) return false;
	// The Google action confirms only a matching pending subject.
	return (googleSubject && authoritative) || sendConfirmation(email);
}
