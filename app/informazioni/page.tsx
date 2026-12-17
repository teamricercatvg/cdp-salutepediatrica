import { Intro, Site } from "@/app/_components/site";
import { language, tr, pageMeta, labels, url, university } from "@/lib/site";
const path = "/informazioni";
export function generateMetadata() {
	return pageMeta(path, labels.info);
}
export default async function Info() {
	const lang = await language();
	return (
		<Site path={path} lang={lang}>
			<Intro title={labels.info[lang]} />
			<div className="wrap content stack">
				<section id="privacy" className="card stack">
					<h2>{tr("Privacy", "Privacy", "Privacidad")[lang]}</h2>
					<p>
						{
							tr(
								"Puoi consultare i corsi senza registrarti. L’area riservata usa l’email e la password per verificare l’identità e mostra le funzioni associate al tuo account. Per informazioni sui tuoi dati rivolgiti alla segreteria. Evita di inviare documenti personali o dati sanitari per email.",
								"You can browse courses without registering. The private area uses email and password to verify your identity and show the features available to your account. Contact the office about your data. Please avoid emailing personal documents or health information.",
								"Puedes consultar los cursos sin registrarte. El área privada usa tu correo y contraseña para verificar tu identidad y mostrar las funciones de tu cuenta. Para consultas sobre tus datos, contacta con la secretaría. Evita enviar documentos personales o datos de salud por correo.",
							)[lang]
						}
					</p>
					<p>
						{
							tr(
								"Quando le candidature sono aperte, il sito verifica l’email, salva la bozza e conserva la domanda con gli allegati richiesti. Per chi non ha cittadinanza UE sono inclusi documento d’identità, passaporto, documenti accademici e professionali e lettere di candidatura. Manager e amministratori possono consultare le domande inviate. Per il login Google dei candidati Gmail il sito verifica l’indirizzo e associa l’identificativo Google al profilo. Il cookie tecnico cdp_google è valido per cinque minuti. L’accesso non richiede la lettura della posta.",
								"When applications are open, the site verifies your email, saves your draft and stores your application and required files. For applicants without EU citizenship these include an ID, passport, academic and professional documents and application letters. Managers and administrators can review submitted applications. For applicants signing in with Gmail, the site verifies the address and links the Google identifier to the profile. The cdp_google cookie lasts five minutes. Sign-in requires no access to your inbox.",
								"Cuando se abren las solicitudes, el sitio verifica el correo, guarda el borrador y conserva la solicitud con los documentos requeridos. Para quienes no tienen ciudadanía de la UE se incluyen el documento de identidad, el pasaporte, documentos académicos y profesionales y las cartas de postulación. Los gestores y administradores pueden consultar las solicitudes enviadas. Para los solicitantes que acceden con Gmail, se verifica la dirección y se vincula el identificador de Google al perfil. La cookie cdp_google dura cinco minutos. No se requiere acceso al buzón.",
							)[lang]
						}
					</p>
					<a className="text-link" href="https://utov.it/s/privacy">
						{
							tr(
								"Informativa di Ateneo",
								"University privacy notice",
								"Información de privacidad de la Universidad",
							)[lang]
						}
					</a>
					<div className="actions">
						<a className="btn" href={url("/contatti", lang)}>
							{
								tr(
									"Contatta la segreteria",
									"Contact the office",
									"Contacta con la secretaría",
								)[lang]
							}
						</a>
						<a className="text-link" href={university.privacy}>
							{
								tr(
									"Privacy del portale di Ateneo",
									"University portal privacy",
									"Privacidad del portal universitario",
								)[lang]
							}
						</a>
					</div>
				</section>
				<section id="cookie" className="card stack">
					<h2>{tr("Cookie", "Cookies", "Cookies")[lang]}</h2>
					<p>
						{
							tr(
								"Il cookie cdp_lang ricorda la lingua selezionata per 180 giorni. Dopo l’accesso, cdp_session mantiene la sessione fino alla scadenza o all’uscita. Su un dispositivo condiviso premi Esci prima di chiudere il browser.",
								"The cdp_lang cookie remembers your chosen language for 180 days. After login, cdp_session maintains your session until it expires or you sign out. On shared devices, sign out before closing the browser.",
								"La cookie cdp_lang recuerda el idioma seleccionado durante 180 días. Tras el acceso, cdp_session mantiene tu sesión hasta que caduque o la cierres. En dispositivos compartidos, cierra la sesión antes de cerrar el navegador.",
							)[lang]
						}
					</p>
				</section>
				<section id="accessibilita" className="card stack">
					<h2>{tr("Accessibilità", "Accessibility", "Accesibilidad")[lang]}</h2>
					<p>
						{
							tr(
								"Usa Tab per passare tra i comandi e il tasto Esc per chiudere il menu. Se incontri un ostacolo, indica la pagina, il dispositivo e l’azione che non riesci a completare.",
								"Use Tab to move between controls and Esc to close the menu. If you have difficulty, tell us the page, the device and what you were trying to do.",
								"Usa Tab para desplazarte entre los controles y Esc para cerrar el menú. Si encuentras una dificultad, indica la página, el dispositivo y la acción que no puedes completar.",
							)[lang]
						}
					</p>
					<a className="btn" href={url("/contatti", lang)}>
						{
							tr(
								"Segnala una difficoltà",
								"Report an issue",
								"Comunica una dificultad",
							)[lang]
						}
					</a>
				</section>
			</div>
		</Site>
	);
}
