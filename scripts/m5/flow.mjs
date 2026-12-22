// Run only on a disposable local Supabase with next start on port 3305.
import { chromium, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const api = "http://127.0.0.1:55321";
const base = "http://127.0.0.1:3305";
const mail = "http://127.0.0.1:55324/api/v1";
assert.equal(process.env.SUPABASE_URL, api);
assert.equal(process.env.PGHOST, "127.0.0.1");
assert.equal(process.env.PGPORT, "55322");
const sql = (statement) =>
	execFileSync("psql", ["-XAt", "-v", "ON_ERROR_STOP=1", "-c", statement], {
		encoding: "utf8",
	}).trim();
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
const admin = (path, body, headers = {}) =>
	fetch(api + path, {
		method: body ? "POST" : "GET",
		headers: {
			apikey: service,
			authorization: "Bearer " + service,
			"content-type": "application/json",
			...headers,
		},
		body: body instanceof Buffer ? body : JSON.stringify(body),
	});
const browser = await chromium.launch({
	channel: process.env.PLAYWRIGHT_CHANNEL,
});
const name = "m5-" + randomUUID().slice(0, 8),
	password = randomUUID(),
	email = name + "@example.invalid";
const eu = process.argv.includes("--eu");
const mobile = process.argv.includes("--mobile"),
	slug = mobile ? "infermieri" : "medici";
const page = await browser.newPage({
	baseURL: base,
	viewport: mobile ? { width: 390, height: 844 } : { width: 1380, height: 940 },
});
page.setDefaultTimeout(7500);
const btn = (s) => page.getByRole("button", { name: s, exact: true });
const field = (s) => page.locator('[name="' + s + '"]');
const fill = (s, v) => field(s).fill(v);
const choose = (s, v) => field(s).selectOption(v);
const step = async (n) => {
	await page.locator("aside button").nth(n).click();
	await expect(page.locator("aside button").nth(n)).toHaveAttribute(
		"aria-current",
		"step",
	);
};
const screenshot = async (tag) => {
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.screenshot({
		path: "/tmp/cdp-m5-" + slug + "-" + tag + ".png",
		fullPage: true,
	});
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBeLessThanOrEqual(page.viewportSize().width);
};
const login = async (address) => {
	await page.goto("/login?lang=it");
	await fill("email", address);
	await fill("password", password);
	await btn("Accedi").click();
	await expect(page).toHaveURL(/\/area\?/);
};
try {
	sql("update admission_calls set enabled=false");
	await page.goto("/ammissioni/" + slug + "?lang=it");
	await page.getByRole("link", { name: "Registrati" }).click();
	await fill("firstName", "Sofía María");
	await fill("lastName", "Esempio");
	await fill("email", email);
	await fill("password", password);
	await fill("confirm", password + "bad");
	await btn("Registrati").click();

	assert.equal(await field("confirm").evaluate((e) => e.validity.valid), false);
	await fill("confirm", password);
	await screenshot("registration");
	await btn("Registrati").click();
	await expect(page.getByRole("status")).toContainText("Controlla la posta");
	const list = await (await fetch(mail + "/messages")).json();
	const msg = list.messages.find((m) =>
		m.To.some((to) => to.Address === email),
	);
	assert(msg, "verification missing");
	const html = (await (await fetch(mail + "/message/" + msg.ID)).json()).HTML;
	assert(html.includes("type=signup") && html.includes("lang=it"));
	const hash = html.replaceAll("&amp;", "&").match(/[?&]token=([^"&\s]+)/)?.[1];
	assert(hash, "missing hash");
	assert.equal(
		sql(
			"select count(*) from public.profiles p join auth.users u on u.id=p.id where u.email='" +
				email +
				"'",
		),
		"0",
	);
	await page.goto("/login?lang=it");
	await fill("email", email);
	await fill("password", password);
	await btn("Accedi").click();
	await expect(page.getByRole("status")).toContainText("Controlla la posta");
	const verification =
		"/login?type=signup&lang=it&token=" + encodeURIComponent(hash);
	await page.goto(verification);
	await expect(field("password")).toHaveCount(0);
	await expect(page.locator("main input:not([type=hidden])")).toHaveCount(0);
	await btn("Conferma email").click();
	await expect(page.getByRole("status")).toContainText("Email confermata");
	await page.goto(verification);
	await btn("Conferma email").click();
	await expect(page.getByRole("status")).toContainText("Link scaduto");
	await login(email);
	await expect(page.getByText("Candidature chiuse")).toHaveCount(2);
	await expect(page.locator('a[href*="/area/candidatura/"]')).toHaveCount(0);
	sql("update admission_calls set enabled=true");
	await page.reload();
	await expect(page.getByText("Inizia la domanda")).toHaveCount(2);
	console.log(
		"Closed-window registration, unverified login rejection, activation, replay and access passed",
	);
	await page.locator('a[href*="/area/candidatura/' + slug + '"]').click();
	await expect(field("firstName")).toHaveValue("Sofía María");
	await fill("birthCity", "San Salvador");
	await btn("Salva bozza").click();
	await expect(page.locator(".m5-controls")).toContainText("Bozza salvata");
	await expect(page.locator(".m5-missing")).toContainText("Data di nascita");
	await choose("birthDate-year", "1990");
	await choose("birthDate-month", "04");
	await choose("birthDate-day", "04");
	await choose("birthCountry", "SV");
	await choose("nationalities", "SV");
	if (eu) await choose("nationalities", "IT");
	await choose("residence", "SV");
	await choose("visa", "unknown");
	await choose("residence", "IT");
	await expect(field("visa")).toHaveCount(0);
	await screenshot("form");
	await page.getByRole("link", { name: "ES", exact: true }).click();
	await expect(page.locator("html")).toHaveAttribute("lang", "es");
	await expect(field("birthDate-year")).toHaveValue("1990");
	await page.reload();
	await expect(field("birthCity")).toHaveValue("San Salvador");
	await page.getByRole("link", { name: "EN", exact: true }).click();
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await step(1);
	if (!eu) {
		await choose("practiceCountry", mobile ? "GT" : "SV");
		await choose("professionalDegreeCountry", "SV");
	}
	await expect(page.locator('.m5-optional a[href^="/guide/attivita-clinica-"]')).toHaveAttribute(
		"href",
		`/guide/attivita-clinica-${slug}-en.pdf`,
	);
	await expect(page.locator('[data-phase="clinical"]')).toHaveCount(0);
	await expect(page.locator('.m5-optional a[href^="/guide/modello-s-"]')).toHaveAttribute(
		"href",
		`/guide/modello-s-${slug}.pdf`,
	);
	const nr = eu ? 2 : mobile ? 9 : 8;
	await expect(
		page.locator('[data-phase=required] input[type="file"]'),
	).toHaveCount(nr);
	await choose("profession", mobile ? "nurse" : "doctor");
	await fill("degree", "Licenciatura");
	await fill("university", "Universidad Ejemplo");
	await choose("degreeDate-year", "2019");
	await choose("degreeDate-month", "10");
	await choose("degreeDate-day", "10");
	await fill("faculty", "Salud");
	await choose("duration", "5");
	await choose("unit", "years");
	await choose("awarded", "abroad");
	await choose("degreeLanguage", "es");
	await choose("transcriptLanguage", "es");
	const input = field("file-cv");
	await input.setInputFiles({
		name: "bad.txt",
		mimeType: "text/plain",
		buffer: Buffer.from("fake"),
	});
	await expect(page.locator("main [role=alert]")).toBeVisible();
	const doc = await browser.newPage();
	await doc.setContent("<h1>Synthetic CV</h1>");
	const pdf = await doc.pdf();
	await doc.close();
	const file = { name: "CV.pdf", mimeType: "application/pdf", buffer: pdf };
	await page.route("**/object/upload/sign/**", (r) => r.abort(), { times: 1 });
	await input.setInputFiles(file);
	await expect(page.locator("main [role=alert]")).toContainText("interrupted");
	const uploaded = page.waitForResponse(
		(r) =>
			r.request().method() === "PUT" &&
			r.url().includes("/object/upload/sign/"),
	);
	await input.setInputFiles(file);
	const put = await uploaded;
	if (!put.ok())
		console.log("Storage response", put.status(), (await put.json()).message);
	await expect(btn("Save draft")).toBeEnabled();
	await expect(page.locator(".m5-field [role=status]")).toContainText(
		"Checking",
	);
	await expect(page.locator("progress")).toHaveCount(0);
	const query =
		"select a.cv from applications a join auth.users u on u.id=a.person where u.email='" +
		email +
		"'";
	const cv = sql(query);
	const raw = await admin("/storage/v1/object/cdp-quarantine/" + cv);
	assert.equal(raw.status, 200);
	assert(pdf.equals(Buffer.from(await raw.arrayBuffer())));
	// The scanner is covered independently. Simulate promotion only in this throwaway instance.
	const copy = await admin("/storage/v1/object/cdp-documents/" + cv, pdf, {
		"content-type": "application/pdf",
	});
	assert.equal(copy.ok, true);
	sql("update public.documents set status='available' where id='" + cv + "'");
	await page.reload();
	await step(1);
	await expect(page.locator(".m5-field [role=status]")).toContainText(
		"PDF ready",
	);
	console.log("Resume, languages, signed upload retry passed");
	await step(2);
	await field("italian").first().check();
	await field("english").nth(4).check();
	await step(3);
	await btn("+ Add entry").nth(3).click();
	await page.locator(".m5-row input").first().fill("Example Clinic");
	await fill("motivation", "A".repeat(501));
	await expect(field("motivation")).toHaveValue("A".repeat(500));
	await expect(page.locator("#motivation-counter")).toContainText(
		"Characters remaining: 0",
	);
	await fill("motivation", "Motivación con acentos");
	await step(4);
	await expect(page.locator("input[type=checkbox]:checked")).toHaveCount(0);
	for (const box of await page.locator("input[type=checkbox]").all())
		await box.check();
	await btn("Save and continue").click();
	{
		await expect(btn("Confirm and submit")).toBeDisabled();
		await expect(page.locator(".m5-missing li")).toHaveCount(nr - 1);
		await page.locator(".m5-missing button").first().click();
		await expect(field("file-degreeCopy")).toBeFocused();
		const fileNames = await page
			.locator('[data-phase=required] input[type="file"]')
			.evaluateAll((list) => list.map((e) => e.name.slice(5)));
		await screenshot("attachments");
		const id = sql("select id from applications where cv='" + cv + "'");
		for (const kind of fileNames.filter((k) => k !== "cv")) {
			const uploaded = page.waitForResponse(
				(r) =>
					r.request().method() === "PUT" &&
					r.url().includes("/object/upload/sign/"),
			);
			await field("file-" + kind).setInputFiles({
				...file,
				name: kind + ".pdf",
			});
			assert.equal((await uploaded).ok(), true);
			await expect(btn("Save draft")).toBeEnabled();
			const key = sql(
				"select id from documents where application='" +
					id +
					"' and admission_kind='" +
					kind +
					"'",
			);
			assert(key);
			const uploadedFile = await admin(
				"/storage/v1/object/cdp-quarantine/" + key,
			);
			assert(pdf.equals(Buffer.from(await uploadedFile.arrayBuffer())));
			const accepted = await admin(
				"/storage/v1/object/cdp-documents/" + key,
				pdf,
				{ "content-type": "application/pdf" },
			);
			assert(accepted.ok);
			if (kind !== (eu ? "degreeCopy" : "commitment"))
				sql(
					"update public.documents set status='available' where id='" +
						key +
						"'",
				);
		}
		await page.reload();
		await step(5);
		await expect(btn("Confirm and submit")).toBeDisabled();
		await expect(page.locator(".m5-missing li")).toHaveCount(1);
		await expect(page.locator(".m5-missing")).toContainText(
			eu ? "Medical degree" : "Personal commitment letter",
		);
		sql(
			"update public.documents set status='available' where application='" +
				id +
				"' and admission_kind='" +
				(eu ? "degreeCopy" : "commitment") +
				"'",
		);
		console.log("Blocked until final letter passed verification", slug, nr);
	}
	await expect(btn("Confirm and submit")).toBeEnabled({ timeout: 20000 });
	await page.goto("/area?lang=en");
	await page.getByRole("link", { name: "Review and submit" }).click();
	await expect(btn("Confirm and submit")).toBeEnabled();
	await screenshot("review");
	await btn("Confirm and submit").click();
	await btn("Return to review").click();
	await btn("Confirm and submit").click();
	await btn("Submit application").click();
	await expect(page.locator(".m5-receipt")).toBeVisible();
	await expect(page.locator(".m5-summary")).toContainText(
		"Motivación con acentos",
	);
	await expect(page.locator("main input")).toHaveCount(0);
	await screenshot("receipt");
	await expect(
		page.locator('.m5-summary a[href^="/area/allegati/"]'),
	).toHaveCount(nr);
	const url = await page
		.getByRole("link", { name: "CV.pdf" })
		.getAttribute("href");
	const read = await page.request.get(base + url);
	assert.equal(read.status(), 200);
	assert(pdf.equals(await read.body()));
	const id = sql("select id from applications where cv='" + cv + "'");
	assert.equal(
		sql(
			"select count(*) from admission_history where application='" + id + "'",
		),
		"1",
	);
	await page.goto("/area/domande");
	await expect(page).toHaveURL(/\/area$/);
	console.log("Submitted, frozen, CV download passed");
	const staff = name + "-staff@example.invalid";
	const response = await admin("/auth/v1/admin/users", {
		email: staff,
		password,
		email_confirm: true,
	});
	const person = (await response.json()).id;
	assert(person);
	sql(
		"insert into profiles(id,display_name) values ('" +
			person +
			"','Synthetic');insert into staff_roles(person,role) values('" +
			person +
			"','manager')",
	);
	await login(staff);
	await expect(page.locator("h1")).toHaveText("Pannello di gestione");
	await expect(
		page.getByRole("link", { name: "Domande di ammissione", exact: true }),
	).toBeVisible();
	await screenshot("staff");
	await page.goto("/area/domande/anteprima?lang=it");
	await expect(page.locator("#clinicalNotice")).toBeVisible();
	await expect(page.locator("main input[type=file]:disabled")).toHaveCount(2);
	await expect(page.locator("main form")).toHaveCount(0);
	const previewSteps = page.locator(".m5-index a");
	await expect(previewSteps).toHaveCount(5);
	await previewSteps.nth(3).click();
	await expect(previewSteps.nth(3)).toHaveAttribute("aria-current", "location");
	await expect(page.locator("#motivation")).toBeInViewport();
	await previewSteps.first().click();
	await previewSteps.nth(1).click();
	await expect(page.locator('.m5-optional a[href^="/guide/attivita-clinica-"]')).toBeInViewport();
	await expect(previewSteps.nth(1)).toHaveAttribute("aria-current", "location");
	await previewSteps.first().click();
	await choose("residence", "SV");
	await expect(field("visa")).toBeVisible();
	await choose("residence", "IT");
	await expect(field("visa")).toHaveCount(0);
	await choose("nationalities", "SV");
	await expect(page.locator("main input[type=file]:disabled")).toHaveCount(8);
	await expect(page.locator(".m5-attachments")).toContainText(
		"Titolo di laurea in Medicina",
	);
	await choose("previewCourse", "infermieri");
	await expect(page.locator(".m5-attachments")).toContainText(
		"Titolo di laurea in Infermieristica",
	);
	await choose("practiceCountry", "SV");
	await choose("professionalDegreeCountry", "IT");
	await expect(page.locator("main input[type=file]:disabled")).toHaveCount(9);
	await screenshot("preview");
	await choose("nationalities", "FR");
	await expect(page.locator("main input[type=file]:disabled")).toHaveCount(2);
	await page.goto("/area/domande?lang=it&search=" + name);
	await expect(page.locator(".m5-list")).toHaveCount(1);
	await page.locator(".m5-list").click();
	const links = page.locator('.m5-summary a[href^="/area/allegati/"]');
	await expect(links).toHaveCount(nr);
	for (const link of await links.all()) {
		const response = await page.request.get(
			base + (await link.getAttribute("href")),
		);
		assert.equal(response.status(), 200);
		assert(pdf.equals(await response.body()));
	}
	console.log("All staff downloads passed", nr);
	await page.locator("main summary").click();
	await choose("step", "integration");
	await fill("note", "Contatta la segreteria");
	await btn("Pubblica e notifica").click();
	await expect(page.locator(".m5-events")).toContainText(
		"Contatta la segreteria",
	);
	await login(email);
	await page.locator('a[href*="/area/candidatura/' + slug + '"]').click();
	await expect(page.locator(".m5-events")).toContainText(
		"Contatta la segreteria",
	);
	await expect(page.locator("#clinical")).toHaveCount(0);
	console.log(
		"Staff preview, filters, request and read-only timeline passed",
		slug,
	);
	sql(
		"insert into enrolments(person,edition) select person,edition from applications where id='" +
			id +
			"';insert into staff_roles(person,role) select person,'student' from applications where id='" +
			id +
			"'",
	);
	await login(email);
	await expect(page.locator("main")).toContainText("Iscrizione registrata");
	await page.locator('a[href*="/area/candidatura/' + slug + '"]').click();
	await expect(page.locator(".m5-events")).toContainText(
		"Contatta la segreteria",
	);
	console.log("Same identity after enrolment passed", slug);
} catch (e) {
	console.log(
		"Page",
		new URL(page.url()).pathname,
		(await page.locator("main").innerText()).slice(-430),
	);
	console.error(
		String(e)
			.replace(/token=[^\s&"]+/g, "[redacted]")
			.slice(0, 540),
	);
	process.exitCode = 1;
} finally {
	await browser.close();
}
