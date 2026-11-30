// @vitest-environment happy-dom
import { App, Div } from "@implementjs/core";
import { installHydration } from "@implementjs/core/hydrate";
import { renderToString } from "@implementjs/core/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { addCollection, Icon, iconifyApi } from "../src/index";

// the client entry installs hydration; these tests are the client entry
installHydration();

addCollection({
	prefix: "ssr",
	width: 24,
	height: 24,
	icons: { home: { body: `<path d="M3 12 12 3l9 9"/>` } },
});

afterEach(() => {
	document.body.innerHTML = "";
	vi.unstubAllGlobals();
});

const build = () => Div({}, Icon({ icon: "ssr:home" }));

describe("Icon on the server", () => {
	it("renders an icon that is already loaded", () => {
		const { html } = renderToString(Div({}, Icon({ icon: "ssr:home", class: "size-4" })));
		expect(html).toContain("<svg");
		expect(html).toContain("M3 12");
		expect(html).toContain("iconify--ssr");
		expect(html).toContain("size-4");
	});

	it("renders nothing for a name that is not loaded, and does not wait for it", () => {
		const requests: string[] = [];
		iconifyApi.setFetch((url: string) => {
			requests.push(url);
			return Promise.reject(new Error("no network in this test"));
		});
		// a server has no window; happy-dom gives this test one
		vi.stubGlobal("window", undefined);

		const { html } = renderToString(Div({}, Icon({ icon: "ssr:unknown" })));

		expect(html).not.toContain("<svg");
		expect(requests).toEqual([]);
	});

	it("hydrates onto the svg the server drew", () => {
		const { html } = renderToString(build());
		const target = document.createElement("div");
		target.innerHTML = `<div data-ssr>${html}</div>`;
		document.body.appendChild(target);
		const serverSvg = target.querySelector("svg")!;

		App({ target }).render(build());

		expect(target.querySelectorAll("svg")).toHaveLength(1);
		expect(target.querySelector("svg")).toBe(serverSvg);
	});
});
