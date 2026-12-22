import { notFound } from "next/navigation";
import { Site } from "@/app/_components/site";
import { language, tr } from "@/lib/site";
import type { ClinicalReview } from "@/lib/admissions/form";
import { Preview } from "../area/candidatura/editor";
import { Attachments } from "../area/candidatura/attachments";
import "../area/admissions.css";

export default async function LocalPreview({
	searchParams,
}: {
	searchParams: Promise<{ fase?: string; corso?: string }>;
}) {
	if (process.env.NODE_ENV !== "development") notFound();
	const lang = await language();
	const { fase, corso } = await searchParams;
	const course = corso === "infermieri" ? "infermieri" : "medici";
	const clinical = fase === "clinica";
	const reviews: ClinicalReview[] = [
		{
			kind: "clinicalRequest",
			decision: "requested",
			document_id: null,
			revision: 1,
		},
		{ kind: "transcript", decision: "review", document_id: null, revision: 1 },
		{ kind: "licence", decision: "exempt", document_id: null, revision: 1 },
		{
			kind: "valueDeclaration",
			decision: "revise",
			document_id: null,
			revision: 1,
		},
		{
			kind: "insurance",
			decision: "validated",
			document_id: null,
			revision: 1,
		},
	];
	return (
		<Site
			path="/anteprima-m5"
			query={clinical ? { fase: "clinica", corso: course } : {}}
			lang={lang}
		>
			<div className="wrap content stack m5">
				<div className="actions">
					<a className="text-link" href={`?lang=${lang}`}>
						{tr("Candidatura", "Application", "Solicitud")[lang]}
					</a>
					{["medici", "infermieri"].map((slug) => (
						<a
							key={slug}
							className="text-link"
							href={`?lang=${lang}&fase=clinica&corso=${slug}`}
						>
							{slug === "medici"
								? tr(
										"Dopo l’ammissione · Medici",
										"After admission · Doctors",
										"Tras la admisión · Medicina",
									)[lang]
								: tr(
										"Dopo l’ammissione · Infermieri",
										"After admission · Nurses",
										"Tras la admisión · Enfermería",
									)[lang]}
						</a>
					))}
				</div>
				{clinical ? (
					<>
						<h1>
							{
								tr(
									"Anteprima dopo l’ammissione",
									"Preview after admission",
									"Vista previa tras la admisión",
								)[lang]
							}
						</h1>
						<p>
							{
								tr(
									"Esempio con stati simulati. I caricamenti sono disattivati.",
									"Sample statuses. Uploads are disabled.",
									"Ejemplo con estados simulados. Las cargas están desactivadas.",
								)[lang]
							}
						</p>
						<Attachments
							clinicalOnly
							course={course}
							lang={lang}
							reviews={reviews}
							answers={{
								nationalities: ["CA"],
								professionalDegreeCountry: "CA",
							}}
						/>
					</>
				) : (
					<Preview lang={lang} />
				)}
			</div>
		</Site>
	);
}
