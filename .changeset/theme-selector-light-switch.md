---
"@implementjs/ui": patch
"create-implement-app": patch
---

Add `theme-selector` and `light-switch` to the `@implementjs/ui` registry, ported from shadcn-svelte-extras. `ThemeSelector` is a button that opens a menu of Light, Dark and System; `LightSwitch` is a single button that flips between light and dark. Both take the `ModeManager` the app mounts `ModeWatcher` with as `manager`, and swap a sun and a moon by the `dark` class on `<html>`.

An app scaffolded with both `ui` and `modeWatcher` now toggles the mode with `theme-selector`, in the top right corner, instead of the text button. The `mode` module is just the manager there, and `theme-selector` is added with `button` when jsrepo installs the components. Without `ui` the text button is unchanged.
