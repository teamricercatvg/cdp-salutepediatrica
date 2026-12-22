import { labels, tr, type Language } from "@/lib/site";

export function CourseFacts({ lang }: { lang: Language }) {
	return (
		<ul className="course-facts">
			<li>{labels.duration[lang]}</li>
			<li>20 CFU</li>
			<li>{tr("Lezioni online", "Online classes", "Clases en línea")[lang]}</li>
			<li>
				{
					tr(
						"Tirocini in presenza",
						"In-person placements",
						"Prácticas presenciales",
					)[lang]
				}
			</li>
		</ul>
	);
}
