# Jupiter Design System: why I built it

I maintain a lot of small projects: admin tools, dashboards, documents, terminal interfaces, ESPHome displays, and the occasional native app. They kept drifting apart. A button looked different here, a table behaved differently there, and a colour fix in one place never made it to the next.

Jupiter Design System exists to stop that drift.

## Why it exists

The main goal is simple: unify all my projects and make design changes flow downstream automatically.

Instead of copying CSS, components, or colour values into each project, projects depend on the design system. Tokens define colour, type, spacing, radius, motion, elevation, z-index, and chrome sizes. Components and graphics come from shared packages. When the system changes, projects update the dependency and get the change.

That means a fix is not “fix it in three repos and hope I remember the fourth”. It is “fix it once upstream”.

## What it covers

Most design systems stop at a web component library. Jupiter is broader because my projects are broader.

- **Web/UI**: React components, CSS variables, data tables, forms, charts, overlays, and shell patterns.
- **Tokens**: one JSON source generates CSS, Tailwind, GTK, Qt, terminal, email, mobile, LaTeX, Rust, ESPHome, and other outputs.
- **Graphics**: line icons, spots, scenes, and rules generated from the same system.
- **Non-web targets**: themes for terminals, TUIs, native widgets, kiosks, and embedded displays.

The same design decisions should show up whether the output is a web app, a PDF, a README graphic, or a display on a device.

## How it is different

### 1. Dependency, not copy-paste

The system is built around a hard rule: projects should not copy design-system files or redefine `--jp-*` tokens locally. They consume the package or generated release artefacts.

Many systems encourage reuse, but still make it easy to fork styles locally. Jupiter tries to make that the wrong move.

### 2. One source, many targets

The token source is not just for web colours. It feeds web CSS, component styles, email templates, terminal themes, GTK/Qt themes, Rust modules, ESPHome YAML, and more.

A lot of popular systems are excellent for web apps, but they assume the browser is the centre of the world. I needed the same decisions to reach places outside the browser.

### 3. Designed for agents as well as humans

The repo includes manifests, recipes, and skills so an AI coding agent can pick the right component, follow the rules, and avoid hand-rolling UI. That matters because I use agents heavily in day-to-day work.

The system is not only a library; it is also a set of constraints.

### 4. Practical admin patterns

It includes the boring but important parts: dense tables, bulk edit, forms, autosave, command palette, charts, toasts, drawers, and accessibility checks. These are the pieces that real internal tools need.

## What is better

- **Consistency across projects**: the same token names, components, and behaviour show up everywhere.
- **Automatic downstream updates**: projects pull a new release instead of manually syncing design changes.
- **Cross-target reach**: web, docs, terminal, native, and embedded outputs can share the same visual language.
- **Less repeated work**: common patterns are solved once.
- **Faster agent work**: clear rules and manifests reduce random one-off UI.

## What is worse, and what I am doing about it

- **It is opinionated**: that is still true by design. The mitigation is sanctioned extension points: `data-brand` presets, theme/density/contrast preferences, component composition, and app-local `--app-*` variables for app layout semantics. Core `--jp-*` tokens stay owned by the system.
- **Upstream discipline has overhead**: scaffolds and scripts reduce the cost. `scripts/add-brand.mjs`, `scripts/new-component.mjs`, and `scripts/promote-experiment.mjs` make common upstream changes faster, and `docs/migration.md` describes how to move local patches upstream.
- **Smaller ecosystem**: it will not match large community systems soon. The practical answer is better first-party material: recipes, templates, migration guides, adapters/wrappers, manifests, and agent skills so common work does not start from zero.
- **Private/package friction**: registry setup is scripted (`scripts/setup-registry.mjs`), new projects scaffold `.npmrc` and auth guidance, and vendored tarball flows (`scripts/pack-design-packages.mjs`, `new-project --vendor`) support offline/constrained installs.
- **Broad surface area**: supporting web, docs, terminals, and embedded targets still means more can break. I am not treating that as solved yet; it needs explicit contracts and per-target checks.

## The trade-off

Jupiter is not trying to be the most flexible design system on the internet. It is trying to be the most reliable one for my own projects.

The trade-off is deliberate: less local freedom, more long-term consistency. The goal is to make the consistent path the easy path.
