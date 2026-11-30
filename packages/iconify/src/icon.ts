import type { IconifyIcon } from "@iconify/types";
import { stringToIcon } from "@iconify/utils/lib/icon/name";
import {
	Dynamic,
	isReadable,
	signal,
	Svg,
	watch,
	type Bindable,
	type Mountable,
	type ReadableSource,
	type SvgProps,
} from "@implementjs/core";
import { getIconData, loadIcons } from "./api";
import { renderIcon, type IconCustomisations } from "./render";

/** What an icon can be: a name Iconify knows, or the icon's data itself. */
export type IconSource = string | IconifyIcon;

/**
 * An Iconify `Icon`. Everything but `icon` is optional, and everything is
 * bindable: pass a signal for any of them and the mounted `<svg>` follows it.
 *
 * The rest are `SvgProps` for the root `<svg>`, except `width` and `height`,
 * which are Iconify's own. They size the icon (and keep its proportions)
 * rather than overwrite an attribute.
 */
export type IconProps = Omit<SvgProps, "width" | "height" | "viewBox"> & {
	/**
	 * The icon: a name like `"mdi:home"` (or `"@provider:prefix:name"`), or
	 * icon data. A name that is not loaded yet is fetched from the Iconify API,
	 * and nothing is drawn until it arrives. Data draws immediately.
	 */
	icon: Bindable<IconSource | null | undefined>;
	/** Sit on the text baseline, like a letter, instead of floating above it. */
	inline?: Bindable<boolean>;
	/** Defaults to the icon's own proportion at a height of `1em`. */
	width?: Bindable<number | string>;
	height?: Bindable<number | string>;
	hFlip?: Bindable<boolean>;
	vFlip?: Bindable<boolean>;
	/** `"horizontal"`, `"vertical"`, or both: `"horizontal,vertical"`. */
	flip?: Bindable<string>;
	/** Quarter turns: `1`, `"90deg"`, and `"25%"` all turn it once. */
	rotate?: Bindable<number | string>;
	/** Called with the name once its data is available (not for icon data). */
	onIconLoad?: (name: string) => void;
	/** Called with the name when it is invalid or the API has no such icon. */
	onIconError?: (name: string) => void;
};

/** The server has no use for an icon request: its answer would not reach the page. */
function isServer(): boolean {
	return typeof window === "undefined";
}

function isIconData(value: unknown): value is IconifyIcon {
	return (
		typeof value === "object" && value !== null && "body" in value && typeof value.body === "string"
	);
}

function isSource<T>(
	value: T | ReadableSource<T | undefined>,
): value is ReadableSource<T | undefined> {
	return isReadable(value);
}

function unwrap<T>(value: T | ReadableSource<T | undefined>): T | undefined {
	return isSource(value) ? value.get() : value;
}

/**
 * Draws an icon from Iconify as an `<svg>`.
 *
 * ```ts
 * Icon({ icon: "mdi:home", class: "size-5" });
 * Icon({ icon: name, width: 24, rotate: "90deg" });
 * ```
 *
 * An icon that is already loaded (added with `addIcon`/`addCollection`, passed
 * as data, or fetched earlier) draws on the first pass, so it server-renders
 * and hydrates. A name that is not loaded is fetched from the Iconify API in
 * the browser, and draws when it arrives.
 */
export function Icon(props: IconProps): Mountable {
	const {
		icon,
		inline,
		width,
		height,
		hFlip,
		vFlip,
		flip,
		rotate,
		onIconLoad,
		onIconError,
		class: classValue,
		className,
		...svgProps
	} = props;
	const inputs = [icon, inline, width, height, hFlip, vFlip, flip, rotate];
	// subscribing to a constant is a cost every icon on the page would pay
	const reactive: ReadableSource[] = [];
	for (const input of inputs) if (isReadable(input)) reactive.push(input);

	return () => {
		const markup = signal("");
		const classes = signal("iconify");
		// the class the icon brings merges with the caller's, instead of being replaced by it
		const rootProps = { ...svgProps, class: [classes, classValue, className] };
		// no markup is no element, rather than an <svg> that has nothing in it
		const svg = Dynamic([markup], (source) => (source === "" ? null : Svg(source, rootProps)))();
		let stop: (() => void) | null = null;

		/** Last name `onIconLoad`/`onIconError` was told about, so a resize does not repeat it. */
		let reported = "";
		let loading: { name: string; abort: () => void } | null = null;
		let active = false;

		const stopLoading = () => {
			loading?.abort();
			loading = null;
		};

		const show = (value: IconSource | null | undefined) => {
			const customisations: IconCustomisations = {
				inline: unwrap(inline),
				width: unwrap(width),
				height: unwrap(height),
				hFlip: unwrap(hFlip),
				vFlip: unwrap(vFlip),
				flip: unwrap(flip),
				rotate: unwrap(rotate),
			};

			if (isIconData(value)) {
				stopLoading();
				reported = "";
				classes.set("iconify");
				markup.set(renderIcon(value, customisations));
				return;
			}

			const name = typeof value === "string" ? stringToIcon(value, false, true) : null;
			if (typeof value !== "string" || !name) {
				// nothing to draw; a string that is not an icon name is worth saying so
				stopLoading();
				classes.set("iconify");
				markup.set("");
				if (value && reported !== value) {
					reported = value;
					onIconError?.(value);
				}
				return;
			}

			const data = getIconData(name);
			if (data) {
				stopLoading();
				const set = name.prefix === "" ? "" : ` iconify--${name.prefix}`;
				const provider = name.provider === "" ? "" : ` iconify--${name.provider}`;
				classes.set(`iconify${set}${provider}`);
				markup.set(renderIcon(data, customisations));
				if (reported !== value) {
					reported = value;
					onIconLoad?.(value);
				}
				return;
			}

			markup.set("");
			if (data === null || name.prefix === "") {
				// either Iconify has already been asked and does not have this one, or
				// the name has no set to ask for it in: only addIcon can supply it
				stopLoading();
				if (reported !== value) {
					reported = value;
					onIconError?.(value);
				}
				return;
			}
			if (isServer() || loading?.name === value) return;
			stopLoading();
			const entry = { name: value, abort: () => {} };
			loading = entry;
			entry.abort = loadIcons([name], () => {
				if (active && loading === entry) {
					loading = null;
					show(unwrap(icon));
				}
			});
		};

		return {
			mount(parent) {
				stop?.();
				active = true;
				reported = "";
				// first, so an icon that is already loaded is in the markup when it mounts
				if (reactive.length > 0) stop = watch(reactive, () => show(unwrap(icon)));
				else show(unwrap(icon));
				svg.mount(parent);
			},
			unmount() {
				active = false;
				stop?.();
				stop = null;
				stopLoading();
				svg.unmount();
			},
			getFirstDomNode: () => svg.getFirstDomNode(),
		};
	};
}
