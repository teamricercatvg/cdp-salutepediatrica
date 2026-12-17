import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import { verifyGmail } from "../lib/admissions/google.mjs";
import {
	countries,
	cleanAnswers,
	issues,
	fields,
	levels,
	visibleFields,
} from "../lib/admissions/form.ts";
import { romeInput, romeInstant } from "../lib/admissions/rome.ts";
const complete = {
	firstName: "Sofía",
	lastName: "Test",
	birthDate: "1990-04-04",
	birthCity: "Roma",
	birthCountry: "IT",
	nationalities: ["IT", "SV"],
	residence: "ES",
	profession: "other",
	degree: "Titolo",
	university: "Universidad",
	faculty: "Salud",
	degreeDate: "2015-04-05",
	duration: "5",
	unit: "years",
	awarded: "it",
	italian: "no",
	english: "no",
	privacy: true,
	truth: true,
};
test("M5 v3 · 249 countries, three complete languages, no minimum CEFR or extra attachments", () => {
	assert.equal(new Set(countries).size, 249);
	for (const f of fields)
		for (const text of [
			f.label,
			...Object.values(f.options ?? {}),
			...Object.values(f.columns ?? {}),
		])
			for (const lang of ["it", "en", "es"]) assert.ok(text[lang]);
	assert.equal(Object.keys(levels).length, 7);
	assert.deepEqual(issues(cleanAnswers(complete), true), []);
	assert.deepEqual(
		issues(complete, false).map((f) => f.key),
		["cv"],
	);
	for (const f of visibleFields(complete).filter((f) => !f.optional))
		assert(
			issues(cleanAnswers({ ...complete, [f.key]: undefined }), true).some(
				(x) => x.key === f.key,
			),
		);
});
test("M5 v3 · hidden answers and untrusted fields are discarded, document languages independent of residence", () => {
	const a = cleanAnswers({
		...complete,
		visa: "nonsense",
		limited: [{ duties: "secret" }],
		degreeLanguage: "Spanish",
		email: "ignore",
		role: "admin",
	});
	assert.deepEqual(a, complete);
	assert.deepEqual(
		issues({ ...a, residence: "SV", awarded: "abroad" }, true).map(
			(f) => f.key,
		),
		["visa", "degreeLanguage", "transcriptLanguage"],
	);
	assert.equal(
		cleanAnswers({
			...a,
			residence: "IT",
			limited: [{ period: "2020" }, { location: "A" }],
		}).limited.length,
		2,
	);
	assert.throws(() => cleanAnswers({ ...a, nationalities: ["XX"] }));
	assert.throws(() => cleanAnswers({ ...a, english: "fluent" }));
	assert.equal(
		issues(
			{ ...a, mobile: "123", birthDate: "2020-02-31", duration: "0" },
			true,
		).length,
		4,
	);
});
test("M5 · deadlines in Europe/Rome", () => {
	assert.equal(romeInstant("2027-01-15T12:00"), "2027-01-15T12:00+01:00");
	assert.equal(romeInput("2027-07-14T10:00:00Z"), "2027-07-14T12:00");
	assert.equal(romeInstant("2027-03-28T02:25"), null);
	assert.equal(romeInstant("2027-10-31T02:25"), null);
});
test("M5 · Google signature, issuer, audience, nonce and verified Gmail address", async () => {
	const { privateKey, publicKey } = await generateKeyPair("RS256");
	const sign = (payload) =>
		new SignJWT({
			sub: "example",
			email: "candidate@gmail.com",
			email_verified: true,
			nonce: "unique",
			iss: "https://accounts.google.com",
			aud: "cdp",
			...payload,
		})
			.setProtectedHeader({ alg: "RS256" })
			.setIssuedAt()
			.setExpirationTime("2m")
			.sign(privateKey);
	const check = async (values) =>
		verifyGmail(await sign(values), publicKey, "cdp", "unique");
	assert.deepEqual(await check({}), {
		address: "candidate@gmail.com",
		subject: "example",
	});
	for (const p of [
		{ nonce: "wrong" },
		{ email_verified: false },
		{ email: "candidate@example.invalid" },
	])
		assert.equal(await check(p), null);
	for (const p of [{ iss: "other" }, { aud: "other" }])
		await assert.rejects(check(p));
	await assert.rejects(
		verifyGmail(
			await sign({}),
			(await generateKeyPair("RS256")).publicKey,
			"cdp",
			"unique",
		),
	);
});
