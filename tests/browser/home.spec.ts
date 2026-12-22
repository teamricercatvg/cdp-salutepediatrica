import { expect, test } from "@playwright/test";

test("Dalla home al programma, al modulo e al bando del corso scelto", async ({
	page,
}) => {
	await page.goto("/");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Salute pediatrica globale",
	);
	await expect(page.locator("main")).toContainText(
		"Apertura delle candidature per i due corsi da confermare",
	);
	await expect(page.locator("body")).not.toContainText(
		/Prototipo|simulazione|in preparazione/i,
	);
	await page.getByRole("link", { name: "Vedi i corsi" }).click();
	await expect(page).toHaveURL(/\/corsi\?lang=it$/);
	await page
		.getByRole("region", { name: "Per medici" })
		.getByRole("link", { name: "Scopri il corso" })
		.click();
	await page.getByRole("link", { name: "Vedi tutti gli 11 moduli" }).click();
	await page
		.getByRole("link", { name: /02 Terapia intensiva neonatale/ })
		.click();
	await expect(page).toHaveURL(/medici\/programma\/02/);
	await page.getByRole("link", { name: /Successivo/ }).click();
	await expect(page.locator("h1")).toHaveText("Chirurgia pediatrica d’urgenza");
	await page.getByRole("link", { name: /Precedente/ }).click();
	await page.getByRole("link", { name: "Torna al programma" }).click();
	await expect(page).toHaveURL(/#mod-02$/);
	await page.getByRole("link", { name: "Requisiti e candidatura" }).click();
	await expect(page).toHaveURL(/ammissioni\/medici/);
	await expect(page.locator("#documenti li")).toHaveCount(8);
	await expect(page.locator('a[href*="bando_master"]')).toHaveCount(0);
	await expect(page.locator("main form")).toHaveCount(0);
});

test("Ogni piano ha 20 CFU e moduli separati per corso", async ({ page }) => {
	for (const [course, count] of [
		["medici", 11],
		["infermieri", 9],
	] as const) {
		await page.goto(`/corsi/${course}/programma`);
		const rows = page.locator("ol li a");
		await expect(rows).toHaveCount(count);
		const links = await rows.evaluateAll((items) =>
			items.map((a) => [a.getAttribute("href"), a.textContent]),
		);
		expect(
			links.reduce(
				(sum, [, text]) => sum + Number(text?.match(/(\d+) CFU/)?.[1]),
				0,
			),
		).toEqual(20);
		expect(
			links.every(([href]) => href?.startsWith(`/corsi/${course}/programma/`)),
		).toBe(true);
		await expect(rows.nth(7)).toContainText("Nutrizione umana");
		await rows.last().click();
		await expect(page.getByRole("link", { name: /Successivo/ })).toHaveCount(0);
	}
	const invalid = await page.goto("/corsi/infermieri/programma/11");
	expect(invalid?.status()).toBe(404);
});

test("Menu da tastiera, chiusura e contatti", async ({ page }) => {
	await page.goto("/");
	const trigger = page.locator("summary");
	await trigger.focus();
	await page.keyboard.press("Enter");
	const doctors = page.getByRole("link", { name: "Per medici", exact: true });
	await expect(doctors).toBeVisible();
	await page.keyboard.press("Tab");
	await expect(doctors).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(doctors).toBeHidden();
	await expect(trigger).toBeFocused();
	await page.keyboard.press("Enter");
	await page.locator("header").getByRole("link", { name: "Chi siamo" }).click();
	await page.locator("main").getByRole("link", { name: "Contatti" }).click();
	await expect(page.locator('a[href^="mailto:"]')).toHaveCount(2);
});

test("Menu mobile e cambio lingua senza perdere il modulo", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/");
	await page.locator("summary").click();
	await page.getByRole("link", { name: "Per infermieri", exact: true }).click();
	await page.getByRole("link", { name: "Vedi tutti i 9 moduli" }).click();
	await page.locator("ol a").nth(2).click();
	for (const [code, title] of [
		["en", "Pediatric and Neonatal Nursing"],
		["es", "Enfermería pediátrica y neonatal"],
		["it", "Infermieristica pediatrica e neonatale"],
	]) {
		await page
			.getByRole("link", { name: code.toUpperCase(), exact: true })
			.click();
		await expect(page.locator("html")).toHaveAttribute("lang", code);
		await expect(page.locator("h1")).toHaveText(title);
		await expect(page).toHaveURL(
			new RegExp(`/infermieri/programma/03\\?lang=${code}`),
		);
	}
	await page.getByRole("link", { name: "ES", exact: true }).click();
	await page.goto("/");
	await expect(page.locator("html")).toHaveAttribute("lang", "es");
	await page.getByRole("link", { name: "Iniciar sesión" }).click();
	await expect(page.locator("h1")).toHaveText("Iniciar sesión");
});

test("Schermi stretti, errori di accesso e testi lunghi nelle tre lingue", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 710 });
	for (const lang of ["it", "en", "es"]) {
		for (const path of [
			"/",
			"/corsi",
			"/contatti",
			"/ammissioni/infermieri",
			"/corsi/infermieri/programma/09",
			"/login?status=error",
		]) {
			await page.goto(`${path + (path.includes("?") ? "&" : "?")}lang=${lang}`);
			await page.evaluate(() => document.fonts.ready);
			await expect(page.locator("html")).toHaveAttribute("lang", lang);
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth),
			).toBeLessThanOrEqual(320);
			if (path === "/corsi")
				expect(
					await page
						.locator(".card-title span")
						.last()
						.evaluate((node) => node.clientHeight),
				).toBeLessThan(42);
			if (path.startsWith("/login"))
				await expect(page.getByRole("status")).toBeVisible();
		}
	}
});

test("Marchio, foto e corsi restano leggibili su computer e telefono", async ({
	page,
}) => {
	for (const width of [1360, 390, 320]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto("/?lang=it");
		await page.evaluate(() => document.fonts.ready);
		const brand = page.getByRole("link", {
			name: /CDP Salute pediatrica globale/,
		});
		await expect(brand).toBeVisible();
		const photo = page.locator(".feature-photo img");
		await expect(photo).toHaveAttribute("src", /madre-bambino/);
		await expect(page.locator("main ol > li")).toHaveCount(3);
		await page.getByRole("link", { name: "Vedi i corsi" }).click();
		await expect(photo).toHaveAttribute("src", /madre-bambino/);
		await page.evaluate(() => document.fonts.ready);
		await expect(page.locator(".hero .lead")).toContainText(
			"salute materno-infantile",
		);
		await expect(page.locator(".hero .lead")).toContainText("tirocini");
		await photo.evaluate((img: HTMLImageElement) => img.decode());
		const picture = await photo.boundingBox();
		const lead = await page.locator(".hero .lead").boundingBox();
		if (!picture || !lead) throw new Error("Immagine o introduzione assente");
		if (width === 1360) expect(picture.x).toBeGreaterThan(lead.x + lead.width);
		else expect(picture.y).toBeGreaterThan(lead.y + lead.height);
		await expect(page.locator(".offer .primary").first()).toHaveCSS(
			"background-color",
			"rgb(0, 100, 72)",
		);
	}
});

test("Le foto delle visite restano nelle schede del rispettivo corso", async ({
	page,
}) => {
	for (const [slug, image] of [
		["medici", /visita-medici/],
		["infermieri", /visita-pediatrica/],
	] as const) {
		await page.goto(`/corsi/${slug}?lang=it`);
		await expect(page.locator(".feature-photo img")).toHaveAttribute(
			"src",
			image,
		);
		await page.getByRole("link", { name: "Corsi", exact: true }).click();
		await expect(page).toHaveURL(/\/corsi\?lang=it$/);
	}
});

test("La filigrana mantiene posizione e dimensioni anche senza foto", async ({
	page,
}) => {
	for (const width of [1360, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto("/");
		await expect(page.locator("main.watermark")).toHaveCount(0);
		const marks = [];
		for (const path of [
			"/corsi",
			"/corsi/medici",
			"/corsi/infermieri",
			"/ammissioni",
			"/login",
		]) {
			await page.goto(path);
			await page.evaluate(() => document.fonts.ready);
			const mark = await page.locator("main").evaluate((main) => {
				const style = getComputedStyle(main, "::before");
				const box = main.getBoundingClientRect();
				return {
					x: box.x + parseFloat(style.left),
					y: box.y + parseFloat(style.top),
					translate: style.translate,
					size: parseFloat(style.width),
					image: style.backgroundImage,
				};
			});
			expect(mark.image).toContain("cdp-parent-watermark.svg");
			expect(mark.size).toBeGreaterThan(width === 390 ? 207 : 350);
			marks.push(mark);
		}
		for (const mark of marks) expect(mark).toEqual(marks[0]);
	}
});

test("Scelta immediata del corso e testata compatta su telefono", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	for (const lang of ["it", "en", "es"]) {
		await page.goto(`/corsi?lang=${lang}`);
		await page.evaluate(() => document.fonts.ready);
		const choices = page.locator(".course-shortcuts a");
		await expect(choices).toHaveCount(2);
		for (const [i, slug] of ["medici", "infermieri"].entries()) {
			await expect(choices.nth(i)).toBeInViewport({ ratio: 1 });
			await expect(choices.nth(i)).toHaveAttribute(
				"href",
				`/corsi/${slug}?lang=${lang}`,
			);
		}
		await page.evaluate(() => window.scrollTo(0, 350));
		await expect(page.locator("header .logo")).not.toBeInViewport();
		for (const selector of [".brand", ".languages", "summary", ".access"]) {
			await expect(page.locator(`header ${selector}`)).toBeInViewport({
				ratio: 1,
			});
		}
		await page.locator("header summary").click();
		await expect(page.locator("header .dropdown .btn").last()).toBeInViewport();
		await page.keyboard.press("Escape");
		await choices.last().click();
		await expect(page).toHaveURL(`/corsi/infermieri?lang=${lang}`);
		await expect(page.locator(".practice a")).toHaveCount(0);
		await expect(page.locator(".practice")).toContainText(
			/lezioni interattive online|interactive online classes|clases interactivas en línea/i,
		);
		const update = /in aggiornamento|being updated|se están actualizando/;
		await expect(page.locator(".practice")).not.toContainText(update);
		await page.goto(`/ammissioni/faq?lang=${lang}`);
		await expect(page.locator("main")).toContainText(update);
	}
});

test("Passaggi di ammissione e collegamenti dalle news nelle tre lingue", async ({
	page,
}) => {
	for (const lang of ["it", "en", "es"]) {
		await page.goto(`/ammissioni?lang=${lang}`);
		const steps = page.locator(".admission-steps > li");
		await expect(steps).toHaveCount(3);
		await expect(page.locator('a[href*="bando_master"]')).toHaveCount(1);
		await expect(steps.first().locator("a.primary")).toHaveCount(2);
		await expect(steps.nth(1).locator("a.text-link")).toHaveAttribute(
			"href",
			`/ammissioni/faq?lang=${lang}`,
		);
		await expect(steps.last().locator("a.btn")).toHaveAttribute(
			"href",
			`/login?lang=${lang}`,
		);
		await page.goto(`/news?lang=${lang}`);
		await expect(page.locator("article time").first()).toBeVisible();
		await page.locator('article a[href^="/corsi?"]').first().click();
		await expect(page).toHaveURL(`/corsi?lang=${lang}`);
	}
});

test("Documenti ufficiali separati dalle guide cliniche per corso e lingua", async ({
	page,
}) => {
	for (const course of ["medici", "infermieri"]) {
		for (const lang of ["it", "en", "es"]) {
			await page.goto(`/corsi/${course}?lang=${lang}`);
			const section = page.locator(".university-docs");
			await expect(section.locator("h2")).toBeVisible();
			await expect(
				section.locator('a[href^="https://web.uniroma2.it/"]'),
			).toHaveCount(1);
			const links = section.locator('a[hreflang="it"][target="_blank"]');
			const ids = course === "medici" ? [] : [60582, 60583];
			await expect(links).toHaveCount(ids.length);
			for (const [i, id] of ids.entries()) {
				expect(await links.nth(i).getAttribute("href")).toMatch(
					new RegExp(`^/ateneo/2026-2027/[a-z0-9-]+-${id}[.]pdf$`),
				);
			}
			await expect(section.locator('a[href$="#cifapps"]')).toHaveCount(
				course === "medici" ? 1 : 0,
			);
			await expect(
				page.locator('.clinical-guide a[href^="/guide/modello-s-"]'),
			).toHaveAttribute("href", `/guide/modello-s-${course}.pdf`);
		}
	}
});

test("Candidatura senza corso e accesso ai due moduli riservati", async ({
	page,
}) => {
	await page.goto("/area/candidatura?lang=en");
	await expect(page).toHaveURL("/ammissioni?lang=en");
	for (const course of ["medici", "infermieri"]) {
		const response = await page.goto("/area/candidatura/" + course);
		await expect(page).toHaveURL("/login");
		expect(response?.status()).toBe(200);
	}
});
