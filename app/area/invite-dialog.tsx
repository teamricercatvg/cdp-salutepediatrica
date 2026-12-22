"use client";
import { type ReactNode, useId, useRef } from "react";

export function InviteDialog({
	title,
	cancel,
	children,
}: {
	title: string;
	cancel: string;
	children: ReactNode;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const heading = useId();
	return (
		<>
			<button
				className="btn primary invite-trigger"
				type="button"
				aria-haspopup="dialog"
				onClick={() => dialog.current?.showModal()}
			>
				{title}
			</button>
			<dialog
				className="invite-dialog"
				ref={dialog}
				aria-labelledby={heading}
				onSubmit={() => dialog.current?.close()}
				onClose={() => dialog.current?.querySelector("form")?.reset()}
			>
				<h2 id={heading}>{title}</h2>
				{children}
				<button
					className="invite-cancel"
					type="button"
					onClick={() => dialog.current?.close()}
				>
					{cancel}
				</button>
			</dialog>
		</>
	);
}
