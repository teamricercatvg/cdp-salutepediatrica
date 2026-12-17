import { Intro, NextStep, Site } from "@/app/_components/site";
import { language, tr, pageMeta, nav, university } from "@/lib/site";
const path = "/contatti";
const lead = tr(
	"Per scegliere a chi scrivere, parti dalla tua domanda. Indica il corso che ti interessa e l’anno accademico.",
	"Choose the office that handles your question. Include the course and academic year in your email.",
	"Elige la secretaría según tu consulta. Indica el curso que te interesa y el año académico.",
);
const contacts = [
	{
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
		title: tr(
			"Domanda e iscrizione",
			"Applications and enrollment",
			"Solicitud e inscripción",
		),
		body: tr(
			"Per la procedura di ammissione, le pratiche di iscrizione, i pagamenti e i certificati, contatta la segreteria amministrativa.",
			"Contact the administrative office about admissions, enrollment, payments and certificates.",
			"Para consultas sobre la admisión, los trámites de inscripción, los pagos y los certificados, contacta con la secretaría administrativa.",
		),
		name: "Segreteria Master e Corsi di Perfezionamento",
		email: "segreteriamaster@uniroma2.it",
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
			</Intro>
			<div className="wrap content cards">
				{contacts.map(({ title, body, name, email }) => (
					<section className="card stack" key={email}>
						<h2>{title[lang]}</h2>
						<p>{body[lang]}</p>
						<strong lang="it">{name}</strong>
						<a className="btn" href={`mailto:${email}`}>
							{email}
						</a>
					</section>
				))}
			</div>
			<NextStep
				title={
					tr(
						"Orari e modalità di ricevimento",
						"Office hours and appointments",
						"Horarios y citas",
					)[lang]
				}
				actions={
					<a className="btn primary" href={university.office}>
						{
							tr(
								"Vai alla segreteria",
								"Visit the office page",
								"Ir a la secretaría",
							)[lang]
						}
					</a>
				}
			>
				{
					tr(
						"Consulta la pagina di Ateneo per i recapiti aggiornati e le indicazioni su come prendere appuntamento.",
						"Check the university website for current contact details and how to book an appointment.",
						"Consulta la página de la Universidad para obtener los datos de contacto actualizados y solicitar una cita.",
					)[lang]
				}
			</NextStep>
		</Site>
	);
}
