"use server";
import { backend, session } from "@/lib/access";
import { locale } from "@/lib/access-copy";
import {
	applicationFiles,
	ownApplications,
	windows,
} from "@/lib/admissions/server";
import {
	cleanAnswers,
	issues,
	declarations,
	type Answers,
	type AttachmentKind,
	allowedAttachments,
	clinicalAttachments,
} from "@/lib/admissions/form";

type Write = {
	owner: string;
	edition: string;
	revision: number;
	version: string;
	answers: Answers;
	lang: string;
	op: "save" | "submit" | "upload" | "supplement";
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
	const uploading = op === "upload" || op === "supplement";
	let payload: Answers;
	if (op === "supplement") {
		const a = (await ownApplications(user)).find((x) => x.edition === edition);
		if (
			a?.state !== "admitted" ||
			!input.kind ||
			!clinicalAttachments(a.answers).includes(input.kind)
		)
			return { error: "locked" };
		payload = a.answers;
	} else {
		try {
			payload = cleanAnswers(input.answers);
		} catch {
			// Keep previously saved free text editable until the candidate selects a new option.
			if (!revision) return { error: "invalid" };
			const previous = (await ownApplications(user)).find(
				(a) => a.edition === edition && a.state === "draft",
			);
			try {
				payload = cleanAnswers(input.answers, previous?.answers);
			} catch {
				return { error: "invalid" };
			}
		}
	}
	if (op === "submit" && issues(payload).length) return { error: "incomplete" };
	const filename = uploading
		? input.filename?.replace(/[/\\\p{Cc}]/gu, "_")
		: null;
	if (
		uploading &&
		(!input.kind ||
			!allowedAttachments(payload, op).includes(input.kind) ||
			!filename ||
			filename.length > 250 ||
			!filename.toLowerCase().endsWith(".pdf"))
	)
		return { error: "file" };
	const call =
		op === "submit"
			? (await windows()).find((c) => c.edition === edition)
			: undefined;
	if (op === "submit" && !call) return { error: "closed" };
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
			accepted: call ? declarations(lang, call.slug) : null,
			filename: filename ?? null,
			upload_kind: uploading ? input.kind : null,
		},
		undefined,
		true,
	);
	if (!r.ok) {
		if (
			r.status === 409 &&
			(await r.text()).includes("applications_one_draft_per_person")
		)
			return { error: "draftExists" };
		return { error: "failed" };
	}
	const data: Result = await r.json();
	if (uploading && data.file_id) {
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
