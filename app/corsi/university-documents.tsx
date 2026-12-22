import { type Language, tr, university, url } from "@/lib/site";

const nursing = [
	{
		href: university.nursingStatute,
		title: tr("Statuto del corso", "Course regulations", "Estatuto del curso"),
		detail: tr(
			"Requisiti di accesso, piano di studi e organizzazione del corso.",
			"Entry requirements, curriculum and course structure.",
			"Requisitos de acceso, plan de estudios y organización del curso.",
		),
	},
	{
		href: university.nursingCriteria,
		title: tr(
			"Criteri di valutazione",
			"Selection criteria",
			"Criterios de evaluación",
		),
		detail: tr(
			"Come viene attribuito il punteggio per la graduatoria di ammissione.",
			"How applications are scored for the admission ranking.",
			"Cómo se asignan los puntos para la clasificación de las candidaturas.",
		),
	},
];

export function UniversityDocuments({
	course,
	lang,
}: {
	course: string;
	lang: Language;
}) {
	return (
		<section className="university-docs" aria-labelledby="documenti-ateneo">
			<h2 id="documenti-ateneo">
				{
					tr(
						"Documentazione ufficiale di Ateneo",
						"Official university documents",
						"Documentación oficial de la Universidad",
					)[lang]
				}
			</h2>
			{course === "infermieri" ? (
				<>
					{" "}
					<p>
						{
							tr(
								"I documenti sono in italiano e si aprono in una nuova scheda.",
								"These documents are in Italian and open in a new tab.",
								"Los documentos están en italiano y se abren en una pestaña nueva.",
							)[lang]
						}
					</p>
					<ul>
						{nursing.map(({ href, title, detail }) => (
							<li key={href}>
								<a href={href} hrefLang="it" target="_blank" rel="noreferrer">
									<span className="document-type">PDF</span>
									<span>
										<strong>{title[lang]}</strong>
										<span className="document-detail">{detail[lang]}</span>
									</span>
									<svg
										aria-hidden="true"
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="M14 4h6v6M20 4 10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5" />
									</svg>
								</a>
							</li>
						))}
					</ul>
				</>
			) : (
				<p>
					<a className="text-link" href={url("/contatti", lang) + "#cifapps"}>
						{
							tr(
								"Richiedi alla segreteria lo statuto del corso e i criteri di valutazione",
								"Contact the course office for the course regulations and selection criteria",
								"Solicita a la secretaría el estatuto del curso y los criterios de evaluación",
							)[lang]
						}
					</a>
				</p>
			)}
			<div className="actions">
				<a
					className="text-link"
					href={course === "infermieri" ? university.inf : university.med}
					target="_blank"
					rel="noreferrer"
				>
					{
						tr(
							"Scheda del corso su Tor Vergata",
							"Course page on the Tor Vergata website",
							"Ficha del curso en Tor Vergata",
						)[lang]
					}{" "}
					↗
				</a>
			</div>
		</section>
	);
}
