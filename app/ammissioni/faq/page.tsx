import { Intro, Site, Trail } from "@/app/_components/site";
import {
	language,
	labels,
	tr,
	pageMeta,
	nav,
	url,
	university,
} from "@/lib/site";
const path = "/ammissioni/faq";
const questions = [
	[
		tr(
			"Quale percorso scelgo?",
			"Which course should I choose?",
			"¿Qué curso elijo?",
		),
		tr(
			"Scegli il percorso per medici o quello per infermieri in base alla tua formazione. Verifica i titoli di accesso nella scheda di Ateneo.",
			"Choose the course for doctors or nurses based on your training. Check accepted qualifications on the university course page.",
			"Elige el curso de medicina o de enfermería según tu formación. Consulta los títulos admitidos en la ficha de la Universidad.",
		),
	],
	[
		tr(
			"Come si svolgono le lezioni?",
			"How are the courses taught?",
			"¿Cómo se imparten las clases?",
		),
		tr(
			"Entrambi i corsi durano un anno e valgono 20 CFU. Le lezioni sono in inglese, in presenza e online. Per le sedi e il calendario rivolgiti al CIFAPPS.",
			"Both courses last one year and carry 20 university credits (CFU). Teaching is in English, in person and online. Contact CIFAPPS for locations and schedules.",
			"Ambos cursos duran un año y otorgan 20 créditos universitarios (CFU). Las clases son en inglés, presenciales y en línea. Consulta con el CIFAPPS las sedes y el calendario.",
		),
	],
	[
		tr(
			"Dove trovo costi e scadenze?",
			"Where can I find fees and deadlines?",
			"¿Dónde consulto los importes y plazos?",
		),
		tr(
			"Consulta il bando e la tabella aggiornata dei corsi nell’Allegato 2. Se non trovi il corso, chiedi alla segreteria prima di procedere.",
			"Check the call and the updated course list in Annex 2. If the course is missing, contact the admissions office first.",
			"Consulta la convocatoria y la lista actualizada de cursos del anexo 2. Si el curso no aparece, consulta con la secretaría antes de continuar.",
		),
	],
	[
		tr(
			"Accedere equivale a candidarsi?",
			"Does signing in count as applying?",
			"¿Iniciar sesión equivale a presentar la solicitud?",
		),
		tr(
			"No. Accedi apre l’area riservata. Per presentare la domanda devi seguire la procedura indicata nel bando.",
			"No. Signing in opens your account. To apply, follow the procedure in the university call.",
			"No. Al iniciar sesión accedes a tu área privada. Para presentar una solicitud sigue las instrucciones de la convocatoria.",
		),
	],
];
export function generateMetadata() {
	return pageMeta(path, labels.faq);
}
export default async function Faq() {
	const lang = await language();
	return (
		<Site path={path} lang={lang}>
			<Trail
				lang={lang}
				items={[[nav["/ammissioni"][lang], "/ammissioni"], ["FAQ"]]}
			/>
			<Intro title={labels.faq[lang]} />
			<div className="wrap content stack">
				<div className="cards">
					{questions.map(([question, answer]) => (
						<section className="card stack" key={question.it}>
							<h2>{question[lang]}</h2>
							<p>{answer[lang]}</p>
						</section>
					))}
				</div>
				<div className="actions">
					<a className="btn" href={university.bando}>
						{labels.call[lang]}
					</a>
					<a className="text-link" href={url("/contatti", lang)}>
						{nav["/contatti"][lang]}
					</a>
				</div>
			</div>
		</Site>
	);
}
