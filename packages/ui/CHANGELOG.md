# @implementjs/ui

## 0.0.10

### Patch Changes

- [#110](https://github.com/ieedan/implement/pull/110) [`33cf81b`](https://github.com/ieedan/implement/commit/33cf81b96957b7e8c4892fd543773f1859beaaff) Thanks [@ieedan](https://github.com/ieedan)! - Add `theme-selector` and `light-switch` to the `@implementjs/ui` registry, ported from shadcn-svelte-extras. `ThemeSelector` is a button that opens a menu of Light, Dark and System; `LightSwitch` is a single button that flips between light and dark. Both take the `ModeManager` the app mounts `ModeWatcher` with as `manager`, and swap a sun and a moon by the `dark` class on `<html>`.

  An app scaffolded with both `ui` and `modeWatcher` now toggles the mode with `theme-selector`, in the top right corner, instead of the text button. The `mode` module is just the manager there, and `theme-selector` is added with `button` when jsrepo installs the components. Without `ui` the text button is unchanged.

## 0.0.9

### Patch Changes

- [`e970be3`](https://github.com/ieedan/implement/commit/e970be3f91b8b00fed431a191a6523a5a0fb4ce2) Thanks [@ieedan](https://github.com/ieedan)! - `cn` is now the `@implementjs/cn` package instead of a `utils.ts` copied into your project, so a fix to it arrives with a version bump rather than a diff. Components import it from the package and jsrepo installs it with the first one you add; the `ui` addon adds `@implementjs/cn` in place of `tailwind-merge`, and no longer sets a `lib` path in `jsrepo.config.ts`.

  Already have `src/lib/utils.ts` from an earlier release? Components added from now on import `@implementjs/cn`, and the old file is safe to delete once none of your own components import it.

## 0.0.8

### Patch Changes

- [`a05a0fe`](https://github.com/ieedan/implement/commit/a05a0fecba22b694967eed81dd5e6f59059f97f6) Thanks [@ieedan](https://github.com/ieedan)! - Add `ImageCropper`, `ImageCropperTrigger`, `ImageCropperCropper`, `ImageCropperCrop`, and `ImageCropperCancel` to the primitives, and a styled `image-cropper` to the `@implementjs/ui` registry. Choose a file, pan and zoom it under a fixed crop area with the mouse, touch, or keyboard, and get the cropped PNG back as an object URL. Also exports `getFileFromUrl` and `ImageCropperContext`.

- [`a05a0fe`](https://github.com/ieedan/implement/commit/a05a0fecba22b694967eed81dd5e6f59059f97f6) Thanks [@ieedan](https://github.com/ieedan)! - Add `PhoneInput` and `PhoneInputField` to the primitives, and a styled `phone-input` to the `@implementjs/ui` registry. The field formats as you type, reports the number in E.164 form, and detects the country from a typed `+`; the styled version adds a searchable country picker with flags. Also exports `getPhoneCountries` and `PhoneInputContext` for building your own picker.

## 0.0.7

### Patch Changes

- [`a8e52d9`](https://github.com/ieedan/implement/commit/a8e52d90c2e4cc47e2e6f87cb41dffd4ab0dade0) Thanks [@ieedan](https://github.com/ieedan)! - Add `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, and `InputOTPSeparator` to the primitives, and a styled `input-otp` to the `@implementjs/ui` registry. One real input takes the typing, pasting, and autofill while the slots draw the code, with `pattern`, `onComplete`, and `REGEXP_ONLY_*` helpers.

- [#103](https://github.com/ieedan/implement/pull/103) [`eb487d1`](https://github.com/ieedan/implement/commit/eb487d1fb55f8b204337a620c36d6bdc95dc453a) Thanks [@ieedan](https://github.com/ieedan)! - Add `trace` and `code-block`, ported from shadcn/ui's October 2026 release, and
  `highlighted-code` for syntax highlighting them.

  `Trace` is one row for everything an agent shows while it works — a thought, a
  search, a command, a file it edited, a step of its plan. A `TraceLine` takes a
  `status` (`running`, `error`, or `pending`), and since it takes a readable a
  step can move along as the work does. Wrap a line in a `TraceCollapsible` to
  expand it into its output.

  `CodeBlock` shows code, terminal output, logs, and diffs, with a header, line
  numbers, `added` / `removed` / `highlighted` lines, wrapping, and a copy
  button. Pass a readable string as its content and it follows the string as it
  grows, numbering each line as it arrives:

  ```ts
  const log = signal("");

  CodeBlock(
  	CodeBlockHeader(
  		CodeBlockTitle(TerminalIcon(), "Terminal"),
  		CodeBlockActions(CodeBlockCopyButton({ value: log })),
  	),
  	CodeBlockContent({ lineNumbers: true }, log),
  );
  ```

  `highlightedCode(code, language)` highlights with Shiki and hands back a
  readable of lines — plain on the server and until the grammar loads, then
  highlighted. It is its own registry item, so a block that only shows plain
  output does not install `shiki`.

  Both components lean on a few Tailwind utilities — `shimmer` for a running
  step, `scroll-fade-x` / `scroll-fade-y` for a block's edges — which their
  pages give you to paste into your stylesheet.

## 0.0.6

### Patch Changes

- [#77](https://github.com/ieedan/implement/pull/77) [`0d56528`](https://github.com/ieedan/implement/commit/0d56528fc9fadf2affc4e3cfce05153b8e6b68d6) Thanks [@ieedan](https://github.com/ieedan)! - Read-only props on the styled components take any readable, the way the
  primitives under them now do.

  `@implementjs/primitives@0.0.11` widened every prop it only ever reads from
  `Signal<T> | T` to `Readable<T> | T`, so a `derived` or a `.bind()` off loaded
  data is assignable where before only a signal you owned was. Nearly every
  component here takes its props straight off the primitive through
  `ComponentProps<typeof …>` and picked that up on its own — but two places did
  not, because they were written by hand.

  `Meter` and `Progress` wrapped `value`, `min`, and `max` in `signal()` before
  reading them. That passes a writable through but buries anything else _inside_
  a signal rather than letting it be the signal, so a bound value was read once
  and then never updated again. They now keep whatever readable came in and only
  reach for `signal()` when handed a plain number.

  `SidebarMenuButton` declared `disabled` as `Signal<boolean> | boolean`, since
  with `tooltip` set the row is the tooltip trigger and that primitive used to
  ask for a signal. It no longer does, so the row does not either — a menu item
  disabled by the workspace setting the page loaded is now something you can
  write:

  ```ts
  const canInvite = derived([workspace], (value) => value.role === "admin");

  SidebarMenuButton(
  	{ disabled: canInvite.bind((allowed) => !allowed), tooltip: "Members" },
  	"Members",
  );
  ```

  Nothing renders differently, and no prop that was accepted before is turned
  away — the types only got wider. Two-way props (`open`, `checked`, `pressed`,
  and `value` where the component writes back) still ask for a `Signal`, since a
  derived value has nowhere to write to.

## 0.0.5

### Patch Changes

- [#72](https://github.com/ieedan/implement/pull/72) [`e484158`](https://github.com/ieedan/implement/commit/e4841587db805a3d258e7e4d1e037480d1133c80) Thanks [@ieedan](https://github.com/ieedan)! - Every component writes its classes where they are used, instead of importing
  them from another component's file.

  `dropdown-menu.ts` used to export the menu look — `menuContentClasses`,
  `menuItemClasses`, the indicator helpers — and the context menu, menubar, and
  select imported it. `calendar.ts` did the same for the range calendar. Reading
  any of those files meant opening two, and adding one component to a project
  dragged another in behind it.

  The classes now sit inline in the `cn(...)` call that uses them, so each file
  reads top to bottom on its own and installs on its own:

  - `context-menu`, `menubar`, and `select` no longer pull in `dropdown-menu`
  - `range-calendar` no longer pulls in `calendar`

  Nothing renders differently. The trade is that the menus are four copies of one
  look rather than one shared source — restyling them all means the same edit in
  each file, which is the deal every other component in the registry was already
  on.

  `CalendarMonthGrid` loses its trailing `dayClasses` argument; `Cell` and `Day`
  are still there to swap parts in.

## 0.0.4

### Patch Changes

- [#63](https://github.com/ieedan/implement/pull/63) [`bd77159`](https://github.com/ieedan/implement/commit/bd771596a6b7ccebc054b7803cc7bf055d4f8370) Thanks [@ieedan](https://github.com/ieedan)! - The registry now asks for the implement packages its components import by version
  rather than by the `latest` tag. `@jsrepo/pnpm` resolves the `workspace:` ranges at
  build time, so a component published in this release pulls in the release of
  `@implementjs/lucide` it was built against — `~0.0.6` today — instead of whatever
  `latest` happens to point at when someone runs `jsrepo add`.

## 0.0.3

### Patch Changes

- [#53](https://github.com/ieedan/implement/pull/53) [`a8ff85d`](https://github.com/ieedan/implement/commit/a8ff85d2dfa297ce0f567c67d738b8c7d15c523d) Thanks [@ieedan](https://github.com/ieedan)! - Add `drawer`, the styled `Drawer`. Reads `direction` off the root, so the panel,
  its handle, and the scrim only have to be told which edge to live on once, and
  fills its axis when the root is given snap points.

- [#53](https://github.com/ieedan/implement/pull/53) [`00239de`](https://github.com/ieedan/implement/commit/00239de0e84fe27b2f8737e977d973b4d24c454e) Thanks [@ieedan](https://github.com/ieedan)! - Add `responsive-dialog`: one modal that is a centered dialog where there is room
  for one and a drawer where a thumb is what is reaching for it. Both shapes share
  an `open` signal, so crossing the breakpoint does not lose it.

  `sidebar`'s off-canvas mobile panel is now a `drawer` rather than a `sheet`, so it
  can be swiped shut, and its breakpoint is `mediaQuery` instead of a hand-rolled
  `matchMedia` listener. `drawer`'s grab bar now sits on the edge the panel drags
  out of, rather than the edge it is anchored to, and a `drawer` with a field in it
  opens above the on-screen keyboard instead of under it.

  `command`'s input is 16px below the `md` breakpoint, the way `input` and
  `textarea` already were. Safari on iOS zooms the page in on a focused field with
  smaller text than that, and a command palette is a field you focus on purpose.

## 0.0.2

### Patch Changes

- [#56](https://github.com/ieedan/implement/pull/56) [`c5b81c9`](https://github.com/ieedan/implement/commit/c5b81c9b5ddb0569b3517924d3ff2694c7170a56) Thanks [@ieedan](https://github.com/ieedan)! - The registry's `Button` takes a `loading` prop and an `onClickPromise` handler.

  `loading` renders the [spinner](https://implementjs.dev/ui/spinner) inside the
  button and stops it accepting clicks. It takes a signal, so the state can live
  wherever the work does:

  ```ts
  const saving = signal(false);

  Button({ loading: saving }, "Save");
  ```

  Most loading states last exactly as long as one async click, though, and
  `onClickPromise` is that case written once — the button loads until the promise
  the handler returns settles:

  ```ts
  Button({ onClickPromise: () => save(draft) }, "Save");
  ```

  The promise is not swallowed: a rejection reaches your own `catch`, or the
  console, exactly as it would have without the button in the way. A handler
  returning something other than a promise never enters the loading state, and
  `onClick` still runs first when both are passed.

  A loading button is disabled, and carries `data-loading` and `aria-busy`. An
  icon size has no room beside its icon, so there the spinner takes the icon's
  place; every other size keeps its label and puts the spinner before it. `Button`
  now imports `spinner.ts`, which the CLI adds alongside it.

## 0.0.1

### Patch Changes

- [#36](https://github.com/ieedan/implement/pull/36) [`534eafe`](https://github.com/ieedan/implement/commit/534eafe77a841d3bb42d3056fccd314ab8347fc9) Thanks [@ieedan](https://github.com/ieedan)! - The registry is published to [jsrepo.com](https://www.jsrepo.com), so `jsrepo add @implementjs/ui/button` resolves for a project that has never seen this repository. The manifest carries its version and a `bugs` link, `access` is stated rather than defaulted, and `apps/docs/README.md` goes up with it as the registry's page.
