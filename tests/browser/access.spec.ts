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
