// The office enters local time in Rome, regardless of the operator's device zone.
export function romeInput(iso: string | null) {
	if (!iso) return "";
	return new Intl.DateTimeFormat("sv-SE", {
		timeZone: "Europe/Rome",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	})
		.format(new Date(iso))
		.replace(" ", "T");
}
export function romeInstant(input: string) {
	if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(input)) return null;
	const matches = ["+01:00", "+02:00"]
		.map((offset) => input + offset)
		.filter(
			(value) =>
				Number.isFinite(Date.parse(value)) && romeInput(value) === input,
		);
	// Reject nonexistent times and the ambiguous repeated hour on DST changes.
	return matches.length === 1 ? matches[0] : null;
}
