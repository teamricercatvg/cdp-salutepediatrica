import { redirect } from "next/navigation";
import { Site } from "@/app/_components/site";
import { language, tr, url } from "@/lib/site";
import { management, signedIn } from "@/lib/admissions/server";
import { Preview } from "../../candidatura/editor";
export const metadata = { robots: { index: false } };
export default async function PreviewPage() {
	const user = await signedIn();
	if (!management(user)) redirect("/area");
	const lang = await language();
	return (
		<Site path="/area/domande/anteprima" lang={lang}>
			<div className="wrap content stack m5">
				<a className="text-link" href={url("/area/domande", lang)}>
					← {tr("Domande di ammissione", "Applications", "Solicitudes")[lang]}
				</a>
				<h1>
					{
						tr(
							"Anteprima del modulo",
							"Application preview",
							"Vista previa del formulario",
						)[lang]
					}
				</h1>
				<p className="m5-bar">
					{
						tr(
							"Usa solo dati fittizi. In anteprima puoi provare i campi e le condizioni. Salvataggio, caricamento e invio sono disattivati.",
							"Use fictional data only. Test the fields and conditions here. Saving, uploading and submission are disabled.",
							"Usa solo datos ficticios. Prueba los campos y condiciones. El guardado, la carga y el envío están desactivados.",
						)[lang]
					}
				</p>
				<Preview lang={lang} />
			</div>
		</Site>
	);
}
