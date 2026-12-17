import { isTrial, trialMessage } from "@/lib/admissions/form";
import { windows, openMessage, closed } from "@/lib/admissions/server";
import { Site } from "./_components/site";
import {
	language,
	labels,
	tr,
	pageMeta,
	siteName,
	summary,
	url,
} from "@/lib/site";
import {
	courses,
	coursePath,
	admissionPath,
	programPath,
	numberOf,
} from "@/lib/courses";

export function generateMetadata() {
	return pageMeta("/", siteName);
}

export default async function Home() {
	const lang = await language();
	const calls = await windows();
	return (
		<Site path="/" lang={lang}>
			<div className="hero wrap stack">
				<p className="eyebrow">
					{
						tr(
							"Corsi di perfezionamento",
							"Advanced training courses",
							"Cursos de perfeccionamiento",
						)[lang]
					}
					<span aria-hidden="true"> / </span>
					{
						tr(
							"Università di Roma Tor Vergata",
							"University of Rome Tor Vergata",
							"Universidad de Roma Tor Vergata",
						)[lang]
					}
				</p>
				<h1>{siteName[lang]}</h1>
				<p className="lead">{summary[lang]}</p>
			</div>
			<div className="notice">
				<div className="wrap">
					{
						(calls.some((c) => c.active)
							? calls.filter((c) => c.active).every(isTrial)
								? trialMessage
								: openMessage
							: calls.length
								? closed
								: labels.status)[lang]
					}
				</div>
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
								<div className="card-end">
									<span>
										{labels.duration[lang]}{" "}
										<span className="separator" aria-hidden="true">
											{" "}
											·{" "}
										</span>{" "}
										20 CFU
									</span>
									<div className="actions">
										<a className="btn" href={url(coursePath(course), lang)}>
											{labels.program[lang]}
										</a>
										<a
											className="btn primary"
											href={url(admissionPath(course), lang)}
										>
											{labels.apply[lang]}
										</a>
									</div>
								</div>
							</section>
						);
					})}
				</div>
			</div>
		</Site>
	);
}
