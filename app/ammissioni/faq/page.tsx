import { Intro, Site, Trail } from "@/app/_components/site";
import { language, labels, training, tr, pageMeta, nav, url } from "@/lib/site";
const path = "/ammissioni/faq";
const questions = [
	[
		tr(
			"Come creo un account?",
			"How do I create an account?",
			"¿Cómo creo una cuenta?",
		),
		tr(
			"Scegli Registrati nella pagina di accesso. Usa Google oppure inserisci nome, cognome, email e due volte la password. Apri il messaggio di info@salutepediatricaglobale.it e conferma l’indirizzo sul sito. Puoi registrarti anche a candidature chiuse.",
			"Select Register on the sign-in page. Use Google or enter your first name, surname, email and password twice. Open the message from info@salutepediatricaglobale.it and confirm your address on the site. Registration is available even when applications are closed.",
			"Elige Registrarse en la página de acceso. Usa Google o introduce tu nombre, apellidos, correo y contraseña dos veces. Abre el mensaje de info@salutepediatricaglobale.it y confirma tu correo en el sitio. Puedes registrarte aunque las solicitudes estén cerradas.",
		),
	],
	[
		tr(
			"Quale percorso scelgo?",
			"Which course should I choose?",
			"¿Qué curso elijo?",
		),
		tr(
			"Scegli il corso per medici se hai una laurea in Medicina e Chirurgia, quello per infermieri se hai una laurea in Infermieristica. Se hai dubbi sul tuo titolo estero, contatta la segreteria.",
			"Choose the doctors’ course if you have a medical degree or the nurses’ course if you have a nursing degree. Contact the course office if you have questions about a foreign degree.",
			"Elige el curso para médicos si tienes un título de Medicina o el de enfermería si tienes un título de Enfermería. Si tienes dudas sobre tu título extranjero, contacta con la secretaría.",
		),
	],
	[
		tr(
			"Come si svolgono le lezioni?",
			"How are the courses taught?",
			"¿Cómo se imparten las clases?",
		),
		tr(
			`Entrambi i corsi durano un anno e valgono 20 CFU. ${training.it} Sedi dei tirocini e calendario in aggiornamento.`,
			`Both courses last one year and carry 20 university credits (CFU). ${training.en} Placement locations and schedules are being updated.`,
			`Ambos cursos duran un año y otorgan 20 créditos universitarios (CFU). ${training.es} Las sedes de las prácticas y el calendario se están actualizando.`,
		),
	],
	[
		tr(
			"Dove trovo costi e scadenze?",
			"Where can I find fees and deadlines?",
			"¿Dónde consulto los importes y plazos?",
		),
		tr(
			"In Ammissioni scegli il corso e apri «Come candidarsi». Le date sono indicate nell’ora di Roma appena confermate. La quota è ancora da confermare.",
			"Go to Admissions and select “How to apply” for your course. Confirmed dates are shown in Rome time. Fees are awaiting confirmation.",
			"En Admisiones selecciona «Cómo postularse» para tu curso. Las fechas confirmadas se muestran en horario de Roma. El importe está pendiente de confirmación.",
		),
	],
	[
		tr(
			"Accedere equivale a candidarsi?",
			"Does signing in count as applying?",
			"¿Iniciar sesión equivale a presentar la solicitud?",
		),
		tr(
			"No. Quando le candidature sono aperte, entra nell’area riservata, scegli il corso, completa il modulo e allega i PDF. Controlla il riepilogo e conferma l’invio. Troverai la ricevuta nella tua area personale.",
			"No. When applications are open, sign in, select your course, complete the form and upload the PDFs. Review your application and confirm submission. Your receipt will appear in your account.",
			"No. Cuando se abra el plazo, inicia sesión, elige el curso, completa el formulario y adjunta los PDF. Revisa el resumen y confirma el envío. El comprobante aparecerá en tu área personal.",
		),
	],
];
export function generateMetadata() {
	return pageMeta(path, labels.faq);
}
export default async function Faq() {
	const lang = await language();
	return (
		<Site path={path} lang={lang}>
			<Trail
				lang={lang}
				items={[[nav["/ammissioni"][lang], "/ammissioni"], ["FAQ"]]}
			/>
			<Intro title={labels.faq[lang]} />
			<div className="wrap content stack">
				<div className="cards">
					{questions.map(([question, answer]) => (
						<section className="card stack" key={question.it}>
							<h2>{question[lang]}</h2>
							<p>{answer[lang]}</p>
						</section>
					))}
				</div>
				<div className="actions">
					<a className="btn" href={url("/ammissioni", lang)}>
						{nav["/ammissioni"][lang]}
					</a>
					<a className="text-link" href={url("/contatti", lang)}>
						{nav["/contatti"][lang]}
					</a>
				</div>
			</div>
		</Site>
	);
}
