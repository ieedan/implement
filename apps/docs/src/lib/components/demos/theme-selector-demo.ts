import { Div } from "@implementjs/core";
import { ThemeSelector } from "@/lib/components/ui/theme-selector";
import { mode } from "@/lib/mode";

export default function ThemeSelectorDemo() {
	return Div(
		{ class: "flex items-center gap-2" },
		ThemeSelector({ manager: mode }),
		ThemeSelector({ manager: mode, variant: "ghost" }),
	);
}
