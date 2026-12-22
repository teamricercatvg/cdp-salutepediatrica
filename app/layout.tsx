import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { language } from "@/lib/site";

export const metadata: Metadata = {
	metadataBase: new URL("https://www.salutepediatricaglobale.it"),
	title: "Salute pediatrica globale | Tor Vergata",
};

export default async function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	const lang = await language();
	return (
		<html lang={lang}>
			<body>{children}</body>
		</html>
	);
}
