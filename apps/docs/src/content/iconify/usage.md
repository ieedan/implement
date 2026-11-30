---
title: Usage
description: Names, props, sizing, color, and signals for the Icon component.
section: Guides
order: 10
---

## Names

An icon's name is its set's prefix and its own name, separated by a colon: `mdi:home`. The sets and their icons are browsable on [icon-sets.iconify.design](https://icon-sets.iconify.design).

```ts
Icon({ icon: "mdi:home" });
Icon({ icon: "lucide:arrow-right" });
```

An icon from a [custom provider](/iconify/offline#custom-providers) adds the provider in front: `@provider:prefix:name`.

Instead of a name, `icon` can be the icon's data: the object Iconify returns for it, with a `body` and optionally a `width` and `height`. That draws immediately, with no lookup:

```ts
Icon({ icon: { body: `<path d="M3 12 12 3l9 9"/>`, width: 24, height: 24 } });
```

## Props

`Icon` takes the same props as the core [`Svg` helper](/docs/svg) for its root `<svg>` (`class`, `style`, `aria-*`, event handlers, `this`), plus these for the icon:

| Prop          | What it does                                                                        |
| ------------- | ----------------------------------------------------------------------------------- |
| `icon`        | The icon: a name, or its data. The only required prop.                              |
| `width`       | The width. A number is pixels, a string takes any unit: `"1.5em"`.                  |
| `height`      | The height. Defaults to `1em`.                                                      |
| `inline`      | Sits the icon on the text baseline, the way a letter does.                          |
| `hFlip`       | Flips it left to right.                                                             |
| `vFlip`       | Flips it top to bottom.                                                             |
| `flip`        | The same, as one string: `"horizontal"`, `"vertical"`, or `"horizontal,vertical"`.  |
| `rotate`      | Quarter turns: `1`, `"90deg"`, and `"25%"` all turn it once.                        |
| `onIconLoad`  | Called with the name once its data is available. Not called when `icon` is data.    |
| `onIconError` | Called with the name when it is not a valid name, or when Iconify has no such icon. |

`onIconLoad` and `onIconError` are not `onLoad` and `onError` on purpose: those are the DOM's events, and they keep that meaning here.

Every prop is bindable, so a signal for any of them updates the mounted element in place:

```ts
const name = signal("mdi:weather-sunny");

Icon({ icon: name, rotate: turns, class: ["size-5", { "text-primary": active }] });

name.set("mdi:weather-night"); // the sun becomes a moon
```

Set `icon` to `null` or `undefined` to draw nothing.

## Sizing

An icon is `1em` tall, and as wide as its proportions say, so it scales with the text around it. Size it with a class, or with `width` and `height`:

```ts
Icon({ icon: "mdi:home", class: "size-4" });
Icon({ icon: "mdi:home", height: 24 }); // 24px tall, width follows
Icon({ icon: "mdi:home", width: 24, height: 24 });
```

`width` and `height` are Iconify's own: they size the icon and keep what you did not set in proportion. That is different from `width` on a raw `Svg`, which only rewrites an attribute, so reach for them when you want the icon's shape respected.

## Color

Most sets draw in `currentColor`, so the icon takes the text color of wherever it is mounted:

```ts
Span({ class: "text-red-500" }, Icon({ icon: "mdi:alert" }), " Something failed");
```

Sets that are full color, like `logos` or `flat-color-icons`, keep their own colors and ignore the text color.

## Next to text

An icon in a line of text floats slightly above the baseline. `inline` pulls it down to sit with the letters:

```ts
P({}, "Press ", Icon({ icon: "mdi:keyboard-return", inline: true }), " to continue");
```

## Classes

Every icon carries `iconify` and `iconify--<prefix>` classes, so a whole set can be styled from CSS. They merge with the `class` you pass, and do not get replaced by it:

```css
.iconify--logos {
	filter: grayscale(1);
}
```

## Accessibility

An icon is hidden from assistive technology by default (`aria-hidden="true"` with `role="img"`), which is right for an icon next to a text label. When an icon stands alone, undo that and name it:

```ts
// beside its label: hidden, because the text already says it
Button({}, Icon({ icon: "mdi:cog" }), "Settings");

// the only thing there: shown, and named
Icon({ icon: "mdi:alert", "aria-hidden": false, "aria-label": "Warning" });
```

Props override what the icon sets on its root, the same as they do on `Svg`.

## While it loads

An icon that is still being fetched draws nothing, and one that never arrives (a typo, an offline visitor, a name Iconify has never heard of) keeps drawing nothing. Use `onIconError` to put something there:

```ts
const failed = signal(false);

Span({}, Icon({ icon: "mdi:homee", onIconError: () => failed.set(true) }), If(failed, "⚠"));
```
