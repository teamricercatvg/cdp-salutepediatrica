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
	await page
		.getByRole("region", { name: "Per medici" })
		.getByRole("link", { name: "Programma" })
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
	await page.getByRole("link", { name: "Bando di ammissione" }).click();
	await expect(page).toHaveURL(/ammissioni\/medici/);
	await expect(
		page.getByRole("link", { name: "Bando di Ateneo" }),
	).toHaveAttribute("href", /^https:\/\/web\.uniroma2\.it\/.*bando_master/);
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
			if (path === "/")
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
