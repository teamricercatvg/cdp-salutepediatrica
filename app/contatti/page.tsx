import { Intro, Site } from "@/app/_components/site";
import { language, tr, pageMeta, nav, url } from "@/lib/site";
const path = "/contatti";
const lead = tr(
	"Per scegliere a chi scrivere, parti dalla tua domanda. Indica il corso che ti interessa e l’anno accademico.",
	"Choose the office that handles your question. Include the course and academic year in your email.",
	"Elige la secretaría según tu consulta. Indica el curso que te interesa y el año académico.",
);
const contacts = [
	{
		id: "cifapps",
		title: tr(
			"Programmi e lezioni",
			"Curriculum and classes",
			"Programas y clases",
		),
		body: tr(
			"Per domande sui moduli, sui docenti o sull’organizzazione delle lezioni, scrivi alla segreteria didattico-scientifica.",
			"Contact the academic office for questions about modules, teaching staff or how classes are organized.",
			"Para consultas sobre módulos, docentes u organización de las clases, escribe a la secretaría académica.",
		),
		name: "Prof. Stefano Orlando · CIFAPPS",
		email: "stefano.orlando@uniroma2.it",
	},
	{
		id: "iscrizioni",
		title: tr(
			"Domanda e iscrizione",
			"Applications and enrollment",
			"Solicitud e inscripción",
		),
		body: tr(
			"Scrivici per informazioni sulla domanda di ammissione, sull’iscrizione, sui pagamenti e sui certificati.",
			"Email us about admissions, enrollment, payments and certificates.",
			"Escríbenos para consultas sobre la admisión, la matrícula, los pagos y los certificados.",
		),
		email: "info@salutepediatrica.it",
	},
];
export function generateMetadata() {
	return pageMeta(path, nav[path], lead);
}
export default async function Contacts() {
	const lang = await language();
	return (
		<Site path={path} lang={lang}>
			<Intro title={nav[path][lang]}>
				<p className="lead">{lead[lang]}</p>
				<a className="btn primary" href={url("/ammissioni/faq", lang)}>
					{
						tr(
							"Consulta le domande frequenti (FAQ)",
							"View frequently asked questions (FAQ)",
							"Consulta las preguntas frecuentes (FAQ)",
						)[lang]
					}
					<span className="arrow" aria-hidden="true">
						→
					</span>
				</a>
			</Intro>
			<div className="wrap contacts">
				{contacts.map(({ id, title, body, name, email }) => (
					<section key={email} id={id}>
						<div className="stack">
							<h2>{title[lang]}</h2>
							<p>{body[lang]}</p>
						</div>
						<div className="stack contact-details">
							{name && <span lang="it">{name}</span>}
							<a className="email-link" href={`mailto:${email}`}>
								{email}
							</a>
						</div>
					</section>
				))}
			</div>
		</Site>
	);
}
