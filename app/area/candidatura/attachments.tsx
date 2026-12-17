import { attachmentGuide } from "@/lib/admissions/attachments";
import {
	requiredAttachments,
	nonEU,
	t,
	type Answers,
	type AttachmentKind,
	type Files,
} from "@/lib/admissions/form";
import type { Language } from "@/lib/site";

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
};
export function Attachments({
	lang,
	answers,
	course,
	files = {},
	active,
	progress,
	onUpload,
	error,
}: Props) {
	const guide = attachmentGuide(course);
	const required = requiredAttachments(answers);
	const count = required.filter((k) => files[k]?.status === "available").length;
	return (
		<section className="m5-attachments">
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
								"Se eserciti fuori da El Salvador, allega i documenti equivalenti del Paese di riferimento. Se il titolo professionale è stato conseguito in un altro Paese, allega anche il riconoscimento.",
								"If you practise outside El Salvador, attach the equivalent local documents. If you qualified in a different country, also attach proof of recognition.",
								"Si ejerces fuera de El Salvador, adjunta los documentos equivalentes de tu país de referencia. Si obtuviste el título en otro país, adjunta también la constancia de reconocimiento.",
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
			{required.map((kind, i) => {
				const file = files[kind];
				const { label, hint } = guide[kind];
				return (
					<div key={kind} className="m5-field m5-attachment">
						<strong id={"label-" + kind}>
							{kind === "recognition"
								? "1b"
								: i > 0 && required.includes("recognition")
									? i
									: i + 1}
							. {label[lang]}
						</strong>
						<small id={"hint-" + kind}>{hint[lang]}</small>
						{file &&
							!(active === kind && error && file.status === "pending") && (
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
						<label className="m5-choose">
							<span id={"action-" + kind} className="btn">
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
						{kind === active && progress != null && (
							<progress max={100} value={progress} aria-label={label[lang]} />
						)}
						{kind === active && error && <p role="alert">{error}</p>}
					</div>
				);
			})}
		</section>
	);
}
