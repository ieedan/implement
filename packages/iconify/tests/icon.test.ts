// @vitest-environment happy-dom
import { signal } from "@implementjs/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { addCollection, addIcon, Icon, iconifyApi, iconLoaded, type IconProps } from "../src/index";

const PATH = `<path d="M3 12 12 3l9 9"/>`;

let counter = 0;
/** A prefix no earlier test has registered, so storage never leaks between tests. */
function freshPrefix(): string {
	return `t${++counter}`;
}

function mountIcon(props: IconProps) {
	const root = document.createElement("div");
	const instance = Icon(props)();
	instance.mount(root);
	return { root, svg: () => root.querySelector("svg"), instance };
}

/** Stub the Iconify API: `icons` it knows, `missing` names it reports as not found. */
function stubApi(prefix: string, icons: Record<string, string>, missing: string[] = []) {
	const requests: string[] = [];
	iconifyApi.setFetch((url: string) => {
		requests.push(url);
		return Promise.resolve({
			status: 200,
			json: () =>
				Promise.resolve({
					prefix,
					width: 24,
					height: 24,
					icons: Object.fromEntries(Object.entries(icons).map(([n, body]) => [n, { body }])),
					...(missing.length > 0 ? { not_found: missing } : {}),
				}),
		});
	});
	return requests;
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("Icon with data on hand", () => {
	it("draws icon data as an svg on the first pass", () => {
		const { svg } = mountIcon({ icon: { body: PATH, width: 24, height: 24 } });
		const el = svg();
		expect(el).not.toBeNull();
		expect(el!.getAttribute("viewBox")).toBe("0 0 24 24");
		expect(el!.getAttribute("height")).toBe("1em");
		expect(el!.getAttribute("aria-hidden")).toBe("true");
		expect(el!.getAttribute("role")).toBe("img");
		expect(el!.innerHTML).toContain("M3 12");
	});

	it("draws a named icon that was added ahead of time, with its set's classes", () => {
		const prefix = freshPrefix();
		addIcon(`${prefix}:home`, { body: PATH, width: 24, height: 24 });
		expect(iconLoaded(`${prefix}:home`)).toBe(true);

		const { svg } = mountIcon({ icon: `${prefix}:home`, class: "size-4" });
		expect(svg()!.getAttribute("class")!.split(" ")).toEqual(
			expect.arrayContaining(["iconify", `iconify--${prefix}`, "size-4"]),
		);
	});

	it("draws icons from a collection", () => {
		const prefix = freshPrefix();
		addCollection({ prefix, width: 16, height: 16, icons: { a: { body: PATH } } });
		const { svg } = mountIcon({ icon: `${prefix}:a` });
		expect(svg()!.getAttribute("viewBox")).toBe("0 0 16 16");
	});

	it("applies sizing, flips and rotation to what it draws", () => {
		const { svg } = mountIcon({
			icon: { body: PATH, width: 24, height: 12 },
			width: 48,
			height: 24,
			inline: true,
		});
		expect(svg()!.getAttribute("width")).toBe("48");
		expect(svg()!.getAttribute("height")).toBe("24");
		expect(svg()!.getAttribute("style")).toContain("vertical-align");

		const flipped = mountIcon({ icon: { body: PATH, width: 24, height: 24 }, flip: "horizontal" });
		const rotated = mountIcon({ icon: { body: PATH, width: 24, height: 24 }, rotate: "90deg" });
		const plain = mountIcon({ icon: { body: PATH, width: 24, height: 24 } });
		expect(flipped.svg()!.innerHTML).not.toBe(plain.svg()!.innerHTML);
		expect(rotated.svg()!.innerHTML).not.toBe(plain.svg()!.innerHTML);
		expect(rotated.svg()!.innerHTML).not.toBe(flipped.svg()!.innerHTML);
	});

	it("lets props override what the icon sets on its root", () => {
		const { svg } = mountIcon({
			icon: { body: PATH, width: 24, height: 24 },
			"aria-hidden": false,
			"aria-label": "Home",
			stroke: "red",
		});
		expect(svg()!.getAttribute("aria-hidden")).toBe("false");
		expect(svg()!.getAttribute("aria-label")).toBe("Home");
		expect(svg()!.getAttribute("stroke")).toBe("red");
	});

	it("follows a signal for the icon and for its customisations", () => {
		const prefix = freshPrefix();
		addCollection({
			prefix,
			width: 24,
			height: 24,
			icons: { a: { body: `<path d="M1 1"/>` }, b: { body: `<path d="M2 2"/>` } },
		});
		const name = signal(`${prefix}:a`);
		const size = signal(16);
		const { svg } = mountIcon({ icon: name, width: size, height: size });
		expect(svg()!.innerHTML).toContain("M1 1");
		expect(svg()!.getAttribute("width")).toBe("16");

		name.set(`${prefix}:b`);
		expect(svg()!.innerHTML).toContain("M2 2");
		expect(svg()!.getAttribute("class")).toContain(`iconify--${prefix}`);

		size.set(32);
		expect(svg()!.getAttribute("width")).toBe("32");
		expect(svg()!.innerHTML).toContain("M2 2");
	});

	it("draws nothing for no icon, and for a name that is not one", () => {
		const errors: string[] = [];
		const none = mountIcon({ icon: undefined });
		expect(none.svg()).toBeNull();

		const bad = mountIcon({ icon: "nonsense", onIconError: (name) => errors.push(name) });
		expect(bad.svg()).toBeNull();
		expect(errors).toEqual(["nonsense"]);
	});

	it("builds an icon's markup once per customisation, ids and all", () => {
		const data = {
			body: `<defs><linearGradient id="g"><stop offset="0"/></linearGradient></defs><path fill="url(#g)" d="M1 1"/>`,
			width: 24,
			height: 24,
		};
		const a = mountIcon({ icon: data });
		const b = mountIcon({ icon: data });
		expect(a.svg()!.innerHTML).toBe(b.svg()!.innerHTML);
	});
});

describe("Icon loading from the API", () => {
	it("requests a name that is not loaded, and draws it when it arrives", async () => {
		const prefix = freshPrefix();
		const requests = stubApi(prefix, { home: PATH });
		const loaded: string[] = [];

		const { svg } = mountIcon({ icon: `${prefix}:home`, onIconLoad: (name) => loaded.push(name) });
		expect(svg()).toBeNull();

		await vi.waitFor(() => expect(svg()).not.toBeNull());
		expect(svg()!.getAttribute("class")).toContain(`iconify--${prefix}`);
		expect(requests).toHaveLength(1);
		expect(requests[0]).toContain(`${prefix}.json`);
		expect(loaded).toEqual([`${prefix}:home`]);
	});

	it("does not ask again for an icon it already has", async () => {
		const prefix = freshPrefix();
		const requests = stubApi(prefix, { home: PATH });
		const first = mountIcon({ icon: `${prefix}:home` });
		await vi.waitFor(() => expect(first.svg()).not.toBeNull());

		const second = mountIcon({ icon: `${prefix}:home` });
		expect(second.svg()).not.toBeNull();
		expect(requests).toHaveLength(1);
	});

	it("reports a name the API does not have", async () => {
		const prefix = freshPrefix();
		stubApi(prefix, {}, ["nope"]);
		const errors: string[] = [];
		const { svg } = mountIcon({ icon: `${prefix}:nope`, onIconError: (name) => errors.push(name) });

		await vi.waitFor(() => expect(errors).toEqual([`${prefix}:nope`]));
		expect(svg()).toBeNull();
	});

	it("stops waiting for an icon once it unmounts", async () => {
		const prefix = freshPrefix();
		stubApi(prefix, { home: PATH });
		const loaded: string[] = [];
		const { instance, root } = mountIcon({
			icon: `${prefix}:home`,
			onIconLoad: (name) => loaded.push(name),
		});
		instance.unmount();

		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(loaded).toEqual([]);
		expect(root.querySelector("svg")).toBeNull();
	});

	it("does not request icons on the server", async () => {
		const prefix = freshPrefix();
		const requests = stubApi(prefix, { home: PATH });
		vi.stubGlobal("window", undefined);

		const { svg } = mountIcon({ icon: `${prefix}:home` });
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(requests).toEqual([]);
		expect(svg()).toBeNull();
	});
});

describe("Icon requests", () => {
	it("asks for icons that mount together in one request", async () => {
		const prefix = freshPrefix();
		const requests = stubApi(prefix, { a: PATH, b: PATH, c: PATH });
		const mounted = ["a", "b", "c"].map((name) => mountIcon({ icon: `${prefix}:${name}` }));

		await vi.waitFor(() => expect(mounted.every(({ svg }) => svg() !== null)).toBe(true));
		expect(requests).toHaveLength(1);
		expect(requests[0]).toContain("a%2Cb%2Cc");
	});
});
