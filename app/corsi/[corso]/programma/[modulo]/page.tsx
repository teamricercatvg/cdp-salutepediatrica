import { notFound } from "next/navigation";
import { Intro, Site, Trail } from "@/app/_components/site";
import {
	findCourse,
	coursePath,
	programPath,
	admissionPath,
	numberOf,
} from "@/lib/courses";
import { language, labels, tr, pageMeta, nav, url } from "@/lib/site";

type ModuleRoute = { params: Promise<{ corso: string; modulo: string }> };
async function resolveModule({ params }: ModuleRoute) {
	const { corso, modulo } = await params;
	const c = findCourse(corso),
		i = c.modules.findIndex((_, index) => numberOf(index) === modulo);
	if (i < 0) notFound();
	return { c, i, m: c.modules[i], path: `${programPath(c)}/${modulo}` };
}
export async function generateMetadata(props: ModuleRoute) {
	const { c, m, path } = await resolveModule(props);
	return pageMeta(
		path,
		tr(
			`${m.title.it} · ${c.short.it}`,
			`${m.title.en} · ${c.short.en}`,
			`${m.title.es} · ${c.short.es}`,
		),
		m.summary,
	);
}
export default async function Module(props: ModuleRoute) {
	const { c, i, m, path } = await resolveModule(props);
	const lang = await language(),
		program = programPath(c),
		count = c.modules.length;
	return (
		<Site path={path} lang={lang}>
			<Trail
				lang={lang}
				items={[
					[nav["/corsi"][lang], "/#corsi"],
					[c.short[lang], coursePath(c)],
					[labels.program[lang], program],
					[numberOf(i)],
				]}
			/>
			<Intro
				title={m.title[lang]}
				tag={`${c.name[lang]} / ${tr("Modulo", "Module", "Módulo")[lang]} ${numberOf(i)} · ${m.credits} CFU`}
				tone={c.slug}
			>
				<div className="actions">
					<a className="btn" href={url(`${program}#mod-${numberOf(i)}`, lang)}>
						{
							tr(
								"Torna al programma",
								"Back to curriculum",
								"Volver al programa",
							)[lang]
						}
					</a>
					<a className="btn primary" href={url(admissionPath(c), lang)}>
						{labels.apply[lang]}
					</a>
				</div>
			</Intro>
			<div className="wrap content stack">
				<div className="cards">
					<section className="card stack">
						<h2>
							{
								tr(
									"Che cosa imparerai",
									"What you will learn",
									"Qué aprenderás",
								)[lang]
							}
						</h2>
						<p>{m.summary[lang]}</p>
						<a className="text-link" href={url("/contatti", lang)}>
							{
								tr(
									"Domande sul modulo",
									"Module enquiries",
									"Consultas sobre el módulo",
								)[lang]
							}
						</a>
					</section>
					<section className="card stack">
						<h2>{c.heading[lang]}</h2>
						<p>{labels.provisional[lang]}</p>
						<a className="text-link" href={url("/chi-siamo", lang)}>
							{labels.team[lang]}
						</a>
					</section>
				</div>
				<nav className="pager" aria-label={labels.modules[lang]}>
					<div>
						{i > 0 && (
							<a
								className="btn"
								href={url(`${program}/${numberOf(i - 1)}`, lang)}
							>
								‹ {labels.previous[lang]}
							</a>
						)}
					</div>
					<strong>
						{i + 1} / {count}
					</strong>
					<div>
						{i + 1 < count && (
							<a
								className="btn"
								href={url(`${program}/${numberOf(i + 1)}`, lang)}
							>
								{labels.next[lang]} ›
							</a>
						)}
					</div>
				</nav>
			</div>
		</Site>
	);
}
