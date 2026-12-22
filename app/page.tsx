import { accountInitials } from "@/lib/access";
import Image from "next/image";
import { Site, SiteTitle } from "./_components/site";
import { languages } from "@/lib/access-copy";
import { windows, openMessage, closed } from "@/lib/admissions/server";
import { labels, language, nav, pageMeta, siteName, tr, url } from "@/lib/site";
import portrait from "@/public/madre-bambino.png";
import styles from "./page.module.css";

export function generateMetadata() {
	return pageMeta("/", siteName);
}

export default async function Home() {
	const lang = await language();
	const calls = await windows();
	const open = calls.some((call) => call.active);
	const initials = await accountInitials().catch(() => null);
	const paths = [
		{
			icon: "M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21",
			title: tr("Conosci i corsi", "Explore the courses", "Conoce los cursos"),
			description: tr(
				"Esplora i programmi e le modalità di ammissione.",
				"Compare the curricula and entry requirements.",
				"Consulta los programas y los requisitos de admisión.",
			),
			action: tr("Vedi i corsi", "View courses", "Ver cursos")[lang],
			href: "/corsi",
		},
		{
			icon: "M14 2H5V22H19V7L14 2ZM14 2V7H19M8 11H15M8 16L10 18L15 13",
			title: open
				? tr("Candidature aperte", "Applications open", "Solicitudes abiertas")
				: tr("Candidature", "Applications", "Solicitudes"),
			description: open ? openMessage : calls.length ? closed : labels.status,
			action: nav["/ammissioni"][lang],
			href: "/ammissioni",
		},
		{
			icon: "M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7ZM4 21V19A6 6 0 0 1 10 13H14A6 6 0 0 1 20 19V21",
			title: tr("Area riservata", "Personal area", "Área privada"),
			description: tr(
				"Accedi come studente o come membro dello staff.",
				"Sign in as a student or staff member.",
				"Accede como estudiante o miembro del equipo.",
			),
			action: initials
				? tr("Entra", "Go to my account", "Entrar")[lang]
				: languages[lang].login,
			href: initials ? "/area" : "/login",
		},
	];

	return (
		<Site path="/" lang={lang}>
			<div className="wrap">
				<div className={styles.cover}>
					<a className={styles.identity} href={url("/corsi", lang)}>
						<span
							className={`brand-symbol ${styles.symbol}`}
							aria-hidden="true"
						/>
						<p className={`eyebrow ${styles.label}`}>
							{
								tr(
									"Corsi di perfezionamento",
									"Advanced training courses",
									"Cursos de perfeccionamiento",
								)[lang]
							}
						</p>
						<SiteTitle lang={lang} />
					</a>
					<p className={styles.caption}>
						{
							tr(
								"Formazione avanzata per medici e infermieri dedicata alla salute materno-infantile nei Paesi a basso e medio reddito.",
								"Advanced training for doctors and nurses in maternal and child health in low- and middle-income countries.",
								"Formación avanzada para profesionales de medicina y enfermería en salud maternoinfantil en países de ingresos bajos y medios.",
							)[lang]
						}
					</p>
					<div className={`feature-photo ${styles.portrait}`}>
						<Image
							src={portrait}
							alt=""
							preload
							sizes="(max-width: 800px) 94vw, (max-width: 1360px) 41vw, 516px"
						/>
					</div>
				</div>
				<ol className={styles.paths}>
					{paths.map((path, i) => (
						<li key={path.href}>
							<h2>
								<svg
									aria-hidden="true"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.7"
									strokeLinecap="round"
									strokeLinejoin="round"
								>
									<path d={path.icon} />
								</svg>
								{path.title[lang]}
							</h2>
							<p>{path.description[lang]}</p>
							<a
								className={i === 0 ? "btn primary" : "text-link"}
								href={url(path.href, lang)}
							>
								{path.action}{" "}
								<span className="arrow" aria-hidden="true">
									→
								</span>
							</a>
						</li>
					))}
				</ol>
			</div>
		</Site>
	);
}
