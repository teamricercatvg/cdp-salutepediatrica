import { windows, openMessage, closed } from "@/lib/admissions/server";
import { Feature, Site } from "@/app/_components/site";
import { language, labels, tr, pageMeta, nav, siteName, url } from "@/lib/site";
import { CourseFacts } from "./course-facts";
import {
	courses,
	coursePath,
	admissionPath,
	programPath,
	numberOf,
} from "@/lib/courses";

export function generateMetadata() {
	return pageMeta("/corsi", nav["/corsi"]);
}

export default async function Courses() {
	const lang = await language();
	const calls = await windows();
	return (
		<Site path="/corsi" lang={lang}>
			<Feature>
				<p className="eyebrow">
					{siteName[lang]} <span aria-hidden="true">/</span> 2026–27
				</p>
				<h1>
					{tr("Scegli il tuo", "Choose your", "Elige tu")[lang]}{" "}
					<span>{tr("percorso", "course", "curso")[lang]}</span>
				</h1>
				<CourseFacts lang={lang} />
				<p className="lead">
					{
						tr(
							"Formazione in salute materno-infantile nei Paesi a basso e medio reddito, con lezioni interattive online e tirocini in strutture sanitarie di alto livello.",
							"Training in maternal and child health in low- and middle-income countries, with interactive online classes and clinical placements at leading healthcare facilities.",
							"Formación en salud maternoinfantil en países de ingresos bajos y medios, con clases interactivas en línea y prácticas en centros sanitarios de alto nivel.",
						)[lang]
					}
				</p>
				<nav className="course-shortcuts" aria-label={nav["/corsi"][lang]}>
					{courses.map((c) => (
						<a key={c.slug} href={url(coursePath(c), lang)}>
							<span aria-hidden="true">{c.number}</span>
							{c.name[lang]}
							<span className="arrow" aria-hidden="true">
								→
							</span>
						</a>
					))}
				</nav>
			</Feature>
			<div className="notice wrap">
				{calls.length ? (
					<strong>
						{(calls.some((c) => c.active) ? openMessage : closed)[lang]}
					</strong>
				) : (
					<>
						<strong>
							{
								tr(
									"Apertura delle candidature da confermare",
									"Application dates to be confirmed",
									"Apertura de solicitudes por confirmar",
								)[lang]
							}
						</strong>
					</>
				)}
			</div>
			<div className="offer" id="corsi">
				<div className="wrap cards">
					{courses.map((course) => {
						const count = course.modules.length;
						return (
							<section
								className={`card stack ${course.slug}`}
								key={course.slug}
								aria-labelledby={course.slug}
							>
								<div className="card-title">
									<h2 id={course.slug}>{course.name[lang]}</h2>
									<span aria-hidden="true">{course.number}</span>
								</div>
								<p>{course.description[lang]}</p>
								<div className="actions">
									<a
										className="btn primary"
										href={url(coursePath(course), lang)}
									>
										{
											tr(
												"Scopri il corso",
												"Explore the course",
												"Ver el curso",
											)[lang]
										}
										<span aria-hidden="true" className="arrow">
											→
										</span>
									</a>
									<a
										className="text-link"
										href={url(admissionPath(course), lang)}
									>
										{labels.apply[lang]}
									</a>
								</div>
								<div className="sample">
									<p className="eyebrow">
										{
											tr(
												`Tra ${count === 11 ? "gli" : "i"} ${count} moduli`,
												`Highlights from ${count} modules`,
												`Entre los ${count} módulos`,
											)[lang]
										}
									</p>
									{course.topics.map((topic) => (
										<a
											key={topic.title.it}
											href={url(
												`${programPath(course)}/${numberOf(course.modules.indexOf(topic))}`,
												lang,
											)}
										>
											{topic.title[lang]}
										</a>
									))}
								</div>
							</section>
						);
					})}
				</div>
			</div>
		</Site>
	);
}
