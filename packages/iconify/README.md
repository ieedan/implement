[![npm version](https://img.shields.io/npm/v/@implementjs/iconify.svg)](https://www.npmjs.com/package/@implementjs/iconify) [![npm downloads](https://img.shields.io/npm/dm/@implementjs/iconify.svg)](https://www.npmjs.com/package/@implementjs/iconify)

# @implementjs/iconify

Any icon from any [Iconify](https://iconify.design) set, as an
[implement](https://implementjs.dev) component. Icons load from the Iconify API when they are
drawn, or come bundled with your code for offline use and server rendering.

```sh
npm install @implementjs/iconify
```

```ts
import { Button } from "@implementjs/core";
import { Icon } from "@implementjs/iconify";

Button({ class: "flex items-center gap-2" }, Icon({ icon: "mdi:home", class: "size-4" }), "Home");
```

An icon takes the same props as core's `Svg` helper, plus `width`, `height`, `inline`, `hFlip`,
`vFlip`, `flip` and `rotate` for the icon itself. Every prop is bindable, and it merges the
`iconify iconify--<prefix>` classes with the `class` you pass.

Find an icon and its name on [icon-sets.iconify.design](https://icon-sets.iconify.design).

Full documentation: [implementjs.dev/iconify](https://implementjs.dev/iconify)
