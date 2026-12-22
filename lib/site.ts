import { headers } from "next/headers";
import type { Metadata } from "next";
import { locale } from "./access-copy";

export type Language = ReturnType<typeof locale>;
export function tr(it: string, en: string, es: string) {
	return { it, en, es };
}
export type Translation = ReturnType<typeof tr>;
export async function language() {
	return locale((await headers()).get("x-cdp-lang") ?? undefined);
}
export const siteName = tr(
	"Salute pediatrica globale",
	"Global pediatric health",
	"Salud pediátrica global",
);
export const training = tr(
	"Il percorso unisce lezioni interattive online e tirocini in strutture sanitarie di alto livello.",
	"The course combines interactive online classes with clinical placements at leading healthcare facilities.",
	"El curso combina clases interactivas en línea con prácticas en centros sanitarios de alto nivel.",
);
export const summary = tr(
	"Due percorsi per medici e infermieri che si occupano di salute materno-infantile nei Paesi a basso e medio reddito. Lezioni interattive online e tirocini in strutture sanitarie di alto livello.",
	"Two courses for doctors and nurses working in maternal and child health in low- and middle-income countries. Both combine interactive online classes with clinical placements at leading healthcare facilities.",
	"Dos cursos para médicos y profesionales de enfermería que trabajan en salud maternoinfantil en países de ingresos bajos y medios. La formación combina clases interactivas en línea con prácticas en centros sanitarios de alto nivel.",
);
export const university = {
	nursingStatute: "/ateneo/2026-2027/statuto-infermieri-60582.pdf",
	nursingCriteria: "/ateneo/2026-2027/criteri-infermieri-60583.pdf",

	med: "https://web.uniroma2.it/it/percorso/offerta_formativa/sezione/salute-pediatrica-e-neonatale-nei-paesi-a-basso-e-medio-reddito",
	inf: "https://web.uniroma2.it/it/percorso/offerta_formativa/sezione/assistenza-infermieristica-in-area-pediatrica-e-neonatale-nei-paesi-a-basso-e-medio-reddito",
	site: "https://web.uniroma2.it/",
	cif: "https://med.uniroma2.it/cifapps-centro-interdipartimentale/",
	office:
		"https://web.uniroma2.it/it/percorso/segreterie_studenti/sezione/segreteria_master_e_corsi_di_perfezionamento-15024",
	bando:
		"https://web.uniroma2.it/it/percorso/didattica/sezione/bando_master_e_corsi_di_perfezionamento",
	catalog:
		"https://web.uniroma2.it/it/contenuto/consulta_i_master_dell_area_di_medicina_e_chirurgia",
	privacy: "https://web.uniroma2.it/it/percorso/footer_5/sezione/privacy-52094",
} as const;
export const nav = {
	"/": tr("Home", "Home", "Inicio"),
	"/corsi": tr("Corsi", "Courses", "Cursos"),
	"/news": tr("News", "News", "Noticias"),
	"/ammissioni": tr("Ammissioni", "Admissions", "Admisiones"),
	"/chi-siamo": tr("Chi siamo", "About us", "Quiénes somos"),
	"/ammissioni/faq": tr("FAQ", "FAQ", "FAQ"),
	"/contatti": tr("Contatti", "Contact", "Contacto"),
};
export const labels = {
	program: tr("Programma", "Curriculum", "Programa"),
	apply: tr("Come candidarsi", "How to apply", "Cómo postularse"),
	call: tr(
		"Bando ufficiale di Ateneo 2026/27 e aggiornamenti (in italiano)",
		"Official university call for applications 2026/27 and updates (in Italian)",
		"Convocatoria oficial de la Universidad 2026/27 y actualizaciones (en italiano)",
	),
	documents: tr(
		"Documenti per la candidatura",
		"Application documents",
		"Documentos para la solicitud",
	),
	medicalDegree: tr(
		"Il corso è rivolto a chi ha una laurea in Medicina e Chirurgia.",
		"This course is for graduates in Medicine and Surgery.",
		"El curso está dirigido a personas graduadas en Medicina.",
	),
	nursingDegree: tr(
		"Il corso è rivolto a chi ha una laurea in Infermieristica.",
		"This course is for nursing graduates.",
		"El curso está dirigido a personas graduadas en Enfermería.",
	),
	faq: tr(
		"Domande frequenti",
		"Frequently asked questions",
		"Preguntas frecuentes",
	),
	info: tr(
		"Informazioni sul sito",
		"Site information",
		"Información del sitio",
	),
	course: tr("Corso", "Course", "Curso"),
	team: tr("Gruppo di lavoro", "Course team", "Equipo"),
	next: tr("Successivo", "Next", "Siguiente"),
	previous: tr("Precedente", "Previous", "Anterior"),
	status: tr(
		"Apertura delle candidature per i due corsi da confermare.",
		"Application dates for both courses are awaiting confirmation.",
		"Las fechas de solicitud de ambos cursos están pendientes de confirmación.",
	),
	provisional: tr(
		"Programma indicativo. Gli insegnamenti e i crediti sono da confermare.",
		"Provisional curriculum. Subjects and credits are subject to confirmation.",
		"Programa orientativo. Las asignaturas y los créditos están pendientes de confirmación.",
	),
	duration: tr("1 anno", "1 year", "1 año"),
	modules: tr("moduli", "modules", "módulos"),
	openCall: tr(
		"Requisiti e candidatura",
		"Requirements and application",
		"Requisitos y solicitud",
	),
};
export function url(path: string, lang: Language) {
	const [pathname, hash] = path.split("#");
	return `${pathname}?lang=${lang}${hash ? `#${hash}` : ""}`;
}
export async function pageMeta(
	path: string,
	title: Translation,
	description = summary,
): Promise<Metadata> {
	const lang = await language();
	return {
		title: `${title[lang]} | Tor Vergata`,
		description: description[lang],
		alternates: {
			canonical: url(path, lang),
			languages: Object.fromEntries(
				["it", "en", "es"].map((l) => [l, url(path, locale(l))]),
			),
		},
	};
}
