import { Div } from "@implementjs/core";
import { LightSwitch } from "@/lib/components/ui/light-switch";
import { mode } from "@/lib/mode";

export default function LightSwitchDemo() {
	return Div(
		{ class: "flex items-center gap-2" },
		LightSwitch({ manager: mode }),
		LightSwitch({ manager: mode, variant: "ghost" }),
	);
}
