---
title: Theme Selector
description: A button that opens a menu to pick light, dark, or the system's mode.
section: Components
---

<div data-demo="theme-selector" data-demo-description="Two icon buttons showing a sun, one outlined and one ghost. Each opens a menu with Light, Dark, and System."></div>

## Installation

<div data-tab="CLI"></div>

```sh
npx jsrepo add @implementjs/ui/theme-selector
```

jsrepo pulls `dropdown-menu` and `button` along with it, and installs `@implementjs/lucide` and `@implementjs/mode-watcher`.

<div data-tab="Manual"></div>

Copy the file below to `src/lib/components/ui/theme-selector.ts`. It imports [`cn`](/ui#merging-classes) from `@implementjs/cn`, and `dropdown-menu` from the same directory — copy that in beside it too, along with the `button` it needs. Then, on top of `@implementjs/core` and `@implementjs/primitives`:

```sh
npm install @implementjs/lucide @implementjs/mode-watcher
```

<div data-source="theme-selector"></div>

<div data-tabs-end></div>

## Usage

The selector does not own the mode — a [mode manager](/mode-watcher/manager) does, and the app's `ModeWatcher` is what turns it into a class on `<html>`. Create the manager once at module scope, mount `ModeWatcher` with it, and hand the same manager to the selector:

```ts
// src/lib/mode.ts
import { createModeManager } from "@implementjs/mode-watcher";

export const mode = createModeManager();
```

```ts
import { ThemeSelector } from "@/lib/components/ui/theme-selector";
import { mode } from "@/lib/mode";

ThemeSelector({ manager: mode });
```

Light and Dark pin the mode. System hands it back to the operating system, which is also what the page follows until anything is picked.

The sun and the moon trade places by the `dark` class on `<html>`, so the icon is right on the first paint instead of after hydration. That needs the `dark` variant pointed at the class, which the [stylesheet](/ui#the-css) already does.

For a single button that flips between light and dark without a menu, use the [light switch](/ui/light-switch).

## API Reference

<div data-api="ui-theme-selector"></div>
