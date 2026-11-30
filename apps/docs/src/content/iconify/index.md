---
title: Introduction
description: Any icon from any Iconify set as an implement component, loaded on demand or bundled offline.
section: Start Here
order: 1
---

`@implementjs/iconify` brings [Iconify](https://iconify.design) to implement: hundreds of icon sets and their icons behind one `Icon` component. Name an icon and you get a mountable `<svg>`:

```ts
import { Button } from "@implementjs/core";
import { Icon } from "@implementjs/iconify";

Button({ onClick: goHome }, Icon({ icon: "mdi:home", class: "size-4" }), "Home");
```

Add it next to core:

```sh
npm install @implementjs/core @implementjs/iconify
```

Find an icon, and its name, on [icon-sets.iconify.design](https://icon-sets.iconify.design). The name is the set's prefix and the icon's name: `mdi:home`, `lucide:arrow-right`, `logos:github-icon`.

## Loaded when you use it

Nothing is bundled by default. The first time an icon is drawn, `Icon` asks the Iconify API for it, and draws it when the answer arrives. Icons that are asked for together are fetched in one request, and an icon that has been fetched is kept, so mounting it again is instant.

Until the icon arrives nothing is drawn, so give it a size with a class (`size-4`) if you want the space held.

## Or bundled with your code

The API is a convenience, not a requirement. Register the icons you use ahead of time and `Icon` draws them on its first pass: no request, no gap, and nothing to wait for on the server. [Offline and server rendering](/iconify/offline) covers how.

## Which one to use

[`@implementjs/lucide`](/lucide) is one icon set, every icon in its own module, so a bundler keeps exactly the ones you import. It needs no network and it server-renders by default. Reach for `@implementjs/iconify` when you need an icon that Lucide does not have, a set that is not Lucide, or more than one set in the same app.

The two mix freely: an app can use Lucide for its interface and Iconify for brand logos.

## Where to next

- [Usage](/iconify/usage) covers names, props, sizing, color, and reacting to signals.
- [Offline and server rendering](/iconify/offline) covers bundling icons, custom providers, and what the server draws.
