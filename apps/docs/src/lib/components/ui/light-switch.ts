import { Span } from "@implementjs/core";
import { MoonIcon, SunIcon } from "@implementjs/lucide";
import type { ModeManager } from "@implementjs/mode-watcher";
import { createComponent } from "@implementjs/primitives";
import { cn } from "@implementjs/cn";
import { Button, type ButtonProps } from "./button";

export type LightSwitchProps = Omit<ButtonProps, "onClick"> & {
	/** The mode manager the app mounts `ModeWatcher` with. Clicking flips it between light and dark. */
	manager: ModeManager;
};

/**
 * One button that flips the page between light and dark. The sun and the moon
 * trade places by the `dark` class on `<html>`, so the right one is showing on
 * the first paint rather than after hydration.
 */
export const LightSwitch = createComponent(function LightSwitch({
	manager,
	variant = "outline",
	size = "icon",
	class: className,
	...props
}: LightSwitchProps) {
	return Button(
		{
			...props,
			variant,
			size,
			class: cn("relative", className),
			onClick: () => manager.toggleMode(),
		},
		SunIcon({
			"aria-hidden": true,
			class: "scale-100 rotate-0 transition-all! dark:scale-0 dark:-rotate-90",
		}),
		MoonIcon({
			"aria-hidden": true,
			class: "absolute scale-0 rotate-90 transition-all! dark:scale-100 dark:rotate-0",
		}),
		Span({ class: "sr-only" }, "Toggle theme"),
	);
});
