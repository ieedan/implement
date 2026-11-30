---
title: Offline and server rendering
description: Bundle icons with your code, point at your own API, and draw icons on the server.
section: Guides
order: 11
---

By default an icon is fetched from the Iconify API in the browser. That is the right trade for most apps, and the wrong one in three cases: when the app must work without a network, when the icon should be there the moment the page paints, and when the page is [server-rendered](/kit). In all three, register the icons ahead of time.

## An icon that is already loaded draws immediately

`Icon` looks in its own storage before it asks the API. An icon that is in there draws on the first pass, with no request and no gap. That is also what lets it server-render and hydrate: the server draws the `<svg>`, and the browser claims it.

Three things put an icon in storage: registering it yourself, passing its data as `icon`, and an earlier fetch.

## addIcon

`addIcon(name, data)` registers one icon. The data is a `body` of SVG markup and the `width` and `height` of the grid it was drawn on. The Iconify API will hand it over: `https://api.iconify.design/mdi.json?icons=home` answers with the data for `mdi:home`, in the shape `addCollection` takes as it is.

```ts
import { addIcon, Icon } from "@implementjs/iconify";

addIcon("mdi:home", {
	body: `<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="currentColor"/>`,
	width: 24,
	height: 24,
});

Icon({ icon: "mdi:home" }); // drawn now, no request
```

A name with no prefix (`addIcon("home", …)`) is fine too, and it stays local: it is never looked up in the API.

## addCollection

`addCollection(set)` registers a whole icon set. Every Iconify set is on npm as `@iconify-json/<prefix>`, and its `icons` export is exactly what `addCollection` takes:

```sh
npm install -D @iconify-json/mdi-light
```

```ts
import { icons } from "@iconify-json/mdi-light";
import { addCollection } from "@implementjs/iconify";

addCollection(icons);
```

Do this once, before the first icon draws: at the top of your entry file is the usual place. Mind the size, though. `icons` is the whole set, and it all lands in your bundle. That is fine for a small set, and the wrong tool for a set with thousands of icons when you use ten. For those, copy the ten icons' data into `addIcon` calls, or load what you need on demand.

## Icon data

The simplest offline icon needs no registration. Pass its data as `icon`:

```ts
import { Icon } from "@implementjs/iconify";
import { home } from "./icons";

Icon({ icon: home });
```

An icon given as data is never looked up, so it is the one case that cannot be slow or fail.

## Server rendering

The server does not fetch icons: a request started during a render could not reach the page it was rendering for. An icon that is loaded by then is drawn into the HTML, and one that is not is left out, and the browser fetches it after it hydrates.

So for an icon that has to be in the server's HTML, the icon has to be registered on the server before it renders. Registering it at module scope does that, because the same module runs on both sides:

```ts
// icons.ts, imported by the app's entry and so by both the server and the browser
import { addIcon } from "@implementjs/iconify";

addIcon("mdi:home", { body: `<path d="…"/>`, width: 24, height: 24 });
```

## Custom providers

The Iconify API is a free public one that you can run yourself, and you can [host your own](https://iconify.design/docs/api/). Point a provider name at it with `addAPIProvider`, and refer to its icons with the name in front:

```ts
import { addAPIProvider, Icon } from "@implementjs/iconify";

addAPIProvider("acme", { resources: ["https://icons.acme.example"] });

Icon({ icon: "@acme:brand:logo" });
```

`addAPIProvider("", { resources: […] })` replaces the default provider, so a bare `mdi:home` is fetched from you instead.

## Custom loaders

When icons come from somewhere that is not an Iconify API, a loader fills the gap. It gets the icon's name and returns its data, or `null`:

```ts
import { setCustomIconLoader } from "@implementjs/iconify";

setCustomIconLoader(async (name) => {
	const response = await fetch(`/icons/${name}.json`);
	return response.ok ? await response.json() : null;
}, "app");

Icon({ icon: "app:logo" });
```

Set loaders before an icon that uses them draws. `setCustomIconsLoader` is the bulk form, which gets all the names that were asked for at once.

## The rest of the API

These are Iconify's own functions, re-exported so there is one place to import from:

| Function                | What it does                                                           |
| ----------------------- | ---------------------------------------------------------------------- |
| `iconLoaded(name)`      | Whether an icon's data is in storage.                                  |
| `getIcon(name)`         | An icon's data, `null` if Iconify has no such icon, or `undefined`.    |
| `listIcons()`           | The names of every icon in storage.                                    |
| `loadIcons(names, cb?)` | Fetches icons ahead of use. Returns a function that stops waiting.     |
| `loadIcon(name)`        | The same for one icon, as a promise of its data.                       |
| `iconifyApi`            | Iconify's internals (`_api` there), such as `setFetch`. Use carefully. |

`loadIcons` is how to warm the icons a screen will need before it opens:

```ts
loadIcons(["mdi:home", "mdi:cog", "mdi:account"]);
```
