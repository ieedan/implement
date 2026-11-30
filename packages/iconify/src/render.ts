import type { IconifyIcon } from "@iconify/types";
import { defaultIconCustomisations } from "@iconify/utils/lib/customisations/defaults";
import { flipFromString } from "@iconify/utils/lib/customisations/flip";
import { rotateFromString } from "@iconify/utils/lib/customisations/rotate";
import { defaultIconProps } from "@iconify/utils/lib/icon/defaults";
import { iconToSVG } from "@iconify/utils/lib/svg/build";
import { replaceIDs } from "@iconify/utils/lib/svg/id";

/** How an icon is drawn, apart from the props that land on the `<svg>` itself. */
export type IconCustomisations = {
	/** Nudge the icon down so it sits on the text baseline. */
	inline?: boolean | undefined;
	/** A number is `px`, `"1em"` and the like pass through, `"unset"` keeps the icon's own size. */
	width?: number | string | undefined;
	height?: number | string | undefined;
	hFlip?: boolean | undefined;
	vFlip?: boolean | undefined;
	/** `"horizontal"`, `"vertical"`, or both separated by a comma or space. */
	flip?: string | undefined;
	/** Quarter turns: `1`, `"90deg"`, or `"25%"` all turn it once. */
	rotate?: number | string | undefined;
};

const XLINK = ` xmlns:xlink="http://www.w3.org/1999/xlink"`;

/** Escape a value that is about to sit inside a double-quoted attribute. */
function attribute(value: string): string {
	return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/**
 * Markup is cached against the icon data it came from. Rendering is not cheap
 * (`iconToSVG` and `replaceIDs` both walk the body), but the reason is the
 * other half of the pipeline: the core `Svg` helper parses each distinct
 * string once and keeps it forever, and `replaceIDs` hands back a *different*
 * string every call for an icon that has gradients or masks. Without this, every
 * mount of such an icon would add a template that is never freed.
 */
const rendered = new WeakMap<object, Map<string, string>>();

/** The customisations that change what gets drawn, as one cache key. */
function customisationKey(c: IconCustomisations): string {
	return JSON.stringify([c.inline, c.width, c.height, c.hFlip, c.vFlip, c.flip, c.rotate]);
}

function build(icon: IconifyIcon, c: IconCustomisations): string {
	const customisations = { ...defaultIconCustomisations };
	if (c.width !== undefined) customisations.width = c.width;
	if (c.height !== undefined) customisations.height = c.height;
	if (c.hFlip) customisations.hFlip = true;
	if (c.vFlip) customisations.vFlip = true;
	if (typeof c.flip === "string") flipFromString(customisations, c.flip);
	if (typeof c.rotate === "string") customisations.rotate = rotateFromString(c.rotate);
	else if (typeof c.rotate === "number") customisations.rotate = c.rotate % 4;

	const built = iconToSVG({ ...defaultIconProps, ...icon }, customisations);
	const body = replaceIDs(built.body);

	let attributes = ` aria-hidden="true" role="img"`;
	for (const [name, value] of Object.entries(built.attributes)) {
		attributes += ` ${name}="${attribute(value)}"`;
	}
	if (c.inline) attributes += ` style="vertical-align: -0.125em"`;
	return `<svg xmlns="http://www.w3.org/2000/svg"${body.includes("xlink:") ? XLINK : ""}${attributes}>${body}</svg>`;
}

/**
 * Turn icon data into the `<svg>` markup that the core `Svg` helper takes.
 * The root carries `aria-hidden` and `role="img"`, the way every other Iconify
 * component renders; props on the `Icon` override them.
 */
export function renderIcon(icon: IconifyIcon, customisations: IconCustomisations = {}): string {
	let byCustomisation = rendered.get(icon);
	if (!byCustomisation) {
		byCustomisation = new Map();
		rendered.set(icon, byCustomisation);
	}
	const key = customisationKey(customisations);
	let markup = byCustomisation.get(key);
	if (markup === undefined) {
		markup = build(icon, customisations);
		byCustomisation.set(key, markup);
	}
	return markup;
}
