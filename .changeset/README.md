# Changesets

Run `bun changeset` in a PR to describe a change and pick a version bump for each package it affects.

- `scienceicons`, `@scienceicons/react`, `@scienceicons/vue` and `@scienceicons/typst` are **fixed**: they always share one version.
- `@scienceicons/myst` is versioned on its own.

When changesets land on `main`, the Release workflow opens a "Version Packages" PR. Merging that PR publishes to npm, tags the release, and opens a PR on [typst/packages](https://github.com/typst/packages) for the Typst package.
