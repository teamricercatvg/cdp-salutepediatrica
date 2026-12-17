"use client";
import { useCallback, useEffect, useRef, type ReactNode } from "react";

export function Menu({
	children,
	trigger,
	close,
	active,
}: {
	children: ReactNode;
	trigger: ReactNode;
	close: string;
	active: boolean;
}) {
	const menu = useRef<HTMLDetailsElement>(null);
	const dismiss = useCallback(() => {
		const node = menu.current;
		if (node?.open) {
			node.open = false;
			node.querySelector("summary")?.focus();
		}
	}, []);
	useEffect(() => {
		function outside(e: Event) {
			if (menu.current && !menu.current.contains(e.target as Node))
				menu.current.open = false;
		}
		function key(e: KeyboardEvent) {
			if (e.key === "Escape") dismiss();
		}
		document.addEventListener("pointerdown", outside);
		document.addEventListener("focusin", outside);
		document.addEventListener("keydown", key);
		return () => {
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("focusin", outside);
			document.removeEventListener("keydown", key);
		};
	}, [dismiss]);
	return (
		<details ref={menu}>
			<summary className={active ? "active" : undefined}>
				{trigger}
				<span aria-hidden="true" className="plus">
					+
				</span>
			</summary>
			<div className="dropdown">
				<div className="wrap">
					{children}
					<button type="button" className="text-link" onClick={dismiss}>
						{close}
					</button>
				</div>
			</div>
		</details>
	);
}
