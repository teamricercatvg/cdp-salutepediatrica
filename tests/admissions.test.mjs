import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import { verifyGoogle } from "../lib/admissions/google.mjs";
import {
	countries,
	cleanAnswers,
	issues,
	requiredAttachments,
	missingAttachments,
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
test("M5 v3 · 249 countries, three complete languages, no minimum CEFR, dual EU citizenship", () => {
	assert.equal(new Set(countries).size, 249);
	for (const f of fields)
		for (const text of [
			f.label,
			...Object.values(f.options ?? {}),
			...Object.values(f.columns ?? {}),
		])
			for (const lang of ["it", "en", "es"]) assert.ok(text[lang]);
	assert.equal(Object.keys(levels).length, 7);
	assert.deepEqual(issues(cleanAnswers(complete)), []);
	assert.deepEqual(missingAttachments(complete, {}), ["cv"]);
	for (const f of visibleFields(complete).filter((f) => !f.optional))
		assert(
			issues(cleanAnswers({ ...complete, [f.key]: undefined })).some(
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
		issues({ ...a, residence: "SV", awarded: "abroad" }).map((f) => f.key),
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
		issues({ ...a, mobile: "123", birthDate: "2020-02-31", duration: "0" })
			.length,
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
		verifyGoogle(await sign(values), publicKey, "cdp", "unique");
	assert.deepEqual(await check({}), {
		address: "candidate@gmail.com",
		subject: "example",
		authoritative: true,
		first: "",
		last: "",
	});
	assert.deepEqual(
		await check({
			email: "User@example.invalid",
			hd: "example.invalid",
			given_name: "Ana",
			family_name: "Ruiz",
		}),
		{
			address: "user@example.invalid",
			subject: "example",
			authoritative: true,
			first: "Ana",
			last: "Ruiz",
		},
	);
	assert.equal(
		(await check({ email: "third@example.invalid" })).authoritative,
		false,
	);
	assert.equal(
		(await check({ email: "third@example.invalid", hd: "other.invalid" }))
			.authoritative,
		false,
	);
	for (const p of [
		{ nonce: "wrong" },
		{ email_verified: false },
		{ email: "invalid" },
	])
		assert.equal(await check(p), null);
	for (const p of [{ iss: "other" }, { aud: "other" }])
		await assert.rejects(check(p));
	await assert.rejects(
		verifyGoogle(
			await sign({}),
			(await generateKeyPair("RS256")).publicKey,
			"cdp",
			"unique",
		),
	);
});

test("§1.5 · citizenship, country of practice, recognition and all mandatory files", () => {
	const a = { ...complete, nationalities: ["SV", "GT"], residence: "IT" };
	assert.deepEqual(
		issues(a).map((f) => f.key),
		["practiceCountry", "professionalDegreeCountry"],
	);
	const local = cleanAnswers({
		...a,
		practiceCountry: "SV",
		professionalDegreeCountry: "SV",
	});
	assert.deepEqual(issues(local), []);
	assert.deepEqual(requiredAttachments(local), [
		"degreeCopy",
		"registration",
		"identity",
		"passport",
		"employment",
		"cv",
		"motivationLetter",
		"endorsement",
		"commitment",
	]);
	const foreign = { ...local, practiceCountry: "GT" };
	const all = requiredAttachments(foreign);
	assert.equal(all.length, 10);
	assert.ok(all.includes("recognition"));
	const files = Object.fromEntries(
		all.map((kind) => [kind, { status: "available" }]),
	);
	assert.deepEqual(missingAttachments(foreign, files), []);
	for (const key of all)
		for (const status of ["pending", "rejected", undefined]) {
			assert.deepEqual(
				missingAttachments(foreign, { ...files, [key]: { status } }),
				[key],
			);
		}
	const dual = cleanAnswers({
		...foreign,
		nationalities: ["SV", "DE"],
		residence: "SV",
	});
	assert.deepEqual(requiredAttachments(dual), ["cv"]);
	assert.equal(dual.practiceCountry, undefined);
	assert.equal(dual.professionalDegreeCountry, undefined);
	assert.deepEqual(
		requiredAttachments({ ...dual, nationalities: ["GB", "CH"] }),
		all.filter((k) => k !== "recognition"),
	);
	assert.ok(
		issues({ ...dual, nationalities: [] }).some(
			(i) => i.key === "nationalities",
		),
	);
});
