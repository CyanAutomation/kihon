# Kihon (基本)

[![CI](https://github.com/CyanAutomation/kihon/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/CyanAutomation/kihon/actions/workflows/ci.yml)

**The UI foundation for CyanAutomation.**

Kihon defines a lightweight, framework-free design system for CyanAutomation web applications: shared design decisions, accessible interface conventions, reusable CSS and small, optional TypeScript enhancements. It draws inspiration from Apple's Human Interface Guidelines—particularly the clarity and ergonomics of macOS and iOS—while remaining a web-native system rather than an imitation of SwiftUI.

> **Status: provisional foundation; Phases 2A–2C, 3A–3C and internal packaging Phase 4A are implemented.** The `@cyanautomation/kihon` package remains private, `UNLICENSED`, unpublished and prerelease. Automated checks cover DTCG token validation, selected WCAG contrast pairings, generated-file consistency, strict TypeScript checking, HTML/CSS parsing, and Chromium, Firefox, and WebKit interactions. These checks do not certify WCAG conformance. See [`docs/distribution.md`](docs/distribution.md) for internal package use and [`docs/development.md`](docs/development.md) for build and contribution information.

## Why Kihon?

*Kihon* means **fundamentals** or **basics** in Japanese. The aim is to give different applications a reliable common starting point without removing their individuality.

Kihon exists to:

- Establish a consistent baseline for typography, colour, spacing, controls and interaction.
- Make web interfaces feel considered and familiar on both desktop and mobile devices.
- Preserve **vanilla HTML, CSS and TypeScript**, without requiring React, Vue, Ionic or another UI framework.
- Make accessibility, responsiveness and light/dark themes foundational rather than retrofits.
- Reduce duplicated styling and interaction patterns across CyanAutomation repositories.
- Record platform-neutral design decisions that can inform future native **SwiftUI** frontends.

Kihon is **not** a full application framework, a page builder, an Apple UI clone, a substitute for usability testing, or a way to convert HTML/CSS directly into SwiftUI.

## Principles

1. **Web-native first.** Prefer semantic HTML and built-in browser behaviour before custom controls or JavaScript.
2. **Foundation, not uniformity.** Share visual rules and behaviours; let each application retain its own identity and information architecture.
3. **Accessibility by design.** Target WCAG 2.2 AA, with meaningful keyboard, focus, screen-reader and reduced-motion support.
4. **Adaptive by default.** Support light and dark appearance, narrow screens, wide desktop windows and user preferences. The current foundation defaults to dark; explicitly choose system mode with `data-kh-theme="system"`.
5. **Progressive enhancement.** Core functionality must not depend on blur, animation, advanced CSS effects or an optional enhancement script.
6. **Small and dependency-conscious.** Keep runtime code minimal, tree-shakeable where applicable, and easy to remove.
7. **Platform-neutral decisions.** Express intent in semantic tokens and documentation, not in hard-coded platform-specific styling alone.
8. **Documented and testable.** Every component needs a defined API, states, accessibility expectations and visual examples.

## Kihon UI Foundation v1.0 — planned scope

| Area | v1.0 expectations |
| --- | --- |
| **Design tokens** | Semantic colour, typography, spacing, radius, elevation, border and motion tokens; light/dark variants. |
| **Base CSS** | A restrained baseline, system-font stack, readable defaults, sensible layout primitives and predictable focus styles. |
| **Buttons** | Primary, secondary, destructive and quiet actions; hover, active, focus, disabled and busy states. |
| **Forms** | Labels, inputs, selects, checkboxes, textareas, validation, descriptions and error/help states. |
| **Desktop patterns** | Sidebar, toolbar, section headers, grouped settings and contextual actions informed by macOS conventions. |
| **Responsive patterns** | Sidebar collapse, appropriate mobile navigation and layouts that withstand zoom and narrow viewports. |
| **Dialogs** | Accessible modal interactions built on native `<dialog>`, with documented focus management and dismissal behavior. |
| **Style guide** | A static, framework-free site documenting foundations, component examples, states, usage and anti-patterns. |
| **Quality checks** | Token validation, accessibility checks, keyboard tests and visual regression coverage for supported examples. |

**v1.0 intentionally excludes** a general-purpose router, global application state, data fetching, authentication, icon library, complex data grids and a native SwiftUI implementation. Individual applications remain responsible for these concerns.

### macOS-inspired, not macOS-mimicking

For desktop-oriented applications, prefer clear window-size adaptation, restrained sidebars, meaningful toolbars, keyboard-efficient workflows, contextual actions, consistent selection states and legible information density. Avoid recreating operating-system window controls or browser chrome inside ordinary webpages. Use familiar platform conventions where they improve usability, without copying Apple's proprietary assets.

### Accessible interaction contracts

Components must document and test, as applicable:

- Correct semantics, names, labels and relationships.
- Keyboard access and visible focus indicators.
- Pointer, touch, keyboard and assistive-technology operation.
- Disabled, loading, error and success states.
- Contrast, text resizing, zoom and reflow.
- Reduced motion and usable fallbacks for decorative transparency.
- For dialogs: initial focus, focus containment when modal, Escape/cancel behaviour, focus restoration and appropriate labelling.

Automated checks are useful evidence, **not proof of WCAG conformance**; manual keyboard and assistive-technology checks remain necessary.

## Architecture

The repository separates editable source from generated consumer artifacts:

```text
kihon/
├── tokens/                 # Platform-neutral design token source
├── src/css/                # Foundation and reusable CSS components
├── src/ts/                 # Optional vanilla TypeScript behaviors
├── src/js/                 # Existing browser-global compatibility outputs
├── dist/                   # Generated package artifacts; ignored and recreated by build/prepack
├── style-guide/            # Static documentation and live examples
├── docs/                   # Foundation and component contracts
├── tests/                  # Unit, browser, and package consumer checks
└── package.json            # Private identity and explicit public exports
```

`src/ts/` and `src/css/` remain the source of truth. `dist/` is disposable package output and is created automatically before `npm pack`.

### Tokens and styling

Kihon will use semantic token names such as `surface`, `text.primary`, `border.subtle`, `accent` and `focus.ring`. The intended token source is compatible with the stable [Design Tokens Community Group format (2025.10)](https://www.designtokens.org/TR/2025.10/); CSS custom properties will be generated or maintained as the web-facing interface.

Illustrative future CSS variables:

```css
:root {
  --kh-surface: #ffffff;
  --kh-text-primary: #1d1d1f;
  --kh-accent: #2463c5;
  --kh-radius-control: 0.625rem;
}
```

These values are **examples, not final tokens**. Names, values and theming contracts will be defined and tested before the first release. Consumer applications should override documented semantic tokens rather than patching Kihon's internal selectors.

Kihon will use a predictable `kh-` prefix for its CSS classes and public custom properties to minimise collisions. Avoid intrusive global resets and unnecessarily high-specificity selectors.

## Quick Start

### Prerequisites

- Node.js 26 or later
- npm

### Building

```bash
# Install the locked development dependencies
npm ci

# Generate tokens, browser scripts, and package outputs
npm run build

# Validate tokens and generated output
npm run validate

# Run unit, token, contrast, HTML/CSS, generated-file, and browser checks
npm test

# Pack and install the private archive in isolated JavaScript, TypeScript, and browser consumers
npm run test:package

# Build and serve the style guide
npm run dev
```

### Viewing the Style Guide

`npm run dev` builds generated tokens and browser scripts, then serves the guide at `http://127.0.0.1:4173/style-guide/`.

Maintained tooling, style-guide scripts, and tests are written in TypeScript. The style-guide browser bundles are generated into the ignored `style-guide/generated/` directory as part of the build; `src/js/` contains the committed compatibility outputs used by existing consumers.

The style guide demonstrates:

- **Design tokens** — colours, spacing, typography, shadows, motion
- **Typography** — heading hierarchy, body text, code, links
- **Colour palette** — light and dark theme colours; approved pairings are checked by `npm run validate`
- **Spacing and radii** — geometric scales
- **Buttons and actions** — variants, sizes, states, icons, and application-owned status demonstrations
- **Forms** — native controls, field states, help and error associations, and a local validation example
- **Grouped settings** — responsive preference sections with native controls
- **Application shell** — content-only, navigation, and optional details layouts
- **Sidebar navigation** — grouped links, current-page styling, optional collapse/reveal, and narrow layouts
- **Page headers** — page titles, supporting descriptions, metadata, and native actions
- **Toolbars** — wrapping groups of buttons, search, filters, and native selects
- **Dialogs** — native modal information, validated preferences, and confirmation examples
- **Foundations** — surfaces and application layouts
- **Accessibility** — keyboard navigation, reduced motion, forced colours
- **Theme switcher** — test light, dark and system preference modes
- **Apple-platform experience references** — touch-first session capture, adaptive iPad browsing, and desktop training analytics, with system/light/dark appearance controls

### Apple-platform experience specification

Phase 5A records how Kihon can support platform-appropriate iPhone, iPad and Mac web app experiences without becoming a router or imitating proprietary operating-system UI. The specification distinguishes current public components from proposed patterns and keeps their implementation in consuming applications until later phases.

- [Experience specification and implementation guide](docs/experience/README.md)
- [Repository gap assessment](docs/experience/gap-assessment.md)
- [Platform profiles](docs/experience/platform-profiles.md)
- [Three live reference screens](style-guide/experience/)
- [Validation matrix and native-feel rubric](docs/experience/validation.md)
- [Phase 5B–5F roadmap](docs/experience/roadmap.md)

These reference patterns are style-guide-only examples. They do not add public CSS classes, JavaScript exports, tokens, or package dependencies.

### Using Kihon in Your Application

For Kihon components, CyanAutomation applications consume the private package from a locally built archive. There is no public npm or GitHub Packages installation. See [`docs/distribution.md`](docs/distribution.md) for the tested archive workflow and package contract.

1. Install an archive supplied through the approved internal process, then import its CSS through an application build tool that resolves package specifiers:
   ```css
   <!-- In a bundler entry stylesheet: -->
   @import "@cyanautomation/kihon/styles.css";
   ```

2. Use semantic CSS variables in application styles:
   ```css
   .my-component {
     background-color: var(--kh-color-surface);
     color: var(--kh-color-text-primary);
     border-radius: var(--kh-radius-md);
     padding: var(--kh-space-4);
   }
   ```

3. Use the documented button classes, for example:
   ```html
   <button type="button" class="kh-button kh-button--primary">Save</button>
   <button type="button" class="kh-button kh-button--secondary kh-button--sm">Cancel</button>
   ```
   See [`docs/components/buttons.md`](docs/components/buttons.md) for variants, state handling, token customisation, and accessibility guidance.

4. The current foundation defaults to dark. Set `data-kh-theme="system"` to follow `prefers-color-scheme`, or set `data-kh-theme="light"` / `data-kh-theme="dark"` on `<html>` for an explicit override. The theme switcher in `style-guide/` is a demonstration, not a production component.

No frontend framework is required. Kihon works with vanilla HTML, CSS and optional JavaScript. A browser's native stylesheet loader does not resolve a bare npm package specifier; serve the packaged `dist/styles.css` from an application-owned asset path when no build-tool resolver is available.

The application shell, sidebar, page header, and toolbar are documented in [`docs/components/app-shell.md`](docs/components/app-shell.md), [`docs/components/sidebar.md`](docs/components/sidebar.md), [`docs/components/page-header.md`](docs/components/page-header.md), and [`docs/components/toolbar.md`](docs/components/toolbar.md). Dialogs use native `<dialog>` opened with `showModal()`; the TypeScript source, generated browser/CommonJS helpers, and consumer responsibilities are documented in the component guides and [`docs/development.md`](docs/development.md).

Kihon is intended for CyanAutomation applications with a web UI. Headless Workers, APIs and background services are **not applicable**, rather than non-compliant.

1. Audit the app's current HTML, CSS, interaction patterns and accessibility baseline.
2. Adopt the Kihon foundation stylesheet and semantic tokens from the approved internal archive.
3. Replace duplicated common styling incrementally; retain application-specific branding and layouts.
4. Adopt optional component behaviours only where native HTML/CSS is insufficient.
5. Run automated checks, keyboard checks and visual reviews; document any intentional exceptions.
6. Pin an explicit prerelease archive and update it intentionally.

Kihon currently supports locally generated `.tgz` archives for internal consumer testing and adoption. No package has been published. Git dependency installation and registry-backed installation are not supported in Phase 4A; future private GitHub Packages use requires a separate access-control and release decision.

### Working with Testacoda

[Testacoda](https://github.com/CyanAutomation/testacoda) may eventually track Kihon adoption and UI-foundation evidence across repositories. Adoption reporting must distinguish **declared package use**, **automated test results** and **manual review**. A repository score cannot by itself certify visual quality or accessibility.

## Platform-adaptive experience guidance

Kihon provides transferable design decisions, not a web API that directly generates SwiftUI views. The Phase 5A [experience specification](docs/experience/README.md) describes how native concepts can inform web patterns while retaining browser history, links, native semantics, and progressive enhancement. It explains which behavior remains the responsibility of a consuming application.

## Roadmap

- [ ] Formalise the UI Foundation v1.0 specification and acceptance criteria.
- [ ] Define and validate semantic light/dark design tokens.
- [ ] Implement the minimal base stylesheet and responsive primitives.
- [x] Implement core buttons and actions (Phase 2A).
- [x] Add accessible form styling with documented states (Phase 2B).
- [x] Implement grouped settings patterns with responsive rows (Phase 2B).
- [x] Implement native accessible dialogs with local examples (Phase 2C).
- [x] Implement accessible desktop sidebar navigation (Phase 3B).
- [x] Implement toolbar and page-header conventions (Phase 3C).
- [x] Build a static, framework-free style-guide site with live examples.
- [x] Define the Phase 5A platform experience specification and three responsive reference screens.
- [ ] Implement adaptive navigation from the Phase 5B contract.
- [ ] Add optional presentation and interaction patterns (Phase 5C).
- [ ] Document and validate installed-web-app integration (Phase 5D).
- [ ] Review visual defaults and theme migration policy (Phase 5E).
- [ ] Expand cross-platform and physical-device experience validation (Phase 5F).
- [x] Add Phase 5A automated checks and a manual-review matrix.
- [ ] Pilot adoption in one CyanAutomation web application.
- [x] Define provisional internal package exports, prerelease versioning and local archive validation (Phase 4A).
- [ ] Decide release versioning, private registry distribution and licensing before any v1.0 release.
- [ ] Define a lightweight adoption-reporting contract for Testacoda.

Roadmap order and scope may evolve through implementation and review.

## Versioning and stability

**Kihon v1.0 is a target specification**, not an assertion that a stable package has shipped. The internal package currently uses the prerelease version `1.0.0-draft.2`; before v1.0, APIs, token names and file paths may change. Consumers should pin explicit versions or immutable archives. Any future release should follow semantic versioning, document breaking changes and provide migration notes. The specification version and package version should be identifiable independently if they later evolve at different rates.

## Contributing

Use [GitHub Issues](https://github.com/CyanAutomation/kihon/issues) for proposals and [pull requests](https://github.com/CyanAutomation/kihon/pulls) for changes. Prefer small, accessible, documented additions rather than introducing large abstractions. A new public component should include examples of relevant states and supporting tests before being considered stable.

## Reference material

- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Design Tokens Community Group — 2025.10](https://www.designtokens.org/TR/2025.10/)
- [MDN Web Docs: HTML `<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog)

Kihon is an independent CyanAutomation project inspired by established design principles. It is **not affiliated with or endorsed by Apple**.
