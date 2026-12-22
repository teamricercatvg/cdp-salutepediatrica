import type { Language, Translation } from "../site";

export const t = (it: string, en: string, es: string) => ({ it, en, es });
export const countries =
	"AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
		" ",
	);
const eu = new Set(
	"AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(
		" ",
	),
);
export const sections = [
	t("Dati personali", "Personal details", "Datos personales"),
	t("Titolo e allegati", "Degree and documents", "Título y documentos"),
	t("Lingue parlate", "Languages", "Idiomas"),
	t(
		"Esperienze e motivazione",
		"Experience and motivation",
		"Experiencia y motivación",
	),
	t("Note e dichiarazioni", "Notes and declarations", "Notas y declaraciones"),
	t("Riepilogo", "Review", "Resumen"),
];
export const levels = {
	no: t(
		"No — Non parlo questa lingua.",
		"No — I do not speak this language.",
		"No — No hablo este idioma.",
	),
	A1: t(
		"A1 — So presentarmi e usare frasi molto semplici.",
		"A1 — I can introduce myself and use very simple phrases.",
		"A1 — Sé presentarme y usar frases muy sencillas.",
	),
	A2: t(
		"A2 — So scambiare informazioni nelle situazioni quotidiane.",
		"A2 — I can exchange information in everyday situations.",
		"A2 — Sé intercambiar información en situaciones cotidianas.",
	),
	B1: t(
		"B1 — So raccontare esperienze e spiegare brevemente le mie opinioni.",
		"B1 — I can describe experiences and briefly explain my opinions.",
		"B1 — Sé contar experiencias y explicar brevemente mis opiniones.",
	),
	B2: t(
		"B2 — Converso con scioltezza e argomento il mio punto di vista.",
		"B2 — I can converse fluently and defend my point of view.",
		"B2 — Converso con fluidez y argumento mi punto de vista.",
	),
	C1: t(
		"C1 — Mi esprimo con precisione anche su temi complessi.",
		"C1 — I can express myself precisely even on complex topics.",
		"C1 — Me expreso con precisión incluso sobre temas complejos.",
	),
	C2: t(
		"C2 — Mi esprimo con naturalezza e colgo le sfumature di significato.",
		"C2 — I express myself naturally and understand nuances of meaning.",
		"C2 — Me expreso con naturalidad y capto los matices de significado.",
	),
};
export function nonEU(a: Answers) {
	const citizens = a.nationalities;
	return (
		Array.isArray(citizens) &&
		citizens.length > 0 &&
		!citizens.some((c) => eu.has(String(c)))
	);
}
const clinicalKinds = [
	"clinicalRequest",
	"transcript",
	"licence",
	"valueDeclaration",
	"goodStanding",
	"clearance",
	"insurance",
] as const;
export type AttachmentKind =
	| (typeof clinicalKinds)[number]
	| "degreeCopy"
	| "recognition"
	| "registration"
	| "identity"
	| "passport"
	| "employment"
	| "cv"
	| "motivationLetter"
	| "endorsement"
	| "commitment";
export type AttachmentFile = {
	id: string;
	original_name: string;
	admission_kind: AttachmentKind;
	status: DocumentState;
};
export type Files = Partial<Record<AttachmentKind, AttachmentFile>>;

export function requiredAttachments(a: Answers): AttachmentKind[] {
	if (!nonEU(a)) return ["cv", "degreeCopy"];
	const kinds: AttachmentKind[] = [
		"degreeCopy",
		"registration",
		"identity",
		"passport",
		"employment",
		"cv",
		"endorsement",
		"commitment",
	];
	if (
		a.practiceCountry &&
		a.professionalDegreeCountry &&
		a.practiceCountry !== a.professionalDegreeCountry
	)
		kinds.splice(1, 0, "recognition");
	return kinds;
}
export function clinicalAttachments(a: Answers): AttachmentKind[] {
	const country = a.professionalDegreeCountry;
	const common: AttachmentKind[] = ["transcript", "licence", "insurance"];
	if (!Array.isArray(a.nationalities) || !a.nationalities.length) return common;
	if (!nonEU(a)) return ["identity", "registration", ...common];
	return typeof country === "string" &&
		countries.includes(country) &&
		!eu.has(country)
		? [...clinicalKinds]
		: common;
}
export function allowedAttachments(
	a: Answers,
	phase: "upload" | "supplement" = "upload",
) {
	return phase === "supplement"
		? clinicalAttachments(a)
		: requiredAttachments(a);
}
export function missingAttachments(a: Answers, files: Files) {
	return requiredAttachments(a).filter((k) => files[k]?.status !== "available");
}

export const attachment = t(
	"Curriculum vitae aggiornato",
	"Current CV",
	"Currículum actualizado",
);
export const noticeLink = "https://utov.it/s/privacy";
export const notice = t(
	"L’Università degli Studi di Roma Tor Vergata, titolare del trattamento, utilizza i dati personali richiesti dal bando esclusivamente per l’iscrizione e per le attività connesse alla partecipazione al corso, nel rispetto del Regolamento (UE) 2016/679 e del D.Lgs. 196/2003, come modificato dal D.Lgs. 101/2018.",
	"The University of Rome Tor Vergata, as data controller, uses the personal data required by the call exclusively for enrolment and activities related to participation in the course, in accordance with Regulation (EU) 2016/679 and Legislative Decree 196/2003 as amended by Legislative Decree 101/2018.",
	"La Universidad de Roma Tor Vergata, responsable del tratamiento, utiliza los datos personales solicitados en la convocatoria exclusivamente para la matrícula y las actividades vinculadas a la participación en el curso, de conformidad con el Reglamento (UE) 2016/679 y el Decreto Legislativo 196/2003, modificado por el Decreto Legislativo 101/2018.",
);
const truth = t(
	"Dichiaro che le informazioni fornite sono veritiere e mi impegno a comunicare eventuali variazioni.",
	"I declare that the information provided is true and undertake to report any changes.",
	"Declaro que los datos facilitados son verídicos y me comprometo a comunicar cualquier cambio.",
);
const privacy = t(
	"Dichiaro di aver preso visione dell’informativa di Ateneo sul trattamento dei dati personali ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679.",
	"I have read the University’s personal data processing notice under Articles 13 and 14 of Regulation (EU) 2016/679.",
	"Declaro haber leído la información de la Universidad sobre el tratamiento de datos personales conforme a los artículos 13 y 14 del Reglamento (UE) 2016/679.",
);
const clinicalNotice = t(
	"Ho preso visione delle indicazioni sui documenti per l’attività clinica in Italia, da presentare se richiesti dopo la conferma di ammissione.",
	"I have read the guidance on documents for clinical training in Italy, to be provided if requested after my admission is confirmed.",
	"He leído las indicaciones sobre los documentos para las prácticas clínicas en Italia, que presentaré si se solicitan una vez confirmada mi admisión.",
);
export function declarations(lang: Language, course: string) {
	return {
		version: "2026/2027-v3.1",
		clinicalNotice: clinicalNotice[lang],
		clinicalGuide: course + "-" + lang + "-2026-12",
		lang,
		truth: truth[lang],
		privacy: privacy[lang],
		notice: notice[lang],
		url: noticeLink,
	};
}
export const motivationLimit = 500;
export type Rows = Record<string, string>[];
export type Answers = Record<string, string | string[] | boolean | Rows>;
export type Field = {
	section: number;
	key: string;
	label: Translation;
	kind?:
		| "date"
		| "tel"
		| "country"
		| "nationalities"
		| "number"
		| "checkbox"
		| "textarea"
		| "levels";
	options?: Record<string, Translation>;
	columns?: Record<string, Translation>;
	hint?: Translation;
	optional?: boolean;
	visible?: (a: Answers) => boolean;
};
const languageCodes =
	"aa ab ae af ak am an ar as av ay az ba be bg bh bi bm bn bo br bs ca ce ch co cr cs cu cv cy da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn no nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu".split(
		" ",
	);
const languageNames = ["it", "en", "es"].map(
	(locale) => new Intl.DisplayNames(locale, { type: "language" }),
);
const documentLanguages: Record<string, Translation> = Object.fromEntries(
	languageCodes.map((code) => {
		const [it, en, es] = languageNames.map((names) => names.of(code) ?? code);
		return [code, t(it, en, es)];
	}),
);
documentLanguages.other = t("Altra lingua", "Other language", "Otro idioma");
const durations = Object.fromEntries(
	Array.from({ length: 24 }, (_, i) => {
		const n = String(i + 1);
		return [n, t(n, n, n)];
	}),
);
const foreign = (a: Answers) => a.awarded === "abroad";
const institution = t("Ente", "Organisation", "Entidad"),
	date = t("Data", "Date", "Fecha"),
	period = t("Periodo", "Period", "Periodo"),
	duties = t("Mansioni", "Duties", "Funciones");
export const fields: Field[] = [
	{
		section: 0,
		key: "firstName",
		label: t("Nome o nomi", "Given name(s)", "Nombre(s)"),
	},
	{
		section: 0,
		key: "lastName",
		label: t("Cognome o cognomi", "Surname(s)", "Apellido(s)"),
	},
	{
		section: 0,
		key: "birthDate",
		kind: "date",
		label: t("Data di nascita", "Date of birth", "Fecha de nacimiento"),
	},
	{
		section: 0,
		key: "birthCity",
		label: t("Città di nascita", "City of birth", "Ciudad de nacimiento"),
	},
	{
		section: 0,
		key: "birthCountry",
		kind: "country",
		label: t("Paese di nascita", "Country of birth", "País de nacimiento"),
	},
	{
		section: 0,
		key: "nationalities",
		kind: "nationalities",
		label: t("Nazionalità", "Nationalities", "Nacionalidades"),
	},
	{
		section: 0,
		key: "residence",
		kind: "country",
		label: t(
			"Paese di residenza",
			"Country of residence",
			"País de residencia",
		),
	},
	{
		section: 0,
		key: "visa",
		label: t(
			"Ha bisogno di un visto di studio per l’Italia?",
			"Do you need a study visa for Italy?",
			"¿Necesita un visado de estudios para Italia?",
		),
		visible: (a) => !!a.residence && !eu.has(String(a.residence)),
		options: {
			yes: t("Sì", "Yes", "Sí"),
			no: t("No", "No", "No"),
			unknown: t("Da verificare", "To be confirmed", "Por verificar"),
		},
	},
	{
		section: 0,
		key: "mobile",
		kind: "tel",
		optional: true,
		label: t(
			"Cellulare con prefisso internazionale",
			"Mobile with international dialling code",
			"Móvil con prefijo internacional",
		),
		hint: t(
			"Es. +39 333 1234567",
			"E.g. +39 333 1234567",
			"Ej. +39 333 1234567",
		),
	},
	{
		section: 1,
		key: "practiceCountry",
		kind: "country",
		visible: nonEU,
		label: t(
			"Paese di riferimento per l’esercizio professionale",
			"Country of professional practice",
			"País de referencia para el ejercicio profesional",
		),
	},
	{
		section: 1,
		key: "professionalDegreeCountry",
		kind: "country",
		visible: nonEU,
		label: t(
			"Paese di conseguimento del titolo in medicina o infermieristica",
			"Country where you earned your medical or nursing degree",
			"País donde obtuvo su título de medicina o enfermería",
		),
	},
	{
		section: 1,
		key: "profession",
		label: t("Professione attuale", "Current profession", "Profesión actual"),
		options: {
			doctor: t("Medico", "Doctor", "Médico/a"),
			nurse: t("Infermiere", "Nurse", "Enfermero/a"),
			other: t("Altra professione", "Other profession", "Otra profesión"),
			none: t(
				"Attualmente non esercito",
				"Not currently practising",
				"Actualmente no ejerzo",
			),
		},
	},
	{
		section: 1,
		key: "degree",
		label: t(
			"Qual è il titolo di studio più alto che ha già conseguito?",
			"What is your highest completed qualification?",
			"¿Cuál es la titulación más alta que ya ha obtenido?",
		),
		hint: t(
			"Nome completo nella lingua originale, livello e disciplina.",
			"Full name in the original language, level and subject.",
			"Nombre completo en el idioma original, nivel y disciplina.",
		),
	},
	{
		section: 1,
		key: "university",
		label: t(
			"Università o istituto che ha rilasciato il titolo",
			"Awarding university or institution",
			"Universidad o institución que expidió el título",
		),
	},
	{
		section: 1,
		key: "degreeDate",
		kind: "date",
		label: t("Data di conseguimento", "Award date", "Fecha de obtención"),
	},
	{
		section: 1,
		key: "faculty",
		label: t("Facoltà o scuola", "Faculty or school", "Facultad o escuela"),
	},
	{
		section: 1,
		key: "duration",
		options: durations,
		label: t(
			"Durata legale del corso",
			"Official programme length",
			"Duración oficial del programa",
		),
	},
	{
		section: 1,
		key: "unit",
		label: t("Unità di durata", "Unit of time", "Unidad de tiempo"),
		options: {
			years: t("Anni", "Years", "Años"),
			semesters: t("Semestri", "Semesters", "Semestres"),
		},
	},
	{
		section: 1,
		key: "awarded",
		label: t(
			"Dove ha conseguito il titolo?",
			"Where was the qualification awarded?",
			"¿Dónde obtuvo el título?",
		),
		options: {
			it: t("In Italia", "In Italy", "En Italia"),
			abroad: t("All’estero", "Outside Italy", "Fuera de Italia"),
		},
	},
	{
		section: 1,
		key: "degreeLanguage",
		options: documentLanguages,
		visible: foreign,
		label: t(
			"Lingua del titolo",
			"Language of the diploma",
			"Idioma del título",
		),
	},
	{
		section: 1,
		key: "transcriptLanguage",
		options: documentLanguages,
		visible: foreign,
		label: t(
			"Lingua del certificato degli esami",
			"Language of the transcript",
			"Idioma del certificado de notas",
		),
	},
	{
		section: 2,
		key: "italian",
		kind: "levels",
		label: t(
			"Parla italiano? Se sì, a quale livello?",
			"Do you speak Italian? If so, at what level?",
			"¿Habla italiano? En caso afirmativo, ¿a qué nivel?",
		),
		options: levels,
	},
	{
		section: 2,
		key: "english",
		kind: "levels",
		label: t(
			"Parla inglese? Se sì, a quale livello?",
			"Do you speak English? If so, at what level?",
			"¿Habla inglés? En caso afirmativo, ¿a qué nivel?",
		),
		options: levels,
	},
	{
		section: 3,
		key: "motivation",
		kind: "textarea",
		label: t(
			"Lettera motivazionale",
			"Motivation letter",
			"Carta de motivación",
		),
		hint: t(
			"Perché desidera frequentare il corso e come utilizzerà quanto appreso nel suo lavoro?",
			"Why do you want to attend and how will you apply what you learn at work?",
			"¿Por qué desea cursar el programa y cómo aplicará lo aprendido en su trabajo?",
		),
	},
	{
		section: 3,
		key: "grade",
		optional: true,
		label: t(
			"Voto finale e scala di valutazione",
			"Final grade and grading scale",
			"Nota final y escala de evaluación",
		),
		hint: t(
			"Voto, minimo per superare la prova, massimo ed eventuale lode.",
			"Grade, pass mark, maximum and any honours.",
			"Nota, mínimo para aprobar, máximo y posibles distinciones.",
		),
	},
	{
		section: 3,
		key: "degrees",
		optional: true,
		label: t(
			"Altri titoli universitari o post-laurea",
			"Other university or postgraduate qualifications",
			"Otros títulos universitarios o de posgrado",
		),
		columns: {
			title: t("Titolo", "Qualification", "Título"),
			subject: t("Disciplina", "Subject", "Disciplina"),
			university: t("Ateneo", "University", "Universidad"),
			date,
		},
	},
	{
		section: 3,
		key: "training",
		optional: true,
		label: t(
			"Formazione complementare certificata",
			"Certified additional training",
			"Formación complementaria certificada",
		),
		columns: {
			course: t("Corso", "Course", "Curso"),
			institution,
			date,
			hours: t("Ore", "Hours", "Horas"),
			exam: t(
				"Eventuale verifica finale",
				"Final assessment, if any",
				"Evaluación final, si procede",
			),
		},
	},
	{
		section: 3,
		key: "jobs",
		optional: true,
		label: t(
			"Situazione lavorativa ed esperienza dopo la laurea",
			"Employment and post-degree experience",
			"Situación laboral y experiencia tras la graduación",
		),
		columns: {
			sector: t("Settore", "Sector", "Sector"),
			institution,
			role: t("Incarico", "Position", "Cargo"),
			period,
			duties,
		},
	},
	{
		section: 3,
		key: "limited",
		optional: true,
		visible: (a) => a.residence === "IT",
		label: t(
			"Esperienza in Paesi a basso e medio reddito o in contesti con risorse limitate",
			"Experience in low- and middle-income countries or resource-limited settings",
			"Experiencia en países de ingresos bajos y medios o en entornos con recursos limitados",
		),
		columns: {
			location: t("Luogo", "Location", "Lugar"),
			facility: t("Struttura", "Facility", "Centro"),
			duties,
			period,
			current: t(
				"Attività ancora in corso?",
				"Still ongoing?",
				"¿Sigue en curso?",
			),
		},
	},
	{
		section: 3,
		key: "otherLanguage",
		optional: true,
		label: t(
			"Altra lingua ufficiale dell’UE diversa dalla lingua madre",
			"Another official EU language other than your native language",
			"Otra lengua oficial de la UE distinta de la lengua materna",
		),
		hint: t(
			"Lingua madre, altra lingua e livello dichiarato.",
			"Native language, other language and level.",
			"Lengua materna, otro idioma y nivel declarado.",
		),
	},
	{
		section: 4,
		key: "notes",
		kind: "textarea",
		optional: true,
		label: t(
			"Note per la Segreteria",
			"Notes for the admissions office",
			"Notas para la Secretaría",
		),
		hint: t(
			"Solo chiarimenti amministrativi. Eviti dati sanitari o informazioni sui pazienti.",
			"Administrative matters only. Do not include health or patient data.",
			"Solo aclaraciones administrativas. Evite datos médicos o información sobre pacientes.",
		),
	},
	{
		section: 4,
		key: "clinicalNotice",
		kind: "checkbox",
		label: clinicalNotice,
	},
	{ section: 4, key: "truth", kind: "checkbox", label: truth },
	{ section: 4, key: "privacy", kind: "checkbox", label: privacy },
];
export const visibleFields = (a: Answers) =>
	fields.filter((f) => !f.visible || f.visible(a));
export function cleanAnswers(raw: Answers, previous?: Answers) {
	const a: Answers = {};
	const text = (s: unknown, max = 500) => {
		if (typeof s !== "string" || s.length > max || s.includes("\0"))
			throw Error("Invalid text");
		return s.trim();
	};
	for (const f of fields) {
		if (f.visible && !f.visible(a)) continue;
		const v = raw[f.key];
		if (v === undefined || v === "") continue;
		if (f.kind === "checkbox") {
			if (v === true) a[f.key] = true;
			continue;
		}
		if (f.columns) {
			if (!Array.isArray(v) || v.length > 100) throw Error("Invalid list");
			const keys = Object.keys(f.columns);
			const rows = v
				.map((row) =>
					Object.fromEntries(
						keys.map((k) => [
							k,
							text((row as Record<string, string>)[k] ?? ""),
						]),
					),
				)
				.filter((row) => Object.values(row).some(Boolean));
			if (rows.length) a[f.key] = rows;
		} else if (f.kind === "nationalities") {
			if (
				!Array.isArray(v) ||
				!v.every((c) => typeof c === "string" && countries.includes(c))
			)
				throw Error("Invalid nationality");
			if (v.length) a[f.key] = [...new Set(v as string[])];
		} else {
			const value = text(
				v,
				f.key === "motivation" && v !== previous?.motivation
					? motivationLimit
					: f.kind === "textarea"
						? 5000
						: 500,
			);
			if (
				(f.options &&
					!Object.hasOwn(f.options, value) &&
					!(
						["degreeLanguage", "transcriptLanguage", "duration"].includes(
							f.key,
						) && previous?.[f.key] === value
					)) ||
				(f.kind === "country" && !countries.includes(value))
			)
				throw Error("Invalid choice");
			if (value) a[f.key] = value;
		}
	}
	return a;
}
export function todayRome() {
	return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(
		new Date(),
	);
}
export function issues(a: Answers) {
	const problems = visibleFields(a).filter((f) => {
		const value = a[f.key];
		if (
			!value ||
			(Array.isArray(value) && value.length === 0) ||
			(typeof value === "string" && !value.trim())
		)
			return !f.optional;
		const s = String(value).trim();
		if (f.key === "motivation") return String(value).length > motivationLimit;
		if (f.options && !Object.hasOwn(f.options, s)) return true;
		if (f.kind === "tel")
			return (
				!/^\+[\d ().-]+$/.test(s) ||
				!/^[1-9]\d{5,14}$/.test(s.replace(/\D/g, ""))
			);
		if (f.kind === "number")
			return !/^\d+([.,]\d+)?$/.test(s) || Number(s.replace(",", ".")) <= 0;
		if (f.kind === "date")
			return (
				!/^\d{4}-\d\d-\d\d$/.test(s) ||
				Number.isNaN(Date.parse(s)) ||
				new Date(s).toISOString().slice(0, 10) !== s ||
				s > todayRome() ||
				(f.key === "degreeDate" && !!a.birthDate && s <= String(a.birthDate))
			);
		return false;
	});
	return problems;
}
export function sectionProgress(
	data: Answers,
	files: Files,
	invalid = issues(data),
) {
	const required = visibleFields(data).filter(
		(f) => !f.optional || invalid.includes(f),
	);
	const counts = sections.slice(0, -1).map((_, i) => {
		const total =
			required.filter((f) => f.section === i).length +
			(i === 1 ? requiredAttachments(data).length : 0);
		const missing =
			invalid.filter((f) => f.section === i).length +
			(i === 1 ? missingAttachments(data, files).length : 0);
		return { total, missing };
	});
	// Review reflects the whole application, weighted by required items.
	counts.push(
		counts.reduce(
			(sum, item) => ({
				total: sum.total + item.total,
				missing: sum.missing + item.missing,
			}),
			{ total: 0, missing: 0 },
		),
	);
	return counts.map(({ total, missing }) =>
		total ? Math.round((100 * (total - missing)) / total) : 100,
	);
}

export function dateTime(iso: string, lang: Language) {
	return new Intl.DateTimeFormat(lang, {
		timeZone: "Europe/Rome",
		dateStyle: "medium",
		timeStyle: "short",
	}).format(new Date(iso));
}
// The database excludes the closing instant. Show the last minute available to candidates.
export function lastOpenMinute(iso: string, lang: Language) {
	return dateTime(new Date(Date.parse(iso) - 1).toISOString(), lang);
}
export type WindowInfo = {
	edition: string;
	slug: string;
	active: boolean;
	opens_at: string;
	closes_at: string;
	version: string;
};
export type DocumentState = "pending" | "available" | "rejected";
export type Application = {
	person: string;
	id: string;
	edition: string;
	answers: Answers;
	revision: number;
	state: string;
	submitted_at: string | null;
	updated_at: string;
	cv: string | null;
	cv_name: string | null;
	email: string | null;
	call_version: string | null;
	declarations: ReturnType<typeof declarations> | null;
};
export const states: Record<string, Translation> = {
	draft: t("Bozza", "Draft", "Borrador"),
	submitted: t("Inviata", "Submitted", "Enviada"),
	review: t("In valutazione", "Under review", "En evaluación"),
	integration: t(
		"Integrazione richiesta",
		"Additional information requested",
		"Información adicional solicitada",
	),
	correction: t(
		"Rettifica registrata",
		"Correction recorded",
		"Rectificación registrada",
	),
	withdrawn: t("Ritirata", "Withdrawn", "Retirada"),
	admitted: t("Ammesso", "Admitted", "Admitido"),
	waiting: t("Lista d’attesa", "Waiting list", "Lista de espera"),
	declined: t("Non ammesso", "Not admitted", "No admitido"),
};

export const clinicalStates = {
	requested: t("Da presentare", "To submit", "Por presentar"),
	review: t("In verifica", "Under review", "En revisión"),
	revise: t("Da integrare", "Update required", "Por completar"),
	validated: t("Validato", "Validated", "Validado"),
	exempt: t("Non applicabile", "Not applicable", "No aplicable"),
};
export type ClinicalReview = {
	kind: AttachmentKind;
	decision: keyof typeof clinicalStates;
	document_id: string | null;
	revision: number;
};
export function clinicalStatus(review?: ClinicalReview, file?: AttachmentFile) {
	if (review?.decision === "exempt") return "exempt";
	if (file?.status === "rejected") return "revise";
	if (file && (file.id !== review?.document_id || file.status === "pending"))
		return "review";
	return review?.decision;
}
