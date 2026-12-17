"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Language, Translation } from "@/lib/site";
import {
	type Answers,
	type Application,
	type Rows,
	type DocumentState,
	type WindowInfo,
	type Field,
	attachment,
	cleanAnswers,
	countries,
	dateTime,
	issues,
	notice,
	noticeLink,
	sections,
	t,
	visibleFields,
} from "@/lib/admissions/form";
import { Summary } from "./summary";
import { checkCv, write } from "./actions";

const errors: Record<string, Translation> = {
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
		"Controlla i dati e lo stato del CV prima di inviare.",
		"Check your details and CV status before submitting.",
		"Comprueba tus datos y el estado del CV antes del envío.",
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
const scan = {
	available: t("CV verificato", "CV verified", "CV verificado"),
	pending: t(
		"Verifica del PDF in corso. Puoi continuare o tornare tra qualche minuto.",
		"Checking your PDF. Continue or come back in a few minutes.",
		"Verificando el PDF. Puedes continuar o volver en unos minutos.",
	),
	rejected: t(
		"PDF non accettato. Carica un altro file.",
		"PDF rejected. Upload another file.",
		"PDF rechazado. Sube otro archivo.",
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
	if (key === "residence" || key === "awarded") {
		const keep = new Set(visibleFields(next).map((f) => f.key));
		for (const k of Object.keys(next)) if (!keep.has(k)) delete next[k];
	}
	return next;
}
type Props = {
	owner: string;
	application?: Application;
	initial: Answers;
	cvState: DocumentState | null;
	lang: Language;
	call: WindowInfo;
	email: string;
};
export function Editor({
	owner,
	application: a,
	initial,
	cvState,
	lang,
	call,
	email,
}: Props) {
	const [step, setStep] = useState(0),
		[busy, setBusy] = useState(false),
		[error, setError] = useState(""),
		[progress, setProgress] = useState<number | null>(null);
	const [data, setData] = useState<Answers>(() =>
		a && a.call_version !== call.version
			? { ...initial, truth: false, privacy: false }
			: initial,
	);
	const [file, setFile] = useState({
		id: a?.cv ?? null,
		name: a?.cv_name ?? null,
		status: cvState,
	});
	const [saved, setSaved] = useState(a?.updated_at),
		[dirty, setDirty] = useState(!a || a.call_version !== call.version);
	const revision = useRef(a?.revision ?? 0),
		pending = useRef(false),
		dialog = useRef<HTMLDialogElement>(null),
		heading = useRef<HTMLHeadingElement>(null);
	const missing = issues(data, file.status === "available");
	const set = (key: string, value: Answers[string]) => {
		setData((old) => changeAnswer(old, key, value));
		setDirty(true);
		setError("");
	};
	function move(n: number) {
		setStep(n);
		requestAnimationFrame(() => {
			heading.current?.focus();
			heading.current?.scrollIntoView({ block: "start" });
		});
	}
	useEffect(() => {
		if (!file.id || file.status !== "pending" || busy) return;
		const id = file.id;
		const timer = setInterval(() => {
			void checkCv(id)
				.then((status) => {
					if (status) setFile((f) => (f.id === id ? { ...f, status } : f));
				})
				.catch(() => {});
		}, 12000);
		return () => clearInterval(timer);
	}, [file.id, file.status, busy]);
	async function save(
		op: "save" | "submit" | "upload",
		pdf?: File,
		nextLanguage?: Language,
	) {
		if (pending.current) return false;
		pending.current = true;
		setBusy(true);
		setError("");
		try {
			const answers = cleanAnswers(data);
			const result = await write({
				owner,
				op,
				revision: revision.current,
				edition: call.edition,
				version: call.version,
				lang: nextLanguage ?? lang,
				answers,
				filename: pdf?.name,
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
				if (pdf && result.cv)
					setFile({ id: result.cv, name: pdf.name, status: "pending" });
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
					{dateTime(call.closes_at, lang)} (Roma)
				</span>
			</div>
			<div className="m5-layout">
				<aside>
					<ol>
						{sections.map((s, i) => (
							<li key={s.it}>
								<button
									type="button"
									disabled={busy}
									aria-current={i === step ? "step" : undefined}
									onClick={() => move(i)}
								>
									<span>{i + 1}</span> {s[lang]}
									{i < 5 &&
										i !== 3 &&
										!missing.some((f) => f.section === i) &&
										" ✓"}
								</button>
							</li>
						))}
					</ol>
					<p>
						{
							t(
								"Puoi salvare anche se mancano dati o allegati.",
								"You can save even if information or your CV is missing.",
								"Puedes guardar aunque falten datos o el CV.",
							)[lang]
						}
					</p>
				</aside>
				<div className="card stack m5-editor">
					<h2 tabIndex={-1} ref={heading}>
						{sections[step][lang]}
					</h2>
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
									"Tutti i campi di questa sezione sono facoltativi e utili alla selezione.",
									"Everything in this section is optional and helps with selection.",
									"Toda esta sección es opcional y útil para la selección.",
								)[lang]
							}
						</p>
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
						{visibleFields(data)
							.filter((f) => f.section === step)
							.map((f) => (
								<div key={f.key} className="m5-field">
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
										update={(v) => set(f.key, v)}
									/>
								</div>
							))}
						{step === 1 && (
							<div className="m5-field">
								<label>
									{attachment[lang]} · PDF ≤ 20 MiB
									<input
										type="file"
										accept=".pdf,application/pdf"
										onChange={(e) => {
											const pdf = e.target.files?.[0];
											e.target.value = "";
											if (!pdf) return;
											if (
												pdf.size < 5 ||
												pdf.size > 20971520 ||
												!pdf.name.toLowerCase().endsWith(".pdf")
											) {
												setError("file");
												return;
											}
											void save("upload", pdf);
										}}
									/>
								</label>
								{uploading ? (
									<progress max="100" value={progress} aria-label="PDF" />
								) : (
									file.status && (
										<p role="status">
											{file.name} · {scan[file.status][lang]}
										</p>
									)
								)}
							</div>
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
										<button type="button" onClick={() => move(f.section)}>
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
						<Summary
							lang={lang}
							a={data}
							cv={file.status === "available" ? file.id : null}
							filename={file.name}
						/>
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
						{error && (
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
								"Dopo l’invio potrai rileggere i dati e scaricare il CV, ma non potrai più modificarli.",
								"After submission, you can review your answers and download your CV, but you cannot change them.",
								"Tras el envío podrás consultar los datos y descargar tu CV, pero ya no podrás modificarlos.",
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
function Input({ f, lang, value, update }: Control) {
	const label =
		f.label[lang] +
		(f.optional && f.section !== 3
			? " · " + t("facoltativo", "optional", "opcional")[lang]
			: "");
	if (f.kind === "country" || f.kind === "nationalities")
		return <Country {...{ f, lang, value, update }} />;
	if (f.kind === "checkbox")
		return (
			<label className="m5-check">
				<input
					type="checkbox"
					checked={value === true}
					onChange={(e) => update(e.target.checked)}
				/>
				{label}
			</label>
		);
	if (f.kind === "levels")
		return (
			<fieldset>
				<legend>{label}</legend>
				{Object.entries(f.options ?? {}).map(([v, l]) => (
					<label key={v} className="m5-check">
						<input
							type="radio"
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
	return (
		<label htmlFor={f.key}>
			{label}
			{f.hint && <small>{f.hint[lang]}</small>}
			{f.options ? (
				<select {...props}>
					<option value="">—</option>
					{Object.entries(f.options).map(([v, l]) => (
						<option key={v} value={v}>
							{l[lang]}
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
	const [filter, setFilter] = useState("");
	const choices = useMemo(() => {
		const names = new Intl.DisplayNames(lang, { type: "region" });
		return countries
			.map((code) => ({ code, name: names.of(code) ?? code }))
			.sort((a, b) => a.name.localeCompare(b.name, lang));
	}, [lang]);
	const multi = f.kind === "nationalities",
		selected = (multi ? (value ?? []) : value ? [value] : []) as string[];
	const remove = t("Rimuovi", "Remove", "Eliminar")[lang];
	const norm = (s: string) =>
		s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
	return (
		<fieldset>
			<legend>{f.label[lang]}</legend>
			<div className="m5-country">
				<input
					type="search"
					aria-label={
						t("Cerca", "Search", "Buscar")[lang] + " · " + f.label[lang]
					}
					placeholder={
						t("Cerca Paese", "Search countries", "Buscar país")[lang]
					}
					value={filter}
					onChange={(e) => setFilter(e.target.value)}
				/>
				<select
					aria-label={f.label[lang]}
					name={f.key}
					value={multi ? "" : String(value ?? "")}
					onChange={(e) => {
						if (multi && !e.target.value) return;
						update(multi ? [...selected, e.target.value] : e.target.value);
						setFilter("");
					}}
				>
					<option value="">
						{t("Seleziona", "Select", "Selecciona")[lang]}
					</option>
					{choices
						.filter((c) =>
							selected.includes(c.code)
								? !multi
								: norm(c.name).includes(norm(filter)) ||
									c.code === filter.toUpperCase(),
						)
						.map((c) => (
							<option key={c.code} value={c.code}>
								{c.name}
							</option>
						))}
				</select>
			</div>
			{multi && (
				<div className="actions">
					{selected.map((code) => (
						<button
							type="button"
							className="btn"
							key={code}
							title={remove}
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

export function Preview({ lang }: { lang: Language }) {
	const [answers, setAnswers] = useState<Answers>({});
	return (
		<div className="stack">
			{sections.slice(0, 5).map((title, i) => (
				<section className="card m5-fields" key={title.it}>
					<h2>{title[lang]}</h2>
					{visibleFields(answers)
						.filter((f) => f.section === i)
						.map((f) => (
							<div key={f.key} className="m5-field">
								{f.key === "privacy" && (
									<p>
										{notice[lang]}{" "}
										<a href={noticeLink} target="_blank" rel="noreferrer">
											{noticeLink}
										</a>
									</p>
								)}
								<Input
									f={f}
									lang={lang}
									value={answers[f.key]}
									update={(v) =>
										setAnswers((old) => changeAnswer(old, f.key, v))
									}
								/>
							</div>
						))}
					{i === 1 && (
						<label>
							{attachment[lang]} · PDF ≤ 20 MiB
							<input type="file" disabled />
						</label>
					)}
				</section>
			))}
		</div>
	);
}
