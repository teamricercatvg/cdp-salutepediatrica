import { attachmentGuide } from "@/lib/admissions/attachments";
import {
	requiredAttachments,
	clinicalAttachments,
	nonEU,
	t,
	type Answers,
	type AttachmentKind,
	type Files,
} from "@/lib/admissions/form";
import type { Language } from "@/lib/site";

import { ClinicalResources } from "@/app/_components/clinical-guide";
import { reviewClinical } from "../domande/actions";
import {
	clinicalStatus,
	clinicalStates,
	type ClinicalReview,
} from "@/lib/admissions/form";

const scan = {
	available: t("PDF pronto", "PDF ready", "PDF listo"),
	pending: t(
		"Verifica del PDF in corso. Puoi continuare o tornare tra qualche minuto.",
		"Checking your PDF. Continue or come back in a few minutes.",
		"Verificando el PDF. Puedes continuar o volver en unos minutos.",
	),
	rejected: t(
		"PDF non accettato. Carica un altro file.",
		"PDF rejected. Upload another file.",
		"PDF rechazado. Sube otro archivo.",
	),
};

type Props = {
	lang: Language;
	answers: Answers;
	course: string;
	files?: Files;
	active?: AttachmentKind;
	progress?: number | null;
	onUpload?: (kind: AttachmentKind, pdf: File) => void;
	error?: string;
	clinicalOnly?: boolean;
	reviews?: ClinicalReview[];
	staffTarget?: string;
};
export function Attachments({
	lang,
	answers,
	course,
	files = {},
	active,
	progress,
	onUpload,
	clinicalOnly = false,
	reviews = [],
	staffTarget,
	error,
}: Props) {
	const guide = attachmentGuide(course);
	const required = requiredAttachments(answers);
	const clinical = clinicalOnly
		? clinicalAttachments(answers).filter(
				(k) => staffTarget || reviews.some((r) => r.kind === k) || files[k],
			)
		: [];
	function renderFile(kind: AttachmentKind, i: number) {
		const file = files[kind];
		const review = reviews.find((r) => r.kind === kind);
		const state = clinicalOnly ? clinicalStatus(review, file) : undefined;
		const canUpload =
			!clinicalOnly ||
			(onUpload && state && state !== "validated" && state !== "exempt");
		const { label, hint } = guide[kind];
		return (
			<div
				key={kind}
				className="m5-field m5-attachment"
				data-phase={required.includes(kind) ? "required" : "clinical"}
			>
				<strong id={"label-" + kind}>
					<span className="m5-file-number">
						{kind === "recognition"
							? "1b"
							: required.includes(kind) &&
									i > 0 &&
									required.includes("recognition")
								? i
								: i + 1}
						.
					</span>{" "}
					{label[lang]}
				</strong>
				{state && (
					<strong className="clinical-status" data-status={state}>
						{clinicalStates[state][lang]}
					</strong>
				)}
				{state !== "exempt" && <small id={"hint-" + kind}>{hint[lang]}</small>}
				{staffTarget && (
					<form action={reviewClinical} className="actions">
						<input type="hidden" name="target" value={staffTarget} />
						<input type="hidden" name="lang" value={lang} />
						<input type="hidden" name="slot" value={kind} />
						<input type="hidden" name="file" value={file?.id ?? ""} />
						<input
							type="hidden"
							name="revision"
							value={review?.revision ?? 0}
						/>
						<label>
							{
								t(
									"Stato del documento",
									"Document status",
									"Estado del documento",
								)[lang]
							}
							<select
								name="decision"
								required
								defaultValue={state ?? ""}
								key={state ?? "unset"}
							>
								<option value="" disabled>
									{
										t("Scegli lo stato", "Select status", "Elige el estado")[
											lang
										]
									}
								</option>
								{(
									Object.keys(clinicalStates) as (keyof typeof clinicalStates)[]
								)
									.filter(
										(k) =>
											k === "exempt" ||
											(k === "requested" && !file) ||
											(k === "revise" && !!file) ||
											(file?.status === "available" && k !== "requested"),
									)
									.map((k) => (
										<option key={k} value={k}>
											{clinicalStates[k][lang]}
										</option>
									))}
							</select>
						</label>
						<button className="btn" type="submit">
							{t("Aggiorna", "Update", "Actualizar")[lang]}
						</button>
					</form>
				)}
				{file && !(active === kind && error && file.status === "pending") && (
					<p role="status">
						{file.status === "available" ? (
							<a
								className="text-link"
								href={"/area/allegati/" + file.id}
								target="_blank"
								rel="noreferrer"
							>
								{file.original_name}
							</a>
						) : (
							file.original_name
						)}{" "}
						· {scan[file.status][lang]}
					</p>
				)}
				{canUpload && (
					<label className="m5-choose">
						<span id={"action-" + kind} className="btn">
							<span className="m5-upload-icon" aria-hidden="true">
								↑
							</span>
							{file
								? t("Sostituisci PDF", "Replace PDF", "Sustituir PDF")[lang]
								: t("Carica PDF", "Upload PDF", "Subir PDF")[lang]}
						</span>
						<input
							aria-labelledby={"action-" + kind + " label-" + kind}
							id={"file-" + kind}
							name={"file-" + kind}
							type="file"
							disabled={!onUpload}
							aria-describedby={"hint-" + kind}
							accept=".pdf,application/pdf"
							onChange={(e) => {
								const pdf = e.target.files?.[0];
								e.target.value = "";
								if (pdf) onUpload?.(kind, pdf);
							}}
						/>
					</label>
				)}
				{kind === active && progress != null && (
					<progress max={100} value={progress} aria-label={label[lang]} />
				)}
				{kind === active && error && <p role="alert">{error}</p>}
			</div>
		);
	}
	const count = required.filter((k) => files[k]?.status === "available").length;
	return (
		<section className="m5-attachments">
			{!clinicalOnly && (
				<>
					<div className="m5-notice">
						<h3>
							{
								t(
									"Allegati obbligatori",
									"Required documents",
									"Documentos obligatorios",
								)[lang]
							}
						</h3>
						<p>
							{
								t(
									"Un PDF per voce, massimo 20 MiB per file. Puoi salvare la bozza in qualsiasi momento.",
									"One PDF per item, up to 20 MiB each. You can save your draft at any time.",
									"Un PDF por documento, de hasta 20 MiB cada uno. Puedes guardar el borrador en cualquier momento.",
								)[lang]
							}
						</p>
						{nonEU(answers) ? (
							<p>
								{
									t(
										"Allega i documenti del Paese in cui eserciti. Se il titolo professionale è stato conseguito in un altro Paese, allega anche il riconoscimento.",
										"Attach documents from the country where you practise. If you qualified in a different country, also attach proof of recognition.",
										"Adjunta los documentos del país donde ejerces. Si obtuviste el título en otro país, adjunta también la constancia de reconocimiento.",
									)[lang]
								}
							</p>
						) : (
							(!Array.isArray(answers.nationalities) ||
								answers.nationalities.length === 0) && (
								<p>
									{
										t(
											"Indica le tue cittadinanze nei dati personali per vedere l’elenco completo.",
											"Enter your nationalities in Personal details to see the full list.",
											"Indica tus nacionalidades en Datos personales para ver la lista completa.",
										)[lang]
									}
								</p>
							)
						)}
						{onUpload && (
							<div role="status">
								<strong>
									{t("PDF pronti", "PDFs ready", "PDF listos")[lang]} · {count}/
									{required.length}
								</strong>
							</div>
						)}
					</div>
					{required.map(renderFile)}
				</>
			)}
			{clinicalOnly && (
				<>
					<div className="m5-notice m5-optional" id="clinical">
						<h2>
							{
								t(
									"Documenti per l’attività clinica",
									"Clinical training documents",
									"Documentos para las prácticas clínicas",
								)[lang]
							}
						</h2>
						<p>
							{staffTarget
								? t(
										"Seleziona i documenti da richiedere per questo profilo. La validazione riguarda il singolo PDF e non costituisce un’autorizzazione clinica.",
										"Select the documents required for this applicant. Validating a PDF does not authorise clinical practice.",
										"Selecciona los documentos necesarios para este perfil. Validar un PDF no autoriza la práctica clínica.",
									)[lang]
								: clinical.length
									? t(
											"Carica un PDF per ciascuna voce richiesta, con la traduzione se necessaria. Massimo 20 MiB per file. Conserva gli originali. La validazione dei PDF non equivale all’autorizzazione clinica.",
											"Upload a PDF for each requested item, including a translation if needed. Maximum 20 MiB per file. Keep the originals. Validation does not authorise clinical practice.",
											"Sube un PDF por cada documento solicitado, con traducción si procede. Máximo 20 MiB por archivo. Conserva los originales. La validación no autoriza la práctica clínica.",
										)[lang]
									: t(
											"La segreteria non ha ancora richiesto documenti. Attendi le indicazioni prima di procedere.",
											"The course office has not requested any documents yet. Wait for instructions.",
											"La secretaría aún no ha solicitado documentos. Espera sus indicaciones.",
										)[lang]}
						</p>
						<ClinicalResources course={course} lang={lang} />
					</div>
					{clinical.map(renderFile)}
				</>
			)}
		</section>
	);
}
