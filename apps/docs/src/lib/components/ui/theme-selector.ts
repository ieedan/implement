import { Span } from "@implementjs/core";
import { MoonIcon, SunIcon } from "@implementjs/lucide";
import type { ModeManager } from "@implementjs/mode-watcher";
import { createComponent } from "@implementjs/primitives";
import { cn } from "@implementjs/cn";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	type DropdownMenuTriggerProps,
} from "./dropdown-menu";

export type ThemeSelectorProps = Omit<DropdownMenuTriggerProps, "onClick"> & {
	/** The mode manager the app mounts `ModeWatcher` with. The menu picks the mode it holds. */
	manager: ModeManager;
};

/**
 * A button that opens a menu of Light, Dark and System. Light and Dark pin the
 * mode; System hands it back to the operating system. The sun and the moon
 * trade places by the `dark` class on `<html>`, so the right one is showing on
 * the first paint rather than after hydration.
 */
export const ThemeSelector = createComponent(function ThemeSelector({
	manager,
	variant = "outline",
	size = "icon",
	class: className,
	...props
}: ThemeSelectorProps) {
	return DropdownMenu(
		DropdownMenuTrigger(
			{ ...props, variant, size, class: cn("relative", className) },
			SunIcon({
				"aria-hidden": true,
				class: "scale-100 rotate-0 transition-all! dark:scale-0 dark:-rotate-90",
			}),
			MoonIcon({
				"aria-hidden": true,
				class: "absolute scale-0 rotate-90 transition-all! dark:scale-100 dark:rotate-0",
			}),
			Span({ class: "sr-only" }, "Toggle theme"),
		),
		DropdownMenuContent(
			{ align: "end" },
			DropdownMenuItem({ onSelect: () => manager.setMode("light") }, "Light"),
			DropdownMenuItem({ onSelect: () => manager.setMode("dark") }, "Dark"),
			DropdownMenuItem({ onSelect: () => manager.resetMode() }, "System"),
		),
	);
});
