---
title: Light Switch
description: A button that flips the page between light and dark.
section: Components
---

<div data-demo="light-switch" data-demo-description="Two icon buttons showing a sun, one outlined and one ghost. Each flips the page between light and dark."></div>

## Installation

<div data-tab="CLI"></div>

```sh
npx jsrepo add @implementjs/ui/light-switch
```

jsrepo pulls `button` along with it, and installs `@implementjs/lucide` and `@implementjs/mode-watcher`.

<div data-tab="Manual"></div>

Copy the file below to `src/lib/components/ui/light-switch.ts`. It imports [`cn`](/ui#merging-classes) from `@implementjs/cn`, and `button` from the same directory — copy that in beside it too. Then, on top of `@implementjs/core` and `@implementjs/primitives`:

```sh
npm install @implementjs/lucide @implementjs/mode-watcher
```

<div data-source="light-switch"></div>

<div data-tabs-end></div>

## Usage

The switch does not own the mode — a [mode manager](/mode-watcher/manager) does, and the app's `ModeWatcher` is what turns it into a class on `<html>`. Create the manager once at module scope, mount `ModeWatcher` with it, and hand the same manager to the switch:

```ts
// src/lib/mode.ts
import { createModeManager } from "@implementjs/mode-watcher";

export const mode = createModeManager();
```

```ts
import { LightSwitch } from "@/lib/components/ui/light-switch";
import { mode } from "@/lib/mode";

LightSwitch({ manager: mode });
```

A click calls `toggleMode`, which flips whatever the page is rendering right now — so from "system" it lands on the opposite of what the operating system asked for.

The sun and the moon trade places by the `dark` class on `<html>`, so the icon is right on the first paint instead of after hydration. That needs the `dark` variant pointed at the class, which the [stylesheet](/ui#the-css) already does.

To let the visitor go back to following the operating system, use the [theme selector](/ui/theme-selector), which adds a System choice.

## API Reference

<div data-api="ui-light-switch"></div>
