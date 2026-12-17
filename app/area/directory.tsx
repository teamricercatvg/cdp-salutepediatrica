"use client";
import { useId, useState } from "react";
import { languages } from "../../lib/access-copy";
import { manage } from "./actions";
export type Role = "teacher" | "tutor" | "manager" | "admin" | "student";
export type Entry = {
	email: string;
	display_name: string;
	roles: Role[];
	language: string;
	person: string | null;
};
const columns = [
	"name",
	"email",
	"language",
	"role",
	"status",
	"actions",
] as const;
type Column = (typeof columns)[number];
const copy = {
	it: {
		status: "Stato",
		actions: "Azioni",
		search: "Cerca",
		none: "Nessun utente corrisponde ai filtri.",
		title: "Utenti",
		self: "Il tuo account",
		scroll: "Scorri la tabella verso destra per vedere ruoli e azioni.",
	},
	en: {
		status: "Status",
		actions: "Actions",
		search: "Search",
		none: "No users match the filters.",
		title: "Users",
		self: "Your account",
		scroll: "Scroll the table to the right for roles and actions.",
	},
	es: {
		status: "Estado",
		actions: "Acciones",
		search: "Buscar",
		none: "Ningún usuario coincide con los filtros.",
		title: "Usuarios",
		self: "Tu cuenta",
		scroll: "Desplaza la tabla hacia la derecha para ver roles y acciones.",
	},
};
const languageNames: Record<string, string> = {
	it: "Italiano",
	en: "English",
	es: "Español",
};
function normalize(value: string) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
export function Directory({
	entries,
	lang,
	admin,
	email,
}: {
	entries: Entry[];
	lang: keyof typeof languages;
	admin: boolean;
	email: string;
}) {
	const t = languages[lang],
		c = copy[lang],
		prefix = useId();
	const labels = {
		name: t.name,
		email: "Email",
		language: t.language,
		role: t.role,
		status: c.status,
		actions: c.actions,
	};
	const [filters, setFilters] = useState<Partial<Record<Column, string>>>({});
	const [sort, setSort] = useState<{ key: Column; ascending: boolean }>({
		key: "name",
		ascending: true,
	});
	const collator = new Intl.Collator(lang, {
		sensitivity: "base",
		numeric: true,
	});
	const rows = entries
		.map((entry) => {
			const self = entry.email === email;
			const editable = !self && (admin || !entry.roles.includes("admin"));
			const actions: ("roles" | "resend" | "revoke")[] = [];
			if (editable && entry.person) actions.push("roles");
			if (editable && !entry.person && entry.roles.length)
				actions.push("resend");
			if (editable && entry.roles.length) actions.push("revoke");
			const actionLabels = {
				roles: t.update,
				resend: t.resend,
				revoke: t.revoke,
			};
			const values = {
				name: entry.display_name,
				email: entry.email,
				language: languageNames[entry.language] ?? entry.language,
				role:
					entry.roles.length === 2
						? t.both
						: entry.roles.map((r) => t[r]).join(", ") || "—",
				status: entry.roles.length
					? entry.person
						? t.active
						: t.pending
					: t.revoked,
				actions: self
					? c.self
					: actions.map((a) => actionLabels[a]).join(" ") || "—",
			};
			return { entry, actions, values, actionLabels };
		})
		.filter(({ values }) =>
			columns.every((k) =>
				normalize(values[k]).includes(normalize(filters[k] ?? "")),
			),
		)
		.sort(
			(a, b) =>
				(sort.ascending ? 1 : -1) *
					collator.compare(a.values[sort.key], b.values[sort.key]) ||
				collator.compare(a.entry.email, b.entry.email),
		);
	return (
		<section>
			<h2>{c.title}</h2>
			<p className="scroll-hint">{c.scroll}</p>
			<div className="directory-scroll">
				<table className="directory" aria-label={c.title}>
					<thead>
						<tr>
							{columns.map((k) => (
								<th
									scope="col"
									key={k}
									aria-sort={
										sort.key === k
											? sort.ascending
												? "ascending"
												: "descending"
											: undefined
									}
								>
									<button
										className="sort"
										type="button"
										onClick={() =>
											setSort({
												key: k,
												ascending: sort.key !== k || !sort.ascending,
											})
										}
									>
										{labels[k]}{" "}
										<span aria-hidden="true">
											{sort.key === k ? (sort.ascending ? "↑" : "↓") : "↕"}
										</span>
									</button>
									<input
										type="search"
										aria-label={c.search + " · " + labels[k]}
										placeholder={c.search}
										value={filters[k] ?? ""}
										onChange={(e) =>
											setFilters({ ...filters, [k]: e.target.value })
										}
									/>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map(({ entry, values, actions, actionLabels }) => {
							const id = prefix + entry.email;
							return (
								<tr key={entry.email}>
									<th scope="row">{values.name}</th>
									<td>{values.email}</td>
									<td>{values.language}</td>
									<td>
										{actions.includes("roles") ? (
											<select
												key={values.role}
												aria-label={t.role + " · " + values.name}
												form={id}
												name="role"
												defaultValue={
													entry.roles.length === 2
														? "both"
														: (entry.roles[0] ?? "")
												}
											>
												{!entry.roles.length && (
													<option value="" disabled>
														—
													</option>
												)}
												{(
													[
														"teacher",
														"tutor",
														"both",
														"manager",
														...(admin ? ["admin" as const] : []),
													] as const
												).map((r) => (
													<option key={r} value={r}>
														{t[r]}
													</option>
												))}
											</select>
										) : (
											values.role
										)}
									</td>
									<td>{values.status}</td>
									<td>
										{actions.length ? (
											<form id={id} action={manage}>
												<input type="hidden" name="lang" value={lang} />
												<input type="hidden" name="email" value={entry.email} />
												<input
													type="hidden"
													name="language"
													value={entry.language}
												/>
												{actions.map((a) => (
													<button
														key={a}
														type="submit"
														name="operation"
														value={a}
														title={a === "resend" ? undefined : actionLabels[a]}
														aria-label={actionLabels[a] + " · " + values.name}
													>
														{a === "resend" ? (
															actionLabels[a]
														) : (
															<svg
																aria-hidden="true"
																focusable="false"
																width="20"
																height="20"
																viewBox="0 0 24 24"
																fill="none"
																stroke="currentColor"
																strokeWidth="1.8"
																strokeLinecap="round"
																strokeLinejoin="round"
																style={{ display: "block" }}
															>
																{a === "roles" ? (
																	<path d="M4 3h13l4 4v14H3V3h1Zm3 0v6h9V3M7 21v-8h10v8" />
																) : (
																	<>
																		<circle cx="12" cy="12" r="9" />
																		<path d="m6 6 12 12" />
																	</>
																)}
															</svg>
														)}
													</button>
												))}
											</form>
										) : (
											values.actions
										)}
									</td>
								</tr>
							);
						})}
						{!rows.length && (
							<tr>
								<td colSpan={columns.length}>{c.none}</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</section>
	);
}
