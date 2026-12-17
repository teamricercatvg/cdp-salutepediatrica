import { backend, session } from "../access";
import { redirect } from "next/navigation";
import { cache } from "react";
import {
	t,
	type WindowInfo,
	type Application,
	type AttachmentFile,
	type Files,
} from "./form";
export const windows = cache(async (): Promise<WindowInfo[]> => {
	if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) return [];
	try {
		const r = await backend("/rest/v1/rpc/admission_windows", {});
		return r.ok ? await r.json() : [];
	} catch {
		return [];
	}
});
export const openMessage = t(
	"Candidature aperte. Consulta le scadenze del corso scelto.",
	"Applications are open. Check your course deadline.",
	"Solicitudes abiertas. Consulta el plazo de tu curso.",
);
export const closed = t(
	"Candidature chiuse",
	"Applications closed",
	"Solicitudes cerradas",
);
export const signup = t(
	"Crea un account",
	"Create an account",
	"Crear una cuenta",
);
export async function records<T>(
	path: string,
	token: string,
	body?: object,
): Promise<T[]> {
	const r = await backend("/rest/v1/" + path, body, token);
	if (!r.ok) throw Error("Admission records unavailable");
	return r.json();
}
export type User = NonNullable<Awaited<ReturnType<typeof session>>>;
export async function signedIn() {
	const user = await session();
	if (!user?.verified) redirect("/login");
	return user;
}
export async function identity(user: User) {
	return (
		await records<{ first_name: string; last_name: string }>(
			"rpc/candidate_identity",
			user.token,
			{},
		)
	)[0];
}
export const management = (user: User) =>
	user.roles.some((role) => role === "admin" || role === "manager");
export async function ownApplications(user: User) {
	return records<Application>(
		"applications?select=*&person=eq." + user.id,
		user.token,
	);
}
export async function applicationFiles(
	application: string | undefined,
	token: string,
): Promise<Files> {
	if (!application) return {};
	const rows = await records<AttachmentFile>(
		"documents?select=id,admission_kind,original_name,status&admission_kind=not.is.null&application=eq." +
			application,
		token,
	);
	return Object.fromEntries(rows.map((row) => [row.admission_kind, row]));
}
