import { redirect } from "next/navigation";
import { Site } from "@/app/_components/site";
import { language, tr, url } from "@/lib/site";
import { findCourse, type CourseRoute } from "@/lib/courses";
import {
	applicationFiles,
	identity,
	ownApplications,
	records,
	signedIn,
	windows,
} from "@/lib/admissions/server";
import { Receipt } from "../receipt";
import { Editor } from "../editor";
export const metadata = { robots: { index: false } };
export default async function ApplicationPage({
	params,
	searchParams,
}: CourseRoute & { searchParams: Promise<{ review?: string }> }) {
	const user = await signedIn(),
		lang = await language(),
		course = findCourse((await params).corso);
	const profile = await identity(user);
	if (!profile) redirect("/area");
	const [ed] = await records<{ edition: string }>(
		"admission_calls?slug=eq." + course.slug,
		user.token,
	);
	const call = (await windows()).find((w) => w.edition === ed?.edition);
	const applications = await ownApplications(user);
	if (
		applications.some(
			(x) => x.state === "draft" && x.edition !== ed?.edition,
		) &&
		!applications.some((x) => x.edition === ed?.edition)
	)
		redirect(url("/area", lang));
	const a = applications.find((x) => x.edition === ed?.edition);
	if (!a && !call?.active) redirect("/area");
	return (
		<Site path={"/area/candidatura/" + course.slug} lang={lang}>
			<div className="wrap content stack m5">
				<a className="text-link" href={url("/area", lang)}>
					← {tr("Area personale", "My account", "Área personal")[lang]}
				</a>
				<div className="m5-heading">
					<div>
						<p className="eyebrow">{course.short[lang]} · 2026/2027</p>
						<h1>
							{
								tr(
									"Domanda di ammissione",
									"Application for admission",
									"Solicitud de admisión",
								)[lang]
							}
						</h1>
						<p>{course.title[lang]}</p>
					</div>
				</div>
				{a && (a.submitted_at || !call?.active) ? (
					<Receipt course={course.slug} a={a} lang={lang} user={user} />
				) : (
					call && (
						<Editor
							reviewFirst={!!a && (await searchParams).review === "1"}
							owner={user.id}
							key={call.edition}
							lang={lang}
							call={call}
							email={user.email}
							application={a}
							initialFiles={await applicationFiles(a?.id, user.token)}
							initial={
								a?.answers ?? {
									firstName: profile.first_name,
									lastName: profile.last_name,
								}
							}
						/>
					)
				)}
			</div>
		</Site>
	);
}
