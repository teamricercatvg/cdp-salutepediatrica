import type { Translation } from "../site";
import { attachment, t, type AttachmentKind } from "./form";

type Instructions = { label: Translation; hint: Translation };
const recent = t(
	"Certificato dell’autorità competente. Conserva l’originale e verifica con la segreteria che al momento della pratica non abbia più di tre mesi.",
	"Keep the original certificate from the competent authority. Check with the office that it will be no more than three months old when filed.",
	"Conserva el original expedido por la autoridad competente. Comprueba con la secretaría que no supere los tres meses al presentar el trámite.",
);
export function clinicalRequestLabel(course: string) {
	return course === "medici"
		? t(
				"Domanda per attività clinica medica (Modello S)",
				"Application for clinical training for doctors (Form S)",
				"Solicitud de prácticas clínicas para médicos (Modelo S)",
			)
		: t(
				"Domanda per attività clinica infermieristica (Modello S)",
				"Application for clinical training for nurses (Form S)",
				"Solicitud de prácticas clínicas de enfermería (Modelo S)",
			);
}

export function attachmentGuide(
	course: string,
): Record<AttachmentKind, Instructions> {
	const medicine = course === "medici";

	return {
		clinicalRequest: {
			label: clinicalRequestLabel(course),
			hint: t(
				"Usa il modulo indicato dalla segreteria, compilato e firmato.",
				"Complete and sign the form specified by the course office.",
				"Completa y firma el formulario indicado por la secretaría.",
			),
		},
		transcript: {
			label: t(
				"Certificato universitario con esami e durata",
				"University transcript and programme length",
				"Certificado universitario de asignaturas y duración",
			),
			hint: t(
				"Il certificato dell’università deve riportare la durata ufficiale del corso e gli esami superati.",
				"Include the official programme length and all examinations passed.",
				"Debe indicar la duración oficial de la carrera y los exámenes aprobados.",
			),
		},
		licence: {
			label: t(
				"Abilitazione professionale, se separata",
				"Professional licence, if separate",
				"Habilitación profesional, si es independiente",
			),
			hint: t(
				"Copia autenticata, solo se l’abilitazione è distinta dal titolo e dall’iscrizione già allegati.",
				"Certified copy only if separate from your degree and registration.",
				"Copia autenticada solo si es distinta del título y de la inscripción ya adjuntos.",
			),
		},
		valueDeclaration: {
			label: t(
				"Dichiarazione di valore",
				"Declaration of value",
				"Declaración de valor",
			),
			hint: t(
				"Rilasciata dalla rappresentanza italiana competente per il Paese del titolo. Conserva l’originale.",
				"Issued by the Italian diplomatic mission responsible for the country of qualification. Keep the original.",
				"Emitida por la representación italiana competente en el país del título. Conserva el original.",
			),
		},
		goodStanding: {
			label: t(
				"Buona condotta professionale (Good Standing)",
				"Certificate of good standing",
				"Certificado de buena conducta profesional",
			),
			hint: recent,
		},
		clearance: {
			label: t(
				"Assenza di impedimenti penali all’esercizio",
				"Criminal clearance for professional practice",
				"Ausencia de impedimentos penales para ejercer",
			),
			hint: recent,
		},
		insurance: {
			label: t(
				"Copertura di responsabilità professionale",
				"Professional liability cover",
				"Cobertura de responsabilidad profesional",
			),
			hint: t(
				"Attestazione dell’assicurazione o di una copertura equivalente.",
				"Proof of insurance or equivalent cover.",
				"Justificante del seguro o de una cobertura equivalente.",
			),
		},
		degreeCopy: {
			label: medicine
				? t(
						"Titolo di laurea in Medicina",
						"Medical degree",
						"Título de Doctor/a en Medicina General",
					)
				: t(
						"Titolo di laurea in Infermieristica",
						"Nursing degree",
						"Título de Licenciatura en Enfermería",
					),
			hint: t(
				"Copia leggibile del fronte e del retro in un unico PDF.",
				"Legible copy of both sides in one PDF.",
				"Copia legible del frente y reverso en un solo PDF.",
			),
		},
		recognition: {
			label: t(
				"Riconoscimento del titolo estero",
				"Recognition of your foreign degree",
				"Constancia de incorporación del título extranjero",
			),
			hint: t(
				"Allega l’attestazione di riconoscimento del titolo nel Paese di esercizio.",
				"Attach proof that the country where you practise recognises your degree.",
				"Adjunta la constancia de incorporación o reconocimiento del título en el país donde ejerces.",
			),
		},
		registration: {
			label: t(
				"Iscrizione all’ordine o registro professionale",
				"Professional registration",
				"Inscripción en el colegio o registro profesional",
			),
			hint: t(
				"Tesserino in corso di validità, fronte e retro, oppure certificato di iscrizione rilasciato dall’autorità competente.",
				"Both sides of your current professional card or a registration certificate from the competent authority.",
				"Copia del carnet vigente (frente y reverso) o constancia de inscripción emitida por la Junta o autoridad competente.",
			),
		},
		identity: {
			label: t(
				"Documento d’identità",
				"National identity document",
				"Documento de identidad vigente",
			),
			hint: t(
				"Copia leggibile del documento valido, fronte e retro.",
				"Legible copy of both sides of your valid ID.",
				"Copia legible y vigente del frente y reverso.",
			),
		},
		passport: {
			label: t("Passaporto", "Passport", "Pasaporte"),
			hint: t(
				"Pagina dei dati personali. Si consiglia una validità residua di almeno sei mesi.",
				"Personal data page. At least six months of remaining validity is recommended.",
				"Página de datos personales. Se recomienda una vigencia mínima de seis meses.",
			),
		},
		employment: {
			label: t(
				"Attestazione di lavoro",
				"Employment certificate",
				"Constancia laboral",
			),
			hint: t(
				"Attestazione recente delle risorse umane o della direzione con ruolo, struttura, tipo di posto, anzianità e attività di assistenza materno-infantile.",
				"Recent certificate from HR or management stating your role, facility, type of position, length of service and maternal and child care duties.",
				"Documento reciente de Recursos Humanos o de la dirección que indique cargo, establecimiento, tipo de plaza, antigüedad y funciones asistenciales con población materno-infantil.",
			),
		},
		cv: {
			label: attachment,
			hint: t(
				"Indica le esperienze di assistenza materno-infantile e la formazione complementare.",
				"Highlight your maternal and child care experience and additional training.",
				"Destaca tu experiencia en atención materno-infantil y formación complementaria.",
			),
		},
		motivationLetter: {
			label: t(
				"Lettera di motivazione",
				"Motivation letter",
				"Carta de motivación",
			),
			hint: t(
				"PDF di una domanda precedente.",
				"PDF from a previous application.",
				"PDF de una solicitud anterior.",
			),
		},
		endorsement: {
			label: t(
				"Lettera di autorizzazione istituzionale",
				"Institutional endorsement letter",
				"Carta de aval institucional",
			),
			hint: t(
				"Il responsabile diretto e l’autorità competente devono firmare l’autorizzazione a partecipare a tutte le fasi del corso, incluso il soggiorno in Italia.",
				"Your direct supervisor and the relevant authority must sign the letter authorising participation in all phases, including the stay in Italy.",
				"Firmada por la jefatura inmediata y la autoridad correspondiente, autorizando la participación en todas las fases del curso, incluida la estancia en Italia.",
			),
		},
		commitment: {
			label: t(
				"Lettera di impegno personale",
				"Personal commitment letter",
				"Carta de compromiso",
			),
			hint: t(
				"Firma l’impegno a completare il programma, rientrare al lavoro e trasmettere le competenze acquisite ai colleghi.",
				"Sign your commitment to complete the programme, return to your post and share what you learn with colleagues.",
				"Firma tu compromiso de completar el programa, reincorporarte a tu puesto y actuar como agente multiplicador de lo aprendido.",
			),
		},
	};
}
