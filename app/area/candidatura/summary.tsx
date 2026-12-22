import type { Language } from "@/lib/site";
import {
	type Answers,
	type Application,
	type Rows,
	visibleFields,
	t,
	sections,
	notice,
	noticeLink,
	requiredAttachments,
	type Files,
} from "@/lib/admissions/form";
import { attachmentGuide } from "@/lib/admissions/attachments";
export function Summary({
	a,
	lang,
	accepted,
	files,
	course,
}: {
	a: Answers;
	lang: Language;
	accepted?: Application["declarations"];
	files: Files;
	course: string;
}) {
	const guide = attachmentGuide(course);
	const names = new Intl.DisplayNames(lang, { type: "region" });
	return (
		<div className="m5-summary">
			{sections.slice(0, 5).map((section, i) => {
				const items = visibleFields(a).filter(
					(f) =>
						f.section === i &&
						a[f.key] &&
						(!Array.isArray(a[f.key]) ||
							Boolean((a[f.key] as unknown[]).length)),
				);
				if (!items.length && i !== 1) return null;
				return (
					<section key={section.it}>
						<h3>{section[lang]}</h3>
						<dl>
							{items.map((f) => {
								const value = a[f.key];
								let label = f.label[lang];
								if (
									accepted &&
									(f.key === "truth" ||
										f.key === "privacy" ||
										f.key === "clinicalNotice")
								)
									label = accepted[f.key] ?? label;
								return (
									<div key={f.key}>
										<dt>{label}</dt>
										<dd>
											{f.columns
												? (value as Rows).map((row, idx) => (
														// biome-ignore lint/suspicious/noArrayIndexKey: ordered, fully controlled values with no local row state
														<dl key={f.key + "-" + idx} className="m5-row">
															{Object.entries(f.columns ?? {}).map(
																([k, l]) =>
																	row[k] && (
																		<div key={k}>
																			<dt>{l[lang]}</dt>
																			<dd>{row[k]}</dd>
																		</div>
																	),
															)}
														</dl>
													))
												: f.kind === "country"
													? names.of(String(value))
													: f.kind === "nationalities"
														? (value as string[])
																.map((c) => names.of(c))
																.join(", ")
														: f.options
															? (f.options[String(value)]?.[lang] ??
																String(value))
															: f.kind === "checkbox"
																? t("Confermata", "Confirmed", "Confirmada")[
																		lang
																	]
																: String(value)}
										</dd>
									</div>
								);
							})}
							{i === 1 &&
								[
									...requiredAttachments(a).filter(
										(k) => !accepted || files[k],
									),
									...(accepted && files.motivationLetter
										? ["motivationLetter" as const]
										: []),
								].map((kind) => {
									const file = files[kind];
									return (
										<div key={kind}>
											<dt>{guide[kind].label[lang]}</dt>
											<dd>
												{file?.status === "available" ? (
													<a
														className="text-link"
														href={"/area/allegati/" + file.id}
														target="_blank"
														rel="noreferrer"
													>
														{file.original_name}
													</a>
												) : (
													"—"
												)}
											</dd>
										</div>
									);
								})}
						</dl>
						{i === 4 && (
							<>
								<p>{accepted?.notice ?? notice[lang]}</p>
								<a
									className="text-link"
									href={accepted?.url ?? noticeLink}
									target="_blank"
									rel="noreferrer"
								>
									{
										t(
											"Informativa di Ateneo",
											"University privacy notice",
											"Información de privacidad",
										)[lang]
									}
								</a>
							</>
						)}
					</section>
				);
			})}
		</div>
	);
}
