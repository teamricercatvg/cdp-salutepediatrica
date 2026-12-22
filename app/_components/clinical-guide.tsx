import { clinicalRequestLabel } from "@/lib/admissions/attachments";
import type { Language } from "@/lib/site";
import { t } from "@/lib/admissions/form";

type Props = { course: string; lang: Language };
export function ClinicalLink({ course, lang }: Props) {
	const label =
		course === "medici"
			? t("Guida per medici", "Guide for doctors", "Guía para médicos")
			: t("Guida per infermieri", "Guide for nurses", "Guía para enfermería");
	return (
		<a
			className="text-link"
			href={`/guide/attivita-clinica-${course}-${lang}.pdf`}
			target="_blank"
			rel="noreferrer"
		>
			{label[lang]} (PDF)
		</a>
	);
}

export function ClinicalResources({ course, lang }: Props) {
	return (
		<>
			<ClinicalLink course={course} lang={lang} />
			<div className="clinical-form">
				<div className="actions">
					<a
						className="text-link"
						href={`/guide/modello-s-${course}.pdf`}
						hrefLang="it"
						target="_blank"
						rel="noreferrer"
					>
						{clinicalRequestLabel(course)[lang]}
					</a>
				</div>
				<p>
					{
						t(
							"Compila il modulo solo se la segreteria te lo richiede dopo la conferma di ammissione.",
							"Complete the form only if the course office requests it after your admission is confirmed.",
							"Rellena el formulario solo si la secretaría te lo pide después de confirmar tu admisión.",
						)[lang]
					}
				</p>
			</div>
		</>
	);
}

export function ClinicalGuide({
	course,
	lang,
	compact = false,
}: Props & { compact?: boolean }) {
	const title = t(
		"Attività clinica in Italia dopo l’ammissione",
		"Clinical training in Italy after admission",
		"Prácticas clínicas en Italia tras la admisión",
	)[lang];
	const eligibility =
		course === "medici"
			? t(
					"Se non hai la cittadinanza di un Paese dell’Unione europea e hai conseguito la qualifica di medico fuori dall’UE, per svolgere attività clinica in Italia durante il corso devi richiedere l’autorizzazione temporanea tramite la struttura ospitante.",
					"If you are not a citizen of any EU country and obtained your medical qualification outside the EU, you must apply through the host institution for temporary authorisation to carry out clinical activities in Italy during the course.",
					"Si no tienes la ciudadanía de ningún país de la Unión Europea y obtuviste el título de médico fuera de la UE, debes solicitar la autorización temporal a través de la institución de acogida para realizar prácticas clínicas en Italia durante el curso.",
				)
			: t(
					"Se non hai la cittadinanza di un Paese dell’Unione europea e hai conseguito il titolo di infermiere fuori dall’UE, la segreteria e la struttura ospitante ti indicheranno se serve un’autorizzazione per l’attività clinica in Italia e quali documenti presentare.",
					"If you are not a citizen of any EU country and obtained your nursing qualification outside the EU, the course office and host institution will tell you whether you need authorisation for clinical training in Italy and which documents to submit.",
					"Si no tienes la ciudadanía de ningún país de la Unión Europea y obtuviste el título de enfermería fuera de la UE, la secretaría y la institución de acogida te indicarán si necesitas autorización para realizar prácticas clínicas en Italia y qué documentos presentar.",
				);
	return (
		<section
			className={compact ? "m5-notice m5-optional" : "clinical-guide stack"}
		>
			{compact ? <strong>{title}</strong> : <h2>{title}</h2>}
			<p>
				{
					t(
						"Per candidarti, allega solo i documenti richiesti nel modulo. Per perfezionare l’iscrizione al corso serviranno altri documenti.",
						"When you apply, attach only the documents requested in the application form. You’ll need additional documents to complete your enrolment.",
						"Para solicitar la admisión, adjunta solo los documentos que se indican en el formulario. Para formalizar la matrícula necesitarás otros documentos.",
					)[lang]
				}
			</p>
			<p>
				<strong>
					{
						t(
							"A chi serve l’autorizzazione?",
							"Who needs authorisation?",
							"¿Quién necesita autorización?",
						)[lang]
					}
				</strong>{" "}
				{eligibility[lang]}
			</p>
			<p>
				{
					t(
						"Consulta la guida in attesa dell’esito della candidatura. Invia i documenti per l’attività clinica solo dopo la conferma di ammissione, seguendo le istruzioni della segreteria.",
						"Read the guide while you wait for the outcome of your application. Submit clinical training documents only after admission is confirmed, following the course office’s instructions.",
						"Consulta la guía mientras esperas el resultado de tu solicitud. Envía los documentos para las prácticas clínicas solo después de recibir la confirmación de admisión, siguiendo las instrucciones de la secretaría.",
					)[lang]
				}
			</p>
			{!compact && (
				<p>
					{
						t(
							"Chiedi fin da ora all’università e al consolato quali sono i tempi di rilascio dei documenti. Prima di richiedere certificati con validità limitata o sostenere spese, attendi le istruzioni della segreteria.",
							"Ask your university and consulate now how long it takes to issue the documents. Wait for instructions from the course office before requesting certificates with a limited validity period or incurring any costs.",
							"Consulta desde ahora con la universidad y el consulado cuánto tardan en expedir los documentos. Antes de solicitar certificados con vigencia limitada o realizar gastos, espera las instrucciones de la secretaría.",
						)[lang]
					}
				</p>
			)}
			<ClinicalResources course={course} lang={lang} />
		</section>
	);
}
