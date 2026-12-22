import { expect, test } from "@playwright/test";
test("Area protetta e recupero in spagnolo", async ({ page }) => {
	await page.goto("/area");
	await expect(page).toHaveURL(/\/login$/);
	await page.getByRole("link", { name: "ES", exact: true }).click();
	await expect(
		page.getByRole("heading", { name: "Iniciar sesión" }),
	).toBeVisible();
	await page.getByRole("link", { name: "Recuperar contraseña" }).click();
	await expect(page.getByLabel("Email")).toBeVisible();
});
test("Il link di invito mostra la scelta della password senza consumarlo", async ({
	page,
}) => {
	await page.goto("/login?type=invite&token=display-only&lang=en");
	await expect(
		page.getByRole("heading", { name: "Choose your password" }),
	).toBeVisible();
	await expect(page.getByLabel("Repeat password")).toHaveAttribute(
		"autocomplete",
		"new-password",
	);
});

test("Il login consente a Google solo l’origine HTTPS e protegge i link di attivazione", async ({
	page,
}) => {
	await page.goto("/login");
	const meta = page.locator('meta[name="referrer"]');
	await expect(meta).toHaveAttribute(
		"content",
		process.env.GOOGLE_CLIENT_ID ? "strict-origin" : "no-referrer",
	);
	for (const path of [
		"/login?type=invite&token=test-only",
		"/login?type=recovery&token=test-only",
		"/login?mode=recover",
	]) {
		await page.goto(path);
		await expect(meta).toHaveAttribute("content", "no-referrer");
		await expect(
			page.locator('script[src*="accounts.google.com"]'),
		).toHaveCount(0);
	}
});

test("Registrazione sempre disponibile per i due corsi e dal login", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 780 });
	for (const path of [
		"/ammissioni/medici",
		"/ammissioni/infermieri",
		"/login",
	]) {
		await page.goto(path + "?lang=it");
		await page.getByRole("link", { name: "Registrati", exact: true }).click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Registrati",
		);
		await expect(page.locator("input[autocomplete=new-password]")).toHaveCount(
			2,
		);
		for (const name of [
			"firstName",
			"lastName",
			"password",
			"confirm",
			"email",
		])
			await expect(page.locator('input[name="' + name + '"]')).toHaveAttribute(
				"required",
				"",
			);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(320);
	}
	await page.getByRole("link", { name: "ES", exact: true }).click();
	await expect(page.locator("h1")).toHaveText("Registrarse");
	await page.getByRole("link", { name: "EN", exact: true }).click();
	await expect(page.locator("h1")).toHaveText("Register");
});
test("La conferma non carica Google e non richiede una nuova password", async ({
	page,
}) => {
	await page.goto("/login?type=signup&token=display-only");
	await expect(
		page.getByRole("button", { name: "Conferma email" }),
	).toBeVisible();
	await expect(page.locator("input[type=password]")).toHaveCount(0);
	await expect(page.locator('script[src*="accounts.google.com"]')).toHaveCount(
		0,
	);
	await expect(page.locator("meta[name=referrer]")).toHaveAttribute(
		"content",
		"no-referrer",
	);
});

test("Il login alterna la visibilità senza perdere la password o inviare il modulo", async ({
	page,
}) => {
	await page.goto("/login?lang=it");
	const field = page.locator('input[autocomplete="current-password"]');
	await field.fill("test-locale");
	await expect(field).toHaveAttribute("type", "password");
	await page.getByRole("button", { name: "Mostra password" }).click();
	await expect(field).toHaveAttribute("type", "text");
	await page.getByRole("button", { name: "Nascondi password" }).press("Enter");
	await expect(field).toHaveAttribute("type", "password");
	await expect(field).toHaveValue("test-locale");
});

test("L’elenco degli account studenti richiede una sessione", async ({
	page,
}) => {
	await page.goto("/area/studenti");
	await expect(page).toHaveURL(/\/login$/);
});
