import * as modeModule from "@/lib/mode";
import type { ShimModule } from "@/lib/run-lesson";

const uiModules = import.meta.glob<ShimModule>("../ui/*.ts", { eager: true });

/**
 * Extra modules demo code can import beyond the implement packages: every docs
 * ui component, importable as `@/components/ui/<name>` (and as
 * `@/lib/components/ui/<name>`, the specifier the demo source files use), and
 * the site's mode manager as `@/lib/mode`, so the theme demos change the page
 * they sit on.
 */
export const demoModules: Record<string, ShimModule> = { "@/lib/mode": modeModule };
for (const [path, mod] of Object.entries(uiModules)) {
	const name = path.slice(path.lastIndexOf("/") + 1).replace(/\.ts$/, "");
	demoModules[`@/components/ui/${name}`] = mod;
	demoModules[`@/lib/components/ui/${name}`] = mod;
}
