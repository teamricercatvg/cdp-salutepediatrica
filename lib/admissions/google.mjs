import { jwtVerify } from "jose";
export async function verifyGmail(credential, keys, audience, nonce) {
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
		!p.email.toLowerCase().endsWith("@gmail.com") ||
		!p.sub
	)
		return null;
	return { address: p.email.toLowerCase(), subject: p.sub };
}
