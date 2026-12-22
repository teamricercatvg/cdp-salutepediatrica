"use client";
import {
	useEffect,
	useMemo,
	useSyncExternalStore,
	useRef,
	useState,
} from "react";
import type { Language, Translation } from "@/lib/site";
import {
	type Answers,
	type Application,
	type Rows,
	type Files,
	type AttachmentKind,
	type ClinicalReview,
	type WindowInfo,
	type Field,
	missingAttachments,
	motivationLimit,
	cleanAnswers,
	countries,
	dateTime,
	lastOpenMinute,
	todayRome,
	issues,
	notice,
	noticeLink,
	sections,
	sectionProgress,
	t,
	visibleFields,
} from "@/lib/admissions/form";
import { Summary } from "./summary";
import { attachmentGuide } from "@/lib/admissions/attachments";
import { ClinicalGuide, ClinicalLink } from "@/app/_components/clinical-guide";
import { Attachments } from "./attachments";
import { checkFiles, write } from "./actions";

const errors: Record<string, Translation> = {
	draftExists: t(
		"Hai già una bozza per l’altro corso. Riprendila dall’area personale.",
		"You already have a draft for the other course. Resume it in your account.",
		"Ya tienes un borrador para el otro curso. Continúa en tu área personal.",
	),
	invalid: t(
		"Controlla i valori inseriti.",
		"Check the values entered.",
		"Comprueba los datos introducidos.",
	),
	closed: t(
		"Bando chiuso o aggiornato. Ricarica la pagina per controllare.",
		"Call closed or updated. Reload to check.",
		"Convocatoria cerrada o actualizada. Recarga para comprobar.",
	),
	locked: t(
		"Domanda già inviata. Ricarica per vedere la ricevuta.",
		"Already submitted. Reload to see your receipt.",
		"Ya enviada. Recarga para ver el comprobante.",
	),
	expired: t(
		"Sessione scaduta. Accedi in un’altra scheda e riprova qui.",
		"Session expired. Sign in in another tab and retry here.",
		"Sesión caducada. Accede en otra pestaña y vuelve a intentarlo aquí.",
	),
	conflict: t(
		"Esiste una bozza più recente. Copia eventuali modifiche prima di ricaricare.",
		"A newer draft exists. Copy any changes before reloading.",
		"Hay un borrador más reciente. Copia los cambios antes de recargar.",
	),
	incomplete: t(
		"Controlla i dati e lo stato degli allegati prima di inviare.",
		"Check your details and the status of your documents before submitting.",
		"Comprueba tus datos y el estado de los documentos antes del envío.",
	),
	file: t(
		"Scegli un PDF fino a 20 MiB.",
		"Choose a PDF up to 20 MiB.",
		"Selecciona un PDF de hasta 20 MiB.",
	),
	upload: t(
		"Caricamento interrotto. Seleziona di nuovo il PDF per riprovare.",
		"Upload interrupted. Select your PDF again to retry.",
		"Carga interrumpida. Selecciona de nuevo el PDF para reintentar.",
	),
	failed: t(
		"Operazione non confermata. Controlla la rete e riprova.",
		"Could not confirm. Check your connection and retry.",
		"Operación sin confirmar. Comprueba la conexión y vuelve a intentarlo.",
	),
	limit: t(
		"Troppi tentativi. Riprova più tardi.",
		"Too many attempts. Try later.",
		"Demasiados intentos. Inténtalo más tarde.",
	),
};
function upload(url: string, file: File, progress: (n: number) => void) {
	return new Promise<void>((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open("PUT", url);
		xhr.setRequestHeader("Content-Type", "application/pdf");
		xhr.timeout = 180000;
		xhr.upload.onprogress = (e) => {
			if (e.lengthComputable) progress(Math.round((e.loaded * 100) / e.total));
		};
		xhr.onerror = xhr.ontimeout = xhr.onabort = () => reject(Error("upload"));
		xhr.onload = () =>
			xhr.status >= 200 && xhr.status < 300
				? resolve()
				: reject(Error("upload"));
		xhr.send(file);
	});
}
function changeAnswer(old: Answers, key: string, value: Answers[string]) {
	const next = { ...old, [key]: value };
	if (key === "nationalities" || key === "residence" || key === "awarded") {
		const keep = new Set(visibleFields(next).map((f) => f.key));
		for (const k of Object.keys(next)) if (!keep.has(k)) delete next[k];
	}
	return next;
}
type Props = {
	reviewFirst: boolean;
	owner: string;
	application?: Application;
	initial: Answers;
	initialFiles: Files;
	lang: Language;
	call: WindowInfo;
	email: string;
};
export function Editor({
	reviewFirst,
	owner,
	application: a,
	initial,
	initialFiles,
	lang,
	call,
	email,
}: Props) {
	const [step, setStep] = useState(reviewFirst ? 5 : 0),
		[busy, setBusy] = useState(false),
		[error, setError] = useState(""),
		[progress, setProgress] = useState<number | null>(null);
	const [data, setData] = useState<Answers>(() =>
		a && a.call_version !== call.version
			? { ...initial, truth: false, privacy: false, clinicalNotice: false }
			: initial,
	);
	const [files, setFiles] = useState(initialFiles);
	const [active, setActive] = useState<AttachmentKind>();
	const [applicationId, setApplicationId] = useState(a?.id);
	const guide = attachmentGuide(call.slug);
	const [saved, setSaved] = useState(a?.updated_at),
		[dirty, setDirty] = useState(!a || a.call_version !== call.version);
	const revision = useRef(a?.revision ?? 0),
		pending = useRef(false),
		dialog = useRef<HTMLDialogElement>(null),
		heading = useRef<HTMLHeadingElement>(null);
	const invalid = issues(data);
	const missing: Field[] = [
		...invalid,
		...missingAttachments(data, files).map((kind) => ({
			key: "file-" + kind,
			section: 1,
			label: guide[kind].label,
		})),
	];
	const set = (key: string, value: Answers[string]) => {
		setData((old) => changeAnswer(old, key, value));
		setDirty(true);
		setError("");
	};
	function move(n: number, elementId?: string) {
		setStep(n);
		requestAnimationFrame(() => {
			const target = elementId && document.getElementById(elementId);
			if (target) {
				target.focus();
				target.scrollIntoView({ block: "center" });
				return;
			}
			heading.current?.focus();
			heading.current?.scrollIntoView({ block: "start" });
		});
	}
	useFileStatus(applicationId, files, busy, setFiles);
	async function save(
		op: "save" | "submit" | "upload",
		uploadFile?: { kind: AttachmentKind; pdf: File },
		nextLanguage?: Language,
	) {
		if (pending.current) return false;
		const pdf = uploadFile?.pdf;
		setActive(uploadFile?.kind);
		if (
			pdf &&
			(pdf.size < 5 ||
				pdf.size > 20971520 ||
				!pdf.name.toLowerCase().endsWith(".pdf"))
		) {
			setError("file");
			return false;
		}
		pending.current = true;
		setBusy(true);
		setError("");
		try {
			const answers = cleanAnswers(data, initial);
			const result = await write({
				owner,
				op,
				revision: revision.current,
				edition: call.edition,
				version: call.version,
				lang: nextLanguage ?? lang,
				answers,
				filename: pdf?.name,
				kind: uploadFile?.kind,
			});
			if (result.submitted) {
				window.location.reload();
				return true;
			}
			if (result.revision !== undefined) {
				revision.current = result.revision;
				setSaved(result.updated);
				setDirty(false);
				setData(answers);
				setApplicationId(result.id);
				if (uploadFile && result.file_id) {
					const id = result.file_id;
					const { kind, pdf } = uploadFile;
					setFiles((old) => ({
						...old,
						[kind]: {
							id,
							original_name: pdf.name,
							admission_kind: kind,
							status: "pending",
						},
					}));
				}
			}
			if (result.error) {
				setError(result.error);
				return false;
			}
			if (pdf && result.upload) {
				setProgress(0);
				await upload(result.upload, pdf, setProgress);
			}
			return true;
		} catch (e) {
			setError(
				e instanceof Error && e.message === "upload" ? "upload" : "failed",
			);
			return false;
		} finally {
			pending.current = false;
			setBusy(false);
			setProgress(null);
		}
	}
	useEffect(() => {
		function warn(e: BeforeUnloadEvent) {
			if (dirty || pending.current) e.preventDefault();
		}
		function changeLanguage(e: MouseEvent) {
			const anchor = (e.target as Element).closest<HTMLAnchorElement>(
				".languages a",
			);
			if (!anchor || e.metaKey || e.ctrlKey) return;
			e.preventDefault();
			if (!pending.current)
				void save("save", undefined, anchor.lang as Language).then((ok) => {
					if (ok) window.location.assign(anchor.href);
				});
		}
		window.addEventListener("beforeunload", warn);
		document.addEventListener("click", changeLanguage);
		return () => {
			window.removeEventListener("beforeunload", warn);
			document.removeEventListener("click", changeLanguage);
		};
	});
	const uploading = progress !== null,
		review = step === 5;
	return (
		<>
			<div className="m5-bar">
				<span>{email}</span>
				<span>
					{t("Scadenza", "Deadline", "Plazo")[lang]} ·{" "}
					{lastOpenMinute(call.closes_at, lang)} (Roma)
				</span>
			</div>
			<div className="m5-layout">
				<StepIndex
					lang={lang}
					current={step}
					onMove={move}
					busy={busy}
					percentages={sectionProgress(data, files, invalid)}
				/>
				<div className="m5-editor">
					<h2 tabIndex={-1} ref={heading}>
						<span aria-hidden="true">{stepNumber(step)}</span>{" "}
						{sections[step][lang]}
					</h2>
					<SectionHint step={step} lang={lang} />
					{step === 1 && (
						<ClinicalGuide course={call.slug} lang={lang} compact />
					)}
					{a && a.call_version !== call.version && saved === a.updated_at && (
						<p>
							{
								t(
									"Il bando è cambiato. Rileggi e conferma le dichiarazioni.",
									"The call has changed. Check and confirm the declarations again.",
									"La convocatoria ha cambiado. Revisa y confirma las declaraciones.",
								)[lang]
							}
						</p>
					)}
					<fieldset disabled={busy} className="m5-fields">
						<SectionFields
							course={call.slug}
							lang={lang}
							step={step}
							data={data}
							onChange={set}
						/>
						{step === 1 && (
							<Attachments
								lang={lang}
								course={call.slug}
								answers={data}
								files={files}
								active={active}
								progress={progress}
								error={error === "expired" ? undefined : errors[error]?.[lang]}
								onUpload={(kind, pdf) => void save("upload", { kind, pdf })}
							/>
						)}
					</fieldset>
					{(review || !dirty) && missing.length > 0 && (
						<div className="m5-missing">
							<h3>
								{
									t(
										"Da completare o correggere",
										"Missing or invalid",
										"Por completar o corregir",
									)[lang]
								}
							</h3>
							<ul>
								{missing.map((f) => (
									<li key={f.key}>
										<button
											type="button"
											disabled={busy}
											onClick={() => move(f.section, f.key)}
										>
											{f.kind === "checkbox"
												? sections[4][lang] +
													" · " +
													(f.key === "truth"
														? t("Veridicità", "Truthfulness", "Veracidad")[lang]
														: t("Informativa", "Privacy", "Privacidad")[lang])
												: f.label[lang]}
										</button>
									</li>
								))}
							</ul>
						</div>
					)}
					{review && (
						<Summary lang={lang} a={data} files={files} course={call.slug} />
					)}
					<div className="m5-controls stack">
						<p role="status">
							{busy
								? uploading
									? progress + "%"
									: t("Salvataggio…", "Saving…", "Guardando…")[lang]
								: dirty
									? t(
											"Modifiche da salvare",
											"Unsaved changes",
											"Cambios sin guardar",
										)[lang]
									: saved
										? t("Bozza salvata", "Draft saved", "Borrador guardado")[
												lang
											] +
											" · " +
											dateTime(saved, lang)
										: ""}
						</p>
						{error && (!active || step !== 1 || error === "expired") && (
							<p role="alert">
								{errors[error]?.[lang]}{" "}
								{error === "expired" && (
									<a
										href={"/login?lang=" + lang}
										target="_blank"
										rel="noreferrer"
									>
										Login
									</a>
								)}
							</p>
						)}
						<div className="actions">
							{step > 0 && (
								<button
									type="button"
									className="btn"
									disabled={busy}
									onClick={() => move(step - 1)}
								>
									{t("Indietro", "Back", "Atrás")[lang]}
								</button>
							)}
							<button
								type="button"
								className="btn"
								disabled={busy}
								onClick={() => void save("save")}
							>
								{t("Salva bozza", "Save draft", "Guardar borrador")[lang]}
							</button>
							{review ? (
								<button
									type="button"
									className="btn primary"
									disabled={busy || dirty || missing.length > 0}
									onClick={() => dialog.current?.showModal()}
								>
									{
										t(
											"Controlla e invia",
											"Confirm and submit",
											"Confirmar y enviar",
										)[lang]
									}
								</button>
							) : (
								<button
									type="button"
									className="btn primary"
									disabled={busy}
									onClick={async () => {
										if (await save("save")) move(step + 1);
									}}
								>
									{
										t(
											"Salva e continua",
											"Save and continue",
											"Guardar y continuar",
										)[lang]
									}
								</button>
							)}
						</div>
					</div>
				</div>
			</div>
			<dialog ref={dialog} aria-labelledby="final-title">
				<div className="stack">
					<h2 id="final-title">
						{
							t(
								"Confermi l’invio?",
								"Submit your application?",
								"¿Confirmas el envío?",
							)[lang]
						}
					</h2>
					<p>
						{
							t(
								"Dopo l’invio, i dati e gli allegati obbligatori resteranno invariati. Potrai caricare i documenti per la pratica clinica solo dopo la conferma di ammissione.",
								"Your answers and required files are final after submission. You can upload clinical documents only after admission is confirmed.",
								"Tras el envío, los datos y documentos obligatorios quedan fijos. Solo podrás subir los documentos para las prácticas clínicas tras la confirmación de tu admisión.",
							)[lang]
						}
					</p>
					<div className="actions">
						<button
							type="button"
							className="btn"
							onClick={() => dialog.current?.close()}
						>
							{
								t(
									"Torna al riepilogo",
									"Return to review",
									"Volver al resumen",
								)[lang]
							}
						</button>
						<button
							type="button"
							className="btn primary"
							disabled={busy || dirty || missing.length > 0}
							onClick={() => {
								dialog.current?.close();
								void save("submit");
							}}
						>
							{
								t(
									"Invia candidatura",
									"Submit application",
									"Enviar solicitud",
								)[lang]
							}
						</button>
					</div>
				</div>
			</dialog>
		</>
	);
}
type Control = {
	f: Field;
	lang: Language;
	value: Answers[string] | undefined;
	update: (v: Answers[string]) => void;
};
function DateSelect({ f, lang, value, update }: Control) {
	const [year = "", month = "", day = ""] = String(value ?? "").split("-");
	const current = Number(todayRome().slice(0, 4));
	const days = month
		? new Date(Date.UTC(Number(year || 2000), Number(month), 0)).getUTCDate()
		: 31;
	const parts = [
		{ key: "day", label: t("Giorno", "Day", "Día"), value: day, count: days },
		{ key: "month", label: t("Mese", "Month", "Mes"), value: month, count: 12 },
		{
			key: "year",
			label: t("Anno", "Year", "Año"),
			value: year,
			count: current - 1899,
		},
	];
	return (
		<fieldset>
			<legend>{f.label[lang]}</legend>
			<div className="m5-date">
				{parts.map((part) => (
					<label key={part.key}>
						{part.label[lang]}
						<select
							id={part.key === "day" ? f.key : undefined}
							name={f.key + "-" + part.key}
							value={part.value}
							onChange={(e) => {
								const date = { year, month, day, [part.key]: e.target.value };
								if (
									date.month &&
									Number(date.day) >
										new Date(
											Date.UTC(
												Number(date.year || 2000),
												Number(date.month),
												0,
											),
										).getUTCDate()
								)
									date.day = "";
								update(
									date.year || date.month || date.day
										? [date.year, date.month, date.day].join("-")
										: "",
								);
							}}
						>
							<option value="">—</option>
							{Array.from({ length: part.count }, (_, i) => {
								const n = part.key === "year" ? current - i : i + 1;
								return (
									<option key={n} value={String(n).padStart(2, "0")}>
										{n}
									</option>
								);
							})}
						</select>
					</label>
				))}
			</div>
		</fieldset>
	);
}
// ICU data can differ between Node and the browser. Localize after hydration.
const subscribe = () => () => {};
function useLocalizedNames() {
	return useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);
}
function Input({ f, lang, value, update }: Control) {
	const localized = useLocalizedNames();
	const label =
		f.label[lang] +
		(f.optional && f.section !== 3
			? " · " + t("facoltativo", "optional", "opcional")[lang]
			: "");
	if (f.kind === "date") return <DateSelect {...{ f, lang, value, update }} />;
	if (f.kind === "country" || f.kind === "nationalities")
		return <Country {...{ f, lang, value, update }} />;
	if (f.kind === "checkbox")
		return (
			<label className="m5-check">
				<input
					id={f.key}
					type="checkbox"
					checked={value === true}
					onChange={(e) => update(e.target.checked)}
				/>
				{label}
			</label>
		);
	if (f.kind === "levels")
		return (
			<fieldset className="m5-levels">
				<legend>{label}</legend>
				{Object.entries(f.options ?? {}).map(([v, l], i) => (
					<label key={v} className="m5-check">
						<input
							type="radio"
							id={i === 0 ? f.key : undefined}
							name={f.key}
							checked={value === v}
							onChange={() => update(v)}
						/>
						{l[lang]}
					</label>
				))}
			</fieldset>
		);
	if (f.columns) {
		const rows = (value ?? []) as Rows;
		return (
			<fieldset>
				<legend>{label}</legend>
				{rows.map((row, index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: ordered, fully controlled values with no local row state
					<div className="m5-row" key={f.key + "-" + index}>
						{Object.entries(f.columns ?? {}).map(([k, l]) => (
							<label key={k}>
								{l[lang]}
								<input
									maxLength={500}
									value={row[k] ?? ""}
									onChange={(e) =>
										update(
											rows.map((item, i) =>
												index === i ? { ...item, [k]: e.target.value } : item,
											),
										)
									}
								/>
							</label>
						))}
						<button
							className="text-link"
							type="button"
							onClick={() => update(rows.filter((_, i) => i !== index))}
						>
							{t("Rimuovi voce", "Remove entry", "Eliminar entrada")[lang]}
						</button>
					</div>
				))}
				<button
					type="button"
					className="btn"
					disabled={rows.length >= 100}
					onClick={() => update([...rows, {}])}
				>
					+ {t("Aggiungi voce", "Add entry", "Añadir entrada")[lang]}
				</button>
			</fieldset>
		);
	}
	const props = {
		id: f.key,
		name: f.key,
		value: String(value ?? ""),
		onChange: (
			e: React.ChangeEvent<
				HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
			>,
		) => update(e.target.value),
	};
	if (f.key === "motivation") {
		const remaining = motivationLimit - props.value.length;
		return (
			<div className="m5-letter">
				<label htmlFor={f.key}>{label}</label>
				<small id="motivation-hint">
					{f.hint?.[lang]}{" "}
					{
						t(
							"Massimo 500 caratteri, spazi inclusi.",
							"Maximum 500 characters, including spaces.",
							"Máximo 500 caracteres, incluidos los espacios.",
						)[lang]
					}
				</small>
				<textarea
					{...props}
					required
					rows={7}
					maxLength={motivationLimit}
					aria-describedby="motivation-hint motivation-counter"
					aria-invalid={remaining < 0}
				/>
				<output id="motivation-counter" htmlFor={f.key} aria-live="polite">
					{remaining < 0
						? t(
								"Caratteri da eliminare",
								"Characters to remove",
								"Caracteres por eliminar",
							)[lang]
						: t(
								"Caratteri disponibili",
								"Characters remaining",
								"Caracteres disponibles",
							)[lang]}
					: {Math.abs(remaining)}
				</output>
			</div>
		);
	}
	return (
		<label htmlFor={f.key}>
			{label}
			{f.hint && <small>{f.hint[lang]}</small>}
			{f.options ? (
				<select {...props}>
					<option value="">—</option>
					{props.value && !Object.hasOwn(f.options, props.value) && (
						<option disabled value={props.value}>
							{props.value} ·{" "}
							{t("Seleziona di nuovo", "Select again", "Vuelve a elegir")[lang]}
						</option>
					)}
					{Object.entries(f.options)
						.sort(([a, x], [b, y]) =>
							localized && f.options && "other" in f.options
								? a === "other"
									? 1
									: b === "other"
										? -1
										: x[lang].localeCompare(y[lang], lang)
								: 0,
						)
						.map(([v, l]) => (
							<option key={v} value={v}>
								{"other" in (f.options ?? {}) && !localized ? v : l[lang]}
							</option>
						))}
				</select>
			) : f.kind === "textarea" ? (
				<textarea {...props} rows={5} maxLength={5000} />
			) : (
				<input
					{...props}
					maxLength={500}
					type={f.kind === "number" ? "text" : (f.kind ?? "text")}
					inputMode={f.kind === "number" ? "decimal" : undefined}
				/>
			)}
		</label>
	);
}
function Country({ f, lang, value, update }: Control) {
	const localized = useLocalizedNames();
	const choices = useMemo(() => {
		if (!localized) return countries.map((code) => ({ code, name: code }));
		const names = new Intl.DisplayNames(lang, { type: "region" });
		return countries
			.map((code) => ({ code, name: names.of(code) ?? code }))
			.sort((a, b) => a.name.localeCompare(b.name, lang));
	}, [lang, localized]);
	const multi = f.kind === "nationalities",
		selected = (multi ? (value ?? []) : value ? [value] : []) as string[];
	const remove = t("Rimuovi", "Remove", "Eliminar")[lang];
	return (
		<fieldset>
			<legend>{f.label[lang]}</legend>
			<select
				id={f.key}
				aria-label={f.label[lang]}
				name={f.key}
				value={multi ? "" : String(value ?? "")}
				onChange={(e) => {
					if (multi && !e.target.value) return;
					update(multi ? [...selected, e.target.value] : e.target.value);
				}}
			>
				<option value="">{t("Seleziona", "Select", "Selecciona")[lang]}</option>
				{choices
					.filter((c) => !multi || !selected.includes(c.code))
					.map((c) => (
						<option key={c.code} value={c.code}>
							{c.name}
						</option>
					))}
			</select>
			{multi && selected.length > 0 && (
				<div className="m5-nationalities">
					{selected.map((code) => (
						<button
							type="button"
							className="btn"
							key={code}
							aria-label={`${remove} ${choices.find((c) => c.code === code)?.name}`}
							onClick={() => update(selected.filter((c) => c !== code))}
						>
							{choices.find((c) => c.code === code)?.name} ×
						</button>
					))}
				</div>
			)}
		</fieldset>
	);
}

function stepNumber(i: number) {
	return String(i + 1).padStart(2, "0");
}

function StepIndex({
	lang,
	current,
	onMove,
	busy,
	percentages,
}: {
	lang: Language;
	current: number;
	onMove?: (step: number) => void;
	busy?: boolean;
	percentages: number[];
}) {
	const titles = onMove ? sections : sections.slice(0, 5);
	const indexLabel = t(
		"Sezioni della domanda",
		"Application sections",
		"Secciones de la solicitud",
	)[lang];
	return (
		<aside className="m5-index">
			<nav aria-label={indexLabel}>
				<p className="eyebrow">{indexLabel}</p>
				<ol>
					{titles.map((title, i) => {
						const percent = percentages[i];
						const item = (
							<>
								<span className="m5-number" aria-hidden="true">
									{stepNumber(i)}
								</span>
								<span className="m5-step-name">{title[lang]}</span>
								<span className="m5-percent">{percent}%</span>
								<progress
									className="m5-completion"
									max={100}
									value={percent}
									aria-label={title[lang]}
								/>
							</>
						);
						return (
							<li key={title.it}>
								{onMove ? (
									<button
										type="button"
										disabled={busy}
										aria-current={i === current ? "step" : undefined}
										onClick={() => onMove(i)}
										title={title[lang]}
									>
										{item}
									</button>
								) : (
									<a
										href={`#sezione-${i + 1}`}
										aria-current={i === current ? "location" : undefined}
										title={title[lang]}
									>
										{item}
									</a>
								)}
							</li>
						);
					})}
				</ol>
			</nav>
			{onMove && (
				<p className="m5-save-hint">
					{
						t(
							"Puoi salvare anche se mancano dati o allegati.",
							"You can save even if information or documents are missing.",
							"Puedes guardar aunque falten datos o documentos.",
						)[lang]
					}
				</p>
			)}
		</aside>
	);
}

function PreviewIndex({ lang, answers }: { lang: Language; answers: Answers }) {
	const [current, setCurrent] = useState(0);

	useEffect(() => {
		const headings = Array.from(
			document.querySelectorAll<HTMLElement>(".m5-preview h2"),
		);
		let offset = 0;
		function update() {
			const threshold = offset + 45;
			let active = 0;
			for (const [i, heading] of headings.entries()) {
				if (heading.getBoundingClientRect().top <= threshold) active = i;
			}
			if (
				window.scrollY + window.innerHeight >=
				document.documentElement.scrollHeight - 1
			) {
				active = headings.length - 1;
			}
			setCurrent(active);
		}
		function resize() {
			offset =
				Number.parseFloat(
					getComputedStyle(document.documentElement).scrollPaddingTop,
				) || 0;
			update();
		}
		resize();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", resize);
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", resize);
		};
	}, []);
	return (
		<StepIndex
			lang={lang}
			current={current}
			percentages={sectionProgress(answers, {})}
		/>
	);
}

function SectionHint({ step, lang }: { step: number; lang: Language }) {
	return (
		<>
			{step === 0 && (
				<p>
					{
						t(
							"Scrivi nome e cognome come sul documento di identità. I campi sono obbligatori salvo diversa indicazione.",
							"Enter names as on your ID. Fields are required unless marked optional.",
							"Escribe tu nombre y apellidos como en tu documento de identidad. Los campos son obligatorios salvo indicación contraria.",
						)[lang]
					}
				</p>
			)}
			{step === 2 && (
				<p>
					{
						t(
							"Autovalutazione senza certificati o soglie di ammissione.",
							"Self-assessment without certificates or admission thresholds.",
							"Autoevaluación sin certificados ni niveles mínimos de admisión.",
						)[lang]
					}
				</p>
			)}
			{step === 3 && (
				<p>
					{
						t(
							"La lettera motivazionale è obbligatoria. Gli altri campi sono facoltativi.",
							"The motivation letter is required. All other fields are optional.",
							"La carta de motivación es obligatoria. Los demás campos son opcionales.",
						)[lang]
					}
				</p>
			)}
		</>
	);
}

function SectionFields({
	course,
	lang,
	step,
	data,
	onChange,
}: {
	course: string;
	lang: Language;
	step: number;
	data: Answers;
	onChange: (key: string, value: Answers[string]) => void;
}) {
	return (
		<>
			{visibleFields(data)
				.filter((f) => f.section === step)
				.map((f) => (
					<div key={f.key} className="m5-field" data-field={f.key}>
						{f.key === "clinicalNotice" && (
							<ClinicalLink course={course} lang={lang} />
						)}
						{f.key === "privacy" && (
							<div className="stack m5-notice">
								<strong>
									{
										t(
											"Trattamento dei dati personali",
											"Personal data processing",
											"Tratamiento de datos personales",
										)[lang]
									}{" "}
									· 2026/2027 · {t("pag. 9", "p. 9", "pág. 9")[lang]}
								</strong>
								<p>{notice[lang]}</p>
								<a
									className="text-link"
									target="_blank"
									rel="noreferrer"
									href={noticeLink}
								>
									{
										t(
											"Informativa di Ateneo sul trattamento dei dati personali",
											"University privacy notice",
											"Información de la Universidad sobre protección de datos",
										)[lang]
									}
								</a>
							</div>
						)}
						<Input
							f={f}
							lang={lang}
							value={data[f.key]}
							update={(v) => onChange(f.key, v)}
						/>
					</div>
				))}
		</>
	);
}

export function Preview({ lang }: { lang: Language }) {
	const [answers, setAnswers] = useState<Answers>({});
	const [course, setCourse] = useState("medici");
	return (
		<>
			<div className="m5-heading">
				<div>
					<p className="eyebrow">
						{
							t(
								"Anteprima · Nessun salvataggio",
								"Preview · No saving",
								"Vista previa · Sin guardar",
							)[lang]
						}
					</p>
					<h1>
						{
							t(
								"Domanda di ammissione",
								"Application for admission",
								"Solicitud de admisión",
							)[lang]
						}
					</h1>
				</div>
				<label>
					{
						t(
							"Corso da visualizzare",
							"Course to preview",
							"Curso para la vista previa",
						)[lang]
					}
					<select
						name="previewCourse"
						value={course}
						onChange={(e) => setCourse(e.target.value)}
					>
						<option value="medici">
							{t("Medici", "Doctors", "Médicos")[lang]}
						</option>
						<option value="infermieri">
							{t("Infermieri", "Nurses", "Enfermería")[lang]}
						</option>
					</select>
				</label>
			</div>
			<div className="m5-layout">
				<PreviewIndex lang={lang} answers={answers} />
				<div className="m5-preview">
					{sections.slice(0, 5).map((title, i) => (
						<section
							className="m5-editor"
							key={title.it}
							aria-labelledby={`sezione-${i + 1}`}
						>
							<h2 id={`sezione-${i + 1}`} tabIndex={-1}>
								<span aria-hidden="true">{stepNumber(i)}</span> {title[lang]}
							</h2>
							<SectionHint lang={lang} step={i} />
							{i === 1 && <ClinicalGuide course={course} lang={lang} compact />}
							<div className="m5-fields">
								<SectionFields
									course={course}
									lang={lang}
									step={i}
									data={answers}
									onChange={(key, v) =>
										setAnswers((old) => changeAnswer(old, key, v))
									}
								/>
								{i === 1 && (
									<Attachments lang={lang} course={course} answers={answers} />
								)}
							</div>
						</section>
					))}
				</div>
			</div>
		</>
	);
}

function useFileStatus(
	applicationId: string | undefined,
	files: Files,
	busy: boolean,
	setFiles: React.Dispatch<React.SetStateAction<Files>>,
) {
	useEffect(() => {
		if (
			!applicationId ||
			busy ||
			!Object.values(files).some((f) => f?.status === "pending")
		)
			return;
		const timer = setInterval(() => {
			void checkFiles(applicationId)
				.then((latest) => {
					if (!latest) return;
					setFiles((current) => {
						const next = { ...current };
						for (const file of Object.values(latest)) {
							if (file && current[file.admission_kind]?.id === file.id)
								next[file.admission_kind] = file;
						}
						return next;
					});
				})
				.catch(() => {});
		}, 12000);
		return () => clearInterval(timer);
	}, [applicationId, files, busy, setFiles]);
}
export function ClinicalUploads({
	lang,
	course,
	initialFiles,
	reviews,
	staffTarget,
	answers,
	owner,
	edition,
	revision,
	id,
}: {
	lang: Language;
	course: string;
	initialFiles: Files;
	reviews: ClinicalReview[];
	staffTarget?: string;
	answers: Answers;
	owner?: string;
	edition: string;
	revision: number;
	id: string;
}) {
	const [files, setFiles] = useState(initialFiles);
	const [active, setActive] = useState<AttachmentKind>();
	const [progress, setProgress] = useState<number | null>(null);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	useFileStatus(id, files, busy, setFiles);
	async function send(kind: AttachmentKind, pdf: File) {
		if (!owner || busy) return;
		setActive(kind);
		setError("");
		if (
			pdf.size < 5 ||
			pdf.size > 20971520 ||
			!pdf.name.toLowerCase().endsWith(".pdf")
		) {
			setError("file");
			return;
		}
		setBusy(true);
		try {
			const result = await write({
				op: "supplement",
				owner,
				edition,
				revision,
				lang,
				version: "",
				answers: {},
				kind,
				filename: pdf.name,
			});
			if (result.file_id) {
				const file = {
					id: result.file_id,
					original_name: pdf.name,
					admission_kind: kind,
					status: "pending" as const,
				};
				setFiles((old) => ({ ...old, [kind]: file }));
			}
			if (result.error || !result.upload) {
				setError(result.error ?? "failed");
				return;
			}
			setProgress(0);
			await upload(result.upload, pdf, setProgress);
		} catch {
			setError("upload");
		} finally {
			setProgress(null);
			setBusy(false);
		}
	}
	return (
		<fieldset disabled={busy}>
			<Attachments
				clinicalOnly
				reviews={reviews}
				staffTarget={staffTarget}
				lang={lang}
				course={course}
				answers={answers}
				files={files}
				active={active}
				progress={progress}
				error={errors[error]?.[lang]}
				onUpload={owner ? send : undefined}
			/>
		</fieldset>
	);
}
