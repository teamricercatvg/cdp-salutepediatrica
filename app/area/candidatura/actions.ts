"use server";
import { backend, session } from "@/lib/access";
import { locale } from "@/lib/access-copy";
import { applicationFiles } from "@/lib/admissions/server";
import {
	cleanAnswers,
	issues,
	declarations,
	type Answers,
	type AttachmentKind,
	requiredAttachments,
} from "@/lib/admissions/form";

type Write = {
	owner: string;
	edition: string;
	revision: number;
	version: string;
	answers: Answers;
	lang: string;
	op: "save" | "submit" | "upload";
	filename?: string;
	kind?: AttachmentKind;
};
type Result = {
	error?: string;
	id?: string;
	revision?: number;
	file_id?: string;
	updated?: string;
	submitted?: boolean;
	upload?: string;
};
export async function write(input: Write): Promise<Result> {
	const user = await session();
	if (!user?.verified || user.id !== input.owner) return { error: "expired" };
	const { edition, revision, version, op } = input,
		lang = locale(input.lang);
	let payload: Answers;
	try {
		payload = cleanAnswers(input.answers);
	} catch {
		return { error: "invalid" };
	}
	if (op === "submit" && issues(payload).length) return { error: "incomplete" };
	const filename =
		op === "upload" ? input.filename?.replace(/[/\\\p{Cc}]/gu, "_") : null;
	if (
		op === "upload" &&
		(!input.kind ||
			!requiredAttachments(payload).includes(input.kind) ||
			!filename ||
			filename.length > 250 ||
			!filename.toLowerCase().endsWith(".pdf"))
	)
		return { error: "file" };
	const r = await backend(
		"/rest/v1/rpc/write_admission",
		{
			actor_id: user.id,
			target: edition,
			expected: revision,
			op,
			payload,
			locale: lang,
			version_seen: version,
			accepted: op === "submit" ? declarations(lang) : null,
			filename: filename ?? null,
			upload_kind: op === "upload" ? input.kind : null,
		},
		undefined,
		true,
	);
	if (!r.ok) return { error: "failed" };
	const data: Result = await r.json();
	if (op === "upload" && data.file_id) {
		// The signed PUT only authorizes this fresh UUID, without overwrite or a session token.
		const ticket = await backend(
			"/storage/v1/object/upload/sign/cdp-quarantine/" + data.file_id,
			{},
			user.token,
		);
		if (!ticket.ok) return { ...data, error: "upload" };
		const { url } = await ticket.json();
		if (
			typeof url !== "string" ||
			!url.startsWith(
				"/object/upload/sign/cdp-quarantine/" + data.file_id + "?",
			)
		)
			return { ...data, error: "upload" };
		data.upload = process.env.SUPABASE_URL + "/storage/v1" + url;
	}
	return data;
}
export async function checkFiles(id: string) {
	const user = await session();
	if (!user?.verified || !/^[a-f0-9-]{36}$/.test(id)) return null;
	return applicationFiles(id, user.token);
}
