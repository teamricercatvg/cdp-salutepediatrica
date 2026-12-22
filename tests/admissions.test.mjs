import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import { verifyGoogle } from "../lib/admissions/google.mjs";
import {
	countries,
	cleanAnswers,
	issues,
	requiredAttachments,
	clinicalAttachments,
	clinicalStatus,
	declarations,
	allowedAttachments,
	missingAttachments,
	sectionProgress,
	fields,
	levels,
	visibleFields,
} from "../lib/admissions/form.ts";
import { romeInput, romeInstant } from "../lib/admissions/rome.ts";
const complete = {
	firstName: "Sofía",
	motivation: "Obiettivi",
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
	clinicalNotice: true,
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
	assert.deepEqual(missingAttachments(complete, {}), ["cv", "degreeCopy"]);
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
		"endorsement",
		"commitment",
	]);
	const foreign = { ...local, practiceCountry: "GT" };
	const all = requiredAttachments(foreign);
	assert.equal(all.length, 9);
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
	assert.deepEqual(requiredAttachments(dual), ["cv", "degreeCopy"]);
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
test("M5 · duration and document language choices", () => {
	const data = {
		...complete,
		awarded: "abroad",
		degreeLanguage: "it",
		transcriptLanguage: "es",
		duration: "12",
		unit: "semesters",
	};
	assert.deepEqual(issues(cleanAnswers(data)), []);
	for (const invalid of [
		{ degreeLanguage: "??" },
		{ transcriptLanguage: "??" },
		{ duration: "0" },
		{ unit: "days" },
	])
		assert.throws(() => cleanAnswers({ ...data, ...invalid }));
});
test("M5 · keep existing free text in drafts until a new language is chosen", () => {
	const previous = {
		...complete,
		awarded: "abroad",
		degreeLanguage: "Italiano",
		transcriptLanguage: "en",
	};
	const draft = cleanAnswers(previous, previous);
	assert.equal(draft.degreeLanguage, "Italiano");
	assert.deepEqual(
		issues(draft).map((f) => f.key),
		["degreeLanguage"],
	);
	assert.throws(() =>
		cleanAnswers({ ...draft, degreeLanguage: "changed" }, previous),
	);
});

test("Clinical PDFs · distinct upload phases across countries", () => {
	for (const country of ["SV", "KE", "BR", "IN"]) {
		const a = {
			nationalities: [country],
			professionalDegreeCountry: country,
			practiceCountry: country,
		};
		const all = [
			...allowedAttachments(a),
			...allowedAttachments(a, "supplement"),
		];
		assert.deepEqual(allowedAttachments(a), requiredAttachments(a));
		assert.deepEqual(
			allowedAttachments(a, "supplement"),
			clinicalAttachments(a),
		);
		assert.equal(clinicalAttachments(a).length, 7);
		assert.equal(new Set(all).size, all.length);
		assert.deepEqual(missingAttachments(a, {}), requiredAttachments(a));
		assert.deepEqual(
			clinicalAttachments({ ...a, nationalities: ["IT", country] }),
			["identity", "registration", "transcript", "licence", "insurance"],
		);
		assert.deepEqual(
			clinicalAttachments({ ...a, professionalDegreeCountry: "FR" }),
			["transcript", "licence", "insurance"],
		);
	}
});
test("Italy · degree and CV required, optional documents never block submission", () => {
	const a = { nationalities: ["IT"] };
	assert.deepEqual(requiredAttachments(a), ["cv", "degreeCopy"]);
	const available = { status: "available" };
	assert.deepEqual(
		missingAttachments(a, { cv: available, degreeCopy: available }),
		[],
	);
	assert.equal(new Set(allowedAttachments(a)).size, 2);
});
test("Motivation letter · mandatory text with 500 character limit", () => {
	const letter = "à ".repeat(249) + "ab";
	assert.equal(
		cleanAnswers({ ...complete, motivation: letter }).motivation,
		letter,
	);
	assert.throws(() => cleanAnswers({ ...complete, motivation: letter + "a" }));
	for (const motivation of ["  ", letter + "a"])
		assert.deepEqual(
			issues({ ...complete, motivation }).map((f) => f.key),
			["motivation"],
		);
	assert.ok(!allowedAttachments(complete).includes("motivationLetter"));
});

test("Clinical notice is acknowledged before submission in all languages", () => {
	assert.deepEqual(
		issues(cleanAnswers({ ...complete, clinicalNotice: false })).map(
			(f) => f.key,
		),
		["clinicalNotice"],
	);
	for (const lang of ["it", "en", "es"]) {
		const snapshot = declarations(lang, "infermieri");
		assert.ok(snapshot.clinicalNotice);
		assert.equal(snapshot.clinicalGuide, "infermieri-" + lang + "-2026-12");
	}
});
test("Clinical review never validates a pending or replaced document", () => {
	const review = { decision: "validated", document_id: "a" };
	assert.equal(
		clinicalStatus(review, { id: "a", status: "available" }),
		"validated",
	);
	assert.equal(
		clinicalStatus(review, { id: "b", status: "available" }),
		"review",
	);
	assert.equal(
		clinicalStatus(review, { id: "a", status: "pending" }),
		"review",
	);
	assert.equal(
		clinicalStatus(review, { id: "a", status: "rejected" }),
		"revise",
	);
	assert.equal(clinicalStatus({ decision: "exempt" }), "exempt");
});

test("Avanzamento per sezione, campi condizionali e stato dei documenti", () => {
	const available = { status: "available" };
	const files = { cv: available, degreeCopy: available };
	assert.deepEqual(
		sectionProgress(complete, files),
		[100, 100, 100, 100, 100, 100],
	);
	const pending = sectionProgress(complete, {
		...files,
		cv: { status: "pending" },
	});
	assert.ok(pending[1] < 100 && pending[5] < 100);
	assert.ok(
		sectionProgress({ ...complete, nationalities: ["SV"] }, files)[1] <
			pending[1],
	);
	assert.ok(sectionProgress({ ...complete, privacy: false }, files)[4] < 100);
	assert.equal(sectionProgress({}, {}).at(-1), 0);
});
