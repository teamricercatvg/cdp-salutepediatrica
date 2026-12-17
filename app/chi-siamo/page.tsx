import { Intro, NextStep, Site } from "@/app/_components/site";
import { language, tr, pageMeta, nav, url, university } from "@/lib/site";
const path = "/chi-siamo";
const lead = tr(
	"La Facoltà di Medicina e Chirurgia di Tor Vergata forma medici e infermieri che lavorano con bambini e neonati nei Paesi a basso e medio reddito.",
	"The Faculty of Medicine and Surgery at Tor Vergata trains doctors and nurses caring for children and newborns in low- and middle-income countries.",
	"La Facultad de Medicina y Cirugía de Tor Vergata forma a profesionales de medicina y enfermería que atienden a niños y recién nacidos en países de ingresos bajos y medios.",
);
export function generateMetadata() {
	return pageMeta(path, nav[path], lead);
}
export default async function About() {
	const lang = await language();
	return (
		<Site path={path} lang={lang}>
			<Intro title={nav[path][lang]}>
				<p className="lead">{lead[lang]}</p>
			</Intro>
			<div className="wrap content cards">
				<section className="card stack">
					<h2>Tor Vergata</h2>
					<p>
						{
							tr(
								"I due corsi di perfezionamento dell’Università degli Studi di Roma Tor Vergata uniscono pratica clinica e salute pubblica, con particolare attenzione ai primi mille giorni di vita.",
								"The two advanced training courses at the University of Rome Tor Vergata combine clinical practice and public health, with a focus on the first thousand days of life.",
								"Los dos cursos de perfeccionamiento de la Universidad de Roma Tor Vergata combinan práctica clínica y salud pública, con especial atención a los primeros mil días de vida.",
							)[lang]
						}
					</p>
					<a className="btn" href={university.catalog}>
						{
							tr(
								"Corsi di Ateneo",
								"University courses",
								"Cursos de la Universidad",
							)[lang]
						}
					</a>
				</section>
				<section className="card stack">
					<h2>{tr("Il gruppo di lavoro", "Our team", "El equipo")[lang]}</h2>
					<p>
						{
							tr(
								"Il prof. Stefano Orlando coordina entrambi i corsi. La segreteria didattico-scientifica del CIFAPPS è il punto di riferimento per i programmi, le lezioni e i moduli.",
								"Prof. Stefano Orlando coordinates both courses. The CIFAPPS academic office answers questions about curricula, classes and modules.",
								"El profesor Stefano Orlando coordina ambos cursos. La secretaría académica del CIFAPPS responde a las consultas sobre programas, clases y módulos.",
							)[lang]
						}
					</p>
					<a className="btn" href={university.cif}>
						{
							tr("Conosci il CIFAPPS", "About CIFAPPS", "Conoce el CIFAPPS")[
								lang
							]
						}
					</a>
				</section>
			</div>
			<NextStep
				title={tr("Le collaborazioni", "Partners", "Colaboraciones")[lang]}
				actions={
					<a className="btn primary" href={url("/contatti", lang)}>
						{nav["/contatti"][lang]}
					</a>
				}
			>
				{
					tr(
						"I corsi si svolgono in convenzione con il Ministero della Salute di El Salvador e l’Ospedale Pediatrico Bambino Gesù di Roma.",
						"The courses are offered in partnership with the Ministry of Health of El Salvador and Bambino Gesù Children’s Hospital in Rome.",
						"Los cursos se realizan en convenio con el Ministerio de Salud de El Salvador y el Hospital Pediátrico Bambino Gesù de Roma.",
					)[lang]
				}
			</NextStep>
		</Site>
	);
}
