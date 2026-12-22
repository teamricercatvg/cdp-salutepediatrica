import { notFound } from "next/navigation";
import { tr, university } from "./site";

// The same subject can carry different credits on each course.
const pediatrics = {
	title: tr(
		"Pediatria e neonatologia",
		"Pediatrics and Neonatology",
		"Pediatría y neonatología",
	),
	credits: 2,
	summary: tr(
		"Le patologie più comuni del neonato e del bambino e il lavoro di équipe nei contesti con risorse limitate.",
		"Common neonatal and childhood conditions and multidisciplinary care in settings with limited resources.",
		"Enfermedades frecuentes en recién nacidos y niños y trabajo en equipo en contextos con recursos limitados.",
	),
};
const intensiveCare = {
	title: tr(
		"Terapia intensiva neonatale",
		"Neonatal Intensive Care",
		"Cuidados intensivos neonatales",
	),
	credits: 2,
	summary: tr(
		"Monitoraggio e stabilizzazione del neonato critico, supporto respiratorio e cardiovascolare nelle emergenze neonatali.",
		"Monitoring and stabilization of critically ill newborns, including respiratory and cardiovascular support in emergencies.",
		"Monitorización y estabilización del recién nacido crítico y soporte respiratorio y cardiovascular en emergencias neonatales.",
	),
};
const surgery = {
	title: tr(
		"Chirurgia pediatrica d’urgenza",
		"Emergency Pediatric Surgery",
		"Cirugía pediátrica de urgencia",
	),
	credits: 2,
	summary: tr(
		"Dalla diagnosi al trattamento delle urgenze chirurgiche del bambino, in collaborazione con i servizi di emergenza.",
		"Diagnosis and treatment of surgical emergencies in children in coordination with emergency services.",
		"Diagnóstico y tratamiento de urgencias quirúrgicas en niños en coordinación con los servicios de emergencia.",
	),
};
const anesthesia = {
	title: tr(
		"Anestesiologia e rianimazione pediatrica",
		"Pediatric Anesthesiology and Resuscitation",
		"Anestesiología y reanimación pediátrica",
	),
	credits: 2,
	summary: tr(
		"Vie aeree, controllo del dolore ed emergenze nel periodo perioperatorio in età pediatrica e neonatale.",
		"Airway management, pain relief and perioperative emergencies in children and newborns.",
		"Manejo de la vía aérea, control del dolor y emergencias perioperatorias en niños y recién nacidos.",
	),
};
const emergencies = {
	title: tr(
		"Pediatria e neonatologia d’urgenza",
		"Pediatric and Neonatal Emergency Medicine",
		"Urgencias pediátricas y neonatales",
	),
	credits: 2,
	summary: tr(
		"Valutazione delle urgenze nel bambino e nel neonato e uso di protocolli condivisi per intervenire tempestivamente.",
		"Assessment of pediatric and neonatal emergencies and the use of shared protocols for timely care.",
		"Evaluación de urgencias en niños y recién nacidos y uso de protocolos comunes para intervenir a tiempo.",
	),
};
const epidemiology = {
	title: tr(
		"Epidemiologia e sanità pubblica",
		"Epidemiology and Public Health",
		"Epidemiología y salud pública",
	),
	credits: 2,
	summary: tr(
		"Prevenzione in ambito materno-infantile, programmazione sanitaria e valutazione degli interventi.",
		"Prevention in maternal and child health, health planning and evaluation of interventions.",
		"Prevención en salud maternoinfantil, planificación sanitaria y evaluación de intervenciones.",
	),
};
const ethics = {
	title: tr(
		"Bioetica in area pediatrica",
		"Pediatric Bioethics",
		"Bioética pediátrica",
	),
	credits: 1,
	summary: tr(
		"Consenso informato, decisioni cliniche complesse e tutela delle persone vulnerabili in pediatria e neonatologia.",
		"Informed consent, complex clinical decisions and protection of vulnerable patients in pediatric and neonatal care.",
		"Consentimiento informado, decisiones clínicas complejas y protección de pacientes vulnerables en pediatría y neonatología.",
	),
};
const nutrition = {
	title: tr("Nutrizione umana", "Human Nutrition", "Nutrición humana"),
	credits: 1,
	summary: tr(
		"Fabbisogni nutrizionali di madre e bambino, allattamento e prevenzione della malnutrizione nei primi mille giorni di vita.",
		"Maternal and child nutrition, breastfeeding and prevention of malnutrition during the first thousand days of life.",
		"Necesidades nutricionales de la madre y el niño, lactancia y prevención de la malnutrición en los primeros mil días de vida.",
	),
};
const neonatalSurgery = {
	title: tr("Chirurgia neonatale", "Neonatal Surgery", "Cirugía neonatal"),
	credits: 2,
	summary: tr(
		"Patologie congenite e acquisite del neonato, indicazioni chirurgiche e assistenza prima e dopo l’intervento.",
		"Congenital and acquired conditions in newborns, indications for surgery and care before and after the operation.",
		"Patologías congénitas y adquiridas del recién nacido, indicaciones quirúrgicas y atención antes y después de la intervención.",
	),
};
const urology = {
	title: tr(
		"Chirurgia urologica pediatrica",
		"Pediatric Urologic Surgery",
		"Cirugía urológica pediátrica",
	),
	credits: 2,
	summary: tr(
		"Diagnosi e trattamento multidisciplinare delle patologie urologiche congenite e acquisite in età pediatrica.",
		"Multidisciplinary diagnosis and treatment of congenital and acquired urologic conditions in children.",
		"Diagnóstico y tratamiento multidisciplinario de enfermedades urológicas congénitas y adquiridas en niños.",
	),
};
const obstetrics = {
	title: tr(
		"Ostetricia e ginecologia",
		"Obstetrics and Gynaecology",
		"Obstetricia y ginecología",
	),
	credits: 2,
	summary: tr(
		"Assistenza in gravidanza e al parto, rischi per la madre e il feto e continuità delle cure nei contesti con risorse limitate.",
		"Pregnancy and childbirth care, maternal and fetal risks and continuity of care in settings with limited resources.",
		"Atención durante el embarazo y el parto, riesgos maternofetales y continuidad asistencial en entornos con recursos limitados.",
	),
};
const neonatology = {
	title: tr("Neonatologia", "Neonatology", "Neonatología"),
	credits: 3,
	summary: tr(
		"La transizione alla vita extrauterina, le patologie neonatali più frequenti e il contributo delle diverse professioni nella cura del neonato.",
		"The transition to life outside the womb, common neonatal conditions and the roles of the different professionals caring for newborns.",
		"Transición a la vida extrauterina, enfermedades neonatales frecuentes y trabajo del equipo multidisciplinario en la atención al recién nacido.",
	),
};
const nursing = {
	title: tr(
		"Infermieristica pediatrica e neonatale",
		"Pediatric and Neonatal Nursing",
		"Enfermería pediátrica y neonatal",
	),
	credits: 4,
	summary: tr(
		"Personalizzazione dell’assistenza infermieristica al bambino e al neonato, sicurezza del paziente e continuità delle cure.",
		"Individual nursing care for children and newborns, patient safety and continuity of care.",
		"Cuidados individualizados de enfermería para niños y recién nacidos, seguridad del paciente y continuidad asistencial.",
	),
};
const criticalCare = {
	title: tr(
		"Scienze infermieristiche cliniche in area critica",
		"Clinical Nursing Sciences in Critical Care",
		"Enfermería clínica en cuidados intensivos",
	),
	credits: 2,
	summary: tr(
		"Assistenza infermieristica in emergenza e in terapia intensiva, sicurezza del paziente complesso e collaborazione nell’équipe.",
		"Nursing in emergency and intensive care settings, patient safety in complex cases and teamwork.",
		"Enfermería en urgencias y cuidados intensivos, seguridad del paciente complejo y trabajo en equipo.",
	),
};

export const courses = [
	{
		slug: "medici",
		number: "01",
		sheet: university.med,
		short: tr("Medici", "Doctors", "Médicos"),
		name: tr("Per medici", "For doctors", "Para médicos"),
		title: tr(
			"Salute pediatrica e neonatale nei Paesi a basso e medio reddito: approcci clinici e di sanità pubblica",
			"Pediatric and Neonatal Health in Low- and Middle-Income Countries: Clinical and Public Health Approaches",
			"Salud pediátrica y neonatal en países de ingresos bajos y medios: enfoques clínicos y de salud pública",
		),
		heading: tr(
			"Programma per medici",
			"Curriculum for doctors",
			"Programa para médicos",
		),
		description: tr(
			"Dalla cura del neonato alla gestione delle urgenze pediatriche, con un’attenzione alla salute pubblica.",
			"From newborn care to pediatric emergencies, with a focus on public health.",
			"Desde la atención al recién nacido hasta las urgencias pediátricas, con especial atención a la salud pública.",
		),
		audience: tr(
			"Il corso è rivolto a medici che lavorano o desiderano lavorare con bambini e neonati in contesti con risorse limitate. È pensato per chi vuole affiancare alla pratica clinica la prevenzione e la tutela della salute di madri e bambini.",
			"This course is for doctors who work or plan to work with children and newborns in settings with limited resources. It is designed for those who want to combine clinical care with disease prevention and health promotion for mothers and children.",
			"El curso se dirige a profesionales de la medicina que trabajan o desean trabajar con niños y recién nacidos en entornos con recursos limitados. Está pensado para quienes quieren combinar la atención clínica con la prevención y la promoción de la salud maternoinfantil.",
		),
		outcomes: [
			tr(
				"Valutare le urgenze pediatriche e riconoscere quando serve un intervento chirurgico.",
				"Assess pediatric emergencies and recognize when surgery is needed.",
				"Evaluar urgencias pediátricas y reconocer cuándo se necesita una intervención quirúrgica.",
			),
			tr(
				"Monitorare e stabilizzare il neonato critico insieme all’équipe.",
				"Work with the team to monitor and stabilize critically ill newborns.",
				"Monitorizar y estabilizar al recién nacido crítico junto con el equipo.",
			),
			tr(
				"Pianificare e valutare interventi di prevenzione per madri e bambini in contesti con risorse limitate.",
				"Plan and evaluate preventive care for mothers and children in settings with limited resources.",
				"Planificar y evaluar intervenciones preventivas para madres y niños en entornos con recursos limitados.",
			),
		],
		topics: [intensiveCare, epidemiology],
		modules: [
			pediatrics,
			intensiveCare,
			surgery,
			anesthesia,
			emergencies,
			epidemiology,
			ethics,
			nutrition,
			neonatalSurgery,
			urology,
			obstetrics,
		],
	},
	{
		slug: "infermieri",
		number: "02",
		sheet: university.inf,
		short: tr("Infermieri", "Nurses", "Enfermería"),
		name: tr(
			"Per infermieri",
			"For nurses",
			"Para profesionales de enfermería",
		),
		title: tr(
			"Assistenza infermieristica in area pediatrica e neonatale nei Paesi a basso e medio reddito",
			"Nursing Care in Pediatric and Neonatal Settings in Low- and Middle-Income Countries",
			"Atención de enfermería pediátrica y neonatal en países de ingresos bajos y medios",
		),
		heading: tr(
			"Programma per infermieri",
			"Curriculum for nurses",
			"Programa de enfermería",
		),
		description: tr(
			"L’assistenza infermieristica al bambino e al neonato, dalla presa in carico alle cure intensive.",
			"Nursing care for children and newborns, from initial assessment to intensive care.",
			"Atención de enfermería a niños y recién nacidos, desde la valoración inicial hasta los cuidados intensivos.",
		),
		audience: tr(
			"Il corso è rivolto a infermiere e infermieri che lavorano o desiderano lavorare in pediatria e neonatologia in contesti con risorse limitate. È pensato per chi vuole seguire il bambino dalla prima valutazione alle cure intensive, in collaborazione con l’équipe.",
			"This course is for nurses who work or plan to work in pediatric and neonatal care in settings with limited resources. It is designed for those who want to work as part of a team caring for children from initial assessment through intensive care.",
			"El curso se dirige a profesionales de enfermería que trabajan o desean trabajar en pediatría y neonatología en entornos con recursos limitados. Está pensado para quienes quieren cuidar al niño en equipo, desde la valoración inicial hasta los cuidados intensivos.",
		),
		outcomes: [
			tr(
				"Adattare il piano di assistenza ai bisogni del bambino e del neonato.",
				"Tailor nursing care plans to the needs of children and newborns.",
				"Adaptar el plan de cuidados a las necesidades del niño y del recién nacido.",
			),
			tr(
				"Valutare come il neonato si adatta alla vita fuori dall’utero e riconoscere i segni di difficoltà.",
				"Assess how newborns adapt to life outside the womb and recognize signs of distress.",
				"Evaluar la adaptación del recién nacido a la vida extrauterina y reconocer signos de dificultad.",
			),
			tr(
				"Collaborare con l’équipe per garantire sicurezza e continuità delle cure in emergenza e in terapia intensiva.",
				"Work with the team to maintain patient safety and continuity of care in emergency and intensive care settings.",
				"Colaborar con el equipo para garantizar la seguridad y la continuidad de los cuidados en urgencias y cuidados intensivos.",
			),
		],
		topics: [nursing, neonatology],
		modules: [
			neonatology,
			intensiveCare,
			nursing,
			anesthesia,
			emergencies,
			epidemiology,
			{ ...ethics, credits: 2 },
			nutrition,
			criticalCare,
		],
	},
];

export type Course = (typeof courses)[number];
export type CourseRoute = { params: Promise<{ corso: string }> };
export function findCourse(slug: string) {
	const course = courses.find((item) => item.slug === slug);
	if (!course) notFound();
	return course;
}
export function numberOf(index: number) {
	return String(index + 1).padStart(2, "0");
}
export function coursePath(course: Course) {
	return `/corsi/${course.slug}`;
}
export function programPath(course: Course) {
	return `${coursePath(course)}/programma`;
}
export function admissionPath(course: Course) {
	return `/ammissioni/${course.slug}`;
}
