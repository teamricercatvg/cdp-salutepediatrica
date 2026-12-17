import type { Translation } from "../site";
import { attachment, t, type AttachmentKind } from "./form";

type Instructions = { label: Translation; hint: Translation };
export function attachmentGuide(
	course: string,
): Record<AttachmentKind, Instructions> {
	const medicine = course === "medici";
	const board = medicine ? "JVPM" : "JVPE";
	return {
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
				"Iscrizione professionale · " + board + " o equivalente",
				"Professional registration · " + board + " or equivalent",
				"Carnet de la " + board + " o equivalente",
			),
			hint: t(
				"Tesserino in corso di validità, fronte e retro, oppure certificato di iscrizione rilasciato dall’autorità competente.",
				"Both sides of your current professional card or a registration certificate from the competent authority.",
				"Copia del carnet vigente (frente y reverso) o constancia de inscripción emitida por la Junta o autoridad competente.",
			),
		},
		identity: {
			label: t(
				"Documento d’identità · DUI o equivalente",
				"National identity document · DUI or equivalent",
				"DUI o documento de identidad equivalente",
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
				"Massimo una pagina. Spiega perché vuoi frequentare il corso e come applicherai quanto appreso nella tua struttura.",
				"One page at most. Explain your interest in the course and how you will apply your learning at work.",
				"Máximo una página. Explica tu interés en el curso y cómo aplicarás lo aprendido en tu establecimiento.",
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
