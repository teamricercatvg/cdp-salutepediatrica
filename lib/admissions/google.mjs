import { jwtVerify } from "jose";
export async function verifyGoogle(credential, keys, audience, nonce) {
	const { payload: p } = await jwtVerify(credential, keys, {
		issuer: ["https://accounts.google.com", "accounts.google.com"],
		audience,
		algorithms: ["RS256"],
		requiredClaims: ["sub", "exp", "iat", "nonce"],
		maxTokenAge: 300,
	});
	if (
		!nonce ||
		p.nonce !== nonce ||
		p.email_verified !== true ||
		typeof p.email !== "string" ||
		!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email) ||
		typeof p.sub !== "string" ||
		!p.sub
	)
		return null;
	const address = p.email.toLowerCase();
	return {
		address,
		subject: p.sub,
		authoritative:
			address.endsWith("@gmail.com") ||
			(typeof p.hd === "string" &&
				p.hd.toLowerCase() === address.split("@")[1]),
		first: typeof p.given_name === "string" ? p.given_name.trim() : "",
		last: typeof p.family_name === "string" ? p.family_name.trim() : "",
	};
}
